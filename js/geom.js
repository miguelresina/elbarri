// Constructores de geometría: color por vértice (vehículos, figuras) y texturizada por capas (mundo).
import * as THREE from '../vendor/three.module.js';
import { CAPA } from './texturas.js';

const _c = new THREE.Color();
const cacheColor = new Map();

export function rgb(hex) {
  let v = cacheColor.get(hex);
  if (!v) { _c.set(hex); cacheColor.set(hex, v = [_c.r, _c.g, _c.b]); }
  return v;
}

export class Malla {
  constructor() { this.p = []; this.n = []; this.c = []; }
  /** Triángulo en coordenadas Three; la normal sale del orden de los vértices. */
  tri(a, b, c, hex) {
    const n = normal(a, b, c);
    if (!n) return;
    const col = rgb(hex);
    for (const v of [a, b, c]) {
      this.p.push(v[0], v[1], v[2]);
      this.n.push(n[0], n[1], n[2]);
      this.c.push(col[0], col[1], col[2]);
    }
  }
  quad(a, b, c, d, hex) { this.tri(a, b, c, hex); this.tri(a, c, d, hex); }
  /** Prisma sobre un anillo CCW de mapa, entre alturas z0 y z1, con tapa. */
  prisma(pts, z0, z1, muro, tapa = muro) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      this.quad([a[0], z0, -a[1]], [b[0], z0, -b[1]], [b[0], z1, -b[1]], [a[0], z1, -a[1]], muro);
    }
    for (let i = 1; i + 1 < pts.length; i++)
      this.tri([pts[0][0], z1, -pts[0][1]], [pts[i][0], z1, -pts[i][1]], [pts[i + 1][0], z1, -pts[i + 1][1]], tapa);
  }
  /** Caja centrada en (x,y) de mapa, orientada ang. */
  caja(x, y, w, h, z0, z1, hex, tapa = hex, ang = 0) {
    this.prisma(rect(x, y, w, h, ang), z0, z1, hex, tapa);
  }
  get vacia() { return this.p.length === 0; }
  geometria() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.computeBoundingSphere();
    return g;
  }
}

function normal(a, b, c) {
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
  const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
  const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
  const l = Math.hypot(nx, ny, nz);
  return l < 1e-9 ? null : [nx / l, ny / l, nz / l];
}

export function rect(x, y, w, h, ang = 0) {
  const c = Math.cos(ang), s = Math.sin(ang);
  return [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]
    .map(([px, py]) => [x + px * c - py * s, y + px * s + py * c]);
}

const BLANCO = [1, 1, 1];
export const tono = (hex, f = 1) => { const c = rgb(hex); return [c[0] * f, c[1] * f, c[2] * f]; };
export const gris = f => [f, f, f];

/** Geometría con textura por capas. Puntos en coordenadas de mapa [x, y, z]; z = altura. */
export class MallaT {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.k = []; }
  tri(a, b, c, capa, ua, ub, uc, ca = BLANCO, cb = ca, cc = ca) {
    const A = [a[0], a[2], -a[1]], B = [b[0], b[2], -b[1]], C = [c[0], c[2], -c[1]];
    const n = normal(A, B, C);
    if (!n) return;
    this.p.push(A[0], A[1], A[2], B[0], B[1], B[2], C[0], C[1], C[2]);
    this.n.push(n[0], n[1], n[2], n[0], n[1], n[2], n[0], n[1], n[2]);
    this.c.push(ca[0], ca[1], ca[2], cb[0], cb[1], cb[2], cc[0], cc[1], cc[2]);
    this.u.push(ua[0], ua[1], ub[0], ub[1], uc[0], uc[1]);
    this.k.push(capa, capa, capa);
  }
  quad(a, b, c, d, capa, ua, ub, uc, ud, col = BLANCO) {
    this.tri(a, b, c, capa, ua, ub, uc, col);
    this.tri(a, c, d, capa, ua, uc, ud, col);
  }
  /**
   * Paño vertical de a a b (se ve desde la derecha del recorrido = exterior de un anillo CCW).
   * u de u0 a u1; v (0 arriba de la textura, 1 abajo) de v1 en z0 a v0 en z1.
   */
  pared(a, b, z0, z1, capa, u1 = 1, col = BLANCO, v0 = 0, v1 = 1, colBajo = col) {
    this.tri([a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], capa, [0, v1], [u1, v1], [u1, v0], colBajo, colBajo, col);
    this.tri([a[0], a[1], z0], [b[0], b[1], z1], [a[0], a[1], z1], capa, [0, v1], [u1, v0], [0, v0], colBajo, col, col);
  }
  /** Superficie horizontal o inclinada con textura en coordenadas de mapa (m por baldosa). */
  plano3(a, b, c, capa, m = 2, col = BLANCO) {
    this.tri(a, b, c, capa, [a[0] / m, a[1] / m], [b[0] / m, b[1] / m], [c[0] / m, c[1] / m], col);
  }
  plano4(a, b, c, d, capa, m = 2, col = BLANCO) { this.plano3(a, b, c, capa, m, col); this.plano3(a, c, d, capa, m, col); }
  /** Prisma sobre anillo CCW. modulo: [ancho, alto] de la textura en metros (null = una por cara). */
  prisma(pts, z0, z1, capa, { col = BLANCO, tapa = capa, colTapa = col, modulo = null, sinTapa = false } = {}) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const u = modulo ? l / modulo[0] : 1, v = modulo ? (z1 - z0) / modulo[1] : 1;
      this.pared(a, b, z0, z1, capa, u, col, 1 - v, 1);
    }
    if (sinTapa) return;
    for (let i = 1; i + 1 < pts.length; i++)
      this.plano3([pts[0][0], pts[0][1], z1], [pts[i][0], pts[i][1], z1], [pts[i + 1][0], pts[i + 1][1], z1], tapa, 2, colTapa);
  }
  caja(x, y, w, h, z0, z1, capa, opc = {}) { this.prisma(rect(x, y, w, h, opc.ang || 0), z0, z1, capa, opc); }
  /** Caja de color liso. */
  bloque(x, y, w, h, z0, z1, hex, ang = 0) { this.caja(x, y, w, h, z0, z1, CAPA.liso, { ang, col: tono(hex) }); }
  /** Pirámide o cono de n lados. */
  cono(x, y, radio, z0, z1, lados, hex, giro = 0, capa = CAPA.liso) {
    const col = tono(hex);
    for (let i = 0; i < lados; i++) {
      const a = giro + i / lados * Math.PI * 2, b = giro + (i + 1) / lados * Math.PI * 2;
      this.tri([x + Math.cos(a) * radio, y + Math.sin(a) * radio, z0], [x + Math.cos(b) * radio, y + Math.sin(b) * radio, z0],
        [x, y, z1], capa, [0, 1], [2, 1], [1, 0], col);
    }
  }
  /** Prisma regular de n lados. */
  tambor(x, y, radio, z0, z1, lados, capa, opc = {}) {
    const pts = [];
    for (let i = 0; i < lados; i++) {
      const a = (opc.ang || 0) + i / lados * Math.PI * 2;
      pts.push([x + Math.cos(a) * radio, y + Math.sin(a) * radio]);
    }
    this.prisma(pts, z0, z1, capa, opc);
  }
  get vacia() { return this.p.length === 0; }
  get triangulos() { return this.p.length / 9; }
  geometria() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(Int8Array.from(this.n, v => Math.round(v * 127)), 3, true));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    g.setAttribute('capa', new THREE.BufferAttribute(Uint8Array.from(this.k), 1));
    g.computeBoundingSphere();
    return g;
  }
}

/** Reparto de una MallaT por celdas cuadradas, para recorte de cámara y distancia. */
export class Celdas {
  constructor(lado = 250) { this.lado = lado; this.m = new Map(); }
  en(x, y) {
    const i = Math.floor(x / this.lado), j = Math.floor(y / this.lado), k = i + ',' + j;
    let c = this.m.get(k);
    if (!c) this.m.set(k, c = { malla: new MallaT(), cx: (i + 0.5) * this.lado, cy: (j + 0.5) * this.lado });
    return c.malla;
  }
  /** Convierte las celdas en mallas de la escena y devuelve su lista. */
  montar(escena, material, ajustes = {}) {
    const lista = [];
    for (const c of this.m.values()) {
      if (c.malla.vacia) continue;
      const malla = new THREE.Mesh(c.malla.geometria(), material);
      Object.assign(malla, ajustes);
      malla.matrixAutoUpdate = false;
      escena.add(malla);
      lista.push({ malla, cx: c.cx, cy: c.cy });
      c.malla = null;
    }
    return lista;
  }
}

/** Conserva la parte del polígono con a·x + b·y >= c. */
function semiplano(p, a, b, c) {
  const out = [];
  for (let i = 0; i < p.length; i++) {
    const u = p[i], v = p[(i + 1) % p.length];
    const du = a * u[0] + b * u[1] - c, dv = a * v[0] + b * v[1] - c;
    if (du >= 0) out.push(u);
    if ((du >= 0) !== (dv >= 0)) {
      const t = du / (du - dv);
      out.push([u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t]);
    }
  }
  return out;
}

/** Triángulo de mapa recortado por los triángulos del terreno: queda pegado a él, a `alto` m. */
export function drapear(celdas, terreno, a, b, c, capa, alto, baldosa, col = BLANCO) {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (Math.abs(area) < 1e-5) return;
  if (area < 0) [b, c] = [c, b];
  const { x0, y0, paso } = terreno;
  const i0 = Math.floor((Math.min(a[0], b[0], c[0]) - x0) / paso), i1 = Math.floor((Math.max(a[0], b[0], c[0]) - x0) / paso);
  const j0 = Math.floor((Math.min(a[1], b[1], c[1]) - y0) / paso), j1 = Math.floor((Math.max(a[1], b[1], c[1]) - y0) / paso);
  const m = celdas.en((a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3);
  for (let i = i0; i <= i1; i++)
    for (let j = j0; j <= j1; j++) {
      const X = x0 + i * paso, Y = y0 + j * paso;
      let p = semiplano([a, b, c], 1, 0, X);
      if (p.length >= 3) p = semiplano(p, -1, 0, -(X + paso));
      if (p.length >= 3) p = semiplano(p, 0, 1, Y);
      if (p.length >= 3) p = semiplano(p, 0, -1, -(Y + paso));
      if (p.length < 3) continue;
      for (const s of [1, -1]) { // los dos triángulos de la celda, separados por la diagonal
        const q = semiplano(p, s, -s, s * (X - Y));
        if (q.length < 3) continue;
        const v = q.map(e => [e[0], e[1], terreno.alturaEn(e[0], e[1]) + alto]);
        for (let k = 1; k + 1 < v.length; k++) m.plano3(v[0], v[k], v[k + 1], capa, baldosa, col);
      }
    }
}
