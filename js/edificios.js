// Edificios: fachadas por planta y tramo, cubiertas de teja, azoteas y detalles con relieve.
import * as THREE from '../vendor/three.module.js';
import { gris, tono, rect } from './geom.js';
import { CAPA, COLORES_CASCO, FACHADAS } from './texturas.js';
import { calidad } from './carga/perfiles.js';
import { ALTO_PLANTA } from './mapa.js';
import { azar, areaConSigno } from './geo.js';
import { construirCara, muroLiso, estiloFicha } from './fachadas.js';
import { SUMIDERO } from './carga/malla.js';

const MODULO = 3.2; // ancho de un tramo de fachada

function estiloFachada(p) {
  const rnd = azar(p.semilla);
  let i = Math.floor(rnd() * COLORES_CASCO.length);
  if (p.marca === 'estacion') i = 0;
  return {
    casco: i,
    ensanche: Math.floor(rnd() * 3),
    tinte: 0.9 + rnd() * 0.18,
    teja: rnd() > 0.5 ? CAPA.teja : CAPA.teja2,
    balcones: rnd(),
    comercio: rnd() < 0.28,
  };
}

/** Capa para un tramo (planta, columna) de una fachada. */
function capaTramo(p, e, planta, col, n, calle, rnd, puertaEn) {
  const baja = planta === 0;
  switch (p.marca || p.estilo) {
    case 'hospital': return baja ? CAPA.hosp_bajo : CAPA.hosp_piso;
    case 'bellesguard': return baja ? CAPA.bell_bajo : CAPA.bell_piso;
    case 'giralda': return baja ? CAPA.gir_base_bajo : CAPA.gir_base_piso;
    case 'ayto': return calle ? (baja ? CAPA.ayto_bajo : CAPA.ayto_piso) : CAPA.c0_liso;
    case 'voltes': if (baja && calle) return CAPA.voltes; break;
  }
  if (p.estilo === 'nave') {
    if (!baja) return planta === 1 && calle && col === Math.floor(n / 2) && n > 2 ? CAPA['n_rotulo' + p.semilla % 3] : CAPA.n_alto;
    return calle && col % 4 === 1 ? CAPA.n_porton : CAPA.n_muro;
  }
  if (p.estilo === 'adosada') {
    if (baja) return calle || col % 2 ? CAPA.a_bajo : CAPA.a_liso;
    return calle || col % 2 ? CAPA.a_piso : CAPA.a_liso;
  }
  if (p.estilo === 'ensanche') {
    const k = 'e' + e.ensanche;
    if (baja) return calle ? CAPA[k + '_bajo'] : CAPA[k + '_liso'];
    if (!calle) return rnd() < 0.55 ? CAPA[k + '_piso'] : CAPA[k + '_liso'];
    return rnd() < 0.3 ? CAPA[k + '_toldo'] : CAPA[k + '_piso'];
  }
  const k = 'c' + e.casco;
  if (baja) {
    if (!calle) return rnd() < 0.35 ? CAPA[k + '_reja'] : CAPA[k + '_liso'];
    if (col === puertaEn) return CAPA[k + '_puerta'];
    return e.comercio ? CAPA[k + '_comercio'] : CAPA[k + '_reja'];
  }
  if (!calle) return rnd() < 0.45 ? CAPA[k + '_ventana'] : CAPA[k + '_liso'];
  return rnd() < e.balcones * 0.7 + 0.2 ? CAPA[k + '_balcon'] : CAPA[k + '_ventana'];
}

const CASCO_BALCON = new Set(COLORES_CASCO.map((_, i) => CAPA['c' + i + '_balcon']));

/** Balcón con losa y barandilla de forja delante del tramo [a, b]. */
function balcon(det, a, ux, uy, nx, ny, s, ancho, z) {
  const P = (u, v) => [a[0] + ux * u + nx * v, a[1] + uy * u + ny * v];
  const i = s - ancho / 2, f = s + ancho / 2, S = 0.55;
  const piedra = tono('#cfc2a6');
  const q = [P(i, 0), P(i, S), P(f, S), P(f, 0)];
  det.pared(q[1], q[2], z - 0.14, z, CAPA.liso, 1, piedra);
  det.pared(q[0], q[1], z - 0.14, z, CAPA.liso, 1, piedra);
  det.pared(q[2], q[3], z - 0.14, z, CAPA.liso, 1, piedra);
  det.plano4([q[0][0], q[0][1], z - 0.14], [q[3][0], q[3][1], z - 0.14], [q[2][0], q[2][1], z - 0.14], [q[1][0], q[1][1], z - 0.14], CAPA.liso, 1, tono('#8d826e'));
  det.plano4([q[0][0], q[0][1], z], [q[1][0], q[1][1], z], [q[2][0], q[2][1], z], [q[3][0], q[3][1], z], CAPA.liso, 1, piedra);
  det.pared(q[1], q[2], z, z + 0.95, CAPA.forja, Math.max(1, Math.round(ancho / 1.1)));
  // Jardinera de geranios colgada de la barandilla en algunos balcones (2 triángulos; solo si el perfil lleva adornos).
  if (FACHADAS && calidad.perfil.adornos && ancho > 1.1 && Math.sin(a[0] + s * 4 + z) > 0.42)
    det.pared(P(s - 0.41, S + 0.025), P(s + 0.41, S + 0.025), z + 0.57, z + 1.22, CAPA.geranios);
  det.pared(q[0], q[1], z, z + 0.95, CAPA.forja, 0.5);
  det.pared(q[2], q[3], z, z + 0.95, CAPA.forja, 0.5);
}

/** Banda horizontal que sobresale (alero, cornisa, peto). */
function banda(det, a, b, nx, ny, vuelo, z0, z1, col, capa = CAPA.liso) {
  const A = [a[0] + nx * vuelo, a[1] + ny * vuelo], B = [b[0] + nx * vuelo, b[1] + ny * vuelo];
  det.pared(A, B, z0, z1, capa, 1, col);
  det.plano4([a[0], a[1], z1], [A[0], A[1], z1], [B[0], B[1], z1], [b[0], b[1], z1], capa, 1.5, col);
  det.plano4([a[0], a[1], z0], [b[0], b[1], z0], [B[0], B[1], z0], [A[0], A[1], z0], CAPA.liso, 1, gris(0.3));
}

/** Rectángulo orientado mínimo: eje largo (ux,uy), semianchos. */
function obb(pts) {
  let mejor = null;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 0.5) continue;
    const ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l;
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (const [x, y] of pts) {
      const u = x * ux + y * uy, v = -x * uy + y * ux;
      u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v);
    }
    const area = (u1 - u0) * (v1 - v0);
    if (!mejor || area < mejor.area - 0.01) mejor = { area, ux, uy, u0, u1, v0, v1 };
  }
  if (!mejor) return null;
  if (mejor.v1 - mejor.v0 > mejor.u1 - mejor.u0) { // eje u = lado largo
    const { ux, uy, u0, u1, v0, v1, area } = mejor;
    return { area, ux: -uy, uy: ux, u0: v0, u1: v1, v0: -u1, v1: -u0 };
  }
  return mejor;
}

/** Cubierta a dos aguas sobre la propia huella: cumbrera paralela al lado largo. null si no procede. */
export function perfilCubierta(p, pendiente = 0.36) {
  if (p.huecos.length || p.pts.length > 10) return null;
  const o = obb(p.pts);
  if (!o || p.area / o.area < 0.8) return null;
  const semi = (o.v1 - o.v0) / 2, centro = (o.v0 + o.v1) / 2;
  if (semi < 1.2 || semi > (p.estilo === 'nave' ? 30 : 8)) return null;
  const subida = Math.min(semi * pendiente, 2.6);
  const v = (x, y) => -x * o.uy + y * o.ux;
  return { v, centro, sube: (x, y) => subida * Math.max(0, 1 - Math.abs(v(x, y) - centro) / semi), o };
}

export function cubiertaDosAguas(m, pts, z, perfil, capa, muro, capaMuro, col = gris(1)) {
  const { v, centro, sube, o } = perfil;
  for (const lado of [1, -1]) {
    // Recorte del anillo a cada faldón.
    const q = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      const da = (v(a[0], a[1]) - centro) * lado, db = (v(b[0], b[1]) - centro) * lado;
      if (da >= 0) q.push(a);
      if ((da >= 0) !== (db >= 0)) { const t = da / (da - db); q.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    }
    if (q.length < 3) continue;
    const contorno = q.map(e => new THREE.Vector2(e[0], e[1]));
    for (const tri of THREE.ShapeUtils.triangulateShape(contorno, [])) {
      let [a, b, c] = tri.map(i => q[i]);
      if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0) [b, c] = [c, b];
      const P = e => [e[0], e[1], z + sube(e[0], e[1]) + 0.01];
      const uv = e => [(e[0] * o.ux + e[1] * o.uy) / 2.2, (-e[0] * o.uy + e[1] * o.ux) / 2.2 * -lado];
      m.tri(P(a), P(b), P(c), capa, uv(a), uv(b), uv(c), col);
    }
  }
  if (capaMuro === null) return;
  // Hastiales: el trozo de muro entre el alero y la cubierta.
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const va = v(a[0], a[1]) - centro, vb = v(b[0], b[1]) - centro;
    const tramos = [a];
    if (va * vb < 0) { const t = va / (va - vb); tramos.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    tramos.push(b);
    for (let k = 0; k + 1 < tramos.length; k++) {
      const s = tramos[k], e = tramos[k + 1];
      const hs = sube(s[0], s[1]), he = sube(e[0], e[1]);
      if (hs < 0.03 && he < 0.03) continue;
      const l = Math.hypot(e[0] - s[0], e[1] - s[1]) / MODULO;
      m.tri([s[0], s[1], z], [e[0], e[1], z], [e[0], e[1], z + he], capaMuro, [0, 1], [l, 1], [l, 1 - he / 3], muro);
      m.tri([s[0], s[1], z], [e[0], e[1], z + he], [s[0], s[1], z + hs], capaMuro, [0, 1], [l, 1 - he / 3], [0, 1 - hs / 3], muro);
    }
  }
}

function capaLisa(p, e) {
  if (p.marca === 'hospital') return CAPA.hosp_piso;
  if (p.marca === 'bellesguard') return CAPA.bell_piso;
  if (p.marca === 'giralda') return CAPA.gir_base_piso;
  if (p.estilo === 'nave') return CAPA.n_muro;
  if (p.estilo === 'adosada') return CAPA.a_liso;
  if (p.estilo === 'ensanche') return CAPA['e' + e.ensanche + '_liso'];
  return CAPA['c' + e.casco + '_liso'];
}

/** Perfil de la cubierta a dos aguas de una parte, o null si lleva azotea. */
function perfilDe(p, nave) {
  return p.azotea || p.marca === 'bellesguard' || p.marca === 'hospital' || (p.plantas === 1 && !nave && !p.muros.some(mu => mu.calle))
    ? null : perfilCubierta(p, nave ? 0.2 : 0.36);
}

/** Altura del punto más alto de una parte, sin construirla (la usa la cámara). */
export function alturaTecho(p) {
  const nave = p.estilo === 'nave' && !p.ficha;
  return p.base + p.alero + (perfilDe(p, nave) ? 2.6 : 0.6);
}

/** Cubierta de teja o azotea con peto. simple: sin peto. Devuelve la altura del techo. */
function cubierta(m, det, p, e, rnd, col, lisa, nave, top, simple = false) {
  const perfil = perfilDe(p, nave);
  let techo;
  if (perfil) {
    cubiertaDosAguas(m, p.pts, top, perfil, nave ? CAPA.chapa : p.marca === 'giralda' ? CAPA.teja_verde : e.teja, col, lisa, gris(0.88 + (p.semilla % 17) / 70));
    techo = top + 2.6;
    if (!nave && rnd() < 0.55) {
      const x = p.cx + (rnd() - 0.5), y = p.cy + (rnd() - 0.5), z = top + perfil.sube(x, y);
      det.bloque(x, y, 0.5, 0.7, z - 0.3, z + 0.9, '#b9785a', perfil.o.ux);
      det.bloque(x, y, 0.65, 0.85, z + 0.9, z + 1.0, '#8d4f3a', perfil.o.ux);
    }
  } else {
    const plano = nave ? CAPA.chapa : CAPA.azotea;
    const contorno = p.pts.map(q => new THREE.Vector2(q[0], q[1]));
    const huecos = p.huecos.map(h => h.map(q => new THREE.Vector2(q[0], q[1])));
    const todos = [p.pts, ...p.huecos].flat();
    for (const t of THREE.ShapeUtils.triangulateShape(contorno, huecos)) {
      let [a, b, c] = t.map(i => todos[i]);
      if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0) [b, c] = [c, b];
      m.plano3([a[0], a[1], top], [b[0], b[1], top], [c[0], c[1], top], plano, 3);
    }
    // Peto de azotea (con almenas en los edificios singulares).
    for (const mu of simple ? [] : p.muros) {
      const { a, b, nx, ny, vecino } = mu;
      if (vecino && vecino.base + vecino.alero > top - 0.3) continue;
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 0.6) continue;
      const ai = [a[0] - nx * 0.2, a[1] - ny * 0.2], bi = [b[0] - nx * 0.2, b[1] - ny * 0.2];
      m.pared(a, b, top, top + 0.55, lisa, l / MODULO, col, 0.8, 1);
      m.pared(bi, ai, top, top + 0.55, lisa, l / MODULO, gris(0.8), 0.8, 1);
      m.plano4([a[0], a[1], top + 0.55], [b[0], b[1], top + 0.55], [bi[0], bi[1], top + 0.55], [ai[0], ai[1], top + 0.55], CAPA.liso, 1, tono('#cdbb9c'));
      if (p.marca === 'bellesguard' || p.marca === 'giralda')
        for (let s = 0.4; s < l - 0.2; s += 1.1)
          m.bloque(a[0] + (b[0] - a[0]) * s / l - nx * 0.1, a[1] + (b[1] - a[1]) * s / l - ny * 0.1, 0.5, 0.22, top + 0.55, top + 1.05,
            p.marca === 'giralda' ? '#efe6d4' : '#cf9a8a', Math.atan2(b[1] - a[1], b[0] - a[0]));
    }
    techo = top + 0.6;
    if (!nave && p.area > 30 && rnd() < 0.3) det.bloque(p.cx, p.cy, 1.6, 1.4, top, top + 1.5, '#d8c6a4');
    if (!nave && rnd() < 0.3) { det.bloque(p.cx + 0.8, p.cy + 0.4, 0.06, 0.06, top, top + 2.2, '#555555'); det.bloque(p.cx + 0.8, p.cy + 0.4, 0.9, 0.05, top + 2.0, top + 2.08, '#555555'); }
  }
  return techo;
}

export function construirEdificio(m, det, p, terreno) {
  const e = estiloFachada(p);
  const rnd = azar(p.semilla + Math.round(p.cx * 7 + p.cy * 13));
  const top = p.base + p.alero;
  let col = gris(e.tinte), bajo = gris(e.tinte * 0.82);
  const ficha = p.ficha ? estiloFicha(p.ficha) : null;
  const lisa = ficha ? ficha.capa : capaLisa(p, e);
  const nave = p.estilo === 'nave' && !ficha;
  if (ficha) { col = ficha.col; bajo = ficha.colBajo; }

  for (const mu of p.muros) {
    const { a, b, nx, ny, vecino } = mu;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l;
    if (vecino) {
      // Medianera: solo lo que asoma por encima del vecino.
      const z = vecino.base + vecino.alero;
      if (top - z > 0.3) m.pared(a, b, z, top, lisa, l / MODULO, ficha ? ficha.colBajo : gris(e.tinte * 0.86), 1 - (top - z) / ALTO_PLANTA, 1);
      continue;
    }
    const n = Math.max(1, Math.round(l / MODULO));
    if (mu.cara) { construirCara(m, det, p, mu, terreno); continue; }
    const za = terreno.alturaEn(a[0], a[1]), zb = terreno.alturaEn(b[0], b[1]);
    const suelo = Math.max(p.base, Math.min((za + zb) / 2, p.base + 1.6));
    // Zócalo enterrado: nada flota en las pendientes.
    m.pared(a, b, p.base - 1.2, suelo, CAPA.mamposteria, l / MODULO, gris(0.85), 0, (suelo - p.base + 1.2) / 3);
    const calle = mu.calle && l > 1.6;
    if (ficha) { muroLiso(m, det, p, mu, suelo, ficha, calle); continue; }
    const puerta = Math.floor(rnd() * n);
    for (let planta = 0, z = suelo; z < top - 0.05; planta++) {
      let z1 = planta === 0 ? Math.min(top, Math.max(suelo + 2.3, p.base + ALTO_PLANTA)) : Math.min(top, z + ALTO_PLANTA);
      if (top - z1 < 0.9) z1 = top;
      const v0 = 0, v1 = 1;
      if (l < 1.3 || z1 - z < 1.2) m.pared(a, b, z, z1, lisa, l / MODULO, col, 1 - (z1 - z) / ALTO_PLANTA, 1, planta ? col : bajo);
      else {
        // Los tramos seguidos con la misma capa van en un solo paño con la textura repetida: se ve igual.
        let k0 = 0, c0 = -1;
        const emitir = k1 => { if (k1 > k0) m.pared([a[0] + ux * l * k0 / n, a[1] + uy * l * k0 / n], [a[0] + ux * l * k1 / n, a[1] + uy * l * k1 / n], z, z1, c0, k1 - k0, col, v0, v1, planta ? col : bajo); };
        for (let k = 0; k < n; k++) {
          const c = capaTramo(p, e, planta, k, n, calle, rnd, puerta);
          const q0 = [a[0] + ux * l * k / n, a[1] + uy * l * k / n], q1 = [a[0] + ux * l * (k + 1) / n, a[1] + uy * l * (k + 1) / n];
          if (c !== c0) { emitir(k); k0 = k; c0 = c; }
          if (k === n - 1) emitir(n);
          if (planta > 0 && calle && p.estilo === 'casco' && l / n > 1.9 && (CASCO_BALCON.has(c) || (p.marca === 'ayto' && planta === 1)) && z1 - z > 2.4)
            balcon(det, a, ux, uy, nx, ny, l * (k + 0.5) / n, Math.min(l / n - 0.3, 2.3), z + 0.12);
          if (p.marca === 'ayto' && planta === 1 && calle && k === Math.floor(n / 2)) banderas(det, a, ux, uy, nx, ny, l * (k + 0.5) / n, z);
          if (calle && planta === 0 && (c === CAPA['c' + e.casco + '_comercio']) && z1 - z > 2.4) toldo(det, q0, q1, nx, ny, z + 2.35, p.semilla + k);
          if (p.marca === 'voltes' && c === CAPA.voltes) columna(det, q0, nx, ny, suelo, z1);
        }
        if (p.marca === 'voltes' && planta === 0 && calle) columna(det, b, nx, ny, suelo, z1);
      }
      z = z1;
    }
    if (nave) continue;
    if (calle) {
      // Cornisa o alero bajo la cubierta, imposta sobre la planta baja y bajante.
      banda(det, a, b, nx, ny, 0.28, top - 0.22, top + 0.04, tono(p.marca === 'hospital' ? '#a9623f' : '#c9b393', e.tinte));
      if (p.estilo === 'casco' && top - suelo > 4.5) banda(det, a, b, nx, ny, 0.09, p.base + 2.92, p.base + 3.06, tono('#d8ccb2'));
      if (rnd() < 0.35 && l > 3) {
        const q = [a[0] + ux * 0.25 + nx * 0.1, a[1] + uy * 0.25 + ny * 0.1];
        det.bloque(q[0], q[1], 0.12, 0.12, suelo, top - 0.2, '#6b655c', Math.atan2(uy, ux));
      }
    }
  }

  p.techo = cubierta(m, det, p, e, rnd, col, lisa, nave, top);
}

function toldo(det, a, b, nx, ny, z, semilla) {
  const col = tono(['#8a2f2a', '#2f5a6b', '#3f6b44', '#b0782a'][semilla % 4]);
  const A = [a[0] + nx * 0.9, a[1] + ny * 0.9], B = [b[0] + nx * 0.9, b[1] + ny * 0.9];
  det.plano4([a[0], a[1], z + 0.45], [A[0], A[1], z], [B[0], B[1], z], [b[0], b[1], z + 0.45], CAPA.liso, 1, col);
  det.plano4([a[0], a[1], z + 0.45], [b[0], b[1], z + 0.45], [B[0], B[1], z], [A[0], A[1], z], CAPA.liso, 1, gris(0.25));
  det.pared(A, B, z - 0.22, z, CAPA.liso, 1, col);
}

function columna(det, q, nx, ny, z0, z1) {
  const x = q[0] + nx * 0.28, y = q[1] + ny * 0.28;
  det.tambor(x, y, 0.2, z0, z1 - 0.7, 7, CAPA.silleria, {});
  det.bloque(x, y, 0.55, 0.55, z0, z0 + 0.3, '#a5957c', Math.atan2(ny, nx));
  det.bloque(x, y, 0.55, 0.55, z1 - 0.7, z1 - 0.45, '#cdbb9c', Math.atan2(ny, nx));
}

function banderas(det, a, ux, uy, nx, ny, s, z) {
  const P = (u, v) => [a[0] + ux * u + nx * v, a[1] + uy * u + ny * v];
  [['#c9302c', '#f0c22e'], ['#f0c22e', '#c9302c'], ['#2a4a9a', '#f0c22e']].forEach(([c1, c2], i) => {
    const u = s + (i - 1) * 0.55;
    det.pared(P(u - 0.22, 0.75), P(u + 0.22, 0.75), z + 1.15, z + 1.5, CAPA.liso, 1, tono(c1));
    det.pared(P(u - 0.22, 0.75), P(u + 0.22, 0.75), z + 0.95, z + 1.15, CAPA.liso, 1, tono(c2));
    det.pared(P(u - 0.22, 0.75), P(u + 0.22, 0.75), z + 0.6, z + 0.95, CAPA.liso, 1, tono(c1));
    const q = P(u - 0.24, 0.73);
    det.bloque(q[0], q[1], 0.05, 0.05, z + 0.4, z + 1.65, '#3a342c');
  });
}

const MEDIO = () => 0.5;

/** Número de vanos de una planta de ficha («balcon:3» o lista) y si lleva balcón. */
function vanosDe(v) {
  if (Array.isArray(v)) return { n: v.filter(t => t !== 'nada').length, balcon: v.some(t => /^balcon|^corrido/.test(t)) };
  const [tipo, n = 1] = String(v || 'nada').split(':');
  return { n: tipo === 'nada' ? 0 : +n, balcon: /^balcon|^corrido/.test(tipo) };
}

/**
 * Edificio con ficha en el nivel medio: sus colores y materiales, y por cada planta una tira de
 * huecos genéricos (y otra de barandilla si hay balcones) en lugar de los vanos uno a uno.
 */
function fichaMedia(m, p, terreno) {
  const e = estiloFachada(p), ficha = estiloFicha(p.ficha);
  const top = p.base + p.alero, hondo = p.base - 1.2;
  for (const mu of p.muros) {
    const { a, b, nx, ny, vecino } = mu;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (vecino) {
      const z = vecino.base + vecino.alero;
      if (top - z > 1.5) m.pared(a, b, z, top, ficha.capa, l / MODULO, ficha.colBajo, 1 - (top - z) / ALTO_PLANTA, 1);
      continue;
    }
    if (!mu.cara) { m.pared(a, b, hondo, top, ficha.capa, l / 3, ficha.col, 1 - (top - hondo) / 3, 1, ficha.colBajo); continue; }
    const spec = mu.cara.spec, est = estiloFicha(spec);
    m.pared(a, b, hondo, top, est.capa, l / 3, est.col, 1 - (top - hondo) / 3, 1, tono(spec.bajoRevoco || spec.revoco || '#ddd0b4', spec.bajoRevoco ? 1 : 0.82));
    if (l < 1.2) continue;
    const za = terreno.alturaEn(a[0], a[1]), zb = terreno.alturaEn(b[0], b[1]);
    const suelo = Math.max(p.base, Math.min((za + zb) / 2, p.base + 1.6));
    const plantas = Math.max(1, Math.min(spec.plantas || p.plantasFicha || p.plantas, Math.floor((top - suelo) / 1.9)));
    const h = (top - suelo - 0.25) / (plantas + 0.12), z1 = suelo + h * 1.12;
    const fuera = d => [[a[0] + nx * d, a[1] + ny * d], [b[0] + nx * d, b[1] + ny * d]];
    const parte = l / Math.max(l, mu.cara.s1 - mu.cara.s0); // qué fracción del tramo ocupa esta pieza
    if (mu.soportal) { const [A, B] = fuera(0.03); m.pared(A, B, suelo, z1, CAPA.v_soportal, Math.max(1, Math.round(l / 2.9)), tono(spec.arcos || '#cbbd9f')); }
    const pisos = spec.pisos || ['balcon:2', 'ventana:2'];
    for (let k = 1; k < plantas; k++) {
      const v = vanosDe(pisos[Math.min(k - 1, pisos.length - 1)]), n = Math.round(v.n * parte);
      if (!n) continue;
      const z0 = z1 + (k - 1) * h, [A, B] = fuera(0.04);
      m.pared(A, B, z0 + (v.balcon ? 0.1 : 0.75), z0 + Math.min(h - 0.2, 2.55), CAPA.m_huecos, n);
      if (v.balcon) { const [C, D] = fuera(0.45); m.pared(C, D, z0 + 0.12, z0 + 1.07, CAPA.forja, Math.max(1, Math.round(l / 1.1))); }
    }
  }
  cubierta(m, SUMIDERO, p, e, MEDIO, ficha.col, ficha.capa, false, top, true);
}

/**
 * Nivel medio: fachada plana con el mismo atlas (un paño por planta baja y otro para los pisos)
 * y la misma cubierta, sin balcones ni relieves. Los edificios con ficha o singulares conservan sus vanos.
 */
export function construirEdificioMedio(m, p, terreno) {
  if (p.marca) return construirEdificio(m, SUMIDERO, p, terreno);
  if (p.ficha) return fichaMedia(m, p, terreno);
  const e = estiloFachada(p);
  const top = p.base + p.alero;
  const col = gris(e.tinte), bajo = gris(e.tinte * 0.82);
  const lisa = capaLisa(p, e);
  const nave = p.estilo === 'nave';
  for (const mu of p.muros) {
    const { a, b, vecino } = mu;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (vecino) {
      const z = vecino.base + vecino.alero;
      if (top - z > 1.5) m.pared(a, b, z, top, lisa, l / MODULO, gris(e.tinte * 0.86), 1 - (top - z) / ALTO_PLANTA, 1);
      continue;
    }
    const n = Math.max(1, Math.round(l / MODULO));
    const za = terreno.alturaEn(a[0], a[1]), zb = terreno.alturaEn(b[0], b[1]);
    const suelo = Math.max(p.base, Math.min((za + zb) / 2, p.base + 1.6));
    const hondo = p.base - 1.2; // el paño baja hasta el zócalo enterrado: nada flota en las pendientes
    const calle = mu.calle && l > 1.6;
    // Muros traseros y cortos: un solo paño liso.
    if (!calle || l < 1.3) { m.pared(a, b, hondo, top, lisa, l / MODULO, col, 1 - (top - hondo) / ALTO_PLANTA, 1, bajo); continue; }
    let z1 = Math.min(top, Math.max(suelo + 2.3, p.base + ALTO_PLANTA));
    if (top - z1 < 0.9) z1 = top;
    m.pared(a, b, hondo, z1, capaTramo(p, e, 0, 0, n, calle, MEDIO, -1), n, col, 0, 1 + (suelo - hondo) / (z1 - suelo), bajo);
    if (top - z1 > 0.05) m.pared(a, b, z1, top, capaTramo(p, e, 1, 0, n, calle, MEDIO, -1), n, col, 0, Math.max(1, Math.round((top - z1) / ALTO_PLANTA)));
  }
  cubierta(m, SUMIDERO, p, e, MEDIO, col, lisa, nave, top, true);
}

/**
 * Nivel lejano: el volumen del edificio con el color medio de su fachada y de su cubierta (plana,
 * a media altura del tejado). medio(capa, f) devuelve el color medio de una capa del atlas (texturas.js).
 */
export function construirEdificioLejos(m, p, medio) {
  if (p.area < 20 && p.plantas <= 1) return;
  const e = estiloFachada(p);
  const ficha = p.ficha ? estiloFicha(p.ficha) : null;
  const nave = p.estilo === 'nave' && !ficha;
  const perfil = perfilDe(p, nave);
  const top = p.base + p.alero + (perfil ? 1.1 : 0.3);
  const capaMuro = ficha ? ficha.capa : p.marca ? capaLisa(p, e) : capaTramo(p, e, 1, 0, 1, true, MEDIO, -1);
  const base = medio(capaMuro), tinte = ficha ? ficha.col : gris(e.tinte);
  const col = [base[0] * tinte[0], base[1] * tinte[1], base[2] * tinte[2]];
  const colBajo = [col[0] * 0.8, col[1] * 0.8, col[2] * 0.8];
  const blanco = CAPA.liso;
  for (const mu of p.muros) {
    const { a, b, vecino } = mu;
    if (vecino) {
      const z = vecino.base + vecino.alero;
      if (top - z > 2.2) m.pared(a, b, z, top, blanco, 1, col);
      continue;
    }
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 1.2) continue;
    m.pared(a, b, p.base - 1.2, top, blanco, 1, col, 0, 1, colBajo);
  }
  const plano = perfil ? medio(nave ? CAPA.chapa : p.marca === 'giralda' ? CAPA.teja_verde : e.teja, 0.88 + (p.semilla % 17) / 70) : medio(nave ? CAPA.chapa : CAPA.azotea);
  if (p.area < 35) return; // las partes pequeñas, sin tapa
  if (!p.huecos.length && p.pts.length <= 4) { // un cuadrilátero casi siempre es convexo: abanico
    for (let i = 1; i + 1 < p.pts.length; i++) m.plano3([p.pts[0][0], p.pts[0][1], top], [p.pts[i][0], p.pts[i][1], top], [p.pts[i + 1][0], p.pts[i + 1][1], top], blanco, 3, plano);
    return;
  }
  const contorno = p.pts.map(q => new THREE.Vector2(q[0], q[1]));
  const huecos = p.huecos.map(h => h.map(q => new THREE.Vector2(q[0], q[1])));
  const todos = [p.pts, ...p.huecos].flat();
  for (const t of THREE.ShapeUtils.triangulateShape(contorno, huecos)) {
    let [a, b, c] = t.map(i => todos[i]);
    if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0) [b, c] = [c, b];
    m.plano3([a[0], a[1], top], [b[0], b[1], top], [c[0], c[1], top], blanco, 3, plano);
  }
}
