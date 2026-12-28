// Sitios del mapa que usan las misiones. Coordenadas del mapa: x = este, y = norte (metros,
// origen en la iglesia). Las de `misiones/CANON.md` §2 mandan; donde el punto del canon cae
// dentro de un edificio se usa el punto libre de al lado y se dice aquí.
//
// Un punto en una misión se escribe de dos maneras:
//   [x, y]               coordenadas del mapa
//   ['lemuria', u, v]    metros respecto a un lugar: u hacia delante y v a la izquierda de su rumbo
// Los rumbos van en grados (0 = este, antihorario), como en las cinemáticas.

export const LUGARES = {
  banco: { x: 32, y: 36, rumbo: 0, nombre: 'Banco de la Plaça de la Badalota' },
  mirador: { x: 67, y: 21, rumbo: 0, nombre: 'Mirador de la Badalota' },
  // El canon da (-28, -39), que cae dentro del Ajuntament: se usa el punto de la cinemática n.º 2, frente a los arcos.
  voltes: { x: -47, y: -53, rumbo: 22, nombre: 'Les Voltes' },
  rambla: { x: -175, y: -122, rumbo: 0, nombre: 'Rambla Gener' },
  // Donde el Camí de l'Arboç al Papiol deja las últimas naves: «la salida del pueblo» de P2.
  salida: { x: -42, y: 270, rumbo: 85, nombre: "Camí de l'Arboç al Papiol" },
  // Casa aislada junto al camino (huella real del mapa, x de -12 a 2, y de 283 a 302): la «casa vacía» de P3.
  casaVacia: { x: -16, y: 292, rumbo: 180, nombre: 'Casa vacía del camino' },
  // El canon da (184, 1006), que es el propio Camí de la Quadra: la masía se monta a un lado, mirando al camino.
  lemuria: { x: 175, y: 1015, rumbo: -45, nombre: 'Lemuria' },
  estudio: { x: -65, y: -137, rumbo: 0, nombre: 'La Plaza Azul' },
  porron: { x: -18, y: 1394, rumbo: -30, nombre: 'Masía del Porró' },   // mismo origen y rumbo que la escena c04
  // Portal con arco del lado oeste de la plaza (el de la escena c04).
  portalIaia: { x: 0.84, y: 53.84, rumbo: -56, nombre: 'Portal de la Iaia' },
  cultura: { x: -67, y: -73, rumbo: 0, nombre: 'Casa de Cultura' },
  farmacia: { x: -18, y: -41, rumbo: 0, nombre: 'Farmacia' },
  cementerio: { x: 290, y: 711, rumbo: 0, nombre: 'Cementiri' },
  entradaEnsanche: { x: -382, y: 364, rumbo: 0, nombre: 'Entrada del ensanche' },
  estacion: { x: -310, y: 617, rumbo: 0, nombre: "Estació de L'Arboç" },
  // El canon da (-328, 364), que es un edificio entero; a su lado solo hay una rendija. Se usa la acera de la calle.
  campoViejo: { x: -305, y: 389, rumbo: 0, nombre: 'Antiguo campo de fútbol' },
  muroVias: { x: -290, y: 560, rumbo: 0, nombre: 'Muro de las vías' },
  plazaVila: { x: -44, y: -53, rumbo: 0, nombre: 'Plaça de la Vila' },
  diables: { x: -40, y: -60, rumbo: 0, nombre: 'Local de los diables' },
  gornal: { x: -1038, y: -1672, rumbo: 0, nombre: 'Bar de La Gornal' },   // el canon da (-1038, -1655), pegado a una fachada: se juega al sur
  descampado: { x: -384, y: 340, rumbo: 0, nombre: 'Descampado del antiguo campo' },   // el antiguo campo (-328, 364) es un edificio entero
  foix: { x: 1309, y: 1462, rumbo: 0, nombre: 'Polígon del Foix' },
  rotondaSur: { x: -325, y: -600, rumbo: 0, nombre: 'Rotonda sur' },
  club: { x: 270, y: 85, rumbo: 0, nombre: 'El club cerrado' },
};

const RAD = Math.PI / 180;

/** Convierte un punto de misión en { x, y } del mapa. */
export function punto(p, lugares = LUGARES) {
  if (!Array.isArray(p)) throw new Error(`Punto no válido: ${JSON.stringify(p)}`);
  if (typeof p[0] === 'string') {
    const l = lugares[p[0]];
    if (!l) throw new Error(`Lugar desconocido: ${p[0]}`);
    const u = p[1] || 0, v = p[2] || 0, c = Math.cos((l.rumbo || 0) * RAD), s = Math.sin((l.rumbo || 0) * RAD);
    return { x: l.x + c * u - s * v, y: l.y + s * u + c * v };
  }
  if (!Number.isFinite(p[0]) || !Number.isFinite(p[1])) throw new Error(`Punto no válido: ${JSON.stringify(p)}`);
  return { x: p[0], y: p[1] };
}

/** Rumbo en radianes de un ángulo en grados; si el punto es relativo a un lugar, relativo a su rumbo. */
export function rumbo(grados = 0, p = null, lugares = LUGARES) {
  const base = Array.isArray(p) && typeof p[0] === 'string' ? lugares[p[0]]?.rumbo || 0 : 0;
  return (base + grados) * RAD;
}

/**
 * Lo que está siempre en el mundo, haya o no misión en curso. `si` mira la partida (mismas condiciones
 * que las misiones). PROVISIONAL: las dos masías debería construirlas el mundo (js/mundo.js); mientras
 * no lo haga, las pone este módulo como decorado, y solo frenan al jugador a pie.
 */
export const FIJOS = {
  props: [
    { id: 'lemuria', modelo: 'masia', variante: 'okupa', en: ['lemuria', 0, 0], rumbo: 0 },
    { id: 'lemuria-zulo', modelo: 'trampilla', en: ['lemuria', -3, 8.6], rumbo: 0 },
    { id: 'masia-porron', modelo: 'masia', variante: 'porche', en: ['porron', 0, 0], rumbo: 0 },
    { id: 'muro-mirador', modelo: 'muro', en: ['mirador', 4.5, 1.5], rumbo: 0 },
    // El mural del Clan en el muro de las vías (I-9). PROVISIONAL: el muro es un decorado.
    { id: 'muro-vias', modelo: 'muro', en: ['muroVias', 0, 0], rumbo: 90, si: { bandera: 'mural.vias' } },
    { id: 'mural-vias', modelo: 'firma', variante: 'CLAN', en: ['muroVias', 0, -0.26], rumbo: -90, si: { bandera: 'mural.vias' } },
    // LEMURIA pintado en la fachada al salvarse la casa (II-6; canon: lo pinta Nome).
    { id: 'firma-lemuria', modelo: 'firma', variante: 'LEMURIA', en: ['lemuria', 0.2, -3], rumbo: 0, si: { bandera: 'firma.lemuria' } },
    { id: 'firma-mirador', modelo: 'firma', en: ['mirador', 4.24, 1.5], rumbo: 180, si: { bandera: 'firma.mirador' } },
  ],
  vehiculos: [
    // La bici de Trejo: suya desde P2 hasta que el capataz se la lleva en P4 (canon §1, punto 36).
    // El utilitario viejo que Yuri deja en Lemuria al acabar I-2.
    { id: 'utilitario', modelo: 'utilitario', color: '#8a8f6a', en: ['lemuria', 12, 5], rumbo: 90, si: { bandera: 'utilitario.lemuria' } },
    // La moto de campo, recompensa de II-10.
    { id: 'motoCampo', modelo: 'moto', color: '#c0392b', en: ['lemuria', 10, 8], rumbo: 90, si: { bandera: 'moto.campo' } },
    // Sin bici entre P4 y III-9, Trejo va en patinete (CANON §1): uno en Lemuria y otro junto al banco, para los
    // trayectos de más de un kilómetro entre la masía y el casco.
    { id: 'patineteLemuria', modelo: 'patinete', color: '#00a8a8', en: ['lemuria', 8, 8], rumbo: 90, si: { bandera: 'bici', es: 'capataz' } },
    { id: 'patineteBanco', modelo: 'patinete', color: '#00a8a8', en: ['banco', -6, 4], rumbo: 0, si: { bandera: 'bici', es: 'capataz' } },
    { id: 'bici', modelo: 'bici', color: '#27ae60', en: ['lemuria', 6, 5], rumbo: 90, si: { bandera: 'bici', es: 'trejo' } },
  ],
};
