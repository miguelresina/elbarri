// Música de demostración, original y sintetizada: capas adaptativas, emisoras y cuñas.
// Se sustituye por archivos reales con audio/musica/manifest.json (ver musica.js).
import { SR, azar, vacio, sumar, env, tono, filtro, ruido, normalizar } from './sintesis.js';

const TAU = Math.PI * 2;
const hz = m => 440 * 2 ** ((m - 69) / 12);
const cache = new Map();
const una = (k, fn) => cache.get(k) || (cache.set(k, fn()), cache.get(k));

const bombo = () => una('bombo', () => env(tono(0.3, 130, 42), 0.001, 0.08));
const caja = () => una('caja', () => sumar(env(filtro(ruido(0.22 * SR | 0, azar(2)), 'bp', 1900, 0.8), 0.001, 0.05).map(v => v * 1.8), env(tono(0.12, 210, 170), 0.001, 0.03), 0, 0.7));
const charles = () => una('charles', () => env(filtro(ruido(0.06 * SR | 0, azar(3)), 'pa', 7000), 0.001, 0.012));
const palma = () => una('palma', () => env(filtro(ruido(0.1 * SR | 0, azar(4)), 'bp', 1300, 1.5), 0.001, 0.02));
const bajo = (m, d) => una(`b${m},${d}`, () => env(filtro(sumar(tono(d, hz(m), hz(m), 'sierra'), tono(d, hz(m)), 0, 1), 'pb', 380, 0.9), 0.006, d * 0.7));
const piano = (m, d) => una(`p${m},${d}`, () => { // FM suave tipo piano eléctrico
  const x = vacio(d), f = hz(m);
  for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] = Math.sin(TAU * f * t + 1.4 * Math.exp(-t * 3) * Math.sin(TAU * f * t)); }
  return env(x, 0.008, d * 0.45);
});
const cuerda = (m, d) => una(`g${m},${d}`, () => { // Karplus-Strong
  const x = vacio(d), N = Math.round(SR / hz(m)), rnd = azar(m), b = Float32Array.from({ length: N }, () => rnd() * 2 - 1);
  for (let i = 0, k = 0; i < x.length; i++, k = (k + 1) % N) { x[i] = b[k]; b[k] = 0.497 * (b[k] + b[(k + 1) % N]); }
  return env(x, 0.002, d * 0.5);
});
const metal = (m, d) => una(`m${m},${d}`, () => {
  const x = filtro(sumar(tono(d, hz(m), hz(m), 'sierra'), tono(d, hz(m) * 1.006, hz(m) * 1.006, 'sierra'), 0, 1), 'pb', 2200);
  for (let i = 0; i < x.length; i++) x[i] *= Math.min(1, i / (0.035 * SR), (x.length - i) / (0.05 * SR));
  return x;
});
const sinte = (m, d) => una(`s${m},${d}`, () => {
  const x = vacio(d);
  for (const k of [0.99, 1, 1.012]) sumar(x, tono(d, hz(m) * k, hz(m) * k, 'sierra'), 0, 0.4);
  return env(filtro(x, 'pb', 3200, 1.5), 0.004, d * 0.6);
});

/** Lienzo en pulsos; todo lo que sobra vuelve al principio (bucle perfecto). */
function lienzo(bpm, compases) {
  const x = vacio(compases * 4 * 60 / bpm), seg = 60 / bpm;
  const p = (inst, pulso, g = 1) => sumar(x, inst, pulso * seg, g, true);
  return { x, p, seg, d: n => Math.round(n * seg * 100) / 100 };
}
const fin = (x, pico) => normalizar(filtro(x, 'pa', 35, 0.7, true), pico);

// ── Capas adaptativas: mismo tempo y duración para fundirlas en fase ──
const ACORDES = [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 55, 59]];
export const CAPAS = {
  calma() {
    const { x, p, d } = lienzo(90, 8), rnd = azar(100);
    for (let c = 0; c < 8; c++) {
      const a = ACORDES[c % 4];
      a.forEach((n, i) => p(piano(n, d(3)), c * 4 + i * 0.03, 0.25));
      p(bajo(a[0] - 24, d(1.5)), c * 4, 0.45);
      if (c % 2) for (let k = 0; k < 3; k++) p(piano(a[Math.floor(rnd() * 3)] + 12, d(0.75)), c * 4 + 1.5 + k * 0.75, 0.16);
    }
    return fin(x, 0.45);
  },
  tension() {
    const { x, p, d } = lienzo(90, 8);
    for (let c = 0; c < 8; c++) {
      const r = ACORDES[c % 4][0] - 24;
      for (let k = 0; k < 8; k++) p(bajo(r + (k === 7 ? 1 : 0), d(0.4)), c * 4 + k * 0.5, k % 2 ? 0.3 : 0.55);
      for (let k = 0; k < 16; k++) p(charles(), c * 4 + k * 0.25, k % 4 ? 0.18 : 0.4);
      p(piano(r + 30, d(2)), c * 4 + 2, 0.18); // tritono
    }
    return fin(x, 0.5);
  },
  persecucion() {
    const { x, p, d } = lienzo(90, 8), rnd = azar(101);
    for (let c = 0; c < 8; c++) {
      const a = ACORDES[c % 4];
      for (let k = 0; k < 8; k++) { p(bombo(), c * 4 + k * 0.5, k % 2 ? 0.55 : 0.9); p(bajo(a[0] - 24 + (k % 2) * 12, d(0.25)), c * 4 + k * 0.5 + 0.25, 0.6); }
      for (const t of [0.5, 1.5, 2.5, 3.5]) p(caja(), c * 4 + t, 0.6);
      for (let k = 0; k < 16; k++) p(sinte(a[Math.floor(rnd() * 3)] + 12, d(0.22)), c * 4 + k * 0.25, k % 3 ? 0.12 : 0.24);
    }
    return fin(x, 0.6);
  },
};

// ── Emisoras ──
export const PISTAS = {
  boombap(v = 0) { // boom bap lento con swing
    const { x, p, d } = lienzo(82, 8), rnd = azar(110 + v);
    const prog = v ? [[50, 53, 57, 60], [46, 50, 53, 57]] : [[48, 51, 55, 58], [53, 56, 60, 63]];
    for (let c = 0; c < 8; c++) {
      const a = prog[(c >> 1) % 2], b = c * 4;
      for (const t of v ? [0, 1.75, 2.25] : [0, 0.75, 2.5]) p(bombo(), b + t, 0.9);
      p(caja(), b + 1, 0.55); p(caja(), b + 3, 0.6);
      for (let k = 0; k < 8; k++) p(charles(), b + k * 0.5 + (k % 2) * 0.09, k % 2 ? 0.2 : 0.32);
      for (const t of [0, 2.5]) a.forEach(n => p(piano(n + 12, d(1.4)), b + t, 0.13));
      p(bajo(a[0] - 12, d(0.9)), b, 0.5); p(bajo(a[0] - 12, d(0.5)), b + 2.5, 0.45);
      if (c % 4 === 3) for (let k = 0; k < 3; k++) p(piano(a[Math.floor(rnd() * 4)] + 24, d(0.5)), b + 2 + k * 0.6, 0.14);
    }
    return fin(x, 0.7);
  },
  rumba(v = 0) { // ventilador de guitarra y palmas
    const { x, p, d } = lienzo(108, 8), rnd = azar(120 + v);
    const prog = v ? [[52, 56, 59, 64], [57, 60, 64, 69], [50, 53, 57, 62], [52, 56, 59, 62]] : [[50, 53, 57, 62], [55, 59, 62, 65], [48, 52, 55, 60], [57, 61, 64, 67]];
    const golpes = [[0, 1], [0.75, 0.7], [1.5, 0.9], [2, 0.5], [2.75, 0.7], [3, 1], [3.5, 0.8]];
    for (let c = 0; c < 8; c++) {
      const a = prog[c % 4], b = c * 4;
      golpes.forEach(([t, g], j) => a.forEach((n, i) => p(cuerda(n, d(0.7)), b + t + (j % 2 ? 3 - i : i) * 0.028, 0.22 * g)));
      for (const t of [0, 1.5, 3]) p(bajo(a[0] - 12, d(0.6)), b + t, 0.45);
      for (const t of [1, 1.75, 3, 3.75]) p(palma(), b + t, 0.45);
      p(bombo(), b, 0.45); p(bombo(), b + 2, 0.35);
      if (c >= 4) for (let k = 0; k < 6; k++) if (rnd() < 0.75) p(cuerda(a[Math.floor(rnd() * 4)] + 12, d(0.6)), b + k * 0.66, 0.4);
    }
    return fin(x, 0.7);
  },
  maquina(v = 0) { // electrónica noventera
    const { x, p, d } = lienzo(138, 16), rnd = azar(130 + v), r = v ? 40 : 43;
    const riff = Array.from({ length: 8 }, () => r + 24 + [0, 3, 7, 10, 12][Math.floor(rnd() * 5)]);
    for (let c = 0; c < 16; c++) {
      const b = c * 4, t = r + [0, 0, -4, -2][(c >> 1) % 4];
      for (let k = 0; k < 4; k++) {
        p(bombo(), b + k, 0.95); p(charles(), b + k + 0.5, 0.45);
        p(bajo(t - 12, d(0.4)), b + k + 0.5, 0.55);
      }
      p(caja(), b + 1, 0.35); p(caja(), b + 3, 0.35);
      if (c >= 4) for (let k = 0; k < 8; k++) if (k % 4 !== 3) p(sinte(riff[k] + (t - r), d(0.35)), b + k * 0.5, 0.18);
    }
    return fin(x, 0.7);
  },
  pasodoble(v = 0) { // banda: bajo en 1 y 3, caja en los tiempos débiles, metales
    const { x, p, d } = lienzo(116, 16), rnd = azar(140 + v);
    const prog = v ? [[55, 59, 62], [50, 54, 57], [50, 54, 60], [55, 59, 62]] : [[53, 57, 60], [48, 52, 58], [48, 52, 55], [53, 57, 60]];
    const escala = v ? [67, 69, 71, 72, 74, 76, 78, 79] : [65, 67, 69, 70, 72, 74, 76, 77];
    let n = 4;
    for (let c = 0; c < 16; c++) {
      const a = prog[c % 4], b = c * 4;
      for (const k of [0, 2]) { p(bombo(), b + k, 0.6); p(bajo(a[k ? 2 : 0] - 12, d(0.7)), b + k, 0.6); }
      for (const k of [1, 3]) { p(caja(), b + k, 0.35); a.forEach(m => p(metal(m, d(0.4)), b + k, 0.09)); }
      p(caja(), b + 3.5, 0.2); p(caja(), b + 3.75, 0.2);
      for (let k = 0; k < 4;) {
        const dur = rnd() < 0.3 ? 1 : 0.5;
        n = Math.max(0, Math.min(7, n + Math.floor(rnd() * 5) - 2));
        if (c % 4 === 3 && k >= 2) { p(metal(a[0] + 12, d(1.8)), b + 2, 0.22); break; }
        p(metal(escala[n], d(dur * 0.85)), b + k, 0.2);
        k += dur;
      }
    }
    return fin(x, 0.7);
  },
};

export const EMISORAS = [
  { id: 'boombap', nombre: 'Ràdio Mala Collita 88.1', pista: 'boombap' },
  { id: 'rumba', nombre: 'La Rumbera del Penedès 94.3', pista: 'rumba' },
  { id: 'maquina', nombre: 'Màquina Pelà 99.9', pista: 'maquina' },
  { id: 'municipal', nombre: 'Ona Municipal 107.2', pista: 'pasodoble' },
];

/** Cuña instrumental de una emisora (identificativo de ~3 s). */
export function cuna(i) {
  const x = vacio(3), rnd = azar(150 + i);
  const inst = [piano, cuerda, sinte, metal][i];
  [0, 4, 7, 12, 7, 12].forEach((s, k) => sumar(x, inst(62 + i * 2 + s, 0.5), 0.15 + k * 0.2 + (k > 3 ? 0.2 : 0), 0.35));
  sumar(x, env(filtro(ruido(SR, rnd), 'bp', 2000, 0.8), 0.5, 0.15), 0, 0.3); // barrido de dial
  sumar(x, bombo(), 1.75, 0.8);
  return normalizar(x, 0.65);
}
