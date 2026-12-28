// Lista de cinemáticas. La lista vigente es la de docs/06-cinematicas.md §2: esta tabla la copia y
// la prueba `node --test js/cine/pruebas/pruebas.mjs` falla si dejan de coincidir (número y misión).
//   lista: true      escena escrita en este directorio (previsualización con cámara dentro del juego)
//   demo: true       se ofrece en la galería aunque ninguna misión la haya lanzado todavía
//   variantes        versiones de una misma cinemática: { clave: { opciones, de(estado) } }. `de` elige la
//                    opción a partir de la partida; en la escena, un bloque con `si: { clave: 'opción' }`
//                    solo entra en esa versión. Los campos de la partida que miran son provisionales.
// Los ids no llevan el número de orden (la lista cambia); «c02-el-favor» conserva el suyo por las
// partidas y carpetas de voces que ya lo usan.
export const LISTA = [
  { n: 1, id: 'inicio', titulo: 'El de fuera', cuando: 'Inicio', lista: true, demo: true },
  { n: 2, id: 'c02-el-favor', titulo: 'El favor', cuando: 'P2', lista: true, demo: true },
  { n: 3, id: 'i10-carretillada', titulo: 'Carretillada', cuando: 'I-10', lista: true, demo: true },
  { n: 4, id: 'ii8-la-libreta', titulo: 'La libreta', cuando: 'II-8', lista: true, demo: true },
  { n: 5, id: 'ii9-chivatazo', titulo: 'Chivatazo', cuando: 'II-9', lista: true, demo: true },
  { n: 6, id: 'ii10-hermanos', titulo: 'Hermanos', cuando: 'II-10', lista: true, demo: true },
  { n: 7, id: 'iii6-tieso', titulo: 'Tieso', cuando: 'III-6', lista: true, demo: true },
  { n: 8, id: 'iii7-el-micro-dorado', titulo: 'El micro dorado', cuando: 'III-7', lista: true, demo: true },
  { n: 9, id: 'iii9-el-juicio', titulo: 'El juicio', cuando: 'III-9', lista: true, demo: true, variantes: {
    sentencia: { opciones: ['absolucion', 'condena'], de: e => e.historia?.banderas?.sentencia },
  } },
  { n: 10, id: 'finales', titulo: 'Epílogo', cuando: 'Finales', lista: true, demo: true, variantes: {
    final: { opciones: ['triunfar', 'reinar', 'quemarlo-todo'], de: e => e.historia?.final },
    remate: { opciones: ['nave', 'silbido', 'pelaos', 'clan'], de: e => e.historia?.banderas?.banda },
  } },
];

// Escenas escritas que ya no son cinemática (el autor las pasó a texto dentro del juego).
// Se conservan como previsualización y se pueden abrir con ?cine=<id>; no cuentan en la galería.
export const RETIRADAS = [
  { id: 'c04-la-primera-bolsa', titulo: 'La primera bolsa', cuando: 'P4', lista: true, retirada: true },
];

/**
 * Versión que toca de una cinemática: lo pedido en `elegidas`, si no lo que diga la partida y, si
 * no, la primera opción. Devuelve { clave: opción } (vacío si la cinemática no tiene variantes).
 */
export function elegirVariantes(variantes, estado, elegidas = {}) {
  const r = {};
  for (const [k, v] of Object.entries(variantes || {})) {
    const pedida = elegidas[k], deLaPartida = estado ? v.de?.(estado) : undefined;
    r[k] = v.opciones.includes(pedida) ? pedida : v.opciones.includes(deLaPartida) ? deLaPartida : v.opciones[0];
  }
  return r;
}

/** Admite el id completo, el número de la lista («2») o el prefijo («c02», «c04»). */
export async function cargarEscena(id) {
  const c = [...LISTA, ...RETIRADAS].find(x => x.id === id || String(x.n) === String(id) || x.id.startsWith(id + '-'));
  if (!c || !c.lista) throw new Error(`cine: la escena «${id}» no existe o no está escrita`);
  const m = await import(`./${c.id}.js`);
  return { ...m.default, id: c.id, n: c.n, titulo: c.titulo, variantes: c.variantes || null };
}
