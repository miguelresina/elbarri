// Modelos sencillos de vehículos y figuras. El frente mira a +X.
import { Malla } from './geom.js';

import { rueda, chapa, turismo, frontal } from './volumen.js';
export { modeloTorso, modeloPierna } from './volumen.js';

const ASIENTO = '#1b1c20';
/** Dos asientos delanteros vistos a través de los cristales (solo cuando el cristal es transparente). */
export function asientos(m, x, y, z0, z1) {
  for (const s of [-y, y]) { m.caja(x - 0.2, s, 0.12, 0.46, z0, z1, ASIENTO); m.caja(x, s, 0.46, 0.46, z0, z0 + 0.12, ASIENTO); }
}

/**
 * Geometría de un vehículo. Con `partes`, devuelve { chapa, cristal } para dibujar los cristales
 * transparentes (se ve a quien conduce); sin él, una sola geometría con los cristales opacos.
 */
export function modeloVehiculo(tipo, color, partes = false, cerca=false) {
  const m = new Malla(), k = partes ? new Malla() : m;
  if (tipo === 'ciclomotor') {
    rueda(m, -0.6, 0, 0.3, 0.14); rueda(m, 0.62, 0, 0.3, 0.14);
    chapa(m,color,[[-.21,.39,.39,.145,.09],[-.18,.61,.53,.213,.13],[-.23,.75,.42,.172,.12]]);
    m.caja(-0.3, 0, 0.7, 0.28, 0.75, 0.87, '#222226');
    chapa(m,color,[[.54,.38,.097,.14,.065],[.407,1.05,.089,.147,.061]]);
    m.caja(0.48, 0, 0.1, 0.72, 1.05, 1.13, '#222226');
    frontal(m,.53,0,.98,.15,.116,'#fff4b0');
  } else if (tipo === 'utilitario') {
    turismo(m,k,color,color,3.7,false,cerca);
  } else { // tractor
    for (const y of [-0.85, 0.85]) { rueda(m, -0.7, y, 0.8, 0.45); rueda(m, 1.15, y * 0.85, 0.45, 0.28); }
    chapa(m,color,[[.65,.7,.8,.38,.08],[.65,1.31,.8,.41,.13],[.65,1.45,.74,.34,.1]]);
    m.caja(-0.6, 0, 1.3, 1.25, 0.8, 1.15, color);
    for (const x of [-1.15, -0.1]) for (const y of [-0.55, 0.55]) m.caja(x, y, 0.09, 0.09, 1.15, 2.45, '#2a2a2c');
    m.caja(-0.62, 0, 1.3, 1.35, 2.45, 2.57, color);
    m.caja(-0.8, 0, 0.45, 0.5, 1.15, 1.35, '#222226');
    m.caja(1.05, 0.25, 0.14, 0.14, 1.45, 2.4, '#3a3a3c');
    m.caja(1.47, 0, 0.06, 0.6, 1.0, 1.25, '#fff4b0');
  }
  return partes ? { chapa: m.geometria(), cristal: k.vacia ? null : k.geometria() } : m.geometria();
}
