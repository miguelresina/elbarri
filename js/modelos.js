// Modelos sencillos de vehículos y figuras. El frente mira a +X.
import { Malla } from './geom.js';

function rueda(m, x, y, radio, ancho) {
  const n = 8;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2;
    const p = (ang, z) => [x + Math.cos(ang) * radio, radio + Math.sin(ang) * radio, z];
    const z0 = -y - ancho / 2, z1 = -y + ancho / 2;
    m.quad(p(a, z1), p(a, z0), p(b, z0), p(b, z1), '#1d1d1f');
    m.tri([x, radio, z1], p(a, z1), p(b, z1), i % 2 ? '#2a2a2c' : '#55575c');
    m.tri([x, radio, z0], p(b, z0), p(a, z0), i % 2 ? '#2a2a2c' : '#55575c');
  }
}

const ASIENTO = '#1b1c20';
/** Dos asientos delanteros vistos a través de los cristales (solo cuando el cristal es transparente). */
export function asientos(m, x, y, z0, z1) {
  for (const s of [-y, y]) { m.caja(x - 0.2, s, 0.12, 0.46, z0, z1, ASIENTO); m.caja(x, s, 0.46, 0.46, z0, z0 + 0.12, ASIENTO); }
}

/**
 * Habitáculo acristalado con parabrisas y luneta inclinados y techo del color de la carrocería.
 * k: malla de los cristales (la misma m si van opacos).
 */
function cabina(m, color, k) {
  const p = (x, z, y) => [x, z, -y];
  const b = [[-1.5, -0.78], [0.8, -0.78], [0.8, 0.78], [-1.5, 0.78]].map(([x, y]) => p(x, 0.95, y));
  const t = [[-1.3, -0.68], [0.22, -0.68], [0.22, 0.68], [-1.3, 0.68]].map(([x, y]) => p(x, 1.52, y));
  for (let i = 0; i < 4; i++) k.quad(b[i], b[(i + 1) % 4], t[(i + 1) % 4], t[i], i % 2 ? '#46586a' : '#33404d');
  m.caja(-0.54, 0, 1.56, 1.4, 1.52, 1.59, color);
  for (const y of [-0.74, 0.74]) m.caja(-0.4, y, 0.1, 0.05, 0.95, 1.5, color);
  if (k === m) return;
  // Con cristal transparente: montantes en las cuatro esquinas (por fuera y por dentro) y asientos.
  const mez = (u, w, f) => [u[0] + (w[0] - u[0]) * f, u[1] + (w[1] - u[1]) * f, u[2] + (w[2] - u[2]) * f];
  for (let i = 0; i < 4; i++) for (const j of [(i + 1) % 4, (i + 3) % 4]) {
    const b2 = mez(b[i], b[j], 0.06), t2 = mez(t[i], t[j], 0.07);
    if (j === (i + 1) % 4) { m.quad(b[i], b2, t2, t[i], color); m.quad(b2, b[i], t[i], t2, ASIENTO); }
    else { m.quad(b2, b[i], t[i], t2, color); m.quad(b[i], b2, t2, t[i], ASIENTO); }
  }
  asientos(m, -0.25, 0.36, 0.95, 1.2);
}

/**
 * Geometría de un vehículo. Con `partes`, devuelve { chapa, cristal } para dibujar los cristales
 * transparentes (se ve a quien conduce); sin él, una sola geometría con los cristales opacos.
 */
export function modeloVehiculo(tipo, color, partes = false) {
  const m = new Malla(), k = partes ? new Malla() : m;
  if (tipo === 'ciclomotor') {
    rueda(m, -0.6, 0, 0.3, 0.14); rueda(m, 0.62, 0, 0.3, 0.14);
    m.caja(-0.15, 0, 0.95, 0.34, 0.4, 0.75, color);
    m.caja(-0.3, 0, 0.7, 0.28, 0.75, 0.87, '#222226');
    m.caja(0.45, 0, 0.18, 0.3, 0.45, 1.05, color);
    m.caja(0.48, 0, 0.1, 0.72, 1.05, 1.13, '#222226');
    m.caja(0.57, 0, 0.1, 0.16, 0.92, 1.06, '#fff4b0');
  } else if (tipo === 'utilitario') {
    for (const x of [-1.15, 1.15]) for (const y of [-0.75, 0.75]) rueda(m, x, y, 0.33, 0.24);
    m.caja(0, 0, 3.7, 1.65, 0.33, 0.95, color);
    cabina(m, color, k);
    m.caja(1.87, 0, 0.04, 0.7, 0.5, 0.68, '#2a2d31');
    m.caja(0, 0, 3.74, 1.67, 0.33, 0.47, '#2a2d31');
    for (const y of [-0.55, 0.55]) {
      m.caja(1.86, y, 0.06, 0.32, 0.65, 0.85, '#fff4b0');
      m.caja(-1.86, y, 0.06, 0.32, 0.65, 0.85, '#d32f2f');
    }
  } else { // tractor
    for (const y of [-0.85, 0.85]) { rueda(m, -0.7, y, 0.8, 0.45); rueda(m, 1.15, y * 0.85, 0.45, 0.28); }
    m.caja(0.65, 0, 1.6, 0.8, 0.7, 1.45, color);
    m.caja(-0.6, 0, 1.3, 1.25, 0.8, 1.15, color);
    for (const x of [-1.15, -0.1]) for (const y of [-0.55, 0.55]) m.caja(x, y, 0.09, 0.09, 1.15, 2.45, '#2a2a2c');
    m.caja(-0.62, 0, 1.3, 1.35, 2.45, 2.57, color);
    m.caja(-0.8, 0, 0.45, 0.5, 1.15, 1.35, '#222226');
    m.caja(1.05, 0.25, 0.14, 0.14, 1.45, 2.4, '#3a3a3c');
    m.caja(1.47, 0, 0.06, 0.6, 1.0, 1.25, '#fff4b0');
  }
  return partes ? { chapa: m.geometria(), cristal: k.vacia ? null : k.geometria() } : m.geometria();
}

const octo = (x, rx, ry) => Array.from({ length: 8 }, (_, i) => {
  const a = (i + 0.5) * Math.PI / 4;
  return [x + Math.cos(a) * rx, Math.sin(a) * ry];
});
const PIEL = '#d4a17a';

/** Sudadera con capucha, cabeza y gorra hacia atrás (sin piernas), origen en el suelo. parte: 'ropa', 'cabeza' o ambas. */
export function modeloTorso(ropa, gorra, parte, mochila = false) {
  const m = new Malla();
  if (parte !== 'cabeza') {
    m.prisma(octo(0, 0.17, 0.24), 0.84, 1.02, ropa);
    m.prisma(octo(0.01, 0.18, 0.28), 1.02, 1.42, ropa);
    m.prisma(octo(0, 0.14, 0.22), 1.42, 1.49, ropa);
    for (const y of [-0.32, 0.32]) m.prisma(octo(0, 0.085, 0.08).map(([px, py]) => [px, py + y]), 0.95, 1.4, ropa);
    m.caja(-0.16, 0, 0.14, 0.3, 1.3, 1.52, ropa); // capucha caída
    m.caja(0.18, 0, 0.02, 0.26, 0.98, 1.1, '#7a251f'); // bolsillo
  }
  if (parte !== 'ropa') {
    for (const y of [-0.32, 0.32]) m.caja(0.01, y, 0.1, 0.09, 0.84, 0.95, PIEL);
    m.prisma(octo(0, 0.07, 0.07), 1.46, 1.54, PIEL);
    m.prisma(octo(0.01, 0.135, 0.125), 1.52, 1.78, PIEL);
    for (const y of [-0.05, 0.05]) m.caja(0.14, y, 0.02, 0.035, 1.66, 1.69, '#2a1c14');
    m.prisma(octo(-0.04, 0.12, 0.135), 1.56, 1.74, '#2e1f16'); // pelo
    m.prisma(octo(0, 0.15, 0.14), 1.73, 1.83, gorra);
    m.caja(-0.19, 0, 0.13, 0.18, 1.73, 1.76, gorra); // visera hacia atrás
  }
  if (mochila) {
    m.caja(-0.28, 0, 0.18, 0.34, 1.02, 1.36, '#3d5a3a');
    m.caja(-0.38, 0, 0.05, 0.24, 1.05, 1.2, '#31482f');
    for (const y of [-0.15, 0.15]) m.caja(0.19, y, 0.02, 0.05, 1.12, 1.44, '#31482f');
  }
  return m.geometria();
}

/** Pierna con el pivote en la cadera (origen). */
export function modeloPierna(pantalon) {
  const m = new Malla();
  m.prisma(octo(0, 0.1, 0.1), -0.42, 0.02, pantalon);
  m.prisma(octo(0, 0.082, 0.082), -0.79, -0.42, pantalon);
  m.caja(0.05, 0, 0.3, 0.17, -0.86, -0.77, '#e8e6e0');
  m.caja(0.05, 0, 0.31, 0.175, -0.86, -0.835, '#4a4a4a');
  return m.geometria();
}
