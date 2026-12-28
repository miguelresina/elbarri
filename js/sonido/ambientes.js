// Paisaje sonoro por distrito, hora y clima, mezclado con fundidos.
const CAPAS_AMB = ['aire', 'murmullo', 'trafico', 'camiones', 'viento', 'cigarras', 'grillos', 'tractorLejano', 'industria', 'catenaria', 'hojas', 'lluvia'];

const ZONAS = {
  casco: { aire: 0.5, murmullo: 0.55, trafico: 0.08 },
  eixample: { aire: 0.6, murmullo: 0.2, trafico: 0.3 },
  nacional: { trafico: 0.8, camiones: 0.6, viento: 0.15 },
  vinas: { aire: 0.3, viento: 0.4, cigarras: 0.6, grillos: 0.7, tractorLejano: 0.3 },
  poligono: { industria: 0.7, camiones: 0.4, trafico: 0.2 },
  estacion: { aire: 0.4, catenaria: 0.7, trafico: 0.2, murmullo: 0.1 },
  bosque: { viento: 0.25, hojas: 0.8, cigarras: 0.35, grillos: 0.5, aire: 0.3 },
  pueblo: { aire: 0.5, murmullo: 0.2, trafico: 0.2, grillos: 0.3 },
};
const ZONA_DE = { 'Nucli Antic': 'casco', "L'Eixample": 'eixample', 'La Nacional': 'nacional', 'Les Vinyes': 'vinas', 'Els Polígons': 'poligono', "L'Estació": 'estacion', 'La Gornal': 'pueblo', 'Banyeres': 'pueblo' };
export const NOMBRES_ZONA = Object.keys(ZONAS);
export const zonaDe = (distrito, enBosque) => enBosque ? 'bosque' : ZONA_DE[distrito] || distrito && ZONAS[distrito] && distrito || 'vinas';

/** Ganancia de cada capa. hora 0-24; clima 'sol' | 'viento' | 'tormenta' | 'niebla'. */
export function mezclaDe(zona, hora, clima = 'sol') {
  const m = Object.fromEntries(CAPAS_AMB.map(k => [k, ZONAS[zona]?.[k] || 0]));
  const noche = hora >= 22 || hora < 6, siesta = hora >= 14 && hora < 17;
  if (noche) {
    m.murmullo = 0; m.cigarras = 0; m.tractorLejano = 0;
    m.trafico *= 0.3; m.camiones *= 0.5; m.industria *= 0.4; m.aire *= 0.7;
    if (zona === 'casco' || zona === 'eixample') m.grillos = 0.15;
  } else m.grillos = 0;
  if (siesta) {
    for (const k in m) m[k] *= k === 'cigarras' ? 1 : zona === 'nacional' ? 0.6 : 0.15;
    if (zona === 'casco' || zona === 'eixample') m.cigarras = 0.12;
  }
  if (hora >= 18 && hora < 21 && zona === 'casco') m.murmullo = 0.8; // paseo y terrazas
  if (clima === 'viento') m.viento = Math.max(m.viento, 0.9);
  if (clima === 'tormenta') { m.lluvia = 0.9; m.viento = Math.max(m.viento, 0.7); m.cigarras = m.grillos = 0; m.murmullo *= 0.2; }
  if (clima === 'niebla') for (const k in m) m[k] *= 0.6;
  return m;
}

export class Ambientes {
  constructor(motor) { this.m = motor; this.voces = {}; this.mezcla = {}; this.t = 0; this.zona = null; }

  actualizar(dt, { zona, hora, clima }) {
    this.zona = zona;
    const m = this.mezcla = mezclaDe(zona, hora, clima);
    const ahora = this.m.ctx.currentTime;
    for (const k of CAPAS_AMB) {
      let v = this.voces[k];
      if (v && !v.voz.viva) v = this.voces[k] = null;
      if (m[k] > 0.01) {
        if (!v) {
          const voz = this.m.tocar('amb.' + k, { bus: 'ambiente', prioridad: 80, vol: 0, desde: Math.random() * 8 });
          if (!voz) continue;
          v = this.voces[k] = { voz };
        }
        v.cero = null;
        v.voz.volumen(m[k], 1.5);
      } else if (v) {
        v.voz.volumen(0, 1.5);
        v.cero ??= ahora;
        if (ahora - v.cero > 6) { v.voz.parar(); this.voces[k] = null; }
      }
    }
    this._sucesos(dt, hora, clima);
  }

  _sucesos(dt, hora, clima) {
    if ((this.t -= dt) > 0) return;
    this.t = 2.5 + Math.random() * 5;
    const o = this.m.oyente, z = this.zona, dia = hora >= 7 && hora < 21;
    const cerca = (r = 30) => ({ x: o.x + (Math.random() - 0.5) * 2 * r, y: o.y + (Math.random() - 0.5) * 2 * r });
    const op = (n, extra = {}) => this.m.tocar('suceso.' + n, { bus: 'ambiente', prioridad: 20, pos: cerca(), rango: 90, ritmo: 0.9 + Math.random() * 0.2, ...extra });
    if (clima === 'tormenta' && Math.random() < 0.3) return op('trueno', { pos: null, prioridad: 40 });
    if (z === 'casco' && ((hora >= 7 && hora < 14) || (hora >= 17 && hora < 21)) && Math.random() < (hora < 10 ? 0.55 : 0.2)) return op('persiana', { vol: 0.7 });
    if (z === 'casco' && ((hora >= 7 && hora < 11) || (hora >= 18 && hora < 21.5))) return op('golondrina');
    if ((z === 'bosque' || z === 'vinas' || z === 'eixample') && dia && !(hora >= 14 && hora < 17)) return op('pajaro');
  }

  parar() { for (const k in this.voces) { this.voces[k]?.voz.parar(0.5); this.voces[k] = null; } }
}
