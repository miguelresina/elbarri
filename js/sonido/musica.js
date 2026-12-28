// Música por capas (calma / tensión / persecución) y radio de vehículo.
// Archivos reales: dejarlos en audio/musica/ y ejecutar  node audio/musica/actualizar-lista.mjs
// (rellena manifest.json). Todo suena por WebAudio: capas y cuñas en memoria; cada canción se descarga al ir a sonar.
// Lo que falte se sigue sintetizando. Las tres capas deben durar lo mismo.
import { EMISORAS } from './composicion.js';

const MEZCLA = {
  calma: { calma: 0.8, tension: 0, persecucion: 0 },
  tension: { calma: 0.45, tension: 0.9, persecucion: 0 },
  persecucion: { calma: 0, tension: 0.4, persecucion: 1 },
  silencio: { calma: 0, tension: 0, persecucion: 0 },
};

export class Musica {
  constructor(motor, base = 'audio/musica/') {
    this.m = motor;
    this.base = base;
    this.capa = 'calma';
    this.emisora = 0;          // índice de EMISORAS, -1 = apagada
    this.enVehiculo = false;
    this.capas = {};
    this.radio = null;
    this.propios = { capas: {}, emisoras: {} };
    this._fallo = new Set();
    this.turno = EMISORAS.map(() => 0);
    this.fin = 0;
    this.sonando = null;       // dirección del archivo que suena o se está cargando
    this.cargando = null;      // turno de la canción que se está descargando
  }

  /** Carga los archivos declarados en el manifiesto (si hay). */
  async cargarArchivos() {
    try {
      const r = await fetch(this.base + 'manifest.json');
      if (!r.ok) return;
      const man = await r.json();
      const bajar = async f => this.m.ctx.decodeAudioData(await (await fetch(this.base + f)).arrayBuffer());
      for (const [k, f] of Object.entries(man.capas || {})) this.propios.capas[k] = await bajar(f);
      for (const [k, e] of Object.entries(man.emisoras || {}))
        this.propios.emisoras[k] = { pistas: (e.pistas || []).map(f => this.base + encodeURIComponent(f)), cunas: await Promise.all((e.cunas || []).map(bajar)) };
    } catch (e) { console.warn('Música propia no cargada:', e.message); }
  }

  // ── Canciones de archivo ──
  // Suenan por WebAudio, en el contexto que desbloqueó el toque de «Jugar», no con un <audio>: Safari de iPhone (y
  // Chrome con --autoplay-policy=user-gesture-required) exige un gesto por cada play() de un elemento, y la radio
  // arranca al subir a un vehículo o al acabar una canción, fuera de cualquier toque. Cada canción se descarga y se
  // descomprime al ir a sonar y solo se guarda la que suena (una de dos minutos son unos 40 MB descomprimida).
  cebar() {}   // ya no hay elemento que estrenar; lo sigue llamando index.js
  _archivo(url) {
    const turno = this.cargando = {};   // si entretanto se calla o se cambia de emisora, este turno ya no vale
    this.sonando = url;
    this._bajar(url).then(buf => {
      if (this.cargando !== turno) return;
      this.cargando = null;
      this._sonar(buf, 0.85, false, buf.duration);
    }, e => {
      console.warn('No se puede reproducir', url, e.message || e);
      this._fallo.add(url);
      if (this.cargando !== turno) return;
      this.cargando = null; this.sonando = null;
      this._pista();   // la siguiente, o el bucle sintetizado si no queda ninguna
    });
  }
  /** Descarga y descomprime una canción; guarda solo la última pedida (la promesa, para no bajarla dos veces). */
  _bajar(url) {
    if (this._ultima?.url === url) return this._ultima.p;
    const p = fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(a => this.m.ctx.decodeAudioData(a));
    this._ultima = { url, p };
    p.catch(() => { if (this._ultima?.p === p) this._ultima = null; });
    return p;
  }
  /** Para lo que esté sonando en la radio. */
  _callar(seg = 0.3) {
    this.radio?.parar(seg);
    this.radio = null; this.cargando = null; this.sonando = null;
  }
  /** Al ocultar o volver a la página: el contexto entero ya se suspende (index.js). */
  pausa() {}

  forzar(capa) { this.forzada = capa; }
  siguienteEmisora() { this.ponerEmisora(this.emisora + 1 >= EMISORAS.length ? -1 : this.emisora + 1); return this.nombreEmisora; }
  ponerEmisora(i) {
    this.emisora = i >= -1 && i < EMISORAS.length ? i : -1;
    this._callar(0.15); this.fin = 0;
    if (this.enVehiculo && this.emisora >= 0) this._cuna();
  }
  get nombreEmisora() { return this.emisora < 0 ? 'Radio apagada' : EMISORAS[this.emisora].nombre; }

  _sonar(snd, vol, bucle, dur) {
    this.radio = this.m.tocar(snd, { bus: 'musica', prioridad: 95, vol, bucle, filtrable: true, entrada: 0.05, nombre: 'radio' });
    if (this.radio) this.radio.filtro.frequency.value = 7000; // altavoz de coche
    this.fin = this.m.ctx.currentTime + dur;
  }
  _cuna() {
    const e = EMISORAS[this.emisora], p = this.propios.emisoras[e.id];
    const n = this.turno[this.emisora];
    const buf = p?.cunas.length ? p.cunas[n % p.cunas.length] : this.m.buffer('cuna.' + e.id);
    this.tocaCuna = true;
    this._sonar(buf, 0.8, false, buf.duration);
    // Mientras suena la cuña se va bajando la canción que viene, para que no haya un silencio al acabar.
    const archivos = p?.pistas.filter(u => !this._fallo.has(u));
    if (archivos?.length) this._bajar(archivos[n % archivos.length]).catch(() => {});
  }
  _pista() {
    const e = EMISORAS[this.emisora], p = this.propios.emisoras[e.id];
    const n = this.turno[this.emisora]++;
    this.tocaCuna = false;
    const archivos = p?.pistas.filter(u => !this._fallo.has(u));
    if (archivos?.length) return this._archivo(archivos[n % archivos.length]);
    const b = this.m.buffer(`pista.${e.pista}.${n % 2}`);
    this._sonar(b, 0.85, true, b.duration * 2); // el bucle de demostración suena dos vueltas
  }

  /** capa: 'calma' | 'tension' | 'persecucion' | 'silencio' */
  actualizar(capa, enVehiculo) {
    this.capa = this.forzada || capa;
    const conRadio = enVehiculo && this.emisora >= 0 && this.capa === 'calma' && !this.forzada;
    if (conRadio) {
      if (!this.enVehiculo || (!this.radio && !this.cargando)) { this.enVehiculo = true; this._cuna(); }
      else if (!this.cargando && this.m.ctx.currentTime >= this.fin) {
        this._callar();
        this.tocaCuna ? this._pista() : this._cuna();
      }
    } else if (this.radio || this.cargando) this._callar(0.4);
    this.enVehiculo = enVehiculo;

    const mezcla = MEZCLA[conRadio || (enVehiculo && this.capa === 'calma' && !this.forzada) ? 'silencio' : this.capa] || MEZCLA.calma;
    const quiero = Object.values(mezcla).some(v => v > 0);
    const arrancadas = Object.keys(this.capas).length;
    if (quiero && !arrancadas) {
      const t = this.m.ctx.currentTime + 0.05; // las tres a la vez, en fase
      for (const k of Object.keys(MEZCLA.calma)) {
        const v = this.m.tocar(this.propios.capas[k] || 'capa.' + k, { bus: 'musica', prioridad: 96, vol: 0, bucle: true, cuando: t });
        if (v) this.capas[k] = v;
      }
      this.silencioDesde = null;
    }
    for (const [k, v] of Object.entries(this.capas)) v.volumen(mezcla[k], 0.7);
    if (!quiero && arrancadas) {
      this.silencioDesde ??= this.m.ctx.currentTime;
      if (this.m.ctx.currentTime - this.silencioDesde > 4) { for (const v of Object.values(this.capas)) v.parar(0.2); this.capas = {}; }
    } else this.silencioDesde = null;
  }
}
