// Síntesis en JS puro (sin DOM ni Web Audio): cada función devuelve un Float32Array.
// Así se puede medir y exportar desde Node y el móvil solo reproduce buffers.
export const SR = 22050;
const TAU = Math.PI * 2;

export function azar(semilla = 1) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const vacio = seg => new Float32Array(Math.max(1, Math.round(seg * SR)));

/** Biquad RBJ en el sitio. circular=true: estado estacionario para que un bucle empalme sin clic. */
export function filtro(x, tipo, f, q = 0.707, circular = false) {
  const w = TAU * Math.min(f, SR * 0.45) / SR, c = Math.cos(w), al = Math.sin(w) / (2 * q);
  let b0, b1, b2;
  if (tipo === 'pb') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; }
  else if (tipo === 'pa') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; }
  else { b0 = al; b1 = 0; b2 = -al; } // paso banda
  const a0 = 1 + al, a1 = -2 * c / a0, a2 = (1 - al) / a0;
  b0 /= a0; b1 /= a0; b2 /= a0;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  const paso = (v, out, i) => {
    const y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = v; y2 = y1; y1 = y;
    if (out) out[i] = y;
  };
  if (circular) for (let i = Math.max(0, x.length - SR); i < x.length; i++) paso(x[i]);
  for (let i = 0; i < x.length; i++) paso(x[i], x, i);
  return x;
}
export function ruido(n, rnd) { const x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = rnd() * 2 - 1; return x; }
/** Suma src en dst desde el instante t; circular = lo que sobra vuelve al principio. */
export function sumar(dst, src, t, g = 1, circular = false) {
  let i0 = Math.round(t * SR);
  for (let i = 0; i < src.length; i++) {
    let j = i0 + i;
    if (j >= dst.length) { if (!circular) break; j %= dst.length; }
    dst[j] += src[i] * g;
  }
  return dst;
}
export function normalizar(x, pico = 0.8) {
  let m = 0; for (const v of x) if (Math.abs(v) > m) m = Math.abs(v);
  if (m > 0) { const k = pico / m; for (let i = 0; i < x.length; i++) x[i] *= k; }
  return x;
}
/** Envolvente: ataque lineal y caída exponencial, con los últimos 4 ms a cero. */
export function env(x, ataque, caida) {
  const na = Math.max(1, ataque * SR), fin = Math.min(x.length, 0.004 * SR);
  for (let i = 0; i < x.length; i++) {
    let e = i < na ? i / na : Math.exp(-(i - na) / (caida * SR));
    if (i > x.length - fin) e *= (x.length - i) / fin;
    x[i] *= e;
  }
  return x;
}
/** Tono con glissando opcional. forma: 'sin' | 'sierra' | 'cuadrada' | 'tri' */
export function tono(seg, f0, f1 = f0, forma = 'sin') {
  const x = vacio(seg); let fase = 0;
  for (let i = 0; i < x.length; i++) {
    fase = (fase + (f0 + (f1 - f0) * i / x.length) / SR) % 1;
    x[i] = forma === 'sin' ? Math.sin(TAU * fase) : forma === 'sierra' ? 2 * fase - 1
      : forma === 'cuadrada' ? (fase < 0.5 ? 1 : -1) : 4 * Math.abs(fase - 0.5) - 1;
  }
  return x;
}
const golpe = (seg, f, q, tipo, caida, rnd) => env(filtro(ruido(Math.round(seg * SR), rnd), tipo, f, q), 0.001, caida);

// ───────── Motores (bucle de 1 s con un número entero de explosiones) ─────────
export const MOTORES = {
  ciclomotor: { f: 92, res: [900, 2300], caida: 0.0032, ruido: 0.5, jitter: 0.25, cil: 1, pb: 5200 }, // dos tiempos
  utilitario: { f: 62, res: [190, 520], caida: 0.006, ruido: 0.22, jitter: 0.12, cil: 4, pb: 2200 },
  tractor: { f: 24, res: [110, 1500], caida: 0.012, ruido: 0.55, jitter: 0.3, cil: 3, pb: 3200 },     // diésel
  moto: { f: 46, res: [240, 1100], caida: 0.008, ruido: 0.4, jitter: 0.2, cil: 1, pb: 4000 },        // moto de campo
  camion: { f: 34, res: [75, 300], caida: 0.016, ruido: 0.35, jitter: 0.15, cil: 6, pb: 1400 },
};
export function motor(tipo) {
  const m = MOTORES[tipo], rnd = azar(tipo.length * 97 + m.f), x = vacio(1);
  const patron = Array.from({ length: m.cil }, () => 1 - rnd() * m.jitter * 1.6);
  const dur = Math.round(Math.min(0.08, m.caida * 6) * SR);
  for (let k = 0; k < m.f; k++) {
    const p = new Float32Array(dur), a = patron[k % m.cil] * (1 - rnd() * m.jitter);
    for (let i = 0; i < dur; i++) {
      const t = i / SR, e = Math.exp(-t / m.caida);
      p[i] = a * e * (Math.sin(TAU * m.res[0] * t) + 0.45 * Math.sin(TAU * m.res[1] * t) + m.ruido * (rnd() * 2 - 1));
    }
    sumar(x, p, (k + (rnd() - 0.5) * m.jitter * 0.2 + 1) % m.f / m.f, 1, true);
  }
  // Zumbido grave continuo a la frecuencia de explosión.
  for (let i = 0; i < x.length; i++) x[i] += 0.35 * Math.sin(TAU * m.f * i / SR) + 0.15 * Math.sin(TAU * m.f * 2 * i / SR);
  filtro(x, 'pb', m.pb, 0.8, true);
  filtro(x, 'pa', 35, 0.7, true);
  return normalizar(x, 0.7);
}

// ───────── Efectos sueltos ─────────
export const PASOS = {
  adoquin: { f: 2100, q: 1.4, caida: 0.018, cuerpo: 140 }, asfalto: { f: 1300, q: 0.9, caida: 0.022, cuerpo: 110 },
  tierra: { f: 700, q: 0.7, caida: 0.04, cuerpo: 90 }, hierba: { f: 3400, q: 0.6, caida: 0.055, cuerpo: 70 },
};
export function paso(sup, v = 0) {
  const p = PASOS[sup] || PASOS.asfalto, rnd = azar(31 + v + p.f), x = vacio(0.22);
  sumar(x, golpe(0.18, p.f * (0.9 + rnd() * 0.2), p.q, 'bp', p.caida, rnd), 0, 2);
  sumar(x, env(tono(0.08, p.cuerpo, p.cuerpo * 0.6), 0.002, 0.018), 0, 0.5);
  if (sup === 'tierra') for (let i = 0; i < 6; i++) sumar(x, golpe(0.012, 1800, 2, 'bp', 0.003, rnd), 0.01 + rnd() * 0.09, 0.9);
  if (sup === 'adoquin') sumar(x, golpe(0.02, 3200, 3, 'bp', 0.005, rnd), 0.03, 0.8);
  return normalizar(x, sup === 'hierba' ? 0.35 : 0.55);
}
export function derrape(tierra = false) {
  const rnd = azar(tierra ? 5 : 6), x = ruido(SR, rnd);
  filtro(x, 'bp', tierra ? 650 : 1500, tierra ? 0.8 : 5, true);
  for (let i = 0; i < x.length; i++) {
    const t = i / SR;
    x[i] *= 0.75 + 0.25 * Math.sin(TAU * 13 * t) * Math.sin(TAU * 3 * t);
    if (!tierra) x[i] += 0.07 * Math.sin(TAU * 1180 * t + 6 * Math.sin(TAU * 7 * t));
  }
  return normalizar(x, 0.55);
}
/** nivel 0 = roce, 1 = golpe, 2 = hostión */
export function choque(nivel) {
  const rnd = azar(70 + nivel), x = vacio([0.35, 0.7, 1.4][nivel]);
  sumar(x, env(tono(0.3, 120 - nivel * 25, 40), 0.001, 0.05 + nivel * 0.04), 0, 0.9);
  sumar(x, golpe(x.length / SR, 1400 - nivel * 300, 0.6, 'bp', 0.04 + nivel * 0.1, rnd), 0, 1.6);
  for (let i = 0; i < nivel * 9; i++) // chapa y cristales
    sumar(x, env(tono(0.18, 700 + rnd() * 3800), 0.001, 0.012 + rnd() * 0.03), rnd() * 0.12 * nivel, 0.18);
  return normalizar(x, [0.45, 0.7, 0.9][nivel]);
}
export function claxon(tipo) {
  const f = { ciclomotor: [620, 0], utilitario: [415, 523], tractor: [225, 270], moto: [520, 0], camion: [155, 196] }[tipo] || [415, 523];
  const dur = tipo === 'camion' ? 0.9 : 0.5, x = vacio(dur);
  for (const h of f) if (h) sumar(x, tono(dur, h, h, 'cuadrada'), 0, 0.5);
  if (tipo === 'ciclomotor') for (let i = 0; i < x.length; i++) x[i] *= 0.6 + 0.4 * Math.sin(TAU * 55 * i / SR);
  filtro(x, 'pb', tipo === 'ciclomotor' ? 3500 : 1900);
  const r = 0.012 * SR;
  for (let i = 0; i < x.length; i++) x[i] *= Math.min(1, i / r, (x.length - 1 - i) / r);
  return normalizar(x, 0.6);
}
export function puerta() {
  const x = vacio(0.3), rnd = azar(9);
  sumar(x, golpe(0.25, 260, 0.8, 'pb', 0.04, rnd), 0, 2);
  sumar(x, golpe(0.05, 2500, 3, 'bp', 0.008, rnd), 0.02, 0.6);
  return normalizar(x, 0.5);
}
export function espray() {
  const rnd = azar(11), x = vacio(1.3);
  for (let i = 0; i < 4; i++) sumar(x, golpe(0.04, 3000, 6, 'bp', 0.008, rnd), i * 0.09, 2.5); // la bola
  const s = filtro(ruido(Math.round(0.8 * SR), rnd), 'pa', 3800);
  for (let i = 0; i < s.length; i++) s[i] *= Math.min(1, i / 300, (s.length - i) / 1500);
  sumar(x, s, 0.45, 0.6);
  return normalizar(x, 0.45);
}
export function bolillos() {
  const rnd = azar(12), x = vacio(1.6);
  let t = 0;
  while (t < 1.5) {
    const f = 1900 + rnd() * 1600;
    sumar(x, env(tono(0.05, f), 0.0005, 0.007), t, 0.5 + rnd() * 0.4);
    sumar(x, env(tono(0.04, f * 2.7), 0.0005, 0.004), t, 0.25);
    t += 0.04 + rnd() * 0.09;
  }
  return normalizar(x, 0.45);
}
export function petardo(v = 0) {
  const rnd = azar(200 + v), x = vacio(0.9);
  sumar(x, golpe(0.5, 3000, 0.4, 'bp', 0.025, rnd), 0, 3);
  sumar(x, env(tono(0.3, 160, 45), 0.001, 0.05), 0, 1);
  sumar(x, golpe(0.7, 600, 0.5, 'pb', 0.16, rnd), 0.04, 0.6); // eco de calle
  return normalizar(x, 0.9);
}
export function traca() {
  const rnd = azar(300), x = vacio(4);
  let t = 0;
  for (let i = 0; i < 28; i++) { sumar(x, petardo(i % 4), t, 0.45 + i / 60); t += 0.14 - i * 0.003 + rnd() * 0.03; }
  sumar(x, petardo(9), t + 0.15, 1.4);
  return normalizar(x, 0.9);
}
/** Una campanada: parciales inarmónicos de campana de iglesia. */
export function campana(f = 330) {
  const x = vacio(4.5), P = [[0.5, 1, 3.2], [1, 0.8, 2], [1.19, 0.55, 1.4], [1.5, 0.35, 1], [2, 0.5, 0.8], [2.51, 0.25, 0.5], [3.01, 0.18, 0.35], [4.2, 0.1, 0.2]];
  for (const [m, a, d] of P) sumar(x, env(tono(4.5, f * m), 0.003, d), 0, a);
  sumar(x, golpe(0.06, 2500, 1, 'bp', 0.01, azar(13)), 0, 0.8);
  return normalizar(x, 0.75);
}
export function tren() {
  const rnd = azar(21), x = vacio(6);
  sumar(x, filtro(ruido(x.length, rnd), 'pb', 420, 0.7, true), 0, 1.4);
  for (let k = 0; k < 10; k++) for (const d of [0, 0.11]) // traqueteo
    sumar(x, golpe(0.09, 900, 1.2, 'bp', 0.018, rnd), k * 0.6 + d, 1.4, true);
  for (let i = 0; i < x.length; i++) x[i] += 0.12 * Math.sin(TAU * 98 * i / SR) + 0.05 * Math.sin(TAU * 1470 * i / SR);
  return normalizar(x, 0.7);
}
export function bocinaTren() {
  const x = vacio(1.6);
  for (const f of [311, 370]) sumar(x, tono(1.6, f, f, 'sierra'), 0, 0.5);
  filtro(x, 'pb', 1600);
  for (let i = 0; i < x.length; i++) x[i] *= Math.min(1, i / 900, (x.length - 1 - i) / 3000);
  return normalizar(x, 0.6);
}
/** El silbido de los del silbido: motivo propio de tres notas. */
export function silbido() {
  const x = vacio(1.2), rnd = azar(22);
  const nota = (t, d, a, b) => {
    const s = tono(d, a, b);
    for (let i = 0; i < s.length; i++) s[i] *= Math.sin(Math.PI * i / s.length) ** 0.5;
    sumar(x, s, t, 0.8);
    sumar(x, env(filtro(ruido(s.length, rnd), 'bp', (a + b) / 2, 8), 0.03, d), t, 0.25);
  };
  nota(0, 0.22, 1250, 1900); nota(0.3, 0.16, 1900, 1650); nota(0.55, 0.45, 1450, 2250);
  return normalizar(x, 0.5);
}
export function sirena() { // bucle de 2 s, dos tonos
  const x = vacio(2); let fase = 0;
  for (let i = 0; i < x.length; i++) {
    const t = i / SR, f = 660 + 210 * Math.max(-1, Math.min(1, 6 * Math.sin(Math.PI * t)));
    fase += f / SR;
    x[i] = Math.sin(TAU * fase) + 0.35 * Math.sin(TAU * 3 * fase);
  }
  // Ajuste para cerrar el ciclo en fase cero.
  const k = Math.round(fase) / fase; fase = 0;
  for (let i = 0; i < x.length; i++) {
    const t = i / SR, f = 660 + 210 * Math.max(-1, Math.min(1, 6 * Math.sin(Math.PI * t)));
    fase += f * k / SR;
    x[i] = Math.sin(TAU * fase) + 0.35 * Math.sin(TAU * 3 * fase);
  }
  return normalizar(x, 0.5);
}

// ───────── Interfaz ─────────
function melodia(notas, dur, forma = 'tri', caida = 0.1, pico = 0.5) {
  const x = vacio(dur);
  for (const [t, f, g = 1] of notas) sumar(x, env(tono(Math.min(dur - t, caida * 5), f, f, forma), 0.004, caida), t, g);
  return normalizar(x, pico);
}
export const INTERFAZ = {
  toque: () => melodia([[0, 900]], 0.09, 'sin', 0.015, 0.35),
  aviso: () => melodia([[0, 784], [0.13, 1047]], 0.55, 'tri', 0.09),
  dinero: () => melodia([[0, 1319], [0.07, 1760], [0.14, 2637, 0.6]], 0.6, 'tri', 0.1),
  mision: () => melodia([[0, 392], [0.15, 523], [0.3, 659], [0.45, 784], [0.7, 659, 0.7], [0.85, 784], [0.85, 1047], [0.85, 523]], 2, 'tri', 0.28, 0.65),
  alarma: () => melodia([[0, 740], [0, 370], [0.18, 988], [0.18, 494]], 0.9, 'sierra', 0.12, 0.45),
  megafono: () => melodia([[0, 880], [0.35, 698], [0.7, 523]], 1.8, 'tri', 0.3, 0.55), // din-don municipal
};

// ───────── Ambientes (bucles sin costura) ─────────
const lfo = (i, n, ciclos, base, prof) => base + prof * Math.sin(TAU * ciclos * i / n);
const lecho = (seg, tipo, f, q, rnd) => filtro(ruido(Math.round(seg * SR), rnd), tipo, f, q, true);
function ondular(x, ciclos, base, prof, ciclos2 = 0) {
  for (let i = 0; i < x.length; i++) x[i] *= lfo(i, x.length, ciclos, base, prof) * (ciclos2 ? lfo(i, x.length, ciclos2, 0.8, 0.2) : 1);
  return x;
}
export const AMBIENTES = {
  aire: () => normalizar(ondular(lecho(8, 'pb', 500, 0.6, azar(40)), 1, 0.7, 0.3), 0.25),
  murmullo() { // voces sin palabras: sílabas de ruido formantado
    const rnd = azar(41), x = vacio(10);
    for (let k = 0; k < 170; k++) {
      const d = 0.08 + rnd() * 0.18, f0 = 110 + rnd() * 130;
      const s = tono(d, f0, f0 * (0.85 + rnd() * 0.3), 'sierra');
      filtro(s, 'bp', 300 + rnd() * 900, 4);
      for (let i = 0; i < s.length; i++) s[i] *= Math.sin(Math.PI * i / s.length);
      sumar(x, s, rnd() * 10, 0.3 + rnd() * 0.7, true);
    }
    return normalizar(filtro(x, 'pb', 1700, 0.7, true), 0.45);
  },
  trafico: () => normalizar(ondular(lecho(10, 'pb', 320, 0.8, azar(42)), 2, 0.7, 0.3, 5), 0.55),
  camiones() {
    const x = lecho(12, 'pb', 130, 1.2, azar(43));
    for (let i = 0; i < x.length; i++) x[i] += 0.04 * Math.sin(TAU * 48 * i / SR);
    return normalizar(ondular(x, 1, 0.55, 0.45), 0.55);
  },
  viento: () => normalizar(ondular(lecho(12, 'bp', 420, 0.9, azar(44)), 2, 0.6, 0.4, 3), 0.55),
  cigarras() {
    const x = lecho(8, 'bp', 4800, 6, azar(45));
    for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] *= (0.55 + 0.45 * Math.sin(TAU * 62 * t)) * lfo(i, x.length, 3, 0.65, 0.35); }
    return normalizar(x, 0.3);
  },
  grillos() {
    const x = vacio(8), rnd = azar(46);
    for (const [f, per] of [[4100, 0.5], [4600, 0.8], [3700, 1]]) for (let t = rnd() * per; t < 7.999; t += per)
      for (let p = 0; p < 4; p++) sumar(x, env(tono(0.022, f), 0.004, 0.008), t + p * 0.028, f === 4100 ? 1 : 0.5, true);
    return normalizar(x, 0.3);
  },
  tractorLejano() {
    const m = motor('tractor'), x = vacio(8);
    for (let i = 0; i < x.length; i++) x[i] = m[i % m.length];
    filtro(x, 'pb', 280, 0.7, true);
    return normalizar(ondular(x, 1, 0.6, 0.4), 0.35);
  },
  industria() {
    const x = lecho(8, 'bp', 700, 0.7, azar(47)), rnd = azar(48);
    for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] = x[i] * 0.5 + 0.08 * Math.sin(TAU * 100 * t) + 0.04 * Math.sin(TAU * 300 * t); }
    for (let k = 0; k < 5; k++) sumar(x, env(tono(0.6, 500 + rnd() * 900), 0.001, 0.12), rnd() * 8, 0.12, true);
    return normalizar(x, 0.45);
  },
  catenaria() {
    const x = lecho(8, 'pb', 900, 0.6, azar(49));
    for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] = x[i] * 0.3 + (0.05 * Math.sin(TAU * 100 * t) + 0.02 * Math.sin(TAU * 800 * t)) * lfo(i, x.length, 2, 0.7, 0.3); }
    return normalizar(x, 0.3);
  },
  hojas: () => normalizar(ondular(lecho(10, 'pa', 2400, 0.7, azar(50)), 3, 0.55, 0.35, 7), 0.25),
  lluvia() {
    const x = lecho(8, 'pa', 900, 0.6, azar(51)), rnd = azar(52);
    for (let k = 0; k < 500; k++) sumar(x, env(tono(0.01, 1500 + rnd() * 3000), 0.0005, 0.002), rnd() * 8, 0.6, true);
    return normalizar(x, 0.45);
  },
};
// Sucesos de ambiente (se disparan sueltos y en posiciones aleatorias).
export const SUCESOS = {
  golondrina() {
    const rnd = azar(60), x = vacio(1.3);
    for (let k = 0; k < 6; k++) sumar(x, env(tono(0.09, 3200 + rnd() * 1800, 4200 + rnd() * 1500), 0.01, 0.03), k * 0.18 + rnd() * 0.06, 0.8);
    return normalizar(x, 0.35);
  },
  persiana() {
    const rnd = azar(61), x = vacio(1.5);
    for (let t = 0; t < 1.3; t += 0.035 + 0.02 * rnd()) sumar(x, golpe(0.03, 900 + rnd() * 700, 1.5, 'bp', 0.006, rnd), t, 1);
    sumar(x, golpe(0.15, 300, 1, 'pb', 0.03, rnd), 1.32, 2);
    return normalizar(x, 0.45);
  },
  pajaro() {
    const x = vacio(0.8);
    [[0, 2600, 3300], [0.14, 3300, 2500], [0.34, 2900, 3600], [0.5, 2900, 3600]].forEach(([t, a, b]) => sumar(x, env(tono(0.1, a, b), 0.01, 0.04), t, 0.8));
    return normalizar(x, 0.3);
  },
  trueno() {
    const rnd = azar(62), x = vacio(5);
    sumar(x, golpe(5, 140, 0.8, 'pb', 1.4, rnd), 0, 3);
    for (let k = 0; k < 8; k++) sumar(x, golpe(0.8, 260, 0.7, 'pb', 0.2, rnd), rnd() * 1.8, 1.5);
    return normalizar(x, 0.9);
  },
};
