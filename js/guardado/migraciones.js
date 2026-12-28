// Migraciones entre versiones del esquema. MIGRACIONES[n] convierte datos de la versión n a la n+1.
// Cada migración recibe una copia que puede modificar, y debe devolverla.
// Nunca se borra una entrada: una partida muy vieja las recorre todas.
import { VERSION, porDefecto, fusionar, copiar, esObjeto } from './esquema.js';

export const MIGRACIONES = {
  // Ejemplo para cuando exista la versión 2:
  // 1: d => { d.jugador.dinero.negro = d.jugador.dinero.sucio; delete d.jugador.dinero.sucio; return d; },
};

export class ErrorPartida extends Error {
  constructor(codigo, mensaje) { super(mensaje); this.codigo = codigo; }
}

/** Lleva unos datos a la versión actual y rellena lo que falte. */
export function migrar(datos, { version = VERSION, migraciones = MIGRACIONES, base = porDefecto() } = {}) {
  if (!esObjeto(datos) || !Number.isInteger(datos.version) || datos.version < 1) throw new ErrorPartida('corrupta', 'La partida no tiene versión reconocible.');
  if (datos.version > version) throw new ErrorPartida('futura', 'La partida es de una versión más nueva del juego. Recarga la página para actualizarlo.');
  let d = copiar(datos);
  while (d.version < version) {
    const paso = migraciones[d.version];
    if (!paso) throw new ErrorPartida('sin_migracion', `No hay migración desde la versión ${d.version}.`);
    const siguiente = d.version + 1;
    d = paso(d);
    d.version = siguiente;
  }
  const r = fusionar(base, d);
  r.version = version;
  return r;
}
