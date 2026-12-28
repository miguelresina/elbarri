// Enganche con el sistema de dealing (prototipo/js/dealing/, de otra conversación; API en
// window.__dealing, documentada en SISTEMAS.md «Dealing»). Punto único de contacto: si esa API
// cambia, se cambia aquí.
//
// Con el módulo cargado se usa su API: dar() para el género de misión, vender() para cada venta de
// guion (dinero, mercado, Investigación y eventos `dealing:venta` salen de él) y bloquear() para que
// no aparezcan clientes espontáneos durante el encargo.
// PROVISIONAL: si el módulo no está (?dealing=0, o falla al cargar), las mismas funciones mueven el
// género y el dinero con las acciones de serie de la partida y un precio fijo, para que la misión
// se pueda jugar igual. Ese respaldo es lo único provisional; se puede borrar cuando el módulo sea fijo.

const REF_PROVISIONAL = 11;

/** > 0 mientras una pantalla de guion mueve género o dinero: esas acciones son de la misión, no del jugador por libre. */
export const guion = { n: 0 };
const deGuion = fn => { guion.n++; try { return fn(); } finally { guion.n--; } };   // € por unidad de hierba si no hay módulo

export function dealing() {
  const d = typeof window !== 'undefined' ? window.__dealing : null;
  const real = !!(d && d.dar && d.vender && d.bloquear && d.logica?.precioVenta);
  return {
    provisional: !real,
    /** Género de misión a la mochila, sin mirar capacidad. */
    dar(partida, lote) { return deGuion(() => (real ? d.dar(lote) : partida.hacer('genero', { lote }))); },
    /** Venta de guion. datos: { punto, cliente, producto, calidad, origen, cantidad, precio (por unidad) }. Devuelve si se hizo. */
    vender(partida, datos) { return deGuion(() => this._vender(partida, datos)); },
    _vender(partida, datos) {
      if (real) return !!d.vender({ ...datos, testigos: 0 }).ok;     // Radio Patio lo pone el guion de la misión
      const { producto, calidad, origen, cantidad, precio } = datos;
      if (!partida.hacer('genero', { lote: { producto, calidad, origen, cantidad: -cantidad } })) return false;
      const total = Math.round(precio * cantidad);
      if (total) partida.hacer('dinero', { sucio: total });
      dispatchEvent(new CustomEvent('juego:trato'));
      if (total) dispatchEvent(new CustomEvent('juego:dinero'));
      return true;
    },
    /** Precios por unidad que se pueden pedir en un punto: { barato, normal, caro }. */
    precios(partida, punto, producto, calidad) {
      const ref = real ? d.logica.precioVenta(partida.estado, punto, producto, calidad) : REF_PROVISIONAL;
      return { barato: Math.max(1, Math.round(ref * 0.8)), normal: ref, caro: Math.max(ref + 1, Math.round(ref * 1.25)) };
    },
    bloquear(si) { if (real) deGuion(() => d.bloquear(si)); },
    /** Cierra las hojas del módulo (p. ej. la de «te han pillado») cuando la misión toma el mando. */
    cerrarHojas() { if (real) { try { d.ui?.cerrarHoja?.(); } catch { /* nada */ } } },
  };
}
