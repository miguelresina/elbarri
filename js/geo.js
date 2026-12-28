// Utilidades geométricas 2D en coordenadas de mapa (x=este, y=norte).

export function areaConSigno(p) {
  let a = 0;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += p[j][0] * p[i][1] - p[i][0] * p[j][1];
  return a / 2;
}

/** Copia del anillo en sentido antihorario y sin vértices repetidos. */
export function anilloCCW(pts) {
  const p = pts.filter((v, i) => {
    const w = pts[(i + 1) % pts.length];
    return Math.abs(v[0] - w[0]) > 0.05 || Math.abs(v[1] - w[1]) > 0.05;
  });
  if (areaConSigno(p) < 0) p.reverse();
  return p;
}

export function caja(p) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of p) {
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  return [x0, y0, x1, y1];
}

export function dentro(x, y, p) {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i], [xj, yj] = p[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
}

/** Punto más cercano del segmento ab a (x,y): [px, py, distancia]. */
export function cercanoEnSegmento(x, y, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const l = dx * dx + dy * dy;
  const t = l ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l)) : 0;
  const px = a[0] + dx * t, py = a[1] + dy * t;
  return [px, py, Math.hypot(x - px, y - py)];
}

/** Rejilla espacial uniforme. */
export class Rejilla {
  constructor(lado) { this.lado = lado; this.m = new Map(); this.marca = 0; }
  _k(i, j) { return (i + 2048) * 4096 + (j + 2048); }
  meter(item, x0, y0, x1, y1) {
    const l = this.lado;
    for (let i = Math.floor(x0 / l); i <= Math.floor(x1 / l); i++)
      for (let j = Math.floor(y0 / l); j <= Math.floor(y1 / l); j++) {
        const k = this._k(i, j);
        let c = this.m.get(k);
        if (!c) this.m.set(k, c = []);
        c.push(item);
      }
  }
  buscar(x, y, r) {
    const l = this.lado, out = [], marca = ++this.marca;
    for (let i = Math.floor((x - r) / l); i <= Math.floor((x + r) / l); i++)
      for (let j = Math.floor((y - r) / l); j <= Math.floor((y + r) / l); j++) {
        const c = this.m.get(this._k(i, j));
        if (c) for (const it of c) if (it._marca !== marca) { it._marca = marca; out.push(it); }
      }
    return out;
  }
}

/** Generador pseudoaleatorio determinista. */
export function azar(semilla) {
  let s = (semilla >>> 0) || 1;
  s = Math.imul(s ^ (s >>> 16), 0x45d9f3b) >>> 0;
  s = Math.imul(s ^ (s >>> 16), 0x45d9f3b) >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
