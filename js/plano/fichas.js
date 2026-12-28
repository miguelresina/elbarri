// Personajes planos: de qué láminas sale cada uno. Las láminas están en
// ../personajes/referencias/laminas/<carpeta>/originales/ (rutas relativas a la raíz del proyecto).
//
//   giro    lámina de giro (nombre de archivo dentro de la carpeta, o { bytes } con su tamaño): cuatro figuras de cuerpo entero en fila sobre fondo liso, en
//           este orden: frente, lado (mirando a la izquierda), espalda, tres cuartos (a la izquierda).
//           Si no se pone, el recortador la busca sola entre las láminas de la carpeta (la primera que
//           tenga exactamente cuatro figuras de la misma altura con la segunda más estrecha) y dice cuál usó.
//   cortes  columnas (x en píxeles de la lámina de giro) por donde separar figuras que se tocan.
//   poses   otras figuras: lámina, recuadro [x, y, ancho, alto] en píxeles de la lámina (con unos
//           píxeles de margen; salen de sprites/<quien>/recortes.json), altura real en metros y hacia
//           dónde mira el dibujo (-1 izquierda, 1 derecha, 0 de frente).
//   boca    dónde está la boca en las vistas de frente y de tres cuartos: [x, y, ancho] en fracción
//           del recuadro de la figura (x desde la izquierda, y desde arriba). Sin esto, al hablar solo bota.
//   alias   poses de las escenas (js/cine/poses.js) que se dibujan con una figura de aquí.
//
// Tras cambiar algo aquí o una lámina: node js/plano/herramientas/recortar.mjs [quien…]
// Las alturas son provisionales salvo la de Trejo.
// Las láminas se están renombrando: las de poses se identifican por su tamaño en bytes, que no cambia.
const POSES_TREJO = { bytes: 1761895 }, ACCION_TREJO = { bytes: 1549228 };

export const FICHAS = {
  trejo: {
    nombre: 'Trejo', altura: 1.75, giro: { bytes: 1282896 },
    boca: { frente: [0.515, 0.176, 0.085], cuartos: [0.43, 0.178, 0.08] },
    poses: {
      andar: { hoja: POSES_TREJO, r: [424, 11, 271, 473], alto: 1.72, mira: 1 },
      correr: { hoja: POSES_TREJO, r: [750, 27, 364, 452], alto: 1.5, mira: 1 },
      agachado: { hoja: POSES_TREJO, r: [1157, 97, 333, 381], alto: 1.2, mira: 0 },
      punetazo: { hoja: POSES_TREJO, r: [97, 502, 376, 478], alto: 1.6, mira: 1 },
      susto: { hoja: POSES_TREJO, r: [578, 506, 348, 474], alto: 1.6, mira: 0 },
      sentado: { hoja: POSES_TREJO, r: [1059, 512, 356, 468], alto: 1.3, mira: 0 },
      libreta: { hoja: ACCION_TREJO, r: [597, 124, 350, 776], alto: 1.75, mira: 0 },
      rapeando: { hoja: ACCION_TREJO, r: [1032, 133, 467, 767], alto: 1.74, mira: 0 },
    },
    alias: { escribir: 'libreta' },
  },
  smau: { nombre: 'SMAU', altura: 1.62, boca: { frente: [0.5, 0.215, 0.075], cuartos: [0.376, 0.216, 0.06] } },
  bigs: { nombre: 'Big S', altura: 1.84 },
  porron: { nombre: 'El Porró', altura: 1.86, cortes: [443, 1142] },   // en su giro las figuras se tocan de dos en dos
  iaia: { nombre: 'La Iaia', altura: 1.52 },
  yuri: { nombre: 'Yuri', altura: 1.8 },
  brian: { nombre: 'Brian', altura: 1.76 },
  // Kcho: sin láminas descargadas todavía (cuando estén: kcho: { nombre: 'Kcho', altura: 1.74 }).
  nome: { nombre: 'Nome', altura: 1.66 },
  robocop: { nombre: 'Robocop', altura: 1.8 },
  capataz: { nombre: 'El capataz', altura: 1.82 },
  nabil: { nombre: 'Nabil', altura: 1.74 },
  roberto: { nombre: 'Roberto', altura: 1.76 },
  juampi: { nombre: 'Juampi', altura: 1.74 },
  'jony-melavo': { nombre: 'Jony Melavo', altura: 1.76 },
  macario: { nombre: 'El Macario', altura: 1.74 },
  frammy: { nombre: 'El Frammy', altura: 1.72 },
  gamba: { nombre: 'El Gamba', altura: 1.74 },
  lobo: { nombre: 'El Lobo', altura: 1.82 },
  'nave-tipo': { nombre: 'Uno de la nave', altura: 1.8 },
  'silbido-tipo': { nombre: 'Uno del silbido', altura: 1.74 },
};

export const GIRO = [['frente', 0], ['lado', -1], ['espalda', 0], ['cuartos', -1]];
export const LAMINAS = 'personajes/referencias/laminas/';
