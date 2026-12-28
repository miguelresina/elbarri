// Modelos de los tipos que no vienen en ../modelos.js. El frente mira a +X.
import { Malla } from '../geom.js';
import { modeloVehiculo, asientos } from '../modelos.js';

const NEGRO = '#222226', GRIS = '#2a2d31', LUZ = '#fff4b0', ROJO = '#d32f2f', CRISTAL = '#3d4f61';

import { rueda, chapa, turismo, frontal } from '../volumen.js';
const cuatro = (m, dx, dy, r, a) => { for (const x of [-dx, dx]) for (const y of [-dy, dy]) rueda(m, x, y, r, a); };
const luces = (m, del, tras, y, z) => {
  for (const s of [-y, y]) { frontal(m,del+.01,s,z+.09,.28,.18,LUZ); frontal(m,tras-.015,s,z+.09,.28,.18,ROJO); }
};

/** Caja de cristal: en k. Si los cristales van transparentes (k distinta de m), añade montantes en las esquinas. */
function vidrio(m, k, x, y, w, h, z0, z1, color) {
  k.caja(x, y, w, h, z0, z1, CRISTAL);
  if (k === m) return;
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) m.caja(x + sx * (w / 2 - 0.04), y + sy * (h / 2 - 0.04), 0.09, 0.09, z0, z1, color);
}

function camion(m, k, color, grua) {
  for (const x of [-2.2, -1.1, 2.2]) for (const y of [-0.95, 0.95]) rueda(m, x, y, 0.5, 0.34);
  m.caja(0, 0, 6.4, 1.3, 0.55, 0.85, GRIS);
  m.caja(2.35, 0, 1.7, 2.3, 0.85, 2.0, color);
  vidrio(m, k, 2.4, 0, 1.62, 2.22, 2.0, 2.6, color);
  if (k !== m) asientos(m, 2.45, 0.6, 2.0, 2.28);
  m.caja(2.35, 0, 1.7, 2.3, 2.6, 2.75, color);
  if (grua) {
    m.caja(-0.9, 0, 4.4, 2.2, 0.85, 1.05, '#4a4f55');
    m.caja(-0.2, 0, 0.5, 0.5, 1.05, 2.6, '#e0b020');
    m.caja(-1.5, 0, 2.9, 0.3, 2.45, 2.75, '#e0b020');
    m.caja(-2.9, 0, 0.08, 0.08, 1.5, 2.45, NEGRO);
  } else {
    m.caja(-0.9, 0, 4.4, 2.3, 0.85, 1.05, '#7a5a35');
    for (const x of [-2.3, -0.9, 0.5]) for (const y of [-0.55, 0.55]) m.caja(x, y, 1.15, 0.95, 1.05, 2.0, '#8a5a2c', '#5a2f4a');
  }
  luces(m, 3.2, -3.2, 0.85, 0.95);
}

/** Con `partes`, { chapa, cristal } (cristal transparente aparte, o null); sin él, una sola geometría opaca. */
export function modelo(tipo, color, partes = false, cerca=false) {
  if (tipo === 'ciclomotor' || tipo === 'utilitario' || tipo === 'tractor') return modeloVehiculo(tipo, color, partes,cerca);
  if (tipo === 'tractor_remolque') return modeloVehiculo('tractor', color, partes);
  const m = new Malla(), k = partes ? new Malla() : m;
  if (tipo === 'scooter') {
    rueda(m, -0.62, 0, 0.26, 0.16); rueda(m, 0.68, 0, 0.26, 0.16);
    chapa(m,color,[[-.34,.38,.27,.15,.1],[-.38,.68,.45,.215,.12],[-.38,.82,.39,.18,.115]]);
    m.caja(-0.36, 0, 0.7, 0.3, 0.82, 0.92, NEGRO);
    m.caja(0.12, 0, 0.5, 0.36, 0.3, 0.38, GRIS);
    m.caja(0.48, 0, 0.16, 0.46, 0.38, 1.12, color);
    m.caja(0.5, 0, 0.1, 0.68, 1.12, 1.2, NEGRO);
    m.caja(0.58, 0, 0.06, 0.16, 0.92, 1.06, LUZ);
  } else if (tipo === 'moto') {
    rueda(m, -0.72, 0, 0.38, 0.14); rueda(m, 0.76, 0, 0.4, 0.1);
    m.caja(-0.05, 0, 0.7, 0.26, 0.45, 0.78, GRIS);
    chapa(m,color,[[.08,.78,.28,.13,.08],[.12,.93,.28,.18,.1],[.14,1.04,.2,.14,.094]]);
    m.caja(-0.42, 0, 0.7, 0.22, 0.88, 0.98, NEGRO);
    m.caja(-0.78, 0, 0.4, 0.2, 0.96, 1.02, color);
    m.caja(0.6, 0, 0.1, 0.12, 0.55, 1.2, '#b9bcc0');
    m.caja(0.56, 0, 0.08, 0.76, 1.18, 1.25, NEGRO);
    m.caja(0.74, 0, 0.36, 0.2, 0.86, 0.92, color);
  } else if (tipo === 'bici') {
    rueda(m, -0.55, 0, 0.33, 0.05); rueda(m, 0.55, 0, 0.33, 0.05);
    m.caja(0, 0, 0.9, 0.05, 0.5, 0.56, color);
    m.caja(-0.22, 0, 0.06, 0.05, 0.4, 0.95, color);
    m.caja(-0.24, 0, 0.26, 0.1, 0.95, 1.0, NEGRO);
    m.caja(0.45, 0, 0.06, 0.05, 0.4, 1.08, color);
    m.caja(0.46, 0, 0.06, 0.52, 1.06, 1.1, NEGRO);
  } else if (tipo === 'patinete') {
    rueda(m, -0.42, 0, 0.11, 0.06); rueda(m, 0.42, 0, 0.11, 0.06);
    m.caja(-0.05, 0, 0.7, 0.16, 0.1, 0.16, color);
    m.caja(0.4, 0, 0.05, 0.05, 0.16, 1.08, '#b9bcc0');
    m.caja(0.4, 0, 0.05, 0.46, 1.06, 1.1, NEGRO);
  } else if (tipo === 'skate') {
    for (const x of [-0.26, 0.26]) for (const y of [-0.08, 0.08]) rueda(m, x, y, 0.04, 0.04);
    m.caja(0, 0, 0.6, 0.21, 0.09, 0.12, color);
    for (const x of [-0.36, 0.36]) m.caja(x, 0, 0.14, 0.19, 0.11, 0.14, color);
    m.caja(0, 0, 0.5, 0.19, 0.12, 0.125, NEGRO);
  } else if (tipo === 'berlina') turismo(m, k, color, color, 4.7, false,cerca);
  else if (tipo === 'policia') turismo(m, k, '#f2f4f6', '#f2f4f6', 4.5, true);
  else if (tipo === 'furgoneta') {
    cuatro(m, 1.6, 0.9, 0.36, 0.26);
    chapa(m,color,[[-.55,.4,1.8,.99,.1],[-.55,2.088,1.8,1,.104],[-.55,2.25,1.71,.89,.12]]);
    m.caja(1.6, 0, 0.8, 1.96, 0.4, 1.35, color);
    vidrio(m, k, 1.45, 0, 0.5, 1.9, 1.35, 2.0, color);
    if (k !== m) { m.caja(1.45, 0, 0.5, 1.9, 2.0, 2.06, color); asientos(m, 1.5, 0.5, 1.35, 1.64); }
    m.caja(2.2, 0, 0.45, 1.9, 0.4, 0.95, color);
    m.caja(0, 0, 4.92, 2.04, 0.38, 0.52, GRIS);
    luces(m, 2.43, -2.37, 0.65, 0.68);
  } else if (tipo === 'pickup') {
    cuatro(m, 1.55, 0.88, 0.45, 0.32);
    chapa(m,color,[[0,.44,2.34,.86,.12],[0,.58,2.4,.93,.14,GRIS],[0,.88,2.4,.93,.19],[0,1,2.28,.88,.15]]);
    vidrio(m, k, 0.55, 0, 1.8, 1.75, 1.0, 1.68, color);
    if (k !== m) asientos(m, 0.8, 0.42, 1.0, 1.34);
    m.caja(0.45, 0, 1.5, 1.75, 1.68, 1.78, color);
    for (const y of [-0.87, 0.87]) m.caja(-1.45, y, 1.9, 0.1, 1.0, 1.32, color);
    m.caja(-2.37, 0, 0.08, 1.75, 1.0, 1.32, color);
    luces(m, 2.4, -2.41, 0.65, 0.72);
  } else if (tipo === 'camion') camion(m, k, color, false);
  else if (tipo === 'grua') camion(m, k, color, true);
  else if (tipo === 'quad') {
    cuatro(m, 0.65, 0.5, 0.3, 0.3);
    m.caja(0, 0, 1.2, 0.55, 0.38, 0.75, color);
    for (const x of [-0.62, 0.62]) m.caja(x, 0, 0.55, 1.15, 0.64, 0.72, color);
    m.caja(-0.2, 0, 0.75, 0.3, 0.75, 0.9, NEGRO);
    m.caja(0.4, 0, 0.08, 0.7, 0.95, 1.02, NEGRO);
    m.caja(0.4, 0, 0.1, 0.1, 0.72, 0.95, GRIS);
    m.caja(0.92, 0, 0.05, 0.3, 0.55, 0.68, LUZ);
  }
  return partes ? { chapa: m.geometria(), cristal: k.vacia ? null : k.geometria() } : m.geometria();
}

/** Remolque con el origen en su eje (a `lanza` del enganche). */
export function modeloRemolque(r) {
  const m = new Malla();
  for (const y of [-0.95, 0.95]) rueda(m, 0, y, 0.55, 0.3);
  m.caja(0, 0, r.largo, 1.7, 0.75, 0.95, '#3a3a3c');
  for (const y of [-0.95, 0.95]) m.caja(0, y, r.largo, 0.1, 0.95, 1.7, '#9c3b2a');
  for (const x of [-r.largo / 2, r.largo / 2]) m.caja(x, 0, 0.1, 1.9, 0.95, 1.7, '#9c3b2a');
  m.caja(0, 0, r.largo - 0.3, 1.7, 0.95, 1.45, '#5a2f4a');
  m.caja((r.lanza + r.largo / 2) / 2, 0, r.lanza - r.largo / 2, 0.14, 0.75, 0.88, GRIS);
  return m.geometria();
}
