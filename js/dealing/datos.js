// Datos del dealing (docs/04-dealing.md). Solo datos: aquí se afinan cifras y lugares.
// TODAS las cifras, posiciones exactas y nombres de clientes son PROVISIONALES (no son decisión del autor).
// Coordenadas en metros, x = este, y = norte (docs/02-mundo-abierto.md).

/** Los cuatro escalones. bulto: lo que ocupa una unidad; compra/venta: € por unidad de referencia;
 *  calor: cuánta Investigación genera; acto: acto de la historia en que se abre (0 = prólogo). */
export const PRODUCTOS = {
  hierba: { nombre: 'Hierba', bulto: 4, compra: 5, venta: 10, calor: 1, acto: 0 },
  costo: { nombre: 'Costo', bulto: 2, compra: 12, venta: 26, calor: 2, acto: 1 },
  pastillas: { nombre: 'Pastillas', bulto: 1, compra: 7, venta: 18, calor: 2, acto: 2 },
  blanca: { nombre: 'Blanca', bulto: 0.5, compra: 40, venta: 100, calor: 4, acto: 2 },
};

/** Bulto que cabe encima (mochila) y a partir de cuánto «se nota». */
export const CAP_ENCIMA = 40;
export const BULTO_SE_NOTA = 20;

/** Proveedores. recargo: sobre el precio de referencia; confianza: si baja el precio al subir (0-5);
 *  fia: hasta cuántos € deja a deber; banda: de quién es el género (origen). */
export const PROVEEDORES = {
  intermediario: { nombre: 'El intermediario', x: -118, y: 96, distrito: 'D1', banda: null, productos: ['hierba', 'costo'], recargo: 1.4, confianza: false, fia: 40, calidad: 2 },
  porron: { nombre: 'El Porró', x: -18, y: 1394, distrito: 'D7', banda: null, productos: ['hierba'], recargo: 1, confianza: false, fia: 60, calidad: 4, actoMax: 1 },
  pelaos: { nombre: 'Los pelaos', x: -1038, y: -1655, distrito: 'D9', banda: 'pelaos', productos: ['hierba', 'pastillas', 'blanca'], recargo: 1.3, confianza: true, fia: 0, calidad: 3, actoMin: 1 },
  nave: { nombre: 'Los de la nave', x: 1505, y: 1616, distrito: 'D6', banda: 'nave', productos: ['costo'], recargo: 1.2, confianza: true, fia: 0, calidad: 3, actoMin: 1 },
  silbido: { nombre: 'Los del silbido', x: -328, y: 364, distrito: 'D3', banda: 'silbido', productos: ['costo'], recargo: 1.3, confianza: true, fia: 0, calidad: 4, actoMin: 1 },
};

/** Zulos fijos. capacidad en bulto; discrecion 1-5 (más = menos registros). */
export const ZULOS = {
  casa: { nombre: 'Casa', x: 58, y: -18, distrito: 'D1', capacidad: 160, discrecion: 4 },
  barraca: { nombre: 'Barraca de viña', x: 96, y: 705, distrito: 'D7', capacidad: 400, discrecion: 3 },
  club: { nombre: 'El club de la nacional', x: 286, y: 92, distrito: 'D4', capacidad: 600, discrecion: 2, actoMin: 1 },
};

/** Maletero por tipo de vehículo (bulto) y sospecha en un control (probabilidad de que te paren). */
export const MALETEROS = { bici: 0, patinete: 0, skate: 0, ciclomotor: 16, scooter: 20, moto: 16, quad: 40, utilitario: 120, berlina: 160, furgoneta: 400, pickup: 300, camion: 800, grua: 200, tractor: 60, tractor_remolque: 600, policia: 120 };
export const SOSPECHA = { bici: 0.2, patinete: 0.2, skate: 0.2, ciclomotor: 0.6, scooter: 0.6, moto: 0.7, quad: 0.8, utilitario: 0.5, berlina: 0.5, furgoneta: 0.25, pickup: 0.5, camion: 0.3, grua: 0.3, tractor: 0.15, tractor_remolque: 0.15, policia: 0.9 };

/** Puntos de venta. dueno: banda o null; demanda por producto; horas: multiplicador por franja. */
export const PUNTOS = {
  plaza: { nombre: 'Banco de la plaza', x: 32, y: 36, distrito: 'D1', dueno: null, demanda: { hierba: 1, costo: 0.9, pastillas: 0.6, blanca: 0.5 }, horas: { manana: 0.85, siesta: 0.7, tarde: 1.2, noche: 1 } },
  voltes: { nombre: 'Les Voltes', x: -28, y: -39, distrito: 'D1', dueno: null, demanda: { hierba: 0.9, costo: 1, pastillas: 0.7, blanca: 0.7 }, horas: { manana: 0.8, siesta: 0.6, tarde: 1.1, noche: 1.2 } },
  ensanche: { nombre: 'Pistas del ensanche', x: -417, y: -309, distrito: 'D2', dueno: null, demanda: { hierba: 1.2, costo: 1, pastillas: 0.9, blanca: 0.4 }, horas: { manana: 0.6, siesta: 0.8, tarde: 1.3, noche: 0.9 } },
  estacion: { nombre: 'La estación', x: -310, y: 617, distrito: 'D3', dueno: 'silbido', demanda: { hierba: 1, costo: 1.2, pastillas: 1, blanca: 0.9 }, horas: { manana: 1, siesta: 0.8, tarde: 1.1, noche: 1.1 } },
  poligono: { nombre: 'El polígono', x: 1490, y: 1600, distrito: 'D6', dueno: 'nave', demanda: { hierba: 0.8, costo: 1.1, pastillas: 1.2, blanca: 1.2 }, horas: { manana: 0.5, siesta: 0.6, tarde: 0.9, noche: 1.4 } },
  gornal: { nombre: 'La Gornal', x: -1030, y: -1640, distrito: 'D9', dueno: 'pelaos', demanda: { hierba: 1.1, costo: 0.8, pastillas: 1.1, blanca: 1.1 }, horas: { manana: 0.8, siesta: 0.7, tarde: 1.1, noche: 1.2 } },
};

/** Negocios tapadera. capacidad: € sucios por día; comision: lo que se queda; horas: [abre, cierra] en minutos;
 *  abierto: si está disponible sin haber hecho su misión. */
export const NEGOCIOS = {
  parada: { nombre: 'Parada del mercado', x: -44, y: -53, distrito: 'D1', capacidad: 150, comision: 0.3, horas: [480, 840], abierto: true },
  bar: { nombre: 'Bar de la plaza', x: 40, y: 48, distrito: 'D1', capacidad: 400, comision: 0.2, horas: [600, 1380], abierto: false },
  estudio: { nombre: 'Estudio La Plaza Azul', x: -65, y: -137, distrito: 'D1', capacidad: 800, comision: 0.12, horas: [660, 1320], abierto: false },
};

/** Controles de carretera (rotondas de la N-340). */
export const CONTROLES = {
  este: { nombre: 'Rotonda este', x: 270, y: 85 },
  sur: { nombre: 'Rotonda sur', x: -325, y: -600 },
  estacion: { nombre: 'Rotonda de la estación', x: -203, y: 385 },
};

/** Clientela de la calle. Sin nombre de pila: el canon fija los nombres y aquí no se inventan. */
/** Recortables de vecinos (sprites/<nombre>/) con los que salen los clientes; los que no tienen `figura` propia rotan por esta lista. */
export const FIGURAS_CLIENTE = ['chico', 'vecina', 'obrero', 'chica', 'vecino-mayor', 'vecina-mayor'];

export const CLIENTES = {
  chandal: { nombre: 'El del chándal gris', gusto: 'hierba', figura: 'chico' },
  moto: { nombre: 'La de la moto roja', gusto: 'costo', figura: 'chica' },
  camarero: { nombre: 'El camarero', gusto: 'hierba', figura: 'chico' },
  perro: { nombre: 'El del perro', gusto: 'hierba', figura: 'vecino-mayor' },
  estudiante: { nombre: 'La estudiante', gusto: 'pastillas', figura: 'chica' },
  andamio: { nombre: 'El del andamio', gusto: 'costo', figura: 'obrero' },
  quiosco: { nombre: 'La del quiosco', gusto: 'hierba', figura: 'vecina-mayor' },
  primo: { nombre: 'El primo de uno', gusto: 'blanca', figura: 'chico' },
  furgoneta: { nombre: 'El de la furgoneta', gusto: 'costo', figura: 'obrero' },
  gafas: { nombre: 'La de las gafas de sol', gusto: 'pastillas', figura: 'vecina' },
};

/** Calabozo: dependencias del Ajuntament (misiones/CANON.md, detalle 27). */
export const CALABOZO = { x: -28, y: -39 };

export const BANDAS_NOMBRE = { nave: 'los de la nave', silbido: 'los del silbido', pelaos: 'los pelaos' };
