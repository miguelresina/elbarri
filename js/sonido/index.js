// Sistema de sonido y música. Basta con cargar este módulo: se engancha solo al juego.
// API pública: `sonido` (también en window.__sonido). Documentación en ../../SISTEMAS.md.
import { Motor, BUSES } from './motor.js';
import { Musica } from './musica.js';
import { Ambientes } from './ambientes.js';
import { Motores, familia as familiaDe } from './motores.js';
import { Voces } from './voces.js';
import { Puente } from './juego.js';
import { PASOS } from './sintesis.js';
import { BANCO } from './banco.js';
import { crearAjustes } from './ui.js';

const CLAVE = 'carretillada.sonido';
const emitir = (n, detail) => dispatchEvent(new CustomEvent(n, { detail }));

export const sonido = {
  m: null, motores: null, ambientes: null, musica: null, voces: null, puente: null,
  zonaForzada: null,
  ajustes: { version: 1, volumen: Object.fromEntries(['general', ...BUSES].map(n => [n, 1])), silencio: {}, emisora: 0 },
  get listo() { return this.m?.ctx.state === 'running'; },

  /** Debe llamarse dentro de un gesto del usuario (lo hace solo con el primer toque). */
  desbloquear() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!this.m) this._crear(new AC({ latencyHint: 'interactive' }));
    const ctx = this.m.ctx;
    if (ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {});
    if (!this._primer) { // iOS antiguo exige arrancar una fuente dentro del gesto
      this._primer = true;
      const f = ctx.createBufferSource();
      f.buffer = ctx.createBuffer(1, 1, 22050); f.connect(ctx.destination); f.start();
      this.musica.cebar();
    }
  },

  _crear(ctx) {
    const modesto = (navigator.hardwareConcurrency || 8) <= 4;
    this.m = new Motor(ctx, modesto ? 18 : 24);
    this.motores = new Motores(this.m);
    this.ambientes = new Ambientes(this.m);
    this.musica = new Musica(this.m);
    this.voces = new Voces(this.m);
    this.importar(this.ajustes);
    this.musica.cargarArchivos();
    ctx.addEventListener('statechange', () => emitir('sonido:estado', { estado: ctx.state }));
    this._cargarEfectos().finally(() => this._precalentar());
    emitir('sonido:listo');
  },

  /** Sustituye los sonidos sintetizados por los archivos de audio/efectos/ (manifest.json). */
  async _cargarEfectos() {
    const raiz = new URL('../../audio/efectos/', import.meta.url);
    try {
      const lista = await (await fetch(new URL('manifest.json', raiz))).json();
      await Promise.all(Object.entries(lista).map(async ([nombre, archivo]) => {
        try {
          const r = await fetch(new URL(archivo, raiz));
          if (!r.ok) throw new Error(r.status);
          this.m.buffers.set(nombre, await this.m.ctx.decodeAudioData(await r.arrayBuffer()));
          if (nombre === 'campana') for (const k of this.m.buffers.keys()) if (k.startsWith('campanadas.')) this.m.buffers.delete(k);
        } catch (e) { console.warn('Efecto no cargado, queda el sintético:', nombre, e.message); }
      }));
    } catch { /* sin manifest: todo sintético */ }
  },

  /** Genera los sonidos poco a poco para que ninguno dé un tirón al usarse por primera vez. */
  _precalentar() {
    const cola = Object.keys(BANCO).filter(n => !n.startsWith('pista.'));
    const uno = () => { const n = cola.shift(); if (!n) return; this.m.buffer(n); setTimeout(uno, 40); };
    setTimeout(uno, 300);
  },

  // ── Ajustes (para el sistema de guardado) ──
  volumen(bus, v) { this.ajustes.volumen[bus] = Math.max(0, Math.min(1, v)); this.m?.ajustar(bus, v); this._persistir(); },
  silenciar(bus, si) { this.ajustes.silencio[bus] = !!si; this.m?.silenciar(bus, si); this._persistir(); },
  /** Los ajustes generales de la partida (ajustes.volumen) mandan sobre los buses que comparten. */
  aplicarAjustesPartida() {
    const a = this.puente.partida?.estado.ajustes;
    if (a) this.importar({ volumen: a.volumen, silencio: a.silencio });
  },
  exportar() { return JSON.parse(JSON.stringify(this.ajustes)); },
  importar(d) {
    if (!d || typeof d !== 'object') return;
    for (const n of ['general', ...BUSES]) {
      if (typeof d.volumen?.[n] === 'number') { this.ajustes.volumen[n] = Math.max(0, Math.min(1, d.volumen[n])); this.m?.ajustar(n, this.ajustes.volumen[n]); }
      if (d.silencio) { this.ajustes.silencio[n] = !!d.silencio[n]; this.m?.silenciar(n, d.silencio[n]); }
    }
    if (Number.isInteger(d.emisora)) { this.ajustes.emisora = d.emisora; this.musica?.ponerEmisora(d.emisora); }
  },
  _persistir() {
    try { localStorage.setItem(CLAVE, JSON.stringify(this.ajustes)); } catch {}
    const { volumen, silencio } = this.ajustes;
    this.puente.partida?.hacer('ajuste', { volumen: { ...volumen }, silencio: { ...silencio } });
  },

  // ── Disparadores ──
  _lanzar(nombre, o) { return this.listo ? this.m.tocar(nombre, o) : null; },
  /** pos opcional: {x, y} en metros del mapa. */
  efecto(nombre, pos, o = {}) {
    const p = pos?.x != null ? { x: pos.x, y: pos.y } : null;
    const rango = { traca: 250, 'petardo.0': 200, 'petardo.1': 200, 'petardo.2': 200, silbido: 140 }[nombre] || 60;
    return this._lanzar(nombre, { prioridad: p ? 45 : 70, pos: p, rango, ...o });
  },
  paso(superficie, correr) {
    const s = PASOS[superficie] ? superficie : 'asfalto';
    return this._lanzar(`paso.${s}.${Math.floor(Math.random() * 3)}`, { prioridad: 60, vol: correr ? 0.85 : 0.55, ritmo: 0.92 + Math.random() * 0.16 });
  },
  choque(intensidad, pos) {
    const n = intensidad < 0.25 ? 0 : intensidad < 0.65 ? 1 : 2;
    return this._lanzar('choque.' + n, { prioridad: 85, pos, rango: 80, vol: 0.5 + 0.5 * intensidad });
  },
  claxon(tipo, pos) {
    const t = familiaDe(tipo) || 'ciclomotor';
    return this._lanzar('claxon.' + t, { prioridad: pos ? 50 : 75, pos, rango: 100 });
  },
  ui(nombre) { return this._lanzar('ui.' + nombre, { bus: 'interfaz', prioridad: 92 }); },
  mision() {
    this.ui('mision');
    if (!this.listo) return;
    this.m.atenuar('musica', 0.25, 0.05);
    setTimeout(() => this.m.atenuar('musica', this.voces.actual ? 0.22 : 1, 0.5), 2200);
  },
  /** n campanadas desde la iglesia (0,0). */
  campanadas(n) {
    if (!this.listo) return;
    // Todas las campanadas en un solo buffer: una voz, no doce.
    const clave = 'campanadas.' + n;
    let buf = this.m.buffers.get(clave);
    if (!buf) {
      const una = this.m.buffer('campana').getChannelData(0), sr = this.m.buffer('campana').sampleRate;
      const x = new Float32Array(Math.round((n - 1) * 1.6 * sr) + una.length);
      for (let i = 0; i < n; i++) { const d = Math.round(i * 1.6 * sr); for (let k = 0; k < una.length; k++) x[d + k] += una[k] * 0.85; }
      buf = this.m.ctx.createBuffer(1, x.length, sr);
      buf.getChannelData(0).set(x);
      this.m.buffers.set(clave, buf);
    }
    this.m.tocar(buf, { nombre: 'campanadas', bus: 'ambiente', prioridad: 65, pos: { x: 0, y: 0 }, rango: 1600, ocluir: false, vol: 1 });
    emitir('sonido:campanadas', { n });
  },
  /** Aviso municipal: din-don y un trozo de pasodoble por los altavoces del Ayuntamiento. */
  megafonia() {
    if (!this.listo) return;
    const pos = { x: -28, y: -39 }, t = this.m.ctx.currentTime;
    const o = { bus: 'ambiente', prioridad: 55, pos, rango: 350, ocluir: false };
    this.m.tocar('ui.megafono', o);
    const v = this.m.tocar('pista.pasodoble.0', { ...o, cuando: t + 2, bucle: false, filtrable: true });
    v?.fuente.stop(t + 14);
    emitir('sonido:megafonia', { dur: 14 });
  },
  /** Un tren que pasa por la vía (cerca de la estación o del punto de vía más próximo). */
  tren() {
    if (!this.listo) return;
    const o = this.m.oyente, rails = window.__juego?.mapa.datos.rails || [];
    let mejor = null, md = 900;
    for (const r of rails) if (!r.tunnel) for (let i = 1; i < r.pts.length; i++) {
      const a = r.pts[i - 1], b = r.pts[i], d = Math.hypot((a[0] + b[0]) / 2 - o.x, (a[1] + b[1]) / 2 - o.y);
      if (d < md) { md = d; mejor = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(b[1] - a[1], b[0] - a[0])]; }
    }
    if (!mejor) return;
    const [mx, my, ang] = mejor, c = Math.cos(ang), s = Math.sin(ang), V = 30, DUR = 18;
    const en = t => ({ x: mx + c * V * (t - DUR / 2), y: my + s * V * (t - DUR / 2) });
    const comun = { prioridad: 45, rango: 600, ocluir: false };
    const v = this.m.tocar('tren', { ...comun, bus: 'ambiente', pos: en(0) });
    this.m.tocar('bocinaTren', { ...comun, bus: 'ambiente', pos: en(5), cuando: this.m.ctx.currentTime + 4 });
    if (!v) return;
    let t = 0;
    const reloj = setInterval(() => {
      if (this.m.ctx.state !== 'running') return;
      t += 0.1;
      const p = en(t);
      v.mover(p.x, p.y);
      if (t >= DUR || !v.viva) { clearInterval(reloj); v.parar(0.5); }
    }, 100);
  },
  siguienteEmisora() {
    if (!this.musica) return '';
    const n = this.musica.siguienteEmisora();
    this.ajustes.emisora = this.musica.emisora;
    this._persistir();
    emitir('sonido:emisora', { id: this.musica.emisora, nombre: n });
    return n;
  },
  actualizar(dt) {
    if (this.listo) this.puente.actualizar(dt);
  },
  estado() {
    return this.m ? { ...this.m.estado(), contexto: this.m.ctx.state, zona: this.ambientes.zona, capa: this.musica.capa, hora: this.puente.hora, emisora: this.musica.nombreEmisora } : { contexto: 'sin crear' };
  },
};

sonido.puente = new Puente(sonido);
try { sonido.importar(JSON.parse(localStorage.getItem(CLAVE))); } catch {}

// Si el sistema de guardado está, el sonido va dentro de la partida.
import('../guardado/estado.js').then(({ partida }) => {
  sonido.puente.seguirPartida(partida);
  partida.registrar('sonido', { exportar: () => sonido.exportar(), importar: d => sonido.importar(d) });
}).catch(e => console.warn('Sonido sin partida:', e.message));

for (const ev of ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click'])
  addEventListener(ev, () => sonido.desbloquear(), { capture: true, passive: true });

document.addEventListener('visibilitychange', () => {
  const ctx = sonido.m?.ctx;
  if (!ctx) return;
  sonido.musica.pausa(document.hidden);
  if (document.hidden) ctx.suspend(); else ctx.resume().catch(() => {});
});

let antes = performance.now();
(function bucle(ahora) {
  requestAnimationFrame(bucle);
  const dt = Math.min(0.1, Math.max(0, ((ahora || antes) - antes) / 1000));
  antes = ahora || antes;
  sonido.actualizar(dt);
})();

window.__sonido = sonido;
crearAjustes(sonido);
if (new URLSearchParams(location.search).get('sonido') === 'panel') import('./panel.js').then(m => m.crearPanel(sonido));
