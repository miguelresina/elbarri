// Voces por línea. Este sistema solo reproduce archivos ya hechos: no genera ni clona voces.
// Suenan por WebAudio, en el contexto que el sistema de sonido ya ha desbloqueado con el primer toque: un
// <audio> por línea lanzado desde el bucle de dibujo lo rechaza Safari de iPhone (y Chrome con
// `--autoplay-policy=user-gesture-required`), porque exige un gesto por cada play().
// Archivos: audio/voces/<escena>/<n>.mp3|ogg (n = número de línea, desde 1; vale «<n>-lo-que-sea.mp3») y además
// apuntados en audio/voces/manifest.json, para no pedir archivos que no existen.
const RAIZ = 'audio/voces/';
let manifiesto = null;

async function leerManifiesto() {
  manifiesto ||= fetch(RAIZ + 'manifest.json').then(r => (r.ok ? r.json() : {})).catch(() => ({}));
  return manifiesto;
}

let propio = null;
/** El contexto de audio de js/sonido/ (ya desbloqueado por el primer toque); sin él, uno propio que se desbloquea al tocar. */
export function contextoVoces() {
  const s = window.__sonido?.m?.ctx;
  if (s) return s;
  if (!propio) {
    propio = new (window.AudioContext || window.webkitAudioContext)();
    const abrir = () => { if (propio.state !== 'running') propio.resume().catch(() => {}); };
    for (const e of ['pointerdown', 'touchend', 'keydown']) addEventListener(e, abrir, { passive: true });
  }
  return propio;
}

/** Descarga y decodifica un archivo de voz. */
export async function decodificar(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  const datos = await r.arrayBuffer();
  const Ctx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  // Safari antiguo solo tiene decodeAudioData con retrollamadas.
  return new Promise((bien, mal) => { const p = new Ctx(2, 1, 44100).decodeAudioData(datos, bien, mal); p?.then?.(bien, mal); });
}

function envolvente(audio) {
  const canal = audio.getChannelData(0), paso = Math.floor(audio.sampleRate / 30), env = [];
  for (let i = 0; i + paso <= canal.length; i += paso) {
    let s = 0;
    for (let k = i; k < i + paso; k += 4) s += canal[k] * canal[k];
    env.push(Math.sqrt(s / (paso / 4)));
  }
  const max = Math.max(...env, 1e-4);
  return env.map(v => Math.min(1, v / max * 1.4));
}

let avisado = false;
/**
 * Una voz decodificada, con lo que cine.js usaba de un <audio>: duration, currentTime, volume, paused, ended,
 * play() y pause(). play() se rechaza si el contexto aún no está desbloqueado; quien llama lo reintenta.
 */
export class Voz {
  constructor(buffer) { this.buffer = buffer; this.duration = buffer.duration; this.env = null; this.ended = false; this.onended = null; this._pos = 0; this._vol = 1; this._f = null; this._g = null; this._ctx = null; this._t0 = 0; }
  get paused() { return !this._f; }
  get currentTime() { return this._f ? Math.min(this.duration, this._pos + this._ctx.currentTime - this._t0) : this._pos; }
  set currentTime(v) {
    const sonaba = !!this._f;
    this._cortar();
    this._pos = Math.max(0, Math.min(this.duration, v)); this.ended = false;
    if (sonaba) this.play().catch(() => {});
  }
  get volume() { return this._vol; }
  set volume(v) { this._vol = v; if (this._g) this._g.gain.value = v; }
  play() {
    if (this._f) return Promise.resolve();
    const ctx = contextoVoces();
    if (ctx.state !== 'running') {
      ctx.resume().catch(() => {});
      if (!avisado) { avisado = true; console.warn('cine: el audio aún no está desbloqueado (falta un toque); las voces sonarán en cuanto lo esté'); }
      return Promise.reject(new Error('contexto de audio sin desbloquear'));
    }
    if (this._pos >= this.duration - 0.01) { this.ended = true; return Promise.resolve(); }
    const f = ctx.createBufferSource(), g = ctx.createGain();
    f.buffer = this.buffer; g.gain.value = this._vol; f.connect(g).connect(ctx.destination);
    f.onended = () => { if (this._f !== f) return; this._soltar(); this._pos = this.duration; this.ended = true; this.onended?.(); };
    f.start(0, this._pos);
    this._f = f; this._g = g; this._ctx = ctx; this._t0 = ctx.currentTime; this.ended = false;
    return Promise.resolve();
  }
  pause() { if (!this._f) return; this._pos = this.currentTime; this._cortar(); }
  _soltar() { this._f?.disconnect(); this._g?.disconnect(); this._f = this._g = null; }
  _cortar() { const f = this._f; if (!f) return; f.onended = null; try { f.stop(); } catch { /* ya parada */ } this._soltar(); }
}

/** Carga las voces de una escena. Devuelve un mapa n -> Voz con duración conocida. */
export async function cargarVoces(id) {
  const lista = (await leerManifiesto())[id] || [];
  const voces = new Map();
  await Promise.all(lista.map(async nombre => {
    // El número de línea va al principio del nombre: «5.mp3» o «5-kcho-cuerdas.mp3».
    const n = parseInt(nombre, 10);
    if (!Number.isInteger(n)) { console.warn(`cine: ${RAIZ}${id}/${nombre} no empieza por su número de línea (ver js/cine/GUION-VOCES.md); no se usa`); return; }
    try {
      const voz = new Voz(await decodificar(`${RAIZ}${id}/${nombre}`));
      // Volumen de la voz a 30 muestras por segundo, para mover a quien habla a su ritmo.
      voz.env = envolvente(voz.buffer);
      voces.set(n, voz);
    } catch { console.warn(`cine: no se pudo cargar ${RAIZ}${id}/${nombre}`); }
  }));
  return voces;
}
