// Ranuras, carga, guardado, importación y partida nueva. Sin DOM: se prueba con node.
import { porDefecto, copiar } from './esquema.js';
import { empaquetar, desempaquetar } from './sobre.js';
import { RANURAS } from './almacen.js';

export class Gestor {
  constructor(partida, repo, { lugarDe = () => '', reloj = Date.now } = {}) {
    Object.assign(this, { partida, repo, lugarDe, reloj });
    /** Si es true no se escribe la ranura auto (recarga pendiente o partida ilegible). */
    this.bloqueado = false;
    this.ultimo = null; // datos del último guardado, para no reescribir lo mismo
  }

  /** Lee la mejor copia de una ranura. */
  async leer(ranura) {
    const { lista, danados } = await this.repo.candidatos(ranura);
    let error = null;
    for (const c of lista) {
      try { return { ...desempaquetar(c.texto), texto: c.texto, danados, error }; }
      catch (e) {
        error = e;
        // Una partida de versión posterior no se pisa con una copia más vieja.
        if (e.codigo === 'futura') break;
      }
    }
    return { estado: null, sobre: null, texto: null, danados, error };
  }

  /** Al arrancar: carga el autoguardado en el estado. */
  async iniciar() {
    for (const r of RANURAS) await this.repo.candidatos(r); // fija el contador de secuencia
    const r = await this.leer('auto');
    if (r.estado) this.partida.cargar(r.estado);
    else {
      this.partida.cargar({ ...porDefecto(), creada: this.reloj() });
      if (r.error?.codigo === 'futura') this.bloqueado = true;
    }
    return r;
  }

  texto(estado) {
    return empaquetar(estado, { seq: this.repo.siguiente(), fecha: this.reloj(), lugar: this.lugarDe(estado) });
  }

  /** Guarda el estado actual. Devuelve null si no había nada nuevo o está bloqueado. */
  guardar(ranura = 'auto', { forzar = false } = {}) {
    if (!RANURAS.includes(ranura)) throw new Error(`Ranura desconocida: ${ranura}`);
    if (ranura === 'auto' && this.bloqueado) return null;
    const estado = this.partida.capturar();
    const huella = JSON.stringify(estado);
    if (ranura === 'auto' && !forzar && huella === this.ultimo) return null;
    const escrito = this.repo.escribir(ranura, this.texto(estado));
    if (ranura !== 'auto') return escrito;
    this.ultimo = huella;
    return escrito.then(r => { if (!r.bien.length) this.ultimo = null; return r; });
  }

  /** La ranura especial previa a la última decisión de la campaña. */
  guardarAntesDeDecision() { return this.guardar('final'); }

  async listar() {
    const r = [];
    for (const id of RANURAS) {
      const l = await this.leer(id);
      r.push({ id, resumen: l.sobre?.resumen || null, fecha: l.sobre?.fecha || null, error: l.sobre ? null : l.error || (l.danados ? { codigo: 'corrupta', message: 'Ranura dañada.' } : null) });
    }
    return r;
  }

  /** Convierte unos datos en la partida actual (autoguardado). Después hay que recargar la página. */
  async _sustituir(estado) {
    this.bloqueado = true;
    const r = await this.repo.escribir('auto', this.texto(estado));
    if (!r.bien.length) { this.bloqueado = false; throw new Error('No se pudo escribir en este dispositivo.'); }
    return estado;
  }

  async cargarRanura(ranura) {
    const l = await this.leer(ranura);
    if (!l.estado) throw l.error || new Error('La ranura está vacía.');
    // Los ajustes son del dispositivo y del jugador, no de la ranura.
    return this._sustituir({ ...l.estado, ajustes: copiar(this.partida.estado.ajustes) });
  }

  partidaNueva() {
    return this._sustituir({ ...porDefecto(), creada: this.reloj(), ajustes: copiar(this.partida.estado.ajustes) });
  }

  /** Texto para llevarse la partida: la actual o la de una ranura. */
  async exportar(ranura = null) {
    if (ranura) {
      const l = await this.leer(ranura);
      if (!l.texto) throw l.error || new Error('La ranura está vacía.');
      return l.texto;
    }
    return this.texto(this.partida.capturar());
  }

  /** Valida (lanza ErrorPartida sin tocar nada) y devuelve resumen y función para aplicar. */
  revisarImportacion(texto) {
    const { estado, sobre } = desempaquetar(texto);
    return { resumen: sobre.resumen, fecha: sobre.fecha, aplicar: () => this._sustituir(estado) };
  }

  async borrar(ranura) { await this.repo.borrar(ranura); }
}
