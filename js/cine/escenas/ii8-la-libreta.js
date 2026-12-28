// Cinemática 4 · «La libreta» (misión II-8, misiones/acto-2.md).
// La libreta no está; SMAU ya sabe quién la tiene. El capataz intenta entender una rima. Trejo la
// recupera entera; SMAU le abraza y guarda el móvil demasiado deprisa (antes, un flash).
// Del guion: «¿Qué es “canela en la Rambla”? ¿Es contraseña?» (aprobada), «Yo no la he abierto, primo…»
// y «Recuperada, primo. ¿Ves como te cuido?». El resto queda a revisión del autor.
//
// Lugares: `origen` es Les Voltes (el de «El favor»); `club` es un plató a oscuras (el club cerrado no
// tiene interior en el mapa ni lámina); `portal` es el de la Iaia en la Plaça de la Badalota (el guion
// pone la escena final en su cocina, que tampoco existe).
import { dialogo } from './voz.js';
const d = dialogo('ii8-la-libreta');
const C = 'club', P = 'portal';

export default {
  origen: { x: -47, y: -53, rumbo: 22 },
  lugares: {
    club: { x: 184, y: 1206, rumbo: 0, plataforma: 18, alza: 1.3, suelo: '#2a2622' },
    portal: { x: 0.84, y: 53.84, rumbo: -56 },
  },
  actores: { trejo: {}, smau: {}, capataz: {}, chofer: {}, iaia: {} },
  decorados: [
    { tipo: 'pared', caja: true, en: [-4.2, 0], ancho: 70, altura: 30, color: '#0d0b10', lugar: C },
    { tipo: 'lamina', imagen: 'mesa', en: [0.4, 0], ancho: 3.2, gira: true, lugar: C, tinte: '#b0a8a0' },
    { tipo: 'lamina', imagen: 'libretaAbierta', en: [0.25, 0.45], ancho: 0.3, alto: 0.98, gira: true, lugar: C },
    { tipo: 'lamina', imagen: 'fotoPagina', en: [0.27, -0.5], ancho: 0.28, alto: 0.98, gira: true, lugar: C },
    { tipo: 'silla', en: [0.85, 1.25], lugar: P },
  ],

  bloques: [
    {
      nombre: 'no está', dur: 7.5,
      lineas: [d('trejo', 'No está. La libreta no está.', { pausa: 4.6 })],
      efectos: [
        { t: 0, tipo: 'luz', luz: 'dia' },
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 1.4 },
        { t: 1, tipo: 'titulo', texto: 'La libreta', sub: 'Acto II · Les Voltes', dur: 3.6 },
      ],
      sonido: [{ t: 0, clave: 'amb.murmullo' }],
      actores: [
        { t: 0, id: 'trejo', hacer: 'aparecer', en: [0, 2.4], rumbo: -75 },
        { t: 0, id: 'trejo', hacer: 'figura', nombre: 'guarda' },
        { t: 'l0', id: 'trejo', hacer: 'figura', nombre: 'hundido' },
      ],
      planos: [
        { t: 0, pos: [-13, -1, 9], mira: [0, 2.4, 1.5], focal: 26, hasta: { pos: [-3.2, -2.4, 1.6], mira: [0, 2.4, 1.2], focal: 34 } },
        { t: 'l0', tipo: 'primer', actor: 'trejo', ang: -30, dist: 2.4, focal: 50 },
      ],
    },
    {
      nombre: 'SMAU ya lo sabe',
      lineas: [
        d('smau', '¡Primo! Un chófer de la nave, con un cuadernito. Por mi madre que lo he visto.'),
        d('trejo', '¿Dónde, SMAU? ¿Dónde lo has visto?'),
        d('smau', 'En el club de la rotonda. Tú corre, que yo te cubro.'),
      ],
      efectos: [{ t: 'fin-0.7', tipo: 'fundido', de: 0, a: 1, dur: 0.7 }],
      actores: [
        { t: 0, id: 'smau', hacer: 'aparecer', en: [9, 2.7], rumbo: 180 },
        { t: 0, id: 'smau', hacer: 'andar', ruta: [[1.5, 2.4]], v: 3 },
        { t: 0.4, id: 'trejo', hacer: 'figura' },
        { t: 0.4, id: 'trejo', hacer: 'mirar', a: 'smau', dur: 0.5 },
        { t: 'l0+0.3', id: 'smau', hacer: 'figura', nombre: 'llora' },
        { t: 'l0+2.2', id: 'smau', hacer: 'figura', nombre: 'suplica' },
        { t: 'l1', id: 'trejo', hacer: 'figura', nombre: 'senala' },
        { t: 'l2', id: 'smau', hacer: 'figura', nombre: 'senala' },
        { t: 'l2', id: 'trejo', hacer: 'figura' },
        // Al quedarse atrás, guarda el móvil demasiado deprisa (primera pista; el juego no la subraya).
        { t: 'l2+2.4', id: 'trejo', hacer: 'andar', ruta: [[-9, 0.5]], v: 4.4 },
        { t: 'l2+2.8', id: 'smau', hacer: 'figura', nombre: 'guardaMovil' },
      ],
      planos: [
        { t: 0, pos: { actor: 'smau', adelante: 3.1, lado: -1, h: 1.2 }, mira: { actor: 'smau', h: 1.2 }, focal: 32 },
        { t: 'l0+0.3', tipo: 'dos', a: 'trejo', b: 'smau', lado: -1, dist: 3.6, focal: 36 },
        { t: 'l1', tipo: 'primer', actor: 'trejo', ang: -28, dist: 2.4, focal: 50 },
        { t: 'l2', tipo: 'primer', actor: 'smau', ang: 30, dist: 2.4, focal: 50 },
        { t: 'l2+2.6', tipo: 'primer', actor: 'smau', ang: 24, dist: 2.0, focal: 60, empuje: 0.1 },
      ],
    },
    {
      nombre: 'el club', lugar: C, dur: 15,
      lineas: [d('capataz', '¿Qué es “canela en la Rambla”? ¿Es contraseña?', { pausa: 5.4 })],
      efectos: [
        { t: 0, tipo: 'luz', luz: 'interior' },
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 1 },
        { t: 0.8, tipo: 'rotulo', texto: 'El club cerrado · N-340', dur: 3 },
        { t: 'l0+3.6', tipo: 'rotulo', texto: '📱 Al capataz le llegan fotos de otras páginas. Tampoco las entiende.', dur: 3.8 },
        { t: 'fin-0.8', tipo: 'fundido', de: 0, a: 1, dur: 0.8 },
      ],
      sonido: [{ t: 0, clave: 'amb.murmullo', accion: 'parar' }, { t: 'l0+3.5', clave: 'ui.aviso' }],
      actores: [
        { t: 0, id: 'smau', hacer: 'ocultar' },
        { t: 0, id: 'capataz', hacer: 'aparecer', en: [-0.6, 0.1], rumbo: 0 },
        { t: 0, id: 'chofer', hacer: 'aparecer', en: [-0.8, -2], rumbo: 20 },
        { t: 0, id: 'trejo', hacer: 'aparecer', en: [1.5, 6], rumbo: -90 },
        { t: 0, id: 'trejo', hacer: 'figura', nombre: 'agachado' },
        { t: 'l0+3.6', id: 'capataz', hacer: 'figura', nombre: 'llave' },
      ],
      planos: [
        { t: 0, pos: [9, 3, 2.2], mira: [0, 0, 1.2], focal: 30, hasta: { pos: [5.2, 0.8, 1.5], focal: 38 } },
        { t: 'l0-0.4', tipo: 'primer', actor: 'capataz', ang: -10, dist: 2.6, focal: 50, empuje: 0.1 },
        // Trejo, agachado en la sombra.
        { t: 'l0+3.6', pos: [5.5, 4.4, 1.0], mira: [1.5, 6, 0.6], focal: 45, empuje: 0.1 },
      ],
    },
    {
      nombre: 'antes, un flash', lugar: C, dur: 7.5,
      efectos: [
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 0.8 },
        { t: 0.6, tipo: 'rotulo', texto: 'Dos noches antes', dur: 2.6 },
        { t: 3.2, tipo: 'fundido', de: 0.95, a: 0, dur: 0.5, color: '#ffffff' },
        { t: 4.6, tipo: 'fundido', de: 0.95, a: 0, dur: 0.5, color: '#ffffff' },
        { t: 6.7, tipo: 'fundido', de: 0, a: 1, dur: 0.8 },
      ],
      actores: [
        { t: 0, id: 'capataz', hacer: 'ocultar' }, { t: 0, id: 'chofer', hacer: 'ocultar' }, { t: 0, id: 'trejo', hacer: 'ocultar' },
        // SMAU fotografía la libreta página a página.
        { t: 0, id: 'smau', hacer: 'aparecer', en: [3.2, -3.6], rumbo: 0 },
        { t: 0, id: 'smau', hacer: 'figura', nombre: 'foto' },
      ],
      planos: [{ t: 0, tipo: 'primer', actor: 'smau', ang: 16, dist: 2.6, focal: 50, empuje: 0.15 }],
    },
    {
      nombre: 'recuperada', lugar: P, dur: 34,
      lineas: [
        d('trejo', 'Están todas. Todas las páginas.', { pausa: 4.4 }),
        d('smau', 'Yo no la he abierto, primo. Que me caiga muerto. ¿Tú me ves a mí leyendo?'),
        d('smau', 'Recuperada, primo. ¿Ves como te cuido?', { pausa: 1 }),
        d('trejo', 'Te debo una, SMAU.', { pausa: 3.6 }),
      ],
      efectos: [
        { t: 0, tipo: 'luz', luz: 'tarde' },
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 1.2 },
        { t: 0.8, tipo: 'rotulo', texto: 'En casa de la Iaia · La libreta vuelve entera', dur: 3.4 },
        { t: 'l3+2.4', tipo: 'rotulo', texto: '📓 Libreta recuperada. (Fotografiada: Trejo no lo sabe.)', dur: 3.6 },
        { t: 'fin-1.2', tipo: 'fundido', de: 0, a: 1, dur: 1.2 },
      ],
      sonido: [{ t: 0, clave: 'amb.murmullo' }, { t: 0, clave: 'bolillos' }, { t: 'l2-0.5', clave: 'bolillos', accion: 'parar' }, { t: 'fin-1.2', clave: 'amb.murmullo', accion: 'parar' }],
      actores: [
        { t: 0, id: 'iaia', hacer: 'aparecer', en: [0.85, 1.25], rumbo: 0 },
        { t: 0, id: 'iaia', hacer: 'figura', nombre: 'bolillos' },
        { t: 0, id: 'trejo', hacer: 'aparecer', en: [3.0, 0.2], rumbo: -40 },
        { t: 0, id: 'trejo', hacer: 'figura', nombre: 'hojea' },
        { t: 0, id: 'smau', hacer: 'aparecer', en: [4.2, -1.1], rumbo: 130 },
        { t: 0, id: 'smau', hacer: 'figura', nombre: 'escondeLibreta' },
        { t: 'l0+2.4', id: 'trejo', hacer: 'figura', nombre: 'recibe' },
        { t: 'l1', id: 'smau', hacer: 'figura', nombre: 'abierto' },
        // El abrazo; la Iaia para los bolillos y mira por encima de las gafas.
        // SMAU da los dos pasos hasta Trejo y le abraza de frente.
        { t: 'l2-0.6', id: 'smau', hacer: 'figura' },
        { t: 'l2-0.6', id: 'smau', hacer: 'andar', ruta: [[3.45, -0.25]], dur: 0.8 },
        { t: 'l2+0.2', id: 'smau', hacer: 'figura', nombre: 'abraza' },
        { t: 'l2-0.5', id: 'iaia', hacer: 'figura', nombre: 'sentada' },
        // «…y guarda el móvil demasiado deprisa.»
        { t: 'l2+3', id: 'smau', hacer: 'aparecer', en: [4.4, -1.2], rumbo: 130 },
        { t: 'l2+3', id: 'smau', hacer: 'figura', nombre: 'guardaMovil' },
        { t: 'l3', id: 'smau', hacer: 'figura', nombre: 'crecido' },
        { t: 'l3', id: 'trejo', hacer: 'figura', nombre: 'habla' },
        { t: 'l3+2.4', id: 'trejo', hacer: 'figura', nombre: 'hojea' },
      ],
      planos: [
        { t: 0, pos: [8.5, 3.6, 2.4], mira: [2.6, 0.2, 1.1], focal: 30, hasta: { pos: [6.4, 2.4, 1.4], focal: 36 } },
        { t: 'l0', tipo: 'primer', actor: 'trejo', ang: 40, dist: 2.4, focal: 50 },
        { t: 'l1', tipo: 'primer', actor: 'smau', ang: -40, dist: 2.5, focal: 50 },
        { t: 'l2-0.6', pos: [6.2, 2.2, 1.4], mira: [3.2, 0, 1.1], focal: 42 },
        { t: 'l2+1.6', tipo: 'primer', actor: 'iaia', ang: -20, dist: 2.0, focal: 60, empuje: 0.1 },
        { t: 'l2+3', tipo: 'primer', actor: 'smau', ang: -40, dist: 2.0, focal: 62, empuje: 0.1 },
        { t: 'l3', tipo: 'primer', actor: 'trejo', ang: 40, dist: 2.4, focal: 50 },
        { t: 'l3+2.4', pos: [6.4, 2.4, 1.4], mira: [2.6, 0.2, 1.1], focal: 34, hasta: { pos: [10, 5, 5] } },
      ],
    },
  ],

  alTerminar: {
    jugador: { lugar: P, en: [2.7, 0.55], rumbo: 180 },
    eventos: [{ nombre: 'mision', datos: { mision: 'II-8', hecho: 'libreta-recuperada', libreta: 'fotografiada' } }],
  },
};
