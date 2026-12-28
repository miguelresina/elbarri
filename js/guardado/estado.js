// Almacén central del estado de partida. No toca el DOM ni el almacenamiento.
// Los demás sistemas importan `partida`:  import { partida } from './guardado/estado.js';
import { porDefecto, fusionar, copiar, esObjeto, DISTRITOS, BANDAS } from './esquema.js';

const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
const numero = v => { if (!Number.isFinite(v)) throw new TypeError(`Número no válido: ${v}`); return v; };
const distrito = d => { if (!DISTRITOS.includes(d)) throw new Error(`Distrito desconocido: ${d}`); return d; };
/** Cambios parciales sobre una rama (admite volver a null). */
function mezclar(destino, cambios) {
  for (const [k, v] of Object.entries(cambios)) {
    if (k === '__proto__') continue;
    if (esObjeto(v) && esObjeto(destino[k])) mezclar(destino[k], v);
    else destino[k] = copiar(v);
  }
}
const anadirUnico = (lista, v) => { if (!lista.includes(v)) lista.push(v); };

/** Acciones de serie. Cada sistema puede añadir las suyas con definirAccion(). */
const ACCIONES = {
  dinero(e, { limpio = 0, sucio = 0 }) {
    const d = e.jugador.dinero;
    if (d.limpio + numero(limpio) < 0 || d.sucio + numero(sucio) < 0) return false;
    d.limpio += limpio; d.sucio += sucio;
  },
  blanquear(e, { cantidad, comision = 0 }) {
    const d = e.jugador.dinero;
    if (numero(cantidad) <= 0 || d.sucio < cantidad) return false;
    d.sucio -= cantidad; d.limpio += Math.round(cantidad * (1 - limitar(comision, 0, 1)));
  },
  salud(e, { valor }) { e.jugador.salud = limitar(numero(valor), 0, 100); },
  radioPatio(e, { distrito: d, delta }) { e.radioPatio[distrito(d)] = limitar(e.radioPatio[d] + numero(delta), 0, 100); },
  alarma(e, { campanas }) { e.alarma.campanas = limitar(Math.round(numero(campanas)), 0, 5); },
  investigacion(e, { delta = 0 }) { e.investigacion.activa = true; e.investigacion.valor = limitar(e.investigacion.valor + numero(delta), 0, 100); },
  /** La suma de las bandas y el Clan en un distrito nunca pasa de 100: lo que sobra lo pierden los demás. */
  control(e, { distrito: d, banda, delta }) {
    const c = e.control[distrito(d)];
    if (![...BANDAS, 'clan'].includes(banda)) throw new Error(`Banda desconocida: ${banda}`);
    c[banda] = limitar(c[banda] + numero(delta), 0, 100);
    const otras = [...BANDAS, 'clan'].filter(b => b !== banda);
    const resto = otras.reduce((s, b) => s + c[b], 0), hueco = 100 - c[banda];
    if (resto > hueco) for (const b of otras) c[b] = c[b] * hueco / resto;
  },
  respeto(e, { tipo, id, delta }) {
    const r = e.respeto[tipo];
    if (!r) throw new Error(`Tipo de respeto desconocido: ${tipo}`);
    r[id] = limitar((r[id] || 0) + numero(delta), 0, 5);
  },
  genero(e, { zulo, lote }) {
    const lista = zulo ? (e.dealing.zulos[zulo] ||= { existencias: [] }).existencias ||= [] : e.dealing.encima;
    const { producto, calidad = 1, origen = null } = lote;
    const cantidad = numero(lote.cantidad);
    const i = lista.findIndex(l => l.producto === producto && l.calidad === calidad && l.origen === origen);
    if ((i < 0 ? 0 : lista[i].cantidad) + cantidad < 0) return false;
    if (i < 0) { if (cantidad) lista.push({ producto, cantidad, calidad, origen }); return; }
    lista[i].cantidad += cantidad;
    if (!lista[i].cantidad) lista.splice(i, 1);
  },
  mision(e, { id, estado, control, medalla }) {
    const m = (e.misiones.estados[id] ||= { estado: 'bloqueada', control: null, medallas: [], intentos: 0 });
    if (estado) {
      m.estado = estado;
      if (estado === 'en_curso') { m.intentos++; e.misiones.activa = id; }
      else if (e.misiones.activa === id) e.misiones.activa = null;
      if (estado === 'completada') m.control = null;
    }
    if (control !== undefined) m.control = control;
    if (medalla) anadirUnico(m.medallas, medalla);
  },
  bandera(e, { clave, valor = true }) { e.historia.banderas[clave] = valor; },
  historia(e, cambios) { mezclar(e.historia, cambios); },
  coleccionar(e, { tipo, id }) {
    const lista = e.coleccionables[tipo] ||= [];
    if (lista.some(v => (v?.id ?? v) === (id?.id ?? id))) return false;
    lista.push(id);
  },
  cinematicaVista(e, { id }) { anadirUnico(e.cine.vistas, id); },
  ajuste(e, cambios) { mezclar(e.ajustes, cambios); },
  hora(e, { minutos }) {
    let h = e.mundo.hora + numero(minutos);
    e.mundo.dia += Math.floor(h / 1440);
    e.mundo.hora = ((h % 1440) + 1440) % 1440;
  },
  mundo(e, cambios) { mezclar(e.mundo, cambios); },
};

export function crearPartida() {
  let estado = porDefecto();
  const acciones = { ...ACCIONES };
  const oyentes = new Set();
  const sistemas = new Map();

  const avisar = cambio => {
    for (const fn of oyentes) {
      try { fn({ ...cambio, estado }); } catch (e) { console.error('Partida: oyente con error', e); }
    }
  };
  const importar = clave => {
    const s = sistemas.get(clave);
    try { s.importar?.(copiar(estado.sistemas[clave])); }
    catch (e) { console.error(`Partida: «${clave}» no pudo importar su parte`, e); }
  };

  return {
    /** El estado vivo. Solo para leer: para cambiarlo, hacer(). */
    get estado() { return estado; },
    /** Copia de una rama: leer('jugador.dinero'). */
    leer(ruta = '') {
      let v = estado;
      for (const k of ruta.split('.').filter(Boolean)) v = v?.[k];
      return copiar(v);
    },
    definirAccion(nombre, fn) {
      if (acciones[nombre]) throw new Error(`La acción «${nombre}» ya existe`);
      acciones[nombre] = fn;
    },
    /** Aplica una acción. Devuelve false si no procede (p. ej. no hay dinero); el estado no cambia. */
    hacer(nombre, datos = {}) {
      const fn = acciones[nombre];
      if (!fn) throw new Error(`Acción desconocida: ${nombre}`);
      // Sobre una copia: una acción que falla a medias no deja el estado roto.
      const borrador = copiar(estado);
      if (fn(borrador, datos) === false) return false;
      estado = borrador;
      avisar({ accion: nombre, datos });
      return true;
    },
    suscribir(fn) { oyentes.add(fn); return () => oyentes.delete(fn); },
    /**
     * Un sistema guarda su propia parte en estado.sistemas[clave].
     * Si ya hay datos cargados, importar() se llama en el acto. Devuelve una función para darse de baja.
     */
    registrar(clave, { exportar, importar: imp }) {
      sistemas.set(clave, { exportar, importar: imp });
      if (Object.hasOwn(estado.sistemas, clave)) importar(clave);
      return () => sistemas.delete(clave);
    },
    /** Sustituye todo el estado (carga de partida). */
    cargar(nuevo) {
      estado = fusionar(porDefecto(), nuevo);
      for (const clave of sistemas.keys()) if (Object.hasOwn(estado.sistemas, clave)) importar(clave);
      avisar({ accion: 'cargar', datos: null });
    },
    /** Recoge lo de los sistemas registrados y devuelve una copia lista para guardar. */
    capturar() {
      for (const [clave, s] of sistemas) {
        try {
          const v = s.exportar?.();
          if (v !== undefined) estado.sistemas[clave] = copiar(v);
        } catch (e) { console.error(`Partida: «${clave}» no pudo exportar su parte`, e); }
      }
      return copiar(estado);
    },
    /** Cambios continuos (posición, reloj): sin avisar a los suscriptores. */
    anotar(fn) { fn(estado); },
  };
}

export const partida = crearPartida();
