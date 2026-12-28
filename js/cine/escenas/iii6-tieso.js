// Cinemática 7 · «Tieso» (misión III-6, misiones/acto-3.md).
// Festa Major: se destapa el mural gigante de Robocop rapeando; él, por el megáfono, suelta que lo de
// SMAU en la Carretillada fue teatro; Nome da la última pasada al mural.
// Del guion: «Que conste en acta que ese no soy yo…», el estribillo, «¡Yo tengo confidentes!… ¡Ni el
// calabozo pisó, que le invité yo a un bocadillo!» (partida en tres líneas), «Son catorce pistas…» y la
// frase de Nome (aprobada). La primera línea de Robocop une dos del guion y queda a revisión del autor.
//
// Lugar: Plaça de la Badalota. El mural no tiene lámina: es una pieza compuesta con el muro de la
// lámina «Decorado 3», la figura de Robocop con megáfono y su estribillo (herramientas/laminas_cine.py).
// La sábana que lo tapa es un plano azul. Los vecinos son los genéricos de las láminas de personajes (sprites/vecino-mayor, vecina, vecina-mayor).
import { dialogo } from './voz.js';
const d = dialogo('iii6-tieso');

export default {
  origen: { x: 0.84, y: 53.84, rumbo: -56 },
  actores: {
    robocop: {}, nome: {}, trejo: {},
    vecinos: { como: 'vecino' }, v2: { como: 'vecinaPanuelo' }, v3: { como: 'vecinaMayor' }, iaia: {},
  },
  decorados: [
    { tipo: 'lamina', imagen: 'mural', en: [8, -3.4], rumbo: 90, ancho: 7.4, alto: 0.3 },
    { tipo: 'pared', id: 'sabana', en: [8, -3.3], rumbo: 90, ancho: 7.6, altura: 4.1, alto: 0.2, color: '#3f6fb5' },
  ],

  bloques: [
    {
      nombre: 'la sábana', dur: 11.5,
      efectos: [
        { t: 0, tipo: 'luz', luz: 'dia' },
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 1.4 },
        { t: 1, tipo: 'titulo', texto: 'Tieso', sub: 'Acto III · Festa Major, un año después', dur: 3.8 },
      ],
      sonido: [{ t: 0, clave: 'amb.murmullo' }, { t: 0.4, clave: 'campanas' }],
      actores: [
        { t: 0, id: 'robocop', hacer: 'aparecer', en: [12.5, 2.5], rumbo: 200 },
        { t: 0.6, id: 'robocop', hacer: 'andar', ruta: [[8.8, -1.6]], dur: 4.4 },
        { t: 5.2, id: 'robocop', hacer: 'aparecer', en: [8.8, -1.6], rumbo: 90 },
        { t: 5.2, id: 'robocop', hacer: 'figura', nombre: 'megafono' },
        { t: 0, id: 'vecinos', hacer: 'aparecer', en: [6.2, 1.2], rumbo: -90 },
        { t: 0, id: 'v2', hacer: 'aparecer', en: [7.6, 2.0], rumbo: -90 },
        { t: 0, id: 'v3', hacer: 'aparecer', en: [10.2, 1.6], rumbo: -90 },
        { t: 0, id: 'iaia', hacer: 'aparecer', en: [4.9, 0.4], rumbo: -70 },
        { t: 0, id: 'iaia', hacer: 'figura', nombre: 'carro' },
        { t: 0, id: 'trejo', hacer: 'aparecer', en: [12, -1.2], rumbo: 160, pose: 'cruzado' },
      ],
      planos: [
        { t: 0, pos: [15, 9, 9], mira: [8, -3, 2], focal: 28, hasta: { pos: [9, 5.5, 1.9], mira: [8, -3, 2], focal: 30 } },
        { t: 5.2, tipo: 'primer', actor: 'robocop', ang: -16, dist: 2.8, focal: 45 },
      ],
    },
    {
      nombre: 'el mural', cola: 0.6,
      lineas: [
        d('robocop', 'El individuo de la cresta procede a comparecer. Y el agente, a destapar el alijo.'),
        d('vecinos', '¡Yo soy la ley, la ley del Penedès!', { pausa: 3, fuera: true }),
        d('robocop', 'Que conste en acta que ese no soy yo. Yo tengo más pecho.', { pausa: 0.6 }),
      ],
      efectos: [
        { t: 'l0+4.8', tipo: 'decorado', id: 'sabana', ver: false },
        { t: 'l0+4.8', tipo: 'fundido', de: 0.7, a: 0, dur: 0.5, color: '#ffffff' },
      ],
      sonido: [{ t: 'l0+4.8', clave: 'traca' }],
      actores: [
        { t: 'l0+3.6', id: 'robocop', hacer: 'figura', nombre: 'senala' },
        { t: 'l0+5', id: 'robocop', hacer: 'figura', nombre: 'susto' },
        { t: 'l0+5', id: 'trejo', hacer: 'figura', nombre: 'celebra' },
        { t: 'l2', id: 'robocop', hacer: 'figura', nombre: 'megafono' },
        { t: 'l2', id: 'trejo', hacer: 'figura', nombre: 'habla' },
      ],
      planos: [
        { t: 0, tipo: 'primer', actor: 'robocop', ang: -16, dist: 2.8, focal: 45 },
        { t: 'l0+3.4', pos: [8.6, 5.8, 1.8], mira: [8, -3.3, 2.2], focal: 30 },
        // El mural, entero.
        { t: 'l0+5', pos: [8.2, 4.6, 2.0], mira: [8, -3.4, 2.3], focal: 34, empuje: 0.15 },
        { t: 'l2', tipo: 'primer', actor: 'robocop', ang: -16, dist: 2.6, focal: 50 },
      ],
    },
    {
      nombre: 'teatro', cola: 3.4,   // el silencio de después; también da margen sobre los 60 s cuando hay audio
      lineas: [
        d('robocop', '¡Yo tengo confidentes! ¡El de la gorra me lo canta todo!'),
        d('robocop', '¡Lo del año pasado, el callejón, la mochila: teatro!'),
        d('robocop', '¡Ni el calabozo pisó, que le invité yo a un bocadillo!'),
      ],
      efectos: [
        { t: 'fin-4.4', tipo: 'rotulo', texto: '📓 Notas: «SMAU durmió en el calabozo por mí» — tachado.', dur: 4 },
        { t: 'fin-4.6', tipo: 'lento', dur: 2, factor: 0.4 },
      ],
      sonido: [{ t: 'l2+3', clave: 'amb.murmullo', accion: 'parar' }],
      actores: [
        { t: 'l1', id: 'trejo', hacer: 'figura', nombre: 'escucha' },
        { t: 'l2+3.4', id: 'trejo', hacer: 'figura', nombre: 'hundido' },
        { t: 'l2+3.4', id: 'robocop', hacer: 'figura', nombre: 'jarras' },
      ],
      planos: [
        { t: 0, tipo: 'primer', actor: 'robocop', ang: -30, dist: 2.4, focal: 55, empuje: 0.1 },
        { t: 'l1', pos: [10.6, 4.4, 1.7], mira: [8.6, -2.6, 1.6], focal: 32 },
        { t: 'l2', tipo: 'primer', actor: 'robocop', ang: 10, dist: 2.2, focal: 60 },
        // Se hace el silencio: Trejo deja de reír.
        { t: 'l2+3.4', tipo: 'primer', actor: 'trejo', ang: -40, dist: 2.4, focal: 55, empuje: 0.15 },
      ],
    },
    {
      nombre: 'catorce pistas', dur: 22,
      lineas: [
        d('robocop', 'Son catorce pistas. Catorce. Y al de la cresta le dan la plaza.', { pausa: 1.2 }),
        d('nome', 'Ja està. Quaranta-dos pots, i cap de sobrer.', { idioma: 'ca', trad: { es: 'Ya está. Cuarenta y dos botes, y ni uno de sobra.' }, pausa: 3.6 }),
      ],
      efectos: [
        { t: 'l1+3.6', tipo: 'rotulo', texto: 'Robocop, fuera de juego. La lona, para el muro.', dur: 3.4 },
        { t: 'fin-1.2', tipo: 'fundido', de: 0, a: 1, dur: 1.2 },
      ],
      sonido: [{ t: 'l1-2', clave: 'amb.murmullo' }, { t: 'fin-1.2', clave: 'amb.murmullo', accion: 'parar' }],
      actores: [
        { t: 0, id: 'trejo', hacer: 'figura', nombre: 'abajo' },
        // Nome da la última pasada al mural.
        { t: 'l1-3.2', id: 'nome', hacer: 'aparecer', en: [10.3, -2.7], rumbo: -90 },
        { t: 'l1-3.2', id: 'nome', hacer: 'figura', nombre: 'pinta' },
        { t: 'l1-0.3', id: 'nome', hacer: 'figura', nombre: 'bote' },
        { t: 'l1+3.4', id: 'nome', hacer: 'figura', nombre: 'saluda' },
      ],
      planos: [
        { t: 0, tipo: 'primer', actor: 'robocop', ang: -10, dist: 2.6, focal: 50 },
        { t: 'l1-3.2', pos: [10.6, 2.2, 1.5], mira: [10.2, -3, 1.5], focal: 36, empuje: 0.12 },
        { t: 'l1-0.3', tipo: 'primer', actor: 'nome', ang: -175, dist: 2.6, focal: 50 },
        { t: 'l1+3.4', pos: [8.4, 5, 1.9], mira: [8.2, -3.4, 2.2], focal: 32, hasta: { pos: [10, 11, 7], focal: 28 } },
      ],
    },
  ],

  alTerminar: {
    jugador: { en: [9, 1], rumbo: -90 },
    eventos: [{ nombre: 'mision', datos: { mision: 'III-6', hecho: 'robocop-ridiculizado' } }],
  },
};
