// Relieve real (ICGC): rejilla de 10 m, fila 0 al sur. La cota 0 es la de la iglesia.
// La interpolación sigue los mismos triángulos que la malla, para que nada flote ni se hunda.
export const COTA_IGLESIA = 165.6;

export class Terreno {
  constructor(d) {
    const m = d.meta;
    this.paso = m.paso; this.nx = m.nx; this.ny = m.ny; this.x0 = m.x0; this.y0 = m.y0;
    this.h = new Float32Array(this.nx * this.ny);
    for (let j = 0; j < this.ny; j++)
      for (let i = 0; i < this.nx; i++) this.h[j * this.nx + i] = d.h[j][i] - COTA_IGLESIA;
    this.x1 = this.x0 + (this.nx - 1) * this.paso;
    this.y1 = this.y0 + (this.ny - 1) * this.paso;
  }

  nodo(i, j) { return this.h[j * this.nx + i]; }

  alturaEn(x, y) {
    let gx = (x - this.x0) / this.paso, gy = (y - this.y0) / this.paso;
    gx = gx < 0 ? 0 : gx > this.nx - 1.001 ? this.nx - 1.001 : gx;
    gy = gy < 0 ? 0 : gy > this.ny - 1.001 ? this.ny - 1.001 : gy;
    const i = gx | 0, j = gy | 0, fx = gx - i, fy = gy - j;
    const k = j * this.nx + i, h = this.h;
    const a = h[k], d = h[k + this.nx + 1];
    if (fx >= fy) { const b = h[k + 1]; return a + (b - a) * fx + (d - b) * fy; }
    const c = h[k + this.nx];
    return a + (d - c) * fx + (c - a) * fy;
  }

  /** Cota mínima bajo un anillo (vértices y puntos intermedios). */
  minimo(pts) {
    let min = Infinity;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5));
      for (let k = 0; k < n; k++)
        min = Math.min(min, this.alturaEn(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n));
    }
    return min;
  }
}
