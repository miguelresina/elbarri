// Geometría compacta para las celdas del mundo: se escribe directamente en arrays tipados
// (27 bytes por vértice en vez de 36) y la copia en memoria se suelta al subirla a la GPU.
import * as THREE from '../../vendor/three.module.js';
import { MallaT } from '../geom.js';

const BLANCO = [1, 1, 1];
const byteColor = v => { const b = Math.round(v * 127); return b < 0 ? 0 : b > 255 ? 255 : b; };

function soltar() { this.array = null; }

function atributo(arr, n, tam, normalizado, liberar) {
  // Si se va a soltar al subirla, basta una vista (sin copiar); si se conserva, una copia justa.
  const a = new THREE.BufferAttribute(liberar ? arr.subarray(0, n * tam) : arr.slice(0, n * tam), tam, normalizado);
  if (liberar) a.onUpload(soltar);
  return a;
}

function esfera(g, c) {
  const cx = (c[0] + c[3]) / 2, cy = (c[1] + c[4]) / 2, cz = (c[2] + c[5]) / 2;
  g.boundingBox = new THREE.Box3(new THREE.Vector3(c[0], c[1], c[2]), new THREE.Vector3(c[3], c[4], c[5]));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(cx, cy, cz), Math.hypot(c[3] - c[0], c[4] - c[1], c[5] - c[2]) / 2 + 0.01);
}

class Base {
  _iniciar(reserva) {
    this.nv = 0; this.cap = reserva;
    this.P = new Float32Array(reserva * 3); this.N = new Int8Array(reserva * 3); this.C = new Uint8Array(reserva * 3);
    this.caja3 = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  }
}

/** Misma interfaz que MallaT (geom.js): textura por capas. Puntos de mapa [x, y, z]. */
export class MallaC extends MallaT {
  constructor(reserva = 1536) {
    super();
    Base.prototype._iniciar.call(this, reserva);
    this.U = new Float32Array(reserva * 2); this.K = new Uint8Array(reserva);
  }
  _crecer(min) {
    let cap = this.cap;
    while (cap < min) cap *= 2;
    const cp = (A, n) => { const B = new A.constructor(cap * n); B.set(A.subarray(0, this.nv * n)); return B; };
    this.P = cp(this.P, 3); this.N = cp(this.N, 3); this.C = cp(this.C, 3); this.U = cp(this.U, 2); this.K = cp(this.K, 1);
    this.cap = cap;
  }
  tri(a, b, c, capa, ua, ub, uc, ca = BLANCO, cb = ca, cc = ca) {
    const ax = a[0], ay = a[2], az = -a[1], bx = b[0], by = b[2], bz = -b[1], cx = c[0], cy = c[2], cz = -c[1];
    const ux = bx - ax, uy = by - ay, uz = bz - az, vx = cx - ax, vy = cy - ay, vz = cz - az;
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz);
    if (l < 1e-9) return;
    if (this.nv + 3 > this.cap) this._crecer(this.nv + 3);
    nx = Math.round(nx / l * 127); ny = Math.round(ny / l * 127); nz = Math.round(nz / l * 127);
    const P = this.P, N = this.N, C = this.C, U = this.U, K = this.K, bb = this.caja3;
    let i = this.nv * 3, j = this.nv * 2, k = this.nv;
    P[i] = ax; P[i + 1] = ay; P[i + 2] = az; P[i + 3] = bx; P[i + 4] = by; P[i + 5] = bz; P[i + 6] = cx; P[i + 7] = cy; P[i + 8] = cz;
    for (let v = 0; v < 9; v += 3) { N[i + v] = nx; N[i + v + 1] = ny; N[i + v + 2] = nz; }
    C[i] = byteColor(ca[0]); C[i + 1] = byteColor(ca[1]); C[i + 2] = byteColor(ca[2]);
    C[i + 3] = byteColor(cb[0]); C[i + 4] = byteColor(cb[1]); C[i + 5] = byteColor(cb[2]);
    C[i + 6] = byteColor(cc[0]); C[i + 7] = byteColor(cc[1]); C[i + 8] = byteColor(cc[2]);
    U[j] = ua[0]; U[j + 1] = ua[1]; U[j + 2] = ub[0]; U[j + 3] = ub[1]; U[j + 4] = uc[0]; U[j + 5] = uc[1];
    K[k] = K[k + 1] = K[k + 2] = capa;
    for (let v = 0; v < 9; v += 3) {
      const x = P[i + v], y = P[i + v + 1], z = P[i + v + 2];
      if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (z < bb[2]) bb[2] = z;
      if (x > bb[3]) bb[3] = x; if (y > bb[4]) bb[4] = y; if (z > bb[5]) bb[5] = z;
    }
    this.nv += 3;
  }
  /** Añade el contenido de otra MallaC. */
  anexar(o) {
    if (!o || !o.nv) return;
    if (this.nv + o.nv > this.cap) this._crecer(this.nv + o.nv);
    this.P.set(o.P.subarray(0, o.nv * 3), this.nv * 3); this.N.set(o.N.subarray(0, o.nv * 3), this.nv * 3);
    this.C.set(o.C.subarray(0, o.nv * 3), this.nv * 3); this.U.set(o.U.subarray(0, o.nv * 2), this.nv * 2);
    this.K.set(o.K.subarray(0, o.nv), this.nv);
    for (let k = 0; k < 3; k++) { this.caja3[k] = Math.min(this.caja3[k], o.caja3[k]); this.caja3[k + 3] = Math.max(this.caja3[k + 3], o.caja3[k + 3]); }
    this.nv += o.nv;
  }
  get vacia() { return this.nv === 0; }
  get triangulos() { return this.nv / 3; }
  /** liberar: suelta la copia en memoria al subirla (la celda se reconstruye si se pierde el contexto). */
  geometria(liberar = true) {
    const g = new THREE.BufferGeometry(), n = this.nv;
    g.setAttribute('position', atributo(this.P, n, 3, false, liberar));
    g.setAttribute('normal', atributo(this.N, n, 3, true, liberar));
    g.setAttribute('color', atributo(this.C, n, 3, true, liberar));
    g.setAttribute('uv', atributo(this.U, n, 2, false, liberar));
    g.setAttribute('capa', atributo(this.K, n, 1, false, liberar));
    esfera(g, this.caja3);
    g.userData.bytes = n * 27;
    g.userData.triangulos = n / 3;
    return g;
  }
}

/** Geometría de color por vértice (árboles): posiciones ya en coordenadas de Three. */
export class MallaV {
  constructor(reserva = 3072) { Base.prototype._iniciar.call(this, reserva); }
  _crecer(min) {
    let cap = this.cap;
    while (cap < min) cap *= 2;
    const cp = A => { const B = new A.constructor(cap * 3); B.set(A.subarray(0, this.nv * 3)); return B; };
    this.P = cp(this.P); this.N = cp(this.N); this.C = cp(this.C);
    this.cap = cap;
  }
  /**
   * Copia un modelo (arrays p, n, c de una Malla de geom.js) girado en Y, escalado y trasladado.
   * Equivale a la matriz que antes llevaba cada instancia.
   */
  copiar(modelo, x, y, z, escala, giro) {
    const n = modelo.p.length / 3;
    if (this.nv + n > this.cap) this._crecer(this.nv + n);
    const co = Math.cos(giro), si = Math.sin(giro), P = this.P, N = this.N, C = this.C, bb = this.caja3;
    const p = modelo.p, nn = modelo.n, c = modelo.c;
    let i = this.nv * 3;
    for (let k = 0; k < n * 3; k += 3, i += 3) {
      const px = (p[k] * co + p[k + 2] * si) * escala + x, py = p[k + 1] * escala + y, pz = (-p[k] * si + p[k + 2] * co) * escala + z;
      P[i] = px; P[i + 1] = py; P[i + 2] = pz;
      N[i] = Math.round((nn[k] * co + nn[k + 2] * si) * 127); N[i + 1] = Math.round(nn[k + 1] * 127); N[i + 2] = Math.round((-nn[k] * si + nn[k + 2] * co) * 127);
      C[i] = Math.round(c[k] * 255); C[i + 1] = Math.round(c[k + 1] * 255); C[i + 2] = Math.round(c[k + 2] * 255);
      if (px < bb[0]) bb[0] = px; if (py < bb[1]) bb[1] = py; if (pz < bb[2]) bb[2] = pz;
      if (px > bb[3]) bb[3] = px; if (py > bb[4]) bb[4] = py; if (pz > bb[5]) bb[5] = pz;
    }
    this.nv += n;
  }
  /** Copia una geometría de color por vértice (sin índices) transformada por una matriz de giro y traslación. */
  copiarGeometria(geo, matriz) {
    const p = geo.attributes.position.array, nn = geo.attributes.normal.array, c = geo.attributes.color.array, n = p.length / 3, e = matriz.elements;
    if (this.nv + n > this.cap) this._crecer(this.nv + n);
    const P = this.P, N = this.N, C = this.C, bb = this.caja3;
    let i = this.nv * 3;
    for (let k = 0; k < n * 3; k += 3, i += 3) {
      const x = p[k], y = p[k + 1], z = p[k + 2], a = nn[k], b = nn[k + 1], d = nn[k + 2];
      const px = e[0] * x + e[4] * y + e[8] * z + e[12], py = e[1] * x + e[5] * y + e[9] * z + e[13], pz = e[2] * x + e[6] * y + e[10] * z + e[14];
      P[i] = px; P[i + 1] = py; P[i + 2] = pz;
      N[i] = Math.round((e[0] * a + e[4] * b + e[8] * d) * 127); N[i + 1] = Math.round((e[1] * a + e[5] * b + e[9] * d) * 127); N[i + 2] = Math.round((e[2] * a + e[6] * b + e[10] * d) * 127);
      C[i] = Math.round(c[k] * 255); C[i + 1] = Math.round(c[k + 1] * 255); C[i + 2] = Math.round(c[k + 2] * 255);
      if (px < bb[0]) bb[0] = px; if (py < bb[1]) bb[1] = py; if (pz < bb[2]) bb[2] = pz;
      if (px > bb[3]) bb[3] = px; if (py > bb[4]) bb[4] = py; if (pz > bb[5]) bb[5] = pz;
    }
    this.nv += n;
  }
  get vacia() { return this.nv === 0; }
  geometria(liberar = true) {
    const g = new THREE.BufferGeometry(), n = this.nv;
    g.setAttribute('position', atributo(this.P, n, 3, false, liberar));
    g.setAttribute('normal', atributo(this.N, n, 3, true, liberar));
    g.setAttribute('color', atributo(this.C, n, 3, true, liberar));
    esfera(g, this.caja3);
    g.userData.bytes = n * 18;
    g.userData.triangulos = n / 3;
    return g;
  }
}

/** Malla que descarta lo que recibe: para construir un nivel sin los detalles. */
export class Sumidero {
  tri() {} quad() {} pared() {} plano3() {} plano4() {} prisma() {} caja() {} bloque() {} cono() {} tambor() {} anexar() {}
  get vacia() { return true; }
  get triangulos() { return 0; }
}
export const SUMIDERO = new Sumidero();
