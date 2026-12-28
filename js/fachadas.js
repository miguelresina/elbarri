// Dibuja las fachadas descritas en data/fachadas.json sobre el mismo atlas.
// Los vanos son paños superpuestos al muro, teñidos con los colores de cada edificio.
import { tono, gris } from './geom.js';
import { CAPA, FACHADAS } from './texturas.js';
import { calidad } from './carga/perfiles.js';

const MATERIAL = {
  liso: 'f_liso', viejo: 'f_viejo', piedra: 'f_piedra', mamposteria: 'f_mamp', ladrillo: 'f_ladrillo',
  rayado: 'f_rayado', esgrafiado: 'f_esgrafiado', azulejo: 'f_azulejo',
};
const BASE = {
  revoco: '#ddd0b4', carpinteria: '#6b4a32', recerco: '#e6dcc6', material: 'liso', zocalo: '#a99a82',
  baja: ['puerta', 'reja'], pisos: ['balcon:2', 'ventana:2'], remate: 'teja', baranda: 'forja', persianas: 'enrollable',
};

/** Color y capa del muro para los paños sin vanos y las cubiertas. */
export function estiloFicha(f) {
  const revoco = f.revoco || BASE.revoco;
  return { capa: CAPA[MATERIAL[f.material] || 'f_liso'], col: tono(revoco), colBajo: tono(revoco, 0.82), carp: f.carpinteria || BASE.carpinteria };
}

/** «balcon:3» -> ['balcon','balcon','balcon']; una lista se deja como está. */
function vanos(v) {
  if (Array.isArray(v)) return { lista: v, corrido: false };
  const [tipo, n = 1] = String(v).split(':');
  return { lista: Array(+n).fill(tipo === 'corrido' ? 'balcon' : tipo), corrido: tipo === 'corrido' };
}

/** Utilidades para colocar cosas sobre el plano de una pieza: s sobre la fachada, f hacia fuera. */
function plano(pz) {
  const ux = (pz.b[0] - pz.a[0]) / (pz.sb - pz.sa), uy = (pz.b[1] - pz.a[1]) / (pz.sb - pz.sa);
  const P = (s, f = 0) => [pz.a[0] + ux * (s - pz.sa) + pz.nx * f, pz.a[1] + uy * (s - pz.sa) + pz.ny * f];
  return { P, ang: Math.atan2(uy, ux) };
}

function pano(m, P, s0, s1, z0, z1, capa, col, f = 0.03, u = 1) {
  m.pared(P(s0, f), P(s1, f), z0, z1, capa, u, col);
}

/** Losa horizontal entre los salientes 0 y vuelo, con sus tres cantos. */
function losa(m, P, s0, s1, vuelo, z0, z1, col) {
  const a = P(s0, 0), A = P(s0, vuelo), B = P(s1, vuelo), b = P(s1, 0), c = CAPA.liso;
  m.pared(A, B, z0, z1, c, 1, col);
  // Los cantos laterales de las molduras finas (hasta 15 cm de vuelo) no se dibujan: no se aprecian y son casi la mitad de sus triángulos.
  if (vuelo > 0.15) {
    m.pared(a, A, z0, z1, c, 1, col);
    m.pared(B, b, z0, z1, c, 1, col);
  }
  m.plano4([a[0], a[1], z1], [A[0], A[1], z1], [B[0], B[1], z1], [b[0], b[1], z1], c, 1, col);
  m.plano4([a[0], a[1], z0], [b[0], b[1], z0], [B[0], B[1], z0], [A[0], A[1], z0], c, 1, [col[0] * 0.55, col[1] * 0.55, col[2] * 0.55]);
}

/** Balcón: losa y barandilla. */
function balcon(det, P, s0, s1, z, spec, vuelo = 0.55) {
  const curvo = spec.baranda === 'curvo';
  const losaCol = tono(spec.losa || (curvo ? '#efebe2' : '#cfc3a8'));
  losa(det, P, s0, s1, vuelo, z - (curvo ? 0.28 : 0.13), z, losaCol);
  const capa = spec.baranda === 'orla' ? CAPA.v_orla : spec.baranda === 'balaustre' ? CAPA.v_balaustre : CAPA.forja;
  const col = spec.baranda === 'balaustre' ? tono(spec.recerco || BASE.recerco) : gris(1);
  const reps = Math.max(1, Math.round((s1 - s0) / (capa === CAPA.v_balaustre ? 1 : 1.1)));
  det.pared(P(s0, vuelo - 0.02), P(s1, vuelo - 0.02), z, z + 0.95, capa, reps, col);
  det.pared(P(s0, 0), P(s0, vuelo), z, z + 0.95, capa, 0.5, col);
  det.pared(P(s1, vuelo), P(s1, 0), z, z + 0.95, capa, 0.5, col);
  // Jardinera de geranios en algunos balcones (2 triángulos; solo si el perfil lleva adornos).
  const centro = (s0 + s1) * 0.5;
  if (FACHADAS && calidad.perfil.adornos && s1 - s0 > 1.05 && Math.sin(P(centro, 0)[0] * 19 + z * 2) > 0.03)
    det.pared(P(centro - 0.46, vuelo + 0.035), P(centro + 0.46, vuelo + 0.035), z + 0.51, z + 1.24, CAPA.geranios);
  if (curvo) det.pared(P(s0, vuelo + 0.02), P(s1, vuelo + 0.02), z + 0.02, z + 0.35, CAPA.liso, 1, losaCol);
}

/** Recerco de piedra o yeso alrededor de un hueco. */
function recerco(m, det, P, s0, s1, z0, z1, spec, arco = false) {
  const c = tono(spec.recerco || BASE.recerco);
  pano(m, P, s0 - 0.14, s1 + 0.14, z0, z1 + (arco ? 0.18 : 0.14), arco ? CAPA.v_arco : CAPA.f_liso, c, 0.025);
  if (!arco) losa(det, P, s0 - 0.2, s1 + 0.2, 0.13, z1 + 0.14, z1 + 0.24, c);
}

/** Un hueco de piso: puerta de balcón o ventana, con persianas. */
function hueco(m, det, P, s, ancho, z0, z1, spec, puertaBalcon, azar, arco = false) {
  const s0 = s - ancho / 2, s1 = s + ancho / 2, h = z1 - z0;
  const carp = tono(spec.carpinteria || BASE.carpinteria);
  recerco(m, det, P, s0, s1, z0, z1, spec, arco);
  if (arco) { pano(m, P, s0, s1, z0, z1, CAPA.v_arco_vidrio, gris(1), 0.045); return; }
  pano(m, P, s0, s1, z0, z1, CAPA.v_vidrio, gris(1), 0.045);
  if (puertaBalcon) pano(m, P, s0, s1, z0, z1, CAPA.v_hojas, carp, 0.06);
  if (spec.persianas === 'mallorquina') {
    if (azar < 0.45) pano(m, P, s0, s1, z0, z1, CAPA.v_mallorquina, carp, 0.08);
    else if (FACHADAS) {
      // Contraventanas entreabiertas, en ángulo con la fachada (antes, planas contra el muro). Mismas caras.
      m.pared(P(s0 - ancho * 0.33, 0.28), P(s0, 0.09), z0, z1, CAPA.v_persiana, 1, carp);
      m.pared(P(s1, 0.09), P(s1 + ancho * 0.33, 0.28), z0, z1, CAPA.v_persiana, 1, carp);
    } else {
      pano(m, P, s0 - ancho * 0.36, s0, z0, z1, CAPA.v_persiana, carp, 0.09);
      pano(m, P, s1, s1 + ancho * 0.36, z0, z1, CAPA.v_persiana, carp, 0.09);
    }
  } else if (spec.persianas !== 'no') {
    const baja = 0.25 + azar * 0.55;
    pano(m, P, s0, s1, z1 - h * baja, z1, CAPA.v_persiana, tono(spec.persiana || spec.carpinteria || BASE.carpinteria), 0.085);
  }
  if (!puertaBalcon) losa(det, P, s0 - 0.12, s1 + 0.12, 0.14, z0 - 0.09, z0, tono(spec.recerco || BASE.recerco));
}

/** Mirador o tribuna acristalada que sobresale. */
function galeria(m, det, P, s0, s1, z0, z1, spec) {
  const v = 0.6, madera = tono(spec.galeria || spec.carpinteria || '#3f6b52'), piedra = tono(spec.recerco || BASE.recerco);
  losa(det, P, s0 - 0.08, s1 + 0.08, v + 0.08, z0 - 0.14, z0 + 0.06, piedra);
  losa(det, P, s0 - 0.08, s1 + 0.08, v + 0.08, z1 - 0.06, z1 + 0.14, piedra);
  const caras = [[P(s0, 0), P(s0, v), 1], [P(s0, v), P(s1, v), Math.max(1, Math.round((s1 - s0) / 0.85))], [P(s1, v), P(s1, 0), 1]];
  for (const [a, b, n] of caras) {
    det.pared(a, b, z0 + 0.06, z1 - 0.06, CAPA.v_vidrio, n, gris(1));
    // Carpintería por delante, desplazada hacia fuera.
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ox = (b[1] - a[1]) / l * 0.025, oy = -(b[0] - a[0]) / l * 0.025;
    det.pared([a[0] + ox, a[1] + oy], [b[0] + ox, b[1] + oy], z0 + 0.06, z1 - 0.06, CAPA.v_hojas, n, madera);
  }
}

/** Planta baja: un vano de un tipo dado centrado en s. */
function bajo(m, det, P, s, w, z, alto, tipo, spec, azar) {
  const c = tono(spec.recerco || BASE.recerco), carp = tono(spec.carpinteria || BASE.carpinteria);
  const caja = (ancho, h) => [s - Math.min(ancho, w - 0.2) / 2, s + Math.min(ancho, w - 0.2) / 2, z, z + Math.min(h, alto - 0.2)];
  if (tipo === 'nada') return;
  if (tipo === 'portal') { // gran arco de piedra con puerta de madera
    const [a, b, z0, z1] = caja(2.3, 3.0);
    pano(m, P, a - 0.28, b + 0.28, z0, z1 + 0.22, CAPA.v_arco, c, 0.03);
    pano(m, P, a, b, z0, z1 - 0.05, CAPA.v_puerta_arco, carp, 0.055);
  } else if (tipo === 'arco') { // arco acristalado o de comercio
    const [a, b, z0, z1] = caja(2.5, 3.0);
    pano(m, P, a - 0.22, b + 0.22, z0, z1 + 0.18, CAPA.v_arco, c, 0.03);
    pano(m, P, a, b, z0, z1, CAPA.v_arco_vidrio, gris(1), 0.055);
  } else if (tipo === 'arcoreja') {
    const [a, b, z0, z1] = caja(2.4, 2.9);
    pano(m, P, a - 0.22, b + 0.22, z0, z1 + 0.18, CAPA.v_arco, c, 0.03);
    pano(m, P, a, b, z0, z1, CAPA.v_arco_vidrio, gris(0.7), 0.05);
    pano(m, P, a, b, z0, z1 * 0.3 + z0 * 0.7, CAPA.v_enrejado, gris(0.8), 0.07);
  } else if (tipo === 'puerta') {
    const [a, b, z0, z1] = caja(1.3, 2.5);
    recerco(m, det, P, a, b, z0, z1, spec);
    pano(m, P, a, b, z0, z1, CAPA.v_puerta, carp, 0.055);
  } else if (tipo === 'garaje') {
    const [a, b, z0, z1] = caja(2.7, 2.6);
    recerco(m, det, P, a, b, z0, z1, spec);
    pano(m, P, a, b, z0, z1, CAPA.v_metal, tono(spec.garaje || '#d8d4ca'), 0.055);
  } else if (tipo === 'persiana') { // comercio con la persiana bajada
    const [a, b, z0, z1] = caja(3.0, 2.55);
    pano(m, P, a - 0.1, b + 0.1, z0, z1 + 0.1, CAPA.liso, gris(0.18), 0.025);
    pano(m, P, a, b, z0, z1, CAPA.v_metal, tono(spec.persianaBaja || '#c9ccce'), 0.055);
  } else if (tipo === 'cancela') { // persiana de tijera
    const [a, b, z0, z1] = caja(2.6, 2.7);
    pano(m, P, a, b, z0, z1, CAPA.v_escaparate, gris(0.6), 0.04);
    pano(m, P, a, b, z0, z1, CAPA.v_enrejado, gris(1), 0.065);
  } else if (tipo === 'escaparate') {
    const [a, b, z0, z1] = caja(2.9, 2.6);
    pano(m, P, a - 0.1, b + 0.1, z0, z1 + 0.1, CAPA.liso, carp, 0.025);
    pano(m, P, a, b, z0, z1, CAPA.v_escaparate, gris(1), 0.05);
    // Toldo de lona rayada sobre el escaparate si la ficha no trae ya toldo ni rótulo (6 triángulos; solo con adornos).
    if (FACHADAS && calidad.perfil.adornos && !spec.toldo && !spec.rotulo && z1 - z0 > 2.42) {
      const A = P(a, 0.075), B = P(b, 0.075), C = P(b, 0.91), D = P(a, 0.91), h = z1 + 0.13, t = z1 - 0.24;
      const uv = [[0, 0], [0, 1], [1, 1], [1, 0]];
      det.quad([...A, h], [...D, t], [...C, t], [...B, h], CAPA.lona, ...uv);
      det.quad([...B, h], [...C, t], [...D, t], [...A, h], CAPA.lona, ...uv);
      det.pared(D, C, t - 0.19, t, CAPA.volante);
    }
  } else { // ventana con reja
    const [a, b] = caja(1.2, 2);
    const z0 = z + 0.95, z1 = z + Math.min(2.45, alto - 0.3);
    recerco(m, det, P, a, b, z0, z1, spec);
    pano(m, P, a, b, z0, z1, CAPA.v_vidrio, gris(1), 0.045);
    if (tipo === 'reja') pano(det, P, a - 0.05, b + 0.05, z0 - 0.05, z1 + 0.05, CAPA.v_reja, gris(1), 0.12);
  }
}

/** Alturas de las plantas: el bajo algo más alto y el desván más bajo. */
function alturas(suelo, top, pisos, n) {
  const pesos = [1.12];
  for (let i = 0; i < n - 1; i++) {
    const v = vanos(pisos[Math.min(i, pisos.length - 1)] || 'nada').lista;
    pesos.push(v.every(t => t === 'ventanuco' || t === 'ojo') ? 0.55 : 1);
  }
  const libre = top - suelo - 0.25, total = pesos.reduce((a, b) => a + b, 0);
  const z = [suelo];
  for (const p of pesos) z.push(z[z.length - 1] + libre * p / total);
  return z;
}

export function construirCara(m, det, p, pz, terreno) {
  const tramo = pz.cara, spec = { ...BASE, ...tramo.spec };
  const { P, ang } = plano(pz);
  const top = p.base + p.alero;
  const za = terreno.alturaEn(pz.a[0], pz.a[1]), zb = terreno.alturaEn(pz.b[0], pz.b[1]);
  const suelo = Math.max(p.base, Math.min((za + zb) / 2, p.base + 1.6));
  const capa = CAPA[MATERIAL[spec.material] || 'f_liso'];
  const col = tono(spec.revoco);
  const colBajo = tono(spec.bajoRevoco || spec.revoco, spec.bajoRevoco ? 1 : 0.9);
  const capaBaja = CAPA[MATERIAL[spec.bajoMaterial || spec.material] || 'f_liso'];
  const l = Math.hypot(pz.b[0] - pz.a[0], pz.b[1] - pz.a[1]);
  const plantas = Math.max(1, Math.min(spec.plantas || p.plantasFicha || p.plantas, Math.floor((top - suelo) / 1.9)));
  const z = alturas(suelo, top, spec.pisos, plantas);
  const hondo = pz.soportal || 0;

  // Zócalo enterrado y muros.
  m.pared(pz.a, pz.b, p.base - 1.2, suelo, CAPA.mamposteria, l / 3, gris(0.85), 0, (suelo - p.base + 1.2) / 3);
  const paño = (A, B, z0, z1, cp, c, c2 = c) => m.pared(A, B, z0, z1, cp, l / 3, c, 1 - (z1 - z0) / 3, 1, c2);
  const Pf = hondo ? (s, f = 0) => P(s, f - hondo) : P; // plano de la planta baja
  paño(Pf(pz.sa), Pf(pz.sb), suelo, z[1], capaBaja, colBajo, [colBajo[0] * 0.85, colBajo[1] * 0.85, colBajo[2] * 0.85]);
  if (z.length > 2 || z[1] < top) paño(pz.a, pz.b, z[1], top, capa, col);
  if (spec.zocalo !== 'no' && !hondo) pano(m, P, pz.sa, pz.sb, suelo, suelo + 0.55, CAPA.f_piedra, tono(spec.zocalo), 0.02, l / 2);

  // Vanos repartidos a lo ancho del tramo; cada pieza dibuja los que caen en ella.
  const mio = s => s >= pz.sa - 1e-6 && s < pz.sb - 1e-6 || (s >= pz.sb - 1e-6 && pz.sb >= tramo.s1 - 0.05 && s <= pz.sb + 0.6)
    || (s < pz.sa && pz.sa <= tramo.s0 + 0.05 && s >= pz.sa - 0.6);
  const L = tramo.s1 - tramo.s0;
  let semilla = (p.semilla % 97) / 97;
  const azar = () => (semilla = (semilla * 9.73 + 0.271) % 1);

  const baja = vanos(spec.baja).lista;
  baja.forEach((t, i) => {
    const w = L / baja.length, s = tramo.s0 + w * (i + 0.5), r = azar();
    if (mio(s)) bajo(m, det, Pf, s, w, suelo, z[1] - suelo, t, spec, r);
  });

  for (let piso = 1; piso < z.length - 1; piso++) {
    const { lista, corrido } = vanos(spec.pisos[Math.min(piso - 1, spec.pisos.length - 1)] || 'nada');
    const z0 = z[piso], z1 = z[piso + 1], h = z1 - z0, w = L / lista.length;
    lista.forEach((t, i) => {
      const s = tramo.s0 + w * (i + 0.5), r = azar();
      if (!mio(s) || t === 'nada') return;
      const ancho = Math.min(w * 0.62, spec.anchoVano || 1.25);
      if (t === 'balcon' || t === 'balconcillo' || t === 'balconarco') {
        const arco = t === 'balconarco';
        hueco(m, det, P, s, ancho, z0 + 0.12, z0 + Math.min(h - 0.3, 2.5), spec, true, r, arco);
        if (!corrido) balcon(det, P, s - Math.min(w - 0.2, ancho + 0.75) / 2, s + Math.min(w - 0.2, ancho + 0.75) / 2, z0 + 0.12, spec, t === 'balconcillo' ? 0.18 : 0.55);
      } else if (t === 'ventana') hueco(m, det, P, s, Math.min(ancho, 1.15), z0 + 0.95, z0 + Math.min(h - 0.3, 2.45), spec, false, r);
      else if (t === 'arco') hueco(m, det, P, s, ancho, z0 + 0.55, z0 + Math.min(h - 0.25, 2.55), spec, false, r, true);
      else if (t === 'galeria') galeria(m, det, P, s - Math.min(w - 0.25, 2.6) / 2, s + Math.min(w - 0.25, 2.6) / 2, z0 + 0.1, z1 - 0.12, spec);
      else if (t === 'arqueria') { // galería de desván con arquillos
        pano(m, P, s - w / 2, s + w / 2, z0 + 0.15, z1 - 0.1, CAPA.v_soportal, tono(spec.recerco), 0.05);
        pano(m, P, s - w / 2 + 0.05, s + w / 2 - 0.05, z0 + 0.15, z1 - 0.3, CAPA.liso, gris(0.12), 0.035);
      } else if (t === 'ventanuco') {
        const a = Math.min(0.75, w * 0.5), y = z0 + h * 0.28;
        recerco(m, det, P, s - a / 2, s + a / 2, y, y + Math.min(0.75, h * 0.5), spec);
        pano(m, P, s - a / 2, s + a / 2, y, y + Math.min(0.75, h * 0.5), CAPA.v_vidrio, gris(1), 0.05);
      } else if (t === 'ojo') {
        const r2 = Math.min(0.5, h * 0.3);
        pano(m, P, s - r2, s + r2, z0 + h / 2 - r2, z0 + h / 2 + r2, CAPA.v_ojo, gris(1), 0.05);
      }
    });
    if (corrido) {
      const s0 = Math.max(pz.sa, tramo.s0 + 0.25), s1 = Math.min(pz.sb, tramo.s1 - 0.25);
      if (s1 - s0 > 0.6) balcon(det, P, s0, s1, z0 + 0.12, spec, 0.65);
    }
    if (spec.impostas !== false) losa(det, P, pz.sa, pz.sb, 0.08, z0 - 0.08, z0 + 0.06, tono(spec.recerco, 0.92));
  }

  if (hondo) soportal(m, det, P, pz, suelo, z[1], spec);

  // Coronación.
  const piedra = tono(spec.cornisa || spec.recerco);
  if (spec.remate === 'teja') {
    losa(det, P, pz.sa, pz.sb, 0.45, top - 0.05, top + 0.06, tono('#8d5a42'));
    losa(det, P, pz.sa, pz.sb, 0.18, top - 0.24, top - 0.05, piedra);
  } else {
    losa(det, P, pz.sa, pz.sb, 0.34, top - 0.2, top + 0.08, piedra);
    if (spec.remate === 'balaustrada') {
      det.pared(P(pz.sa, 0.18), P(pz.sb, 0.18), top + 0.08, top + 0.95, CAPA.v_balaustre, Math.max(1, Math.round(l)), piedra);
      det.pared(P(pz.sb, 0.12), P(pz.sa, 0.12), top + 0.08, top + 0.95, CAPA.v_balaustre, Math.max(1, Math.round(l)), piedra);
    }
  }
  if (spec.remate === 'fronton') {
    const c = (tramo.s0 + tramo.s1) / 2;
    if (mio(c)) {
      const a = Math.min(L * 0.7, 3.6);
      pano(m, P, c - a / 2, c + a / 2, top - 0.1, top + 1.35, CAPA.v_arco, col, 0.1);
      det.pared(P(c + a / 2, 0.08), P(c - a / 2, 0.08), top - 0.1, top + 1.35, CAPA.v_arco, 1, col);
      pano(det, P, c - 0.45, c + 0.45, top + 0.2, top + 1.05, CAPA.v_ojo, gris(1), 0.13);
    }
  }

  // Detalles.
  const centro = (tramo.s0 + tramo.s1) / 2;
  if (spec.rotulo) {
    const a = Math.min(L - 0.4, spec.rotulo.ancho || 3.2), c = tramo.s0 + L * (spec.rotulo.pos ?? 0.5);
    if (mio(c)) pano(det, Pf, c - a / 2, c + a / 2, z[1] - 0.66, z[1] - 0.1, CAPA['rot:' + spec.rotulo.texto] ?? CAPA.liso, gris(1), 0.16);
  }
  if (spec.toldo) {
    const a = Math.min(L - 0.6, 4), s0 = Math.max(pz.sa, centro - a / 2), s1 = Math.min(pz.sb, centro + a / 2), y = z[1] - 0.45;
    if (s1 - s0 > 0.5) {
      const A = P(s0, 0), B = P(s1, 0), C = P(s0, 1), D = P(s1, 1), c = tono(spec.toldo);
      det.plano4([A[0], A[1], y + 0.45], [C[0], C[1], y], [D[0], D[1], y], [B[0], B[1], y + 0.45], CAPA.liso, 1, c);
      det.plano4([A[0], A[1], y + 0.45], [B[0], B[1], y + 0.45], [D[0], D[1], y], [C[0], C[1], y], CAPA.liso, 1, gris(0.25));
      det.pared(C, D, y - 0.2, y, CAPA.liso, 1, c);
    }
  }
  if (spec.banderas && z.length > 2) {
    spec.banderas.forEach((color, i) => {
      const s = tramo.s0 + L * (i + 0.6) / (spec.banderas.length + 0.4);
      if (mio(s)) det.pared(P(s - 0.38, 0.62), P(s + 0.38, 0.62), z[1] + 0.25, z[1] + 0.95, CAPA.liso, 1, tono(color));
    });
  }
  if (spec.escudo && mio(centro) && z.length > 3) { // escudo de piedra sobre el balcón principal
    pano(det, P, centro - 0.32, centro + 0.32, z[2] + 0.45, z[2] + 1.25, CAPA.v_arco, tono('#b3a283'), 0.12);
    losa(det, P, centro - 0.42, centro + 0.42, 0.16, z[2] + 0.35, z[2] + 0.45, tono('#cdbc98'));
  }
  if (spec.placa && mio(tramo.s0 + 0.45)) pano(det, P, tramo.s0 + 0.2, tramo.s0 + 0.62, suelo + 2.3, suelo + 2.65, CAPA.liso, tono('#f1ece0'), 0.09);
  if (spec.bajante && pz.sb >= tramo.s1 - 0.05) {
    const q = P(pz.sb - 0.18, 0.1);
    det.bloque(q[0], q[1], 0.11, 0.11, suelo, top - 0.25, '#77726a', ang);
  }
  if (spec.farol && mio(tramo.s0 + 0.3)) {
    const q = P(tramo.s0 + 0.3, 0.62), y = z[1] + 0.2;
    losa(det, P, tramo.s0 + 0.27, tramo.s0 + 0.33, 0.55, y + 0.42, y + 0.47, tono('#2f2b28'));
    det.bloque(q[0], q[1], 0.28, 0.28, y, y + 0.42, '#3a342c', ang);
    det.bloque(q[0], q[1], 0.18, 0.18, y + 0.04, y + 0.34, '#d9cfa8', ang);
  }
  if (spec.cartel && mio(tramo.s0 + L * 0.8)) { // cartel luminoso en bandera
    const s = tramo.s0 + L * 0.8, c = tono(spec.cartel);
    det.pared(P(s, 0.1), P(s, 0.85), z[1] + 0.15, z[1] + 0.75, CAPA.liso, 1, c);
    det.pared(P(s, 0.85), P(s, 0.1), z[1] + 0.15, z[1] + 0.75, CAPA.liso, 1, c);
  }
}

/** Arcos sobre columnas, techo de vigas y laterales. El muro del fondo ya está puesto. */
function soportal(m, det, P, pz, suelo, z1, spec) {
  const d = pz.soportal, l = pz.sb - pz.sa, n = Math.max(1, Math.round(l / 2.9)), piedra = tono(spec.arcos || '#cbbd9f');
  const techo = z1 - 0.12;
  for (let k = 0; k < n; k++) {
    const s0 = pz.sa + l * k / n, s1 = pz.sa + l * (k + 1) / n;
    pano(m, P, s0, s1, suelo, z1, CAPA.v_soportal, piedra, 0.02);
    m.pared(P(s1, -0.3), P(s0, -0.3), suelo, z1, CAPA.v_soportal, 1, [piedra[0] * 0.6, piedra[1] * 0.6, piedra[2] * 0.6]);
  }
  const a = P(pz.sa, 0), b = P(pz.sb, 0), A = P(pz.sa, -d), B = P(pz.sb, -d);
  m.plano4([a[0], a[1], techo], [A[0], A[1], techo], [B[0], B[1], techo], [b[0], b[1], techo], CAPA.liso, 1, tono('#8a735a'));
  const lado = tono(spec.bajoRevoco || spec.revoco, 0.7);
  if (pz.cierraA) m.pared(P(pz.sa, -0.3), A, suelo, z1, CAPA.f_liso, d / 3, lado);
  if (pz.cierraB) m.pared(B, P(pz.sb, -0.3), suelo, z1, CAPA.f_liso, d / 3, lado);
  for (let s = pz.sa + 0.4; s < pz.sb; s += 0.9) viga(det, P, s, d, techo);
  for (let k = 0; k <= n; k++) {
    const s = pz.sa + l * k / n, q = P(s, -0.22), alto = suelo + (z1 - suelo) * 0.56;
    det.tambor(q[0], q[1], 0.19, suelo, alto, 8, CAPA.f_liso, { col: piedra, sinTapa: true });
    det.bloque(q[0], q[1], 0.5, 0.5, suelo, suelo + 0.25, '#a89a80');
    det.bloque(q[0], q[1], 0.52, 0.52, alto, alto + 0.22, '#cdbfa0');
  }
}

function viga(det, P, s, d, z) {
  det.pared(P(s, -0.3), P(s, -d), z - 0.16, z, CAPA.liso, 1, tono('#4a3526'));
  det.pared(P(s, -d), P(s, -0.3), z - 0.16, z, CAPA.liso, 1, tono('#4a3526'));
}

/** Muros que no son la fachada descrita: mismo color y algunas ventanas si dan a la calle. */
export function muroLiso(m, det, p, mu, suelo, ficha, calle) {
  const { a, b, nx, ny } = mu;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), top = p.base + p.alero;
  m.pared(a, b, suelo, top, ficha.capa, l / 3, ficha.col, 1 - (top - suelo) / 3, 1, ficha.colBajo);
  if (!calle || l < 2.2) return;
  const pz = { a, b, nx, ny, sa: 0, sb: l };
  const { P } = plano(pz);
  const n = Math.max(1, Math.floor(l / 3.6)), spec = { ...BASE, carpinteria: ficha.carp };
  let r = (p.semilla % 89) / 89;
  for (let z = suelo + 3.1; z + 2.3 < top; z += 3)
    for (let k = 0; k < n; k++) {
      r = (r * 7.31 + 0.17) % 1;
      if (r < 0.65) hueco(m, det, P, l * (k + 0.5) / n, 0.95, z + 0.8, z + 2.2, spec, false, r);
    }
}
