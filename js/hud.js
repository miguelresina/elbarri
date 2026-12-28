// Minimapa, rótulos flotantes y textos de la interfaz.
import * as THREE from '../vendor/three.module.js';
import { distritoEn } from './distritos.js';
import { HITOS } from './hitos.js';

const $ = id => document.getElementById(id);
const ESCALA = 0.6; // px por metro en el plano base del minimapa

export class Hud {
  constructor(mapa) {
    this.mapa = mapa;
    this.base = this._planoBase();
    this.mini = $('minimapa');
    const dpr = Math.min(devicePixelRatio || 1, 2);
    this.mini.width = this.mini.height = Math.round(130 * dpr);
    this.ctx = this.mini.getContext('2d');
    this.zoom = 260; // metros visibles de lado a lado
    this.mini.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation();
      this.zoom = this.zoom === 260 ? 800 : this.zoom === 800 ? 2400 : 260;
    });
    this.rotulos = this._rotulos();
    /** Puntos de otros sistemas en el minimapa: {x, y, color, guia?: () => bool} (con guia, se queda en el borde aunque esté lejos). */
    this.marcas = [];
    /** Rutas de otros sistemas en el minimapa: funciones que devuelven { puntos: [{x, y}…], color } o null. */
    this.rutas = [];
    this.t = 1; this.tMini = 1;
    this.v = new THREE.Vector3();
  }

  _planoBase() {
    const d = this.mapa.datos, bb = d.meta.bbox;
    this.bb = bb;
    const c = document.createElement('canvas');
    c.width = Math.ceil((bb.maxX - bb.minX) * ESCALA);
    c.height = Math.ceil((bb.maxY - bb.minY) * ESCALA);
    const g = c.getContext('2d');
    g.fillStyle = '#e9e2c8'; g.fillRect(0, 0, c.width, c.height);
    const traza = pts => {
      g.beginPath();
      pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo']((p[0] - bb.minX) * ESCALA, (bb.maxY - p[1]) * ESCALA));
    };
    const col = { vineyard: '#cfcd92', forest: '#93b47c', wood: '#93b47c', park: '#a9cd8e', garden: '#b7d59c', industrial: '#cfc3d4', parking: '#c4c2bc', pitch: '#7fc29a', water: '#8cc4e6', pool: '#8cc4e6' };
    for (const a of d.areas) { if (col[a.kind]) { traza(a.pts); g.fillStyle = col[a.kind]; g.fill(); } }
    g.fillStyle = '#8a6650';
    for (const e of this.mapa.edificios) { traza(e.pts); g.fill(); }
    g.lineCap = g.lineJoin = 'round';
    for (const r of d.rails) { traza(r.pts); g.strokeStyle = '#222'; g.lineWidth = 2; g.setLineDash([6, 4]); g.stroke(); }
    g.setLineDash([]);
    for (const r of d.roads) {
      const grande = r.kind.startsWith('primary'), menor = ['path', 'track', 'footway', 'steps'].includes(r.kind);
      traza(r.pts);
      g.strokeStyle = grande ? '#e8722c' : menor ? '#a5855c' : '#55565c';
      g.lineWidth = grande ? 8 : menor ? 1.5 : 4;
      g.stroke();
    }
    return c;
  }

  dibujarMini(x, y, rumbo, vehiculos) {
    const g = this.ctx, n = this.mini.width, k = n / this.zoom;
    g.save();
    g.beginPath(); g.arc(n / 2, n / 2, n / 2, 0, Math.PI * 2); g.clip();
    g.fillStyle = '#cfc8ae'; g.fillRect(0, 0, n, n);
    const s = k / ESCALA;
    g.setTransform(s, 0, 0, s, n / 2 - (x - this.bb.minX) * ESCALA * s, n / 2 - (this.bb.maxY - y) * ESCALA * s);
    g.drawImage(this.base, 0, 0);
    g.setTransform(1, 0, 0, 1, 0, 0);
    const punto = (px, py, r, color) => {
      let u = (px - x) * k, v = -(py - y) * k;
      const d = Math.hypot(u, v), max = n / 2 - r - 2;
      if (d > max) { u *= max / d; v *= max / d; }
      g.beginPath(); g.arc(n / 2 + u, n / 2 + v, r, 0, Math.PI * 2);
      g.fillStyle = color; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#fff'; g.stroke();
    };
    for (const v of vehiculos) if (Math.hypot(v.x - x, v.y - y) < this.zoom / 2) punto(v.x, v.y, n * 0.018, '#2874c8');
    window.__juego?.misiones?.pintarMini(g, { x, y, k, n });   // ruta, conos de visión y objetivo de la misión (js/misiones/)
    for (const f of this.rutas) {
      const r = f();
      if (!r?.puntos?.length) continue;
      g.beginPath();
      r.puntos.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](n / 2 + (p.x - x) * k, n / 2 - (p.y - y) * k));
      g.lineWidth = Math.max(2.5, n * 0.028); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.stroke();
      g.lineWidth = Math.max(1.5, n * 0.016); g.strokeStyle = r.color || '#f39c12'; g.stroke();
    }
    for (const h of HITOS) punto(h.x, h.y, n * 0.026, '#c22f4a');
    for (const m of window.__dealing?.marcas?.(x, y, this.zoom) || []) punto(m.x, m.y, n * 0.022, m.color); // lugares y clientes del dealing
    for (const m of window.__policia?.marcas?.() || []) if (Math.hypot(m.x - x, m.y - y) < this.zoom / 2) punto(m.x, m.y, n * 0.024, m.color); // agentes que te buscan
    for (const m of this.marcas) if (Math.hypot(m.x - x, m.y - y) < this.zoom / 2 || m.guia?.()) punto(m.x, m.y, n * 0.03, m.color);
    g.translate(n / 2, n / 2);
    g.rotate(-rumbo);
    g.beginPath(); g.moveTo(n * 0.08, 0); g.lineTo(-n * 0.05, n * 0.05); g.lineTo(-n * 0.025, 0); g.lineTo(-n * 0.05, -n * 0.05); g.closePath();
    g.fillStyle = '#111'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#ffe14a'; g.stroke();
    g.restore();
  }

  _rotulos() {
    const lista = HITOS.map(h => ({ ...h, hito: true }));
    for (const p of this.mapa.datos.pois) {
      if (['locality', 'isolated_dwelling', 'car_repair'].includes(p.kind) || /barraca/.test(p.name)) continue;   // los talleres los rotula taller.js
      if (lista.some(o => Math.hypot(o.x - p.x, o.y - p.y) < (o.hito ? 25 : o.nombre === p.name ? 80 : 4))) continue;
      lista.push({ nombre: p.name, x: p.x, y: p.y, z: 6, alcance: 70 });
    }
    return lista;
  }

  actualizarRotulos(camara, x, y) {
    const cont = $('rotulos');
    let libres = 3; // pantalla de móvil: pocos rótulos a la vez
    const puestos = [];
    const orden = this.rotulos.filter(r => Math.hypot(r.x - x, r.y - y) < r.alcance)
      .sort((a, b) => (b.hito ? 1 : 0) - (a.hito ? 1 : 0) || Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));
    const visibles = new Set();
    for (const r of orden) {
      if (!libres) break;
      this.v.set(r.x, this.mapa.alturaEn(r.x, r.y) + r.z, -r.y).project(camara);
      if (this.v.z > 1 || Math.abs(this.v.x) > 0.95 || this.v.y < -0.98 || (!r.hito && this.v.y > 0.98)) continue;
      const px = (this.v.x + 1) / 2 * innerWidth, py = Math.max(r.hito ? 66 : 30, (1 - this.v.y) / 2 * innerHeight); // los hitos altos se anclan arriba, bajo la barra
      if (px < 130 && py < 130) continue; // no tapar el minimapa
      if (py < 56 || (px > innerWidth - 170 && py < 90)) continue; // ni quedar detrás de la barra y los marcadores de arriba
      if (puestos.some(p => Math.abs(p[0] - px) < 110 && Math.abs(p[1] - py) < 22)) continue;
      puestos.push([px, py]);
      if (!r.el) {
        r.el = document.createElement('div');
        r.el.className = r.hito ? 'rotulo hito' : 'rotulo';
        r.el.textContent = r.nombre;
        cont.appendChild(r.el);
      }
      r.el.style.transform = `translate(-50%,-50%) translate(${px}px,${py}px)`;
      r.el.style.display = 'block';
      visibles.add(r);
      libres--;
    }
    for (const r of this.rotulos) if (r.el && !visibles.has(r)) r.el.style.display = 'none';
  }

  actualizar(dt, camara, estado, vehiculos) {
    this.t += dt; this.tMini += dt;
    const { x, y, rumbo, vehiculo } = estado;
    this.actualizarRotulos(camara, x, y);
    if (this.tMini > 0.066) { this.tMini = 0; this.dibujarMini(x, y, rumbo, vehiculos); }
    if (this.t > 0.25) {
      this.t = 0;
      $('calle').textContent = this.mapa.calleCercana(x, y) || 'Camp obert';
      $('distrito').textContent = distritoEn(x, y, this.mapa.contexto(x, y));
    }
    if (vehiculo) {
      $('kmh').textContent = Math.round(Math.abs(vehiculo.v) * 3.6);
      $('tipo-veh').textContent = vehiculo.t.nombre + (vehiculo.fuera ? ' · fuera de vía' : '');
    }
  }
}
