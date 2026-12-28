// Persistencia: IndexedDB como almacén principal y localStorage como copia.
// Cada ranura guarda dos sobres («actual» y «anterior») en cada almacén; al leer gana
// el sobre válido más reciente (número de secuencia `seq`).
import { abrirSobre } from './sobre.js';

export const PREFIJO = 'carretillada';
export const RANURAS = ['auto', 'm1', 'm2', 'm3', 'final'];
const clave = (ranura, copia) => `${PREFIJO}:${ranura}:${copia}`;

const valido = texto => { if (!texto) return null; try { return abrirSobre(texto); } catch { return null; } };

/** localStorage (o cualquier objeto con getItem/setItem/removeItem). Síncrono. */
export class AlmacenLocal {
  constructor(storage) { this.s = storage; this.nombre = 'localStorage'; }
  leer(ranura) {
    const r = [];
    for (const copia of ['actual', 'anterior']) { try { const t = this.s.getItem(clave(ranura, copia)); if (t) r.push(t); } catch {} }
    return r;
  }
  escribir(ranura, texto) {
    // Primero se pone a salvo la copia válida que hay; si la nueva escritura falla, sigue ahí.
    const previo = this.s.getItem(clave(ranura, 'actual'));
    if (valido(previo)) { try { this.s.setItem(clave(ranura, 'anterior'), previo); } catch {} }
    try { this.s.setItem(clave(ranura, 'actual'), texto); }
    catch (e) {
      // Cuota llena: se sacrifican las copias anteriores de todas las ranuras y se reintenta.
      for (const r of RANURAS) if (r !== ranura) this.s.removeItem(clave(r, 'anterior'));
      try { this.s.setItem(clave(ranura, 'actual'), texto); }
      catch { this.s.removeItem(clave(ranura, 'anterior')); this.s.setItem(clave(ranura, 'actual'), texto); }
    }
  }
  borrar(ranura) { for (const c of ['actual', 'anterior']) this.s.removeItem(clave(ranura, c)); }
}

const pedir = req => new Promise((ok, mal) => { req.onsuccess = () => ok(req.result); req.onerror = () => mal(req.error); });

export class AlmacenIDB {
  constructor(db) { this.db = db; this.nombre = 'IndexedDB'; }
  static abrir(fabrica = globalThis.indexedDB, nombre = PREFIJO, espera = 3000) {
    if (!fabrica) return Promise.reject(new Error('Sin IndexedDB'));
    return new Promise((ok, mal) => {
      // Safari a veces no contesta a open(): no se puede dejar el juego colgado.
      const t = setTimeout(() => mal(new Error('IndexedDB no responde')), espera);
      const req = fabrica.open(nombre, 1);
      req.onupgradeneeded = () => req.result.createObjectStore('partidas');
      req.onsuccess = () => {
        clearTimeout(t);
        req.result.onversionchange = () => req.result.close();
        ok(new AlmacenIDB(req.result));
      };
      req.onerror = () => { clearTimeout(t); mal(req.error); };
    });
  }
  async leer(ranura) {
    const s = this.db.transaction('partidas').objectStore('partidas');
    const r = await Promise.all(['actual', 'anterior'].map(c => pedir(s.get(clave(ranura, c)))));
    return r.filter(Boolean);
  }
  /** Una sola transacción: o se escriben las dos copias o ninguna. */
  escribir(ranura, texto) {
    return new Promise((ok, mal) => {
      const t = this.db.transaction('partidas', 'readwrite');
      const s = t.objectStore('partidas');
      const req = s.get(clave(ranura, 'actual'));
      req.onsuccess = () => {
        if (valido(req.result)) s.put(req.result, clave(ranura, 'anterior'));
        s.put(texto, clave(ranura, 'actual'));
      };
      t.oncomplete = () => ok();
      t.onerror = t.onabort = () => mal(t.error || new Error('Escritura abortada'));
    });
  }
  borrar(ranura) {
    return new Promise((ok, mal) => {
      const t = this.db.transaction('partidas', 'readwrite');
      for (const c of ['actual', 'anterior']) t.objectStore('partidas').delete(clave(ranura, c));
      t.oncomplete = () => ok();
      t.onerror = t.onabort = () => mal(t.error);
    });
  }
}

/** Reúne los almacenes disponibles. El orden no importa: manda `seq`. */
export class Repositorio {
  constructor(almacenes) { this.almacenes = almacenes; this.seq = 0; this.cola = Promise.resolve(); }

  siguiente() { return ++this.seq; }

  /** Sobres válidos de una ranura, del más reciente al más viejo, y si había algo ilegible. */
  async candidatos(ranura) {
    const lista = [];
    let danados = 0;
    for (const a of this.almacenes) {
      let textos = [];
      try { textos = await a.leer(ranura); } catch (e) { console.warn(`Guardado: no se pudo leer de ${a.nombre}:`, e.message); }
      for (const texto of textos) {
        const s = valido(texto);
        if (s) { lista.push({ texto, sobre: s }); this.seq = Math.max(this.seq, s.seq || 0); }
        else danados++;
      }
    }
    lista.sort((a, b) => (b.sobre.seq || 0) - (a.sobre.seq || 0) || b.sobre.fecha - a.sobre.fecha);
    return { lista, danados };
  }

  /**
   * Escribe en todos los almacenes. La parte de localStorage se hace antes de devolver
   * (vale al cerrarse la página); el resto va encolado. Resuelve con los que aceptaron.
   */
  escribir(ranura, texto) {
    const bien = [], errores = [];
    const apuntar = (a, e) => { errores.push(`${a.nombre}: ${e?.name || e?.message || e}`); };
    const lentos = [];
    for (const a of this.almacenes) {
      if (a instanceof AlmacenIDB) { lentos.push(a); continue; }
      try { a.escribir(ranura, texto); bien.push(a.nombre); } catch (e) { apuntar(a, e); }
    }
    this.cola = this.cola.then(async () => {
      for (const a of lentos) {
        try { await a.escribir(ranura, texto); bien.push(a.nombre); } catch (e) { apuntar(a, e); }
      }
    });
    return this.cola.then(() => ({ bien, errores }));
  }

  async borrar(ranura) {
    await this.cola;
    for (const a of this.almacenes) { try { await a.borrar(ranura); } catch (e) { console.warn('Guardado: no se pudo borrar', e.message); } }
  }
}

export async function abrirRepositorio() {
  const almacenes = [];
  try { almacenes.push(await AlmacenIDB.abrir()); } catch (e) { console.warn('Guardado sin IndexedDB:', e.message); }
  try {
    const s = globalThis.localStorage;
    s.getItem(PREFIJO);
    almacenes.push(new AlmacenLocal(s));
  } catch (e) { console.warn('Guardado sin localStorage:', e.message); }
  return new Repositorio(almacenes);
}
