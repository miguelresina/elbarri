// Vehículos del mundo. La dinámica está en fisica/nucleo.js; la flota, los eventos y los efectos en fisica/sistema.js.
import * as THREE from '../vendor/three.module.js';
import { TIPOS } from './fisica/vehiculos-datos.js';
import { modelo, modeloRemolque } from './fisica/modelos-veh.js';
import { PASO, iniciarEstado, avanzar, activo, velocidad, puntosRemolque, entreVehiculos, paredes } from './fisica/nucleo.js';
import { crearSuperficies } from './fisica/superficies.js';
import { loteDe } from './fisica/lote.js';

export { TIPOS };

// [tipo, color, x, y] — se colocan en el borde de la vía más próxima a ese punto.
export const APARCADOS = [
  ['ciclomotor', '#e8a11c', 40, 34], ['utilitario', '#2e6fb5', 22, 62], ['tractor', '#3f8f3a', 85, 45],
  ['utilitario', '#c0392b', -55, -60], ['ciclomotor', '#7d3c98', -40, 10],
  ['utilitario', '#eeeeee', -280, 590], ['ciclomotor', '#1abc9c', -330, 560],
  ['tractor', '#c0392b', 250, 250], ['tractor', '#3f8f3a', -1030, -1640],
  ['utilitario', '#f1c40f', -1880, 1200], ['utilitario', '#566573', -560, -200],
  ['utilitario', '#16a085', 1500, 1500], ['ciclomotor', '#e74c3c', -620, 30],
  // Uno de cada familia a poca distancia de la salida.
  ['skate', '#e84393', 30, 44], ['patinete', '#00a8a8', 36, 28],
  ['scooter', '#d35400', 10, 20], ['bici', '#27ae60', 55, 15], ['moto', '#c0392b', 70, 75],
  ['berlina', '#2c3e50', -20, 80], ['furgoneta', '#ecf0f1', 100, -10], ['pickup', '#7f8c8d', -80, 40],
  ['tractor_remolque', '#2e7d32', 140, 120], ['quad', '#f39c12', 120, 80], ['policia', '#f2f4f6', -60, 100],
  ['camion', '#1f618d', 180, 30], ['grua', '#d68910', -130, -40],
];

/** Posa un objeto (frente a +X) sobre el terreno, con cabeceo y alabeo. Usa el orden de giro YZX. */
export function asentar(o, mapa, x, y, rumbo, medio, ancho, alto = 0.09) {
  const c = Math.cos(rumbo), s = Math.sin(rumbo), a = ancho / 2;
  const morro = mapa.alturaEn(x + c * medio, y + s * medio), cola = mapa.alturaEn(x - c * medio, y - s * medio);
  const izq = mapa.alturaEn(x - s * a, y + c * a), der = mapa.alturaEn(x + s * a, y - c * a);
  o.position.set(x, (morro + cola + izq + der) / 4 + alto, -y);
  o.rotation.set(Math.atan2(izq - der, ancho), rumbo, Math.atan2(morro - cola, medio * 2), 'YZX');
}

const superficiesDe = new WeakMap();
export function superficieDe(mapa) {
  let f = superficiesDe.get(mapa);
  if (!f) superficiesDe.set(mapa, f = crearSuperficies(mapa));
  return f;
}

export class Vehiculo {
  constructor(escena, material, mapa, tipo, color, x, y, rumbo) {
    this.mapa = mapa;
    this.tipo = tipo;
    this.t = TIPOS[tipo];
    this.x = x; this.y = y; this.rumbo = rumbo;
    this.v = 0;
    this.fuera = false;
    this.entrada = null;   // {giro, gas, freno, mano} mientras alguien lo conduce
    this.humano = false;   // con ayudas
    // Las mallas no se añaden a la escena: llevan posición, giro y visibilidad, y el lote las dibuja todas juntas.
    this.lote = loteDe(escena, material);
    const { chapa, cristal } = modelo(tipo, color, true, true);
    this.malla = new THREE.Mesh(chapa, material);
    this.pieza = this.lote.anadir(this.malla, chapa, cristal);
    if (this.t.remolque) {
      this.remolque = new THREE.Mesh(modeloRemolque(this.t.remolque), material);
      this.piezaRemolque = this.lote.anadir(this.remolque, this.remolque.geometry);
    }
    iniciarEstado(this);
    this.publicado = { x, y, rumbo, v: 0 };
    this.colocar();
  }

  /** Círculos de colisión a lo largo del eje, más los del remolque. */
  puntos(x = this.x, y = this.y, rumbo = this.rumbo) {
    const c = Math.cos(rumbo), s = Math.sin(rumbo);
    const l = this.offs.map(o => [x + c * o, y + s * o]);
    if (this.t.remolque && x === this.x && y === this.y) for (const p of puntosRemolque(this)) l.push([p[0], p[1]]);
    return l;
  }

  libre(mapa, x, y, rumbo) {
    return this.puntos(x, y, rumbo).every(p => mapa.libre(p[0], p[1], this.t.radio));
  }

  /** Si alguien lo deja pisando un muro o dentro de un edificio (partida guardada de otra versión del mapa…), lo saca. */
  sacarDeMuros() {
    const m = this.mapa, r = this.t.radio;
    for (let vuelta = 0; vuelta < 4; vuelta++) {
      let movido = false;
      for (const [px, py] of this.puntos(this.x, this.y, this.rumbo)) {
        const e = m.expulsar(px, py, r);
        if (!e.toca || Math.hypot(e.x - px, e.y - py) < 1e-4) continue;
        this.x += e.x - px; this.y += e.y - py; movido = true;
      }
      if (!movido) return;
    }
    if (!this.libre(m, this.x, this.y, this.rumbo) && m.puntoLibre) [this.x, this.y] = m.puntoLibre(this.x, this.y, this.t.medio + r + 0.3);
  }

  /** Recoge posiciones o velocidades escritas desde fuera (guardado, cinemáticas, bajarse…). Devuelve si había cambios. */
  sincronizar() {
    const p = this.publicado;
    const movido = this.x !== p.x || this.y !== p.y || this.rumbo !== p.rumbo, frenado = this.v !== p.v;
    if (movido) {
      this.sacarDeMuros();
      Object.assign(this.s, { x: this.x, y: this.y, th: this.rumbo, psi: this.rumbo });
      Object.assign(this.ant, this.s);
      this.vx = this.vy = this.w = 0; this.z = null; this.aire = false;
      this.dcab = this.vcab = this.dala = this.vala = 0;
    }
    if (movido || frenado) {
      this.vx = Math.cos(this.s.th) * this.v; this.vy = Math.sin(this.s.th) * this.v; this.w = 0;
      Object.assign(p, { x: this.x, y: this.y, rumbo: this.rumbo, v: this.v });
    }
    return movido || frenado;
  }

  /** Publica x, y, rumbo y v interpolados (k entre el paso anterior y el actual) y coloca las mallas. */
  publicar(k = 1) {
    const a = this.ant, b = this.s;
    this.x = a.x + (b.x - a.x) * k;
    this.y = a.y + (b.y - a.y) * k;
    this.rumbo = a.th + Math.atan2(Math.sin(b.th - a.th), Math.cos(b.th - a.th)) * k;
    this.v = velocidad(this);
    Object.assign(this.publicado, { x: this.x, y: this.y, rumbo: this.rumbo, v: this.v });
    this.colocar(k);
  }

  colocar(k = 1) {
    this.sincronizar();
    if (this.z === null) {
      const d = this.t.medio + 0.3, a = this.t.radio * 0.8;
      asentar(this.malla, this.mapa, this.x, this.y, this.rumbo, d, a * 2);
      this.cab = this.malla.rotation.z; this.ala = this.malla.rotation.x;
      // Una moto o una bici caída sigue tumbada aunque se la recoloque (al cargar la partida, por ejemplo).
      if (this.caido) this.malla.rotation.x += this.caido * 1.35;
    } else {
      const z = this.zAnt + (this.z - this.zAnt) * k;
      this.malla.position.set(this.x, z + 0.09 + (this.vibra || 0), -this.y);
      this.malla.rotation.set(this.ala + this.dala, this.rumbo, this.cab + this.dcab, 'YZX');
    }
    if (this.remolque) {
      const r = this.t.remolque, psi = this.s.psi;
      const ex = this.x - Math.cos(this.rumbo) * r.enganche, ey = this.y - Math.sin(this.rumbo) * r.enganche;
      asentar(this.remolque, this.mapa, ex - Math.cos(psi) * r.lanza, ey - Math.sin(psi) * r.lanza, psi, r.largo / 2, 1.9);
    }
  }

  /** Acceso directo sin la flota (compatibilidad y pruebas): avanza dt con paso fijo. */
  conducir(dt, mapa, giro, gas, freno, obstaculos = [], mano = false) {
    if (this.flota) return;   // con la flota en marcha, la simulación la lleva ella
    this.sincronizar();
    this.entrada = { giro, gas, freno, mano };
    const sup = superficieDe(mapa);
    for (let n = Math.max(1, Math.round(dt / PASO)); n > 0; n--) {
      avanzar(this, PASO, this.entrada, mapa, sup);
      for (const o of obstaculos) entreVehiculos(this, o instanceof Vehiculo ? o : { x: o.x, y: o.y, rumbo: o.rumbo || 0, vel: 0 });
      paredes(this, mapa, 0);
    }
    this.publicar(1);
  }
}

export { activo };

export function aparcarVehiculos(escena, material, mapa) {
  const lista = [];
  for (const [tipo, color, x, y] of APARCADOS) {
    const via = mapa.viaCercana(x, y, s => !['primary', 'primary_link', 'path', 'footway', 'steps'].includes(s.kind), 250);
    if (!via) continue;
    const { s } = via;
    const rumbo = Math.atan2(s.b[1] - s.a[1], s.b[0] - s.a[0]);
    const nx = -Math.sin(rumbo), ny = Math.cos(rumbo), t = TIPOS[tipo];
    const v = new Vehiculo(escena, material, mapa, tipo, color, via.x, via.y, rumbo);
    const libre = (px, py) => {
      const cola = t.remolque ? [3, 5].map(d => [px - Math.cos(rumbo) * d, py - Math.sin(rumbo) * d]) : [];
      return v.libre(mapa, px, py, rumbo) && cola.every(p => mapa.libre(p[0], p[1], t.radio))
        && lista.every(o => Math.hypot(o.x - px, o.y - py) > 3 + (t.largo + o.t.largo) / 2 + (t.remolque || o.t.remolque ? 3 : 0));
    };
    const borde = Math.max(0, s.w / 2 - t.radio);
    let hecho = false;
    for (let d = 0; d < 60 && !hecho; d += 2)
      for (const [avance, lado] of [[d, -borde], [d, borde], [-d, -borde], [-d, borde]]) {
        const px = via.x + Math.cos(rumbo) * avance + nx * lado, py = via.y + Math.sin(rumbo) * avance + ny * lado;
        if (libre(px, py)) { v.x = px; v.y = py; hecho = true; break; }
      }
    if (!hecho) [v.x, v.y] = mapa.puntoLibre(via.x, via.y, t.radio + t.medio);
    v.colocar();
    lista.push(v);
  }
  loteDe(escena, material).preparar();
  return lista;
}
