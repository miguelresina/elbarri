// Personaje a pie.
import * as THREE from '../vendor/three.module.js';
import { modeloTorso, modeloPierna } from './modelos.js';

export const RADIO_PIE = 0.45;

export class Jugador {
  constructor(escena, mapa, material, x, y) {
    this.mapa = mapa;
    [this.x, this.y] = mapa.puntoLibre(x, y, RADIO_PIE + 0.1);
    this.rumbo = Math.PI / 2;
    this.fase = 0;
    this.vel = 0;
    this.grupo = new THREE.Group();
    this.cuerpo = new THREE.Mesh(modeloTorso('#b23a30', '#23262e', undefined, true), material);
    this.piernas = [-0.14, 0.14].map(z => {
      const p = new THREE.Mesh(modeloPierna('#2f3b52',true), material);
      p.position.set(0, 0.86, z);
      p.castShadow = true;
      this.grupo.add(p);
      return p;
    });
    this.grupo.add(this.cuerpo);
    this.cuerpo.castShadow = true;
    escena.add(this.grupo);
    this.colocar();
  }

  /** Sustituye el muñeco de piezas por un NPC modelado (ver npc.js). */
  vestir(figura, quieto) {
    this.cuerpo.visible = false;
    for (const p of this.piernas) p.visible = false;
    this.figura = figura;
    this.quieto = ['sentado', 'trabajar'].includes(quieto) ? quieto : 'reposo';
    this.grupo.add(figura.grupo);
    figura.poner(this.quieto, 0);
  }

  /** dx,dy: dirección deseada en el mapa (módulo ≤ 1). */
  mover(dt, dx, dy, correr, obstaculos) {
    const m = Math.min(1, Math.hypot(dx, dy));
    const objetivo = m > 0.08 ? (correr ? 6.5 : 2.6) * m : 0;
    this.vel += (objetivo - this.vel) * Math.min(1, dt * 12);
    if (m > 0.08) {
      const a = Math.atan2(dy, dx);
      let dif = a - this.rumbo;
      dif = Math.atan2(Math.sin(dif), Math.cos(dif));
      this.rumbo += dif * Math.min(1, dt * 14);
    }
    if (this.vel > 0.05) {
      const ux = m > 0.08 ? dx / Math.hypot(dx, dy) : Math.cos(this.rumbo);
      const uy = m > 0.08 ? dy / Math.hypot(dx, dy) : Math.sin(this.rumbo);
      const pasos = Math.ceil(this.vel * dt / 0.25);
      for (let i = 0; i < pasos; i++) {
        let nx = this.x + ux * this.vel * dt / pasos, ny = this.y + uy * this.vel * dt / pasos;
        for (const o of obstaculos) {
          const d = Math.hypot(nx - o.x, ny - o.y), min = o.r + RADIO_PIE;
          if (d < min && d > 1e-3) { nx = o.x + (nx - o.x) / d * min; ny = o.y + (ny - o.y) / d * min; }
        }
        const r = this.mapa.expulsar(nx, ny, RADIO_PIE);
        // Si no se puede resolver (rincón entre dos edificios), no se avanza.
        if (this.mapa.edificioEn(r.x, r.y)) break;
        this.x = r.x; this.y = r.y;
      }
    }
    this.fase += this.vel * dt * (correr ? 1.9 : 2.6);
    const amp = Math.min(1, this.vel / 2.6) * (correr ? 0.85 : 0.55);
    this.piernas[0].rotation.z = Math.sin(this.fase) * amp;
    this.piernas[1].rotation.z = -Math.sin(this.fase) * amp;
    this.figura?.segunVelocidad(this.vel, this.quieto);
    this.colocar();
  }

  colocar() {
    // El modelo trae su propio balanceo en la animación.
    const bote = this.figura ? 0 : Math.abs(Math.cos(this.fase)) * 0.05 * Math.min(1, this.vel);
    this.grupo.position.set(this.x, this.mapa.alturaEn(this.x, this.y) + 0.08 + bote, -this.y);
    this.grupo.rotation.y = this.rumbo;
  }
}
