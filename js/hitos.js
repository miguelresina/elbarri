// Hitos modelados a mano (ver docs/01-referencias-larboc.md). Proporciones aproximadas, no réplicas.
import * as THREE from '../vendor/three.module.js';
import { tono, gris, rect } from './geom.js';
import { CAPA } from './texturas.js';
import { cubiertaDosAguas, perfilCubierta } from './edificios.js';

export const GIRALDA = { x: 3.9, y: 127.4 };

export const HITOS = [
  { nombre: "La Giralda de l'Arboç", x: 3.9, y: 127.4, z: 43, alcance: 900 },
  { nombre: 'Església de Sant Julià', x: 0, y: 0, z: 31, alcance: 300 },
  { nombre: 'Ajuntament', x: -30.4, y: -38.4, z: 16, alcance: 120 },
  { nombre: "Estació de l'Arboç", x: -303.2, y: 593.4, z: 13, alcance: 350 },
  { nombre: 'Antic Hospital', x: -372, y: -68, z: 19, alcance: 250 },
  { nombre: 'Torre de Bellesguard', x: 104, y: -24, z: 21, alcance: 200 },
];

/** Pone cuatro elementos en las esquinas de un cuadrado girado. */
function esquinas(x, y, semi, ang, f) {
  const c = Math.cos(ang), s = Math.sin(ang);
  for (const [dx, dy] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) f(x + (dx * c - dy * s) * semi, y + (dx * s + dy * c) * semi);
}

/** Cornisa con balaustrada y jarrones. */
function remate(m, x, y, lado, z, ang) {
  m.bloque(x, y, lado + 0.7, lado + 0.7, z, z + 0.45, '#efe6d4', ang);
  const semi = lado / 2 + 0.15;
  const r = rect(x, y, semi * 2, semi * 2, ang);
  for (let i = 0; i < 4; i++) m.pared(r[i], r[(i + 1) % 4], z + 0.45, z + 1.25, CAPA.forja, Math.round(lado / 1.1), tono('#f2ead8', 30));
  esquinas(x, y, semi, ang, (px, py) => {
    m.bloque(px, py, 0.45, 0.45, z + 0.45, z + 1.4, '#efe6d4', ang);
    m.cono(px, py, 0.32, z + 1.4, z + 2.3, 6, '#4f7f63');
  });
}

/** Cuerpo cuadrado con una textura por cara, en tramos de la misma altura. */
function fuste(m, x, y, lado, z0, z1, capa, ang, tramos = 1) {
  const h = (z1 - z0) / tramos;
  for (let k = 0; k < tramos; k++) m.caja(x, y, lado, lado, z0 + k * h, z0 + (k + 1) * h, capa, { ang, tapa: CAPA.liso });
}

function ejeLargo(pts) {
  let ang = 0, mayor = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l > mayor) { mayor = l; ang = Math.atan2(b[1] - a[1], b[0] - a[0]); }
  }
  return ang;
}

/**
 * La Giralda, según las imágenes de calle de 2020 y 2025: torre crema y esbelta (unos 39,5 m sobre su
 * suelo) y, delante, la casa neomudéjar de dos pisos altos con alero de teja verde y almenas blancas.
 */
function giralda(m, mapa) {
  const { x, y } = GIRALDA;
  const partes = mapa.edificios.filter(p => p.marca === 'giralda');
  const principal = partes.filter(p => Math.hypot(p.cx - x, p.cy - y) < 12).sort((a, b) => b.area - a.area)[0] || partes[0];
  const a = -0.645; // giro de la huella de la torre en el Catastro
  const g = Math.min(mapa.alturaEn(x, y), principal ? principal.base : 1e9);
  if (principal) casaGiralda(m, mapa, partes, principal);

  const crema = '#f1e6cc';
  fuste(m, x, y, 5.0, g - 1, g + 24, CAPA.gir_fuste, a, 4);
  esquinas(x, y, 2.5, a, (px, py) => m.bloque(px, py, 0.34, 0.34, g, g + 24, crema, a));
  remate(m, x, y, 5.0, g + 24, a);
  fuste(m, x, y, 4.3, g + 24.4, g + 29.6, CAPA.gir_campanas, a);
  remate(m, x, y, 4.3, g + 29.6, a);
  fuste(m, x, y, 3.1, g + 30, g + 33.4, CAPA.gir_campanas, a);
  remate(m, x, y, 3.1, g + 33.4, a);
  fuste(m, x, y, 2.1, g + 33.8, g + 35.8, CAPA.gir_campanas, a);
  m.bloque(x, y, 2.4, 2.4, g + 35.8, g + 36.1, crema, a);
  m.tambor(x, y, 0.75, g + 36.1, g + 37.1, 8, CAPA.gir_campanas, { ang: a });
  m.cono(x, y, 0.85, g + 37.1, g + 37.9, 8, crema, a);
  // Giraldillo: figura con estandarte.
  m.bloque(x, y, 0.16, 0.16, g + 37.7, g + 38.1, '#4a3a22');
  m.cono(x, y, 0.3, g + 38.0, g + 39.1, 6, '#b08a34');
  m.bloque(x, y, 0.2, 0.2, g + 39.0, g + 39.5, '#c29a3c', a);
  m.bloque(x + 0.45, y, 0.55, 0.05, g + 38.7, g + 39.2, '#c29a3c');
}

/** Casa de la Giralda: paños de yesería, ajimeces de herradura, alero verde, almenas y pórtico al sur. */
function casaGiralda(m, mapa, partes, principal) {
  const crema = '#f3ead2';
  for (const p of partes) {
    const alto = p === principal ? 11.6 : p.area > 500 ? 3.2 : 8;
    const base = Math.min(p.base, principal.base), top = base + alto;
    for (const mu of p.muros) {
      // Medianera con otra parte de la casa: antes no se dibujaba y entre cuerpos de distinta altura quedaba un hueco;
      // ahora se cierra desde la azotea del vecino hasta la de esta parte (propuesta de Codex, 28-12).
      const vecino = mu.vecino?.marca === 'giralda' ? mu.vecino : null;
      const arranque = vecino ? Math.min(vecino.base, principal.base) + (vecino === principal ? 11.6 : vecino.area > 500 ? 3.2 : 8) : base - 1.2;
      if (arranque >= top - 0.01) continue;
      const { a, b, nx, ny } = mu;
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      // La terraza baja (más de 500 m²) va de sillería, con un remate de piedra en el borde.
      m.pared(a, b, arranque, top, p.area > 500 ? CAPA.silleria : CAPA.v_sebka, l / 3, gris(1), 1 - (top - arranque) / 3, 1);
      if (vecino) continue;
      if (p.area > 500 && l > 2) {
        const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
        m.bloque(a[0] + Math.cos(ang) * l / 2, a[1] + Math.sin(ang) * l / 2, l, 0.28, top - 0.12, top + 0.08, '#e1c59c', ang);
      }
      if (p.area > 500 || l < 1.6) continue;
      const P = (s, f) => [a[0] + (b[0] - a[0]) * s / l + nx * f, a[1] + (b[1] - a[1]) * s / l + ny * f];
      const n = Math.max(1, Math.round(l / 3.4));
      for (let k = 0; k < n; k++) {
        const c = l * (k + 0.5) / n, w = Math.min(2.2, l / n - 0.5);
        for (const [z0, z1] of [[base + 1.2, base + 5], [base + 6.3, base + 9.6]])
          if (z1 < top) m.pared(P(c - w / 2, 0.04), P(c + w / 2, 0.04), z0, z1, CAPA.v_herradura);
      }
      const banda = (z0, z1, vuelo, hex) => m.pared(P(0, vuelo), P(l, vuelo), z0, z1, CAPA.liso, 1, tono(hex));
      banda(base + 5.5, base + 5.85, 0.12, crema);
      banda(top - 0.9, top - 0.5, 0.14, crema);
      banda(top - 0.5, top, 0.5, '#4f7f63');
      m.plano4([...P(0, 0), top], [...P(0, 0.5), top], [...P(l, 0.5), top], [...P(l, 0), top], CAPA.teja_verde, 2);
      // Almenas: más separadas, más bajas y rematadas en punta (antes, bloques lisos de 85 cm cada metro).
      for (let s = 0.45; s < l - 0.2; s += 1.35) {
        const q = P(s, -0.1), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
        m.bloque(q[0], q[1], 0.43, 0.27, top, top + 0.47, crema, ang);
        m.cono(q[0], q[1], 0.29, top + 0.47, top + 0.75, 4, crema, ang + Math.PI / 4);
      }
    }
    // Azotea: triangulación de verdad del contorno (con sus patios). Un abanico desde el primer vértice tapaba el
    // patio y la calle en las plantas cóncavas: en torno a (-20, 150) el jugador quedaba debajo del tejado.
    const v2 = q => new THREE.Vector2(q[0], q[1]), patios = (p.huecos || []).map(h => h.map(v2));
    const todos = [...p.pts, ...(p.huecos || []).flat()].map(q => [q[0], q[1], top]);
    for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(p.pts.map(v2), patios)) {
      // Siempre mirando hacia arriba, sea cual sea el sentido del contorno.
      const a = todos[i], b = todos[j], c = todos[k], arriba = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0;
      m.plano3(a, arriba ? b : c, arriba ? c : b, CAPA.azotea, 3);
    }
    p.techo = top + 0.9;
  }
  // Pórtico de arco de herradura con columnas rosadas, en la cara que mira al jardín (sur).
  let cara = null, mejor = 0;
  for (const mu of principal.muros) {
    const l = Math.hypot(mu.b[0] - mu.a[0], mu.b[1] - mu.a[1]);
    if (!mu.vecino && mu.ny < -0.5 && l > mejor) { mejor = l; cara = mu; }
  }
  if (!cara) return;
  const ang = Math.atan2(cara.b[1] - cara.a[1], cara.b[0] - cara.a[0]);
  const cx = (cara.a[0] + cara.b[0]) / 2 + cara.nx * 0.5, cy = (cara.a[1] + cara.b[1]) / 2 + cara.ny * 0.5;
  const z = principal.base;
  m.caja(cx, cy, 4, 1, z - 0.5, z + 7, CAPA.gir_portal, { ang, tapa: CAPA.liso, colTapa: tono(crema) });
  for (const s of [-2.15, -1.75, 1.75, 2.15])
    m.tambor(cx + Math.cos(ang) * s + cara.nx * 0.55, cy + Math.sin(ang) * s + cara.ny * 0.55, 0.13, z, z + 4.6, 8, CAPA.liso, { col: tono('#c9a0a0') });
}

/** Sant Julià: nave de sillería sobre su huella, fachada alta con portada y rosetón, y campanario octogonal. */
function iglesia(m, mapa) {
  const partes = mapa.edificios.filter(p => p.marca === 'iglesia');
  if (!partes.length) return;
  const p = partes.sort((a, b) => b.area - a.area)[0];
  const base = p.base, alero = base + 14;
  for (const q of partes) {
    const alto = q === p ? alero : base + 9;
    for (const mu of q.muros) {
      if (mu.vecino && mu.vecino.marca === 'iglesia') continue;
      const l = Math.hypot(mu.b[0] - mu.a[0], mu.b[1] - mu.a[1]);
      m.pared(mu.a, mu.b, base - 1.2, alto, CAPA.silleria, l / 4, gris(1), 1 - (alto - base + 1.2) / 4, 1, gris(0.75));
      if (l > 3) m.pared([mu.a[0] + mu.nx * 0.2, mu.a[1] + mu.ny * 0.2], [mu.b[0] + mu.nx * 0.2, mu.b[1] + mu.ny * 0.2], alto - 0.4, alto, CAPA.liso, 1, tono('#e0d5ba'));
      // Contrafuertes y ventanales altos.
      const enFachada = mu.ny < -0.8 && (mu.a[1] + mu.b[1]) / 2 < -18;
      for (let s = enFachada ? l : 4; s < l - 2; s += 7) {
        const ux = (mu.b[0] - mu.a[0]) / l, uy = (mu.b[1] - mu.a[1]) / l;
        const x = mu.a[0] + ux * s, y = mu.a[1] + uy * s, ang = Math.atan2(uy, ux);
        m.caja(x + mu.nx * 0.25, y + mu.ny * 0.25, 0.9, 0.7, base - 0.5, alto - 3, CAPA.silleria, { ang, modulo: [4, 4] });
        m.bloque(x + ux * 3.2 + mu.nx * 0.03, y + uy * 3.2 + mu.ny * 0.03, 0.85, 0.12, base + 6, base + 10, '#2c3440', ang);
      }
    }
    const perfil = perfilCubierta({ ...q, huecos: [], pts: q.pts.length > 10 ? q.pts : q.pts, area: q.area }, 0.3);
    if (perfil) cubiertaDosAguas(m, q.pts, alto, perfil, CAPA.teja2, gris(1), CAPA.silleria);
    else {
      // Huella irregular: faldones hacia un caballete central.
      const cx = q.cx, cy = q.cy;
      for (let i = 0; i < q.pts.length; i++) {
        const a = q.pts[i], b = q.pts[(i + 1) % q.pts.length];
        m.plano3([a[0], a[1], alto], [b[0], b[1], alto], [cx, cy, alto + 3], CAPA.teja2, 2.2);
      }
    }
    q.techo = alto + 3;
  }

  // Fachada principal: el lado exterior más al sur.
  const lados = []; // muros exteriores consecutivos y alineados, unidos
  for (const mu of p.muros) {
    if (mu.vecino) continue;
    const u = lados[lados.length - 1];
    if (u && u.nx * mu.nx + u.ny * mu.ny > 0.99 && Math.hypot(u.b[0] - mu.a[0], u.b[1] - mu.a[1]) < 0.1) u.b = mu.b;
    else lados.push({ a: mu.a, b: mu.b, nx: mu.nx, ny: mu.ny });
  }
  let fach = null, mejor = 1e9;
  for (const mu of lados) {
    const l = Math.hypot(mu.b[0] - mu.a[0], mu.b[1] - mu.a[1]);
    const v = l > 7 ? (mu.a[1] + mu.b[1]) / 2 : 1e9;
    if (v < mejor) { mejor = v; fach = { mu, l }; }
  }
  if (fach) {
    const { mu, l } = fach;
    const ux = (mu.b[0] - mu.a[0]) / l, uy = (mu.b[1] - mu.a[1]) / l, ang = Math.atan2(uy, ux);
    const P = (s, f) => [mu.a[0] + ux * s + mu.nx * f, mu.a[1] + uy * s + mu.ny * f];
    const W = Math.min(16, Math.max(11, l)), c = l / 2;
    const z = mapa.alturaEn(...P(c, 1));
    const paño = (s0, s1, f, z0, z1, capa, u = 1, v0 = 0) => m.pared(P(s0, f), P(s1, f), z0, z1, capa, u, gris(1), v0, 1);
    paño(c - W / 2, c + W / 2, 0.35, base - 1, base + 19, CAPA.silleria, W / 4, -4);
    m.pared(P(c - W / 2, 0), P(c - W / 2, 0.35), base - 1, base + 19, CAPA.silleria, 0.2, gris(0.9), -4, 1);
    m.pared(P(c + W / 2, 0.35), P(c + W / 2, 0), base - 1, base + 19, CAPA.silleria, 0.2, gris(0.9), -4, 1);
    m.pared(P(c + W / 2, 0), P(c - W / 2, 0), alero, base + 19, CAPA.silleria, W / 4, gris(0.9), -0.3, 1);
    paño(c - 3.9, c + 3.9, 0.5, z, z + 9.6, CAPA.portada);
    // Cornisa, frontones partidos y hornacina de remate.
    const moldura = (s0, s1, y0, y1, f) => { const q = P((s0 + s1) / 2, f / 2); m.bloque(q[0], q[1], s1 - s0, f, y0, y1, '#e6dcc2', ang); };
    moldura(c - 4.3, c + 4.3, z + 9.6, z + 10.0, 1.3);
    for (const lado of [-1, 1]) {
      moldura(c + lado * 2.9 - 1.1, c + lado * 2.9 + 1.1, z + 10.0, z + 10.5, 1.1);
      moldura(c + lado * 2.9 - 0.55, c + lado * 2.9 + 0.55, z + 10.5, z + 10.95, 1.0);
      for (const d of [2.5, 3.4]) m.tambor(...P(c + lado * d, 0.85), 0.24, z + 0.6, z + 7.4, 8, CAPA.liso, { col: tono('#ede4cc') });
    }
    paño(c - 1, c + 1, 0.55, z + 10.0, z + 12.3, CAPA.v_soportal);
    moldura(c - 1.2, c + 1.2, z + 12.3, z + 12.65, 1.1);
    paño(c - 2.3, c + 2.3, 0.45, base + 13.4, base + 18, CAPA.roseton);
    // Balaustrada de coronación.
    const mid = P(c, 0.2);
    m.bloque(mid[0], mid[1], W + 0.5, 0.8, base + 19, base + 19.4, '#e0d5ba', ang);
    paño(c - W / 2, c + W / 2, 0.45, base + 19.4, base + 20.3, CAPA.v_balaustre, W);
    for (let s = -W / 2; s <= W / 2 + 0.1; s += W / 6) { const q = P(c + s, 0.4); m.bloque(q[0], q[1], 0.35, 0.35, base + 19.4, base + 20.5, '#d8ccb0', ang); }
    // Dos torres cuadradas de piedra en las esquinas; la de la izquierda (vista desde la calle), con reloj.
    for (const [s, reloj, alto] of [[-W / 2 + 1.7, true, 26.2], [W / 2 - 1.7, false, 25]]) {
      const [x, y] = P(c + s, -1.25);
      m.caja(x, y, 3.4, 3.4, base + 19, base + alto - 2.8, reloj ? CAPA.reloj : CAPA.silleria, { ang, sinTapa: true });
      m.bloque(x, y, 3.7, 3.7, base + alto - 2.8, base + alto - 2.5, '#e0d5ba', ang);
      m.caja(x, y, 3.0, 3.0, base + alto - 2.5, base + alto, CAPA.arcos_piedra, { ang, tapa: CAPA.liso });
      m.bloque(x, y, 3.5, 3.5, base + alto, base + alto + 0.35, '#e0d5ba', ang);
      esquinas(x, y, 1.5, ang, (px, py) => m.cono(px, py, 0.18, base + alto + 0.35, base + alto + 1.1, 5, '#d8ccb0'));
      m.bloque(x, y, 0.1, 0.1, base + alto + 0.35, base + alto + 1.9, '#2f2b28');
    }
  }

  // Campanario octogonal.
  const x = 0.5, y = -1;
  m.tambor(x, y, 3.5, base, base + 19, 8, CAPA.silleria, { modulo: [4, 4], ang: 0.4 });
  m.tambor(x, y, 3.9, base + 19, base + 19.5, 8, CAPA.liso, { col: tono('#e0d5ba'), ang: 0.4 });
  m.tambor(x, y, 3.3, base + 19.5, base + 24, 8, CAPA.arcos_piedra, { ang: 0.4 });
  m.tambor(x, y, 3.8, base + 24, base + 24.5, 8, CAPA.liso, { col: tono('#e0d5ba'), ang: 0.4 });
  for (let i = 0; i < 8; i++) { const a = 0.4 + i * Math.PI / 4; m.cono(x + Math.cos(a) * 3.4, y + Math.sin(a) * 3.4, 0.28, base + 24.5, base + 25.9, 5, '#d8ccb0'); }
  m.tambor(x, y, 1.9, base + 24.5, base + 26, 8, CAPA.silleria, { modulo: [4, 4], ang: 0.4 });
  m.cono(x, y, 2.2, base + 26, base + 28.2, 8, '#b8ab90', 0.4, CAPA.silleria);
  m.bloque(x, y, 0.12, 0.12, base + 28.3, base + 30, '#2f2b28');
  m.bloque(x, y, 0.8, 0.1, base + 29.3, base + 29.45, '#2f2b28');
}

/** Torres cuadradas con galería en las dos esquinas de la fachada del antiguo Hospital. */
function hospital(m, mapa) {
  const partes = mapa.edificios.filter(p => p.marca === 'hospital');
  if (!partes.length) return;
  const esquina = partes.filter(p => p.area < 140).sort((a, b) => a.cx - b.cx).slice(0, 2);
  for (const p of esquina) {
    const ang = ejeLargo(p.pts), g = p.base, lado = 5.4, top = Math.max(13, p.alero + 4);
    m.caja(p.cx, p.cy, lado, lado, g - 1, g + top - 4, CAPA.hosp_piso, { ang, modulo: [2.7, 3], tapa: CAPA.liso });
    m.bloque(p.cx, p.cy, lado + 0.5, lado + 0.5, g + top - 4, g + top - 3.6, '#a8553a', ang);
    m.caja(p.cx, p.cy, lado - 0.4, lado - 0.4, g + top - 3.6, g + top, CAPA.arcos_piedra, { ang, col: tono('#fff0d4'), tapa: CAPA.liso });
    m.bloque(p.cx, p.cy, lado + 0.7, lado + 0.7, g + top, g + top + 0.4, '#3f7f70', ang);
    m.cono(p.cx, p.cy, lado * 0.72, g + top + 0.4, g + top + 3.6, 4, '#c0603f', ang + Math.PI / 4, CAPA.teja);
    p.techo = g + top;
  }
}

/** Torreón cilíndrico con chapitel oscuro, dragón simplificado y palmera. */
function bellesguard(m, mapa) {
  const partes = mapa.edificios.filter(p => p.marca === 'bellesguard');
  if (!partes.length) return;
  const alta = partes.sort((a, b) => b.plantas - a.plantas || b.area - a.area)[0];
  let q = alta.pts[0], md = -1;
  for (const v of alta.pts) { const d = -v[0] * 0.8 + v[1] * 0.3; if (d > md || md === -1) { md = d; q = v; } }
  const [x, y] = q, g = alta.base, top = alta.alero + 3;
  m.tambor(x, y, 2.1, g - 1, g + top, 12, CAPA.bell_piso, { modulo: [3.3, 3], tapa: CAPA.liso });
  m.tambor(x, y, 2.45, g + top, g + top + 0.5, 12, CAPA.liso, { col: tono('#e8cfc2') });
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; m.bloque(x + Math.cos(a) * 2.2, y + Math.sin(a) * 2.2, 0.35, 0.6, g + top + 0.5, g + top + 1.1, '#cf9a8a', a); }
  m.cono(x, y, 2.2, g + top + 0.5, g + top + 6, 12, '#3d434c');
  m.bloque(x, y, 0.1, 0.1, g + top + 5.7, g + top + 7.2, '#2f2b28');
  m.bloque(x - 2.4, y, 1.4, 0.25, g + top - 2, g + top - 1.5, '#4f7f63', 0.4); // dragón
  m.bloque(x - 3.2, y - 0.3, 0.5, 0.35, g + top - 1.8, g + top - 1.2, '#4f7f63', 0.9);
  // Palmera en el jardín.
  const [px, py] = mapa.puntoLibre(x - 6, y - 5, 1);
  const z = mapa.alturaEn(px, py);
  m.tambor(px, py, 0.28, z - 0.2, z + 7, 6, CAPA.liso, { col: tono('#7a5c3c') });
  mapa.poste(px, py, 0.35);
  for (let i = 0; i < 9; i++) {
    const a = i * Math.PI * 2 / 9;
    const P = (r, da, h) => [px + Math.cos(a + da) * r, py + Math.sin(a + da) * r, z + h];
    m.plano3(P(0, 0, 7.1), P(2, -0.2, 7.7), P(3.6, 0, 6.2), CAPA.liso, 1, tono('#4f7338'));
    m.plano3(P(0, 0, 7.1), P(3.6, 0, 6.2), P(2, 0.2, 7.7), CAPA.liso, 1, tono('#5d8240'));
  }
}

function estacion(m, mapa) {
  // Junto a la huella real del edificio (-303,593): frontón, reloj, marquesinas y paso elevado azul.
  const a = 0.83, c = Math.cos(a), s = Math.sin(a);
  const pos = (u, v) => [-303.2 + u * c - v * s, 593.4 + u * s + v * c];
  const g = mapa.alturaEn(-303.2, 593.4);
  const caja = (u, v, w, h, z0, z1, hex) => m.bloque(...pos(u, v), w, h, g + z0, g + z1, hex, a);
  caja(0, 7, 30, 3.4, 3.4, 3.65, '#aebfc6');
  for (let u = -14; u <= 14; u += 7) { caja(u, 8.2, 0.22, 0.22, -1, 3.4, '#3d474c'); mapa.poste(...pos(u, 8.2), 0.2); }
  caja(0, 16, 40, 3, 0.02, 0.5, '#b9b2a4'); // andén del otro lado
  caja(0, 16, 26, 3, 3.3, 3.5, '#8fa3ab');
  for (let u = -12; u <= 12; u += 8) caja(u, 16.8, 0.2, 0.2, 0, 3.3, '#3d474c');
  // Paso elevado.
  caja(22, 11.5, 2.4, 11.4, 5.5, 6.0, '#2a62b8');
  for (const v of [5.6, 17.4]) {
    caja(22, v, 1.8, 1.8, -0.5, 5.5, '#c9c4ba');
    caja(22, v, 2.4, 2.4, 6.0, 8.4, '#2a62b8');
    mapa.poste(...pos(22, v), 1.2);
  }
  for (const du of [-1.15, 1.15]) {
    caja(22 + du, 11.5, 0.08, 11.4, 6.9, 7.05, '#2a62b8');
    for (let v = 7; v <= 16; v += 1.5) caja(22 + du, v, 0.06, 0.06, 6.0, 6.9, '#2a62b8');
  }
  // Catenaria.
  for (let u = -60; u <= 60; u += 20) {
    caja(u, 13.6, 0.2, 0.2, -0.5, 6.6, '#6a7075');
    caja(u, 11.8, 0.08, 3.6, 6.0, 6.1, '#6a7075');
  }
  caja(17, 3, 0.25, 0.25, 0, 3.2, '#3d474c');
  caja(17, 3, 3.6, 0.2, 2.4, 3.4, '#1d4f8c');
}

function puntaire(m, mapa) {
  const [x, y] = mapa.puntoLibre(270.7, 82.3, 1.2);
  const g = mapa.alturaEn(x, y);
  m.caja(x, y, 1.6, 1.6, g - 0.5, g + 1.5, CAPA.silleria, { modulo: [3, 3] });
  m.bloque(x, y, 0.8, 0.8, g + 1.5, g + 1.9, '#4a4238');
  m.cono(x, y, 0.55, g + 1.9, g + 3.1, 7, '#5a4a30');
  m.bloque(x, y, 0.36, 0.36, g + 2.9, g + 3.35, '#6a5636');
  m.bloque(x + 0.55, y, 0.6, 0.45, g + 1.9, g + 2.4, '#6a5636'); // almohada de encaje
  mapa.poste(x, y, 1.1);
}

export function construirHitos(m, mapa) {
  giralda(m, mapa);
  iglesia(m, mapa);
  hospital(m, mapa);
  bellesguard(m, mapa);
  estacion(m, mapa);
  puntaire(m, mapa);
}
