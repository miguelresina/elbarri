// Bus de eventos de los vehículos. Cada evento sale también como CustomEvent de window con el mismo nombre.
const oyentes = new Map();

export const eventos = {
  on(tipo, fn) {
    if (!oyentes.has(tipo)) oyentes.set(tipo, new Set());
    oyentes.get(tipo).add(fn);
    return () => oyentes.get(tipo).delete(fn);
  },
  emitir(tipo, detalle) {
    for (const fn of oyentes.get(tipo) || []) {
      try { fn(detalle); } catch (e) { console.error(tipo, e); }
    }
    if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(tipo, { detail: detalle }));
  },
};
