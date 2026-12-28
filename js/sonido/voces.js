// Voces de cinemática: un archivo por línea, con ducking de música y ambiente.
// No genera ni imita voces: solo reproduce los archivos que se le den.
export class Voces {
  constructor(motor, base = 'audio/voces/') { this.m = motor; this.base = base; this.cache = new Map(); this.actual = null; }

  async precargar(url) {
    let p = this.cache.get(url);
    if (!p) {
      p = fetch(url.includes('/') ? url : this.base + url)
        .then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then(a => this.m.ctx.decodeAudioData(a));
      this.cache.set(url, p);
      p.catch(() => this.cache.delete(url));
    }
    return p;
  }

  /** linea: URL, nombre de archivo en audio/voces/ o AudioBuffer. Resuelve al terminar (false si no sonó). */
  async reproducir(linea, { vol = 1 } = {}) {
    this.detener();
    const turno = this.turno = (this.turno || 0) + 1;
    let buf;
    try { buf = typeof linea === 'string' ? await this.precargar(linea) : linea; }
    catch (e) { console.warn('Voz no disponible:', linea, e.message); return false; }
    if (turno !== this.turno) return false;
    const voz = this.m.tocar(buf, { bus: 'voces', prioridad: 100, vol, bucle: false });
    if (!voz) return false;
    this.actual = voz;
    this.atenuar(true);
    return new Promise(res => {
      const soltar = voz.fuente.onended;
      voz.fuente.onended = () => {
        soltar();
        if (this.actual === voz) { this.actual = null; this.atenuar(false); }
        res(true);
      };
    });
  }

  atenuar(si) {
    const t = si ? 0.08 : 0.4;
    this.m.atenuar('musica', si ? 0.22 : 1, t);
    this.m.atenuar('ambiente', si ? 0.35 : 1, t);
    this.m.atenuar('efectos', si ? 0.55 : 1, t);
  }

  detener() {
    this.turno = (this.turno || 0) + 1;
    if (!this.actual) return;
    this.actual.parar(0.1);
    this.actual = null;
    this.atenuar(false);
  }
}
