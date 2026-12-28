// Qué hay bajo las ruedas. Se deduce de las vías y áreas del mapa, con los mismos criterios que suelo.js.
import { Rejilla, caja, dentro, cercanoEnSegmento } from '../geo.js';
import { ANCHOS } from '../mapa.js';

export const SUPERFICIES = {
  asfalto: { agarre: 1.0, vel: 1.0, rod: 0, vibra: 0 },
  adoquin: { agarre: 0.82, vel: 0.93, rod: 0.2, vibra: 0.010 },
  tierra: { agarre: 0.66, vel: 0.75, rod: 0.6, vibra: 0.018 },
  campo: { agarre: 0.58, vel: 0.5, rod: 1.5, vibra: 0.03 },
  vina: { agarre: 0.5, vel: 0.4, rod: 2.0, vibra: 0.035 },
};
const GRANDES = ['primary', 'primary_link', 'secondary', 'tertiary', 'tertiary_link'];
const RADIO_CASCO = 240;

export function crearSuperficies(mapa) {
  const vias = new Rejilla(30), areas = new Rejilla(60);
  for (const v of mapa.datos.roads) {
    const w = (ANCHOS[v.kind] ?? 4) / 2 + 0.6;
    for (let i = 1; i < v.pts.length; i++) {
      const a = v.pts[i - 1], b = v.pts[i];
      vias.meter({ a, b, w, k: v.kind }, Math.min(a[0], b[0]) - w, Math.min(a[1], b[1]) - w, Math.max(a[0], b[0]) + w, Math.max(a[1], b[1]) + w);
    }
  }
  for (const a of mapa.datos.areas) {
    if (!['vineyard', 'pedestrian', 'parking', 'platform'].includes(a.kind)) continue;
    areas.meter({ pts: a.pts, k: a.kind }, ...caja(a.pts));
  }
  const deVia = (k, x, y) => {
    if (GRANDES.includes(k)) return 'asfalto';
    const casco = Math.hypot(x, y) < RADIO_CASCO;
    if (k === 'path' || k === 'track') return 'tierra';
    if (k === 'footway' || k === 'steps') return casco ? 'adoquin' : 'tierra';
    if (k === 'pedestrian' || casco) return 'adoquin';
    return 'asfalto';
  };
  const RANGO = { asfalto: 3, adoquin: 2, tierra: 1 };
  return (x, y) => {
    let mejor = null;
    for (const s of vias.buscar(x, y, 0.1)) {
      if (cercanoEnSegmento(x, y, s.a, s.b)[2] >= s.w) continue;
      const n = deVia(s.k, x, y);
      if (!mejor || RANGO[n] > RANGO[mejor]) mejor = n;
    }
    if (mejor) return mejor;
    let vina = false;
    for (const a of areas.buscar(x, y, 0.1)) {
      if (!dentro(x, y, a.pts)) continue;
      if (a.k === 'vineyard') vina = true;
      else return Math.hypot(x, y) < RADIO_CASCO ? 'adoquin' : 'asfalto';
    }
    return vina ? 'vina' : 'campo';
  };
}
