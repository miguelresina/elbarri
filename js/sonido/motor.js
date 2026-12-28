// Motor de audio: buses, voces con prioridad y sonido posicional. Funciona igual con
// AudioContext y con OfflineAudioContext (para medir).
import { BANCO, BUCLES } from './banco.js';
import { SR } from './sintesis.js';

export const BUSES = ['musica', 'efectos', 'ambiente', 'voces', 'interfaz'];
// Nivel de mezcla de cada bus; el volumen del usuario (0-1) multiplica sobre esto.
export const MEZCLA = { general: 1, musica: 0.55, efectos: 0.8, ambiente: 0.6, voces: 1, interfaz: 0.7 };
export const MAX_VOCES = 24;

export class Motor {
  constructor(ctx, maxVoces = MAX_VOCES) {
    this.ctx = ctx;
    this.max = maxVoces;
    this.voces = new Set();
    this.pico = 0; this.robadas = 0; this.rechazadas = 0;
    this.buffers = new Map();
    this.oyente = { x: 0, y: 0, yaw: Math.PI / 2 };
    this.oclusion = null; // (x, y, ox, oy) => true si hay un edificio en medio
    this.volumen = Object.fromEntries(Object.keys(MEZCLA).map(n => [n, 1]));
    this.silencio = {};
    // Limitador de salida.
    const lim = ctx.createDynamicsCompressor();
    lim.threshold.value = -8; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = 0.003; lim.release.value = 0.2;
    this.general = ctx.createGain();
    // Detrás, recorte suave: lineal hasta 0,8 y nunca pasa de 0,98.
    const tope = ctx.createWaveShaper(), curva = new Float32Array(2049);
    for (let i = 0; i < curva.length; i++) {
      const x = i / 1024 - 1, a = Math.abs(x);
      curva[i] = Math.sign(x) * (a <= 0.8 ? a : 0.8 + 0.18 * Math.tanh((a - 0.8) / 0.18));
    }
    tope.curve = curva;
    this.general.connect(lim).connect(tope).connect(ctx.destination);
    this.bus = {};
    for (const n of BUSES) {
      const vol = ctx.createGain(), duck = ctx.createGain();
      vol.connect(duck).connect(this.general);
      vol.gain.value = MEZCLA[n];
      this.bus[n] = { entrada: vol, duck };
    }
  }

  ajustar(nombre, valor) {
    this.volumen[nombre] = Math.max(0, Math.min(1, valor));
    this._aplicar(nombre);
  }
  silenciar(nombre, si) { this.silencio[nombre] = !!si; this._aplicar(nombre); }
  _aplicar(n) {
    const g = n === 'general' ? this.general : this.bus[n]?.entrada;
    g?.gain.setTargetAtTime(this.silencio[n] ? 0 : this.volumen[n] * MEZCLA[n], this.ctx.currentTime, 0.02);
  }
  /** Atenuación temporal de un bus (1 = sin atenuar). */
  atenuar(n, nivel, tau = 0.15) { this.bus[n].duck.gain.setTargetAtTime(nivel, this.ctx.currentTime, tau); }

  buffer(nombre) {
    let b = this.buffers.get(nombre);
    if (!b) {
      const datos = BANCO[nombre]?.();
      if (!datos) { console.warn('Sonido desconocido:', nombre); return null; }
      b = this.ctx.createBuffer(1, datos.length, SR);
      b.getChannelData(0).set(datos);
      this.buffers.set(nombre, b);
    }
    return b;
  }

  /**
   * Reproduce un sonido del banco (o un AudioBuffer). Devuelve la voz, o null si no cabe.
   * o: bus, vol, ritmo, prioridad (0-100), bucle, cuando (s), pos {x,y}, rango (m), ocluir, entrada (s)
   */
  tocar(sonido, o = {}) {
    const ctx = this.ctx, buf = typeof sonido === 'string' ? this.buffer(sonido) : sonido;
    if (!buf) return null;
    const prioridad = o.prioridad ?? 50;
    const posicional = !!o.pos;
    const voz = {
      nombre: typeof sonido === 'string' ? sonido : o.nombre || 'archivo', prioridad, vol: o.vol ?? 1,
      pos: posicional ? { x: o.pos.x, y: o.pos.y } : null, rango: o.rango ?? 60, ocluir: o.ocluir ?? true,
      atenuacion: 1, viva: true,
    };
    if (posicional) {
      voz.atenuacion = this._distancia(voz);
      if (voz.atenuacion <= 0.001 && !(o.bucle ?? BUCLES.has(sonido))) return null; // inaudible
    }
    if (this.voces.size >= this.max && !this._robar(prioridad)) { this.rechazadas++; return null; }

    const fuente = ctx.createBufferSource();
    fuente.buffer = buf;
    fuente.loop = o.bucle ?? BUCLES.has(sonido);
    fuente.playbackRate.value = o.ritmo ?? 1;
    const gan = ctx.createGain();
    let cola = fuente;
    if (posicional || o.filtrable) {
      voz.filtro = ctx.createBiquadFilter();
      voz.filtro.type = 'lowpass';
      voz.filtro.frequency.value = 18000;
      cola = cola.connect(voz.filtro);
    }
    cola = cola.connect(gan);
    if (posicional && ctx.createStereoPanner) { voz.panner = ctx.createStereoPanner(); cola = cola.connect(voz.panner); }
    cola.connect(this.bus[o.bus || 'efectos'].entrada);
    voz.fuente = fuente; voz.gan = gan;

    const t0 = Math.max(ctx.currentTime, o.cuando ?? 0);
    this.voces.add(voz);
    this.pico = Math.max(this.pico, this.voces.size);
    if (posicional) this._colocar(voz, true);
    const g = voz.vol * voz.atenuacion;
    if (o.entrada) { gan.gain.setValueAtTime(0, t0); gan.gain.linearRampToValueAtTime(g, t0 + o.entrada); }
    else gan.gain.setValueAtTime(g, t0);
    fuente.onended = () => this._soltar(voz);
    fuente.start(t0, fuente.loop ? (o.desde ?? 0) % buf.duration : 0);

    voz.volumen = (v, tau = 0.08) => { voz.vol = v; gan.gain.setTargetAtTime(v * voz.atenuacion, ctx.currentTime, tau); };
    voz.ritmo = (r, tau = 0.06) => fuente.playbackRate.setTargetAtTime(r, ctx.currentTime, tau);
    voz.mover = (x, y) => { if (voz.pos) { voz.pos.x = x; voz.pos.y = y; } };
    voz.parar = (seg = 0.05) => {
      if (!voz.viva) return;
      voz.viva = false;
      const t = ctx.currentTime;
      gan.gain.cancelScheduledValues(t);
      gan.gain.setValueAtTime(gan.gain.value, t);
      gan.gain.linearRampToValueAtTime(0, t + seg);
      try { fuente.stop(t + seg + 0.01); } catch {}
      this.voces.delete(voz); // libera el hueco ya
    };
    return voz;
  }

  _robar(prioridad) {
    let peor = null;
    for (const v of this.voces)
      if (!peor || v.prioridad < peor.prioridad || (v.prioridad === peor.prioridad && v.vol * v.atenuacion < peor.vol * peor.atenuacion)) peor = v;
    if (!peor || peor.prioridad >= prioridad) return false;
    this.robadas++;
    peor.parar(0.02);
    return true;
  }
  _soltar(v) {
    v.viva = false;
    this.voces.delete(v);
    for (const n of [v.fuente, v.filtro, v.gan, v.panner]) n?.disconnect();
  }

  _distancia(v) {
    const d = Math.hypot(v.pos.x - this.oyente.x, v.pos.y - this.oyente.y);
    const ref = v.rango * 0.12;
    if (d >= v.rango) return 0;
    return Math.min(1, ref / Math.max(ref, d)) * Math.min(1, (v.rango - d) / (v.rango * 0.3));
  }

  _colocar(v, ya = false) {
    const { x, y, yaw } = this.oyente, dx = v.pos.x - x, dy = v.pos.y - y, d = Math.hypot(dx, dy);
    let at = this._distancia(v), corte = Math.max(1500, 18000 * (1 - d / (v.rango * 1.1)));
    if (v.ocluir && at > 0.001 && this.oclusion?.(v.pos.x, v.pos.y, x, y)) { at *= 0.5; corte = 800; }
    v.atenuacion = at;
    const pan = d < 0.5 ? 0 : (dx * Math.sin(yaw) - dy * Math.cos(yaw)) / d * Math.min(1, d / 6) * 0.85;
    const t = this.ctx.currentTime;
    const poner = (p, val, tau) => ya ? p.setValueAtTime(val, t) : p.setTargetAtTime(val, t, tau);
    if (v.panner) poner(v.panner.pan, pan, 0.08);
    if (v.filtro) poner(v.filtro.frequency, corte, 0.12);
    if (!ya) poner(v.gan.gain, v.vol * at, 0.08);
  }

  /** Recalcula distancias y oclusión; llamar ~10 veces por segundo. */
  actualizar(oyente) {
    if (oyente) Object.assign(this.oyente, oyente);
    for (const v of this.voces) if (v.pos) this._colocar(v);
  }

  estado() {
    return { activas: this.voces.size, max: this.max, pico: this.pico, robadas: this.robadas, rechazadas: this.rechazadas, nombres: [...this.voces].map(v => v.nombre) };
  }
}
