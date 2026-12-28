// Motores (propio y de los coches cercanos) y derrape.
import { MOTORES } from './sintesis.js';

/** Familia de sonido a partir del nombre de tipo de vehículo. */
export function familia(tipo = '') {
  if (MOTORES[tipo]) return tipo;
  if (/bici|skate|monopat|patinete/i.test(tipo)) return null; // sin motor (el patinete es eléctrico: no hay sonido de motor eléctrico todavía)
  if (/ciclo|scooter|49|vespino/i.test(tipo)) return 'ciclomotor';
  if (/moto|cross|quad/i.test(tipo)) return 'moto';
  if (/tractor|vendimia|agri/i.test(tipo)) return 'tractor';
  if (/cami|bus|grua|grúa|furgon/i.test(tipo)) return 'camion';
  return 'utilitario';
}
const MARCHAS = { ciclomotor: 1, utilitario: 4, tractor: 2, moto: 5, camion: 6 };
const VOL = { ciclomotor: 0.5, utilitario: 0.55, tractor: 0.75, moto: 0.6, camion: 0.75 };

/** Régimen 0-1 estimado cuando la física no da rpm. */
export function rpmEstimada(fam, v, max, gas) {
  const k = Math.min(1, Math.abs(v) / (max || 20)), n = MARCHAS[fam];
  if (k < 0.02) return gas ? 0.35 : 0;
  if (n === 1) return Math.min(1, 0.3 + k * 0.6 + (gas ? 0.12 : 0)); // variador
  const marcha = Math.min(n - 1, Math.floor(k * n)), dentro = k * n - marcha;
  return Math.min(1, (marcha ? 0.3 : 0.1) + dentro * (marcha ? 0.55 : 0.75) + (gas ? 0.1 : 0));
}

export class Motores {
  constructor(motor) { this.m = motor; this.propio = null; this.otros = new Map(); this.rpm = 0; }

  /** veh: {tipo, rpm 0-1, carga 0-1} o null */
  miVehiculo(veh, dt) {
    if (!veh) { this.propio?.voz.parar(0.3); this.propio = null; return; }
    const fam = familia(veh.tipo);
    if (this.propio && (this.propio.fam !== fam || !this.propio.voz.viva)) { this.propio.voz.parar(); this.propio = null; }
    if (!this.propio) {
      const voz = this.m.tocar('motor.' + fam, { prioridad: 90, vol: 0, filtrable: true, ritmo: 0.7 });
      if (!voz) return;
      this.propio = { voz, fam };
      this.rpm = 0;
    }
    this.rpm += (veh.rpm - this.rpm) * Math.min(1, dt * 8);
    const c = veh.carga;
    this.propio.voz.ritmo(0.7 + this.rpm * 1.4);
    this.propio.voz.volumen(VOL[fam] * (0.55 + 0.3 * c + 0.15 * this.rpm));
    this.propio.voz.filtro.frequency.setTargetAtTime(700 + this.rpm * 2500 + c * 4000, this.m.ctx.currentTime, 0.08);
  }

  /** Solo suenan los 3 vehículos ajenos más cercanos (< 60 m). lista: [{clave, x, y, v, tipo}] */
  ajenos(lista) {
    const o = this.m.oyente;
    const cerca = lista.map(c => ({ c, d: Math.hypot(c.x - o.x, c.y - o.y) })).filter(e => e.d < 60)
      .sort((a, b) => a.d - b.d).slice(0, 3);
    const quedan = new Set(cerca.map(e => e.c.clave));
    for (const [k, v] of this.otros) if (!quedan.has(k) || !v.viva) { v.parar(0.3); this.otros.delete(k); }
    for (const { c } of cerca) {
      const fam = familia(c.tipo), ritmo = 0.75 + Math.min(1.2, Math.abs(c.v) / 18);
      let v = this.otros.get(c.clave);
      if (!v) {
        v = this.m.tocar('motor.' + fam, { prioridad: 40, vol: 0.5, pos: c, rango: 60, ritmo, entrada: 0.3, desde: Math.random() });
        if (!v) continue;
        this.otros.set(c.clave, v);
      }
      v.mover(c.x, c.y);
      v.ritmo(ritmo, 0.15);
    }
  }

  derrapar(intensidad, tierra) {
    const n = 'derrape.' + (tierra ? 'tierra' : 'asfalto');
    if (this.chirrido && (this.chirrido.nombre !== n || intensidad <= 0.02 || !this.chirrido.viva)) { this.chirrido.parar(0.15); this.chirrido = null; }
    if (intensidad <= 0.02) return;
    this.chirrido ||= this.m.tocar(n, { prioridad: 75, vol: 0 });
    this.chirrido?.volumen(Math.min(1, intensidad), 0.04);
  }
}
