// Cinemática 3 · «Carretillada» (misión I-10, misiones/acto-1.md). Fin del acto I.
// Primer bolo entre el fuego; SMAU carga con la mochila y se deja detener; en la cena de la era Kcho
// pregunta por las cuerdas nuevas y Brian no brinda; al amanecer vuelve SMAU y hojea la libreta.
// Del guion: «El individuo de la cresta. Proceda a detenerse», «¡que es mía, Robocop!», «El agente no
// está ardiendo…», las frases de Kcho y de Brian (aprobadas), «Toda la noche preguntándome…» y «Ni
// media, primo. Por ti, ni media». El resto queda a revisión del autor.
//
// Lugares: `origen` es un plató con la lámina «Decorado 4 · Correfoc» de fondo (la Plaça de la Vila en
// fiestas no existe en el mapa); `era` es Lemuria (184, 1006: en el mapa no hay edificio), con la
// lámina de la masía okupada.
import { dialogo } from './voz.js';
const d = dialogo('i10-carretillada');
const E = 'era';

export default {
  origen: { x: 184, y: 1206, rumbo: 0, plataforma: 18, alza: 1.3, suelo: '#5a4638' },
  lugares: { era: { x: 184, y: 1006, rumbo: 0, plataforma: 16, alza: 1.3, suelo: '#b59c78' } },

  actores: {
    trejo: {}, smau: {}, robocop: {}, kcho: {}, brian: {},
    v1: { como: 'vecinaMayor' }, v2: { como: 'chica' }, v3: { como: 'obrero' },
  },
  decorados: [
    { tipo: 'pared', en: [-6.4, 0], ancho: 70, altura: 30, color: '#0a0c16' },
    { tipo: 'lamina', imagen: 'correfoc', en: [-6, 0], ancho: 17, tinte: '#c9b8b0' },
    { tipo: 'tablado', id: 'tablado', en: [-2.4, 0] },
    { tipo: 'lamina', imagen: 'lemuria', en: [-5, 0], ancho: 14, lugar: E },
    { tipo: 'lamina', imagen: 'mesa', en: [0.2, 0], ancho: 3.2, gira: true, lugar: E },
  ],

  bloques: [
    {
      nombre: 'el bolo', dur: 12.5,
      lineas: [d('trejo', '¡L\'Arboç! ¡Esto es Mala Cosecha, y esta noche la plaza es nuestra!', { pausa: 5 })],
      efectos: [
        { t: 0, tipo: 'luz', luz: 'noche' },
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 1.4 },
        { t: 1, tipo: 'titulo', texto: 'Carretillada', sub: 'Acto I · Festa Major', dur: 3.8 },
      ],
      sonido: [{ t: 0, clave: 'amb.murmullo' }, { t: 0.5, clave: 'cuna.boombap' }],
      actores: [
        { t: 0, id: 'trejo', hacer: 'aparecer', en: [-1.4, -0.6], rumbo: 0, alto: 0.9 },
        { t: 0, id: 'trejo', hacer: 'figura', nombre: 'rapeando' },
        { t: 0, id: 'kcho', hacer: 'aparecer', en: [-2.2, 2.2], rumbo: -20, alto: 0.9 },
        { t: 0, id: 'kcho', hacer: 'figura', nombre: 'guitarra' },
        { t: 0, id: 'brian', hacer: 'aparecer', en: [1.2, -4.6], rumbo: 60 },
        { t: 0, id: 'brian', hacer: 'figura', nombre: 'perro' },
        { t: 0, id: 'v1', hacer: 'aparecer', en: [2.6, -1.8], rumbo: 180 },
        { t: 0, id: 'v2', hacer: 'aparecer', en: [3.3, 0.6], rumbo: 180 },
        { t: 0, id: 'v3', hacer: 'aparecer', en: [2.4, 2.9], rumbo: 180 },
        { t: 'l0', id: 'trejo', hacer: 'figura', nombre: 'rapSenala' },
        { t: 'l0+2.4', id: 'trejo', hacer: 'figura', nombre: 'rapArriba' },
      ],
      planos: [
        { t: 0, pos: [13, 5, 6], mira: [-2, 0, 2], focal: 28, hasta: { pos: [8.5, 1.5, 1.7], focal: 32 } },
        { t: 'l0', tipo: 'primer', actor: 'trejo', ang: 14, dist: 3, focal: 45, empuje: 0.1 },
        { t: 'l0+2.4', pos: [7.5, -3.5, 1.4], mira: [-1.8, 0.6, 2.1], focal: 34 },
      ],
    },
    {
      nombre: 'las 22:15', cola: 0.8,
      lineas: [
        d('robocop', 'El individuo de la cresta. Proceda a detenerse.', { pausa: 3.6 }),
        d('smau', '¡Que es mía, Robocop! ¡La mochila es mía!', { pausa: 1.2 }),
        d('robocop', 'El agente no está ardiendo. Repito: el agente procede a no estar ardiendo.', { pausa: 2.4 }),
      ],
      efectos: [
        { t: 0, tipo: 'decorado', id: 'tablado', ver: false },
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 0.8 },
        { t: 0.5, tipo: 'rotulo', texto: '22:15 · Se apagan las luces. Empieza la Carretillada.', dur: 3.2 },
        { t: 'l2-1.6', tipo: 'fundido', de: 0.55, a: 0, dur: 0.7, color: '#ff8a1e' },
        { t: 'fin-0.7', tipo: 'fundido', de: 0, a: 1, dur: 0.7 },
      ],
      sonido: [{ t: 0.3, clave: 'traca' }, { t: 0.3, clave: 'cuna.boombap', accion: 'parar' }, { t: 'l2-1.6', clave: 'petardo' }],
      actores: [
        { t: 0, id: 'kcho', hacer: 'ocultar' }, { t: 0, id: 'brian', hacer: 'ocultar' },
        { t: 0, id: 'v1', hacer: 'ocultar' }, { t: 0, id: 'v2', hacer: 'ocultar' }, { t: 0, id: 'v3', hacer: 'ocultar' },
        // El callejón: Trejo con la mochila llena; Robocop va derecho hacia él.
        { t: 0, id: 'trejo', hacer: 'aparecer', en: [-0.6, -2.6], rumbo: 20 },
        { t: 0, id: 'trejo', hacer: 'figura', nombre: 'mochila' },
        { t: 0, id: 'robocop', hacer: 'aparecer', en: [1.5, 7.5], rumbo: -90 },
        { t: 0.4, id: 'robocop', hacer: 'andar', ruta: [[1.2, 2.2]], dur: 3 },
        { t: 'l0', id: 'robocop', hacer: 'figura', nombre: 'megafono' },
        { t: 'l0+0.6', id: 'trejo', hacer: 'figura', nombre: 'susto' },
        // SMAU le arranca la mochila del hombro y echa a correr en dirección contraria.
        { t: 'l1-1', id: 'smau', hacer: 'aparecer', en: [-0.2, -3.6], rumbo: 60 },
        { t: 'l1-1', id: 'smau', hacer: 'figura', nombre: 'mochila' },
        { t: 'l1-0.6', id: 'trejo', hacer: 'figura', nombre: 'frente' },
        { t: 'l1+2', id: 'smau', hacer: 'andar', ruta: [[1.4, 0.4]], dur: 1.2 },
        { t: 'l1+3.2', id: 'smau', hacer: 'figura', nombre: 'manosArriba' },
        { t: 'l1+2.2', id: 'robocop', hacer: 'figura', nombre: 'senala' },
        { t: 'l1+3.4', id: 'robocop', hacer: 'figura', nombre: 'detiene' },
        { t: 'l1+2.4', id: 'trejo', hacer: 'figura' },
        { t: 'l1+2.4', id: 'trejo', hacer: 'andar', ruta: [[-1.5, -9]], v: 4.6 },
        { t: 'l2', id: 'robocop', hacer: 'figura', nombre: 'megafono' },
      ],
      planos: [
        { t: 0, pos: [8.5, -1, 1.6], mira: [0, 0, 1.2], focal: 34, empuje: 0.12 },
        { t: 'l0', tipo: 'primer', actor: 'robocop', ang: 60, dist: 2.8, focal: 45 },
        { t: 'l0+2', tipo: 'primer', actor: 'trejo', ang: 0, dist: 2.6, focal: 50 },
        { t: 'l1-1', pos: [5.6, -5.2, 1.4], mira: [-0.3, -3, 1.1], focal: 38 },
        { t: 'l1+2', pos: [9.5, -1.5, 1.6], mira: [0.6, 0, 1.1], focal: 32 },
        { t: 'l2', pos: [6.5, 2.2, 1.3], mira: [1.3, 1.4, 1.2], focal: 42, empuje: 0.1 },
      ],
    },
    {
      nombre: 'la cena en la era', lugar: E, dur: 21,
      lineas: [
        d('kcho', '¿Y estas cuerdas, bro? ¿De dónde salen?', { pausa: 4.4 }),
        d('trejo', 'Tú toca, Kcho. Que suenan de lujo.', { pausa: 0.8 }),
        d('brian', 'Hoy ha salido todo bien. Eso es lo peor que te podía pasar.', { pausa: 1.6 }),
      ],
      efectos: [
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 1.2 },
        { t: 0.8, tipo: 'rotulo', texto: 'Lemuria · Recuento: la mejor noche de Mala Cosecha', dur: 3.4 },
        { t: 'l2+4.4', tipo: 'rotulo', texto: 'A lo lejos, una ráfaga de largas y un bakalao que no es de la fiesta.', dur: 3.6 },
        { t: 'fin-0.8', tipo: 'fundido', de: 0, a: 1, dur: 0.8 },
      ],
      sonido: [{ t: 0, clave: 'amb.murmullo', accion: 'parar' }, { t: 0, clave: 'amb.cigarras' }],
      actores: [
        { t: 0, id: 'smau', hacer: 'ocultar' }, { t: 0, id: 'robocop', hacer: 'ocultar' },
        { t: 0, id: 'kcho', hacer: 'aparecer', en: [1.4, 2.2], rumbo: -20 },
        { t: 0, id: 'kcho', hacer: 'figura', nombre: 'sentadoCruzado' },
        { t: 0, id: 'trejo', hacer: 'aparecer', en: [1.2, 0], rumbo: 0 },
        { t: 0, id: 'trejo', hacer: 'figura', nombre: 'serio' },
        { t: 0, id: 'brian', hacer: 'aparecer', en: [1.4, -2.2], rumbo: 20 },
        { t: 0, id: 'brian', hacer: 'figura', nombre: 'sentado' },
        { t: 'l0-0.3', id: 'kcho', hacer: 'figura', nombre: 'sentado' },
        { t: 'l1+2.4', id: 'kcho', hacer: 'figura', nombre: 'sentadoCruzado' },
        { t: 'l2-0.3', id: 'brian', hacer: 'figura', nombre: 'vaso' },
        { t: 'l2+4.2', id: 'brian', hacer: 'figura', nombre: 'sentado' },
      ],
      planos: [
        { t: 0, pos: [14, 4, 5], mira: [0, 0, 1.6], focal: 28, hasta: { pos: [9, 0.6, 1.5], mira: [1, 0, 1], focal: 34 } },
        { t: 'l0-0.3', tipo: 'primer', actor: 'kcho', ang: 12, dist: 2.6, focal: 50 },
        { t: 'l1', tipo: 'primer', actor: 'trejo', ang: -8, dist: 2.6, focal: 50 },
        { t: 'l2-0.3', tipo: 'primer', actor: 'brian', ang: -12, dist: 2.6, focal: 50, empuje: 0.1 },
        { t: 'l2+4.2', pos: [9, 0.6, 1.5], mira: [1, 0, 1], focal: 32, hasta: { pos: [12, 0.6, 2.6] } },
      ],
    },
    {
      nombre: 'al amanecer', lugar: E, dur: 26,
      lineas: [
        d('smau', 'Toda la noche preguntándome de quién era. Y yo, que mía.', { pausa: 5 }),
        d('smau', 'Ni media, primo. Por ti, ni media.', { pausa: 0.5 }),
        d('trejo', 'Ven aquí, malandro.', { pausa: 0.6 }),
      ],
      efectos: [
        { t: 0, tipo: 'luz', luz: 'tarde' },
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 1.4 },
        { t: 0.8, tipo: 'rotulo', texto: 'Al amanecer · SMAU vuelve sin un papel y sin cordones', dur: 3.6 },
        { t: 'l2+6.4', tipo: 'titulo', texto: 'Fin del acto I', sub: 'Quedan 21 días para el desalojo', dur: 4.6 },
        { t: 'fin-1.2', tipo: 'fundido', de: 0, a: 1, dur: 1.2 },
      ],
      sonido: [{ t: 'fin-1.2', clave: 'amb.cigarras', accion: 'parar' }],
      actores: [
        { t: 0, id: 'kcho', hacer: 'ocultar' }, { t: 0, id: 'brian', hacer: 'ocultar' },
        { t: 0, id: 'trejo', hacer: 'aparecer', en: [1.2, 0], rumbo: 0 },
        { t: 0, id: 'trejo', hacer: 'figura', nombre: 'serio' },
        { t: 0, id: 'smau', hacer: 'aparecer', en: [9.5, 7], rumbo: 200 },
        { t: 0, id: 'smau', hacer: 'figura' },
        { t: 0.6, id: 'smau', hacer: 'andar', ruta: [[4.6, 2.6]], dur: 3.6 },
        { t: 4.3, id: 'smau', hacer: 'mirar', a: 'trejo', dur: 0.3 },
        { t: 'l0', id: 'smau', hacer: 'figura', nombre: 'abierto' },
        { t: 'l1', id: 'smau', hacer: 'figura', nombre: 'crecido' },
        { t: 'l2-0.4', id: 'trejo', hacer: 'aparecer', en: [3.4, 1.2], rumbo: 50 },
        { t: 'l2-0.4', id: 'trejo', hacer: 'figura', nombre: 'celebra' },
        // «Ven aquí»: Trejo llama y es SMAU quien va hasta él y le abraza de frente.
        { t: 'l2+0.2', id: 'smau', hacer: 'figura' },
        { t: 'l2+0.2', id: 'smau', hacer: 'andar', ruta: [[3.8, 1.75]], dur: 0.9 },
        { t: 'l2+1.1', id: 'smau', hacer: 'figura', nombre: 'abraza' },
        // Trejo se aparta; SMAU ve la libreta en la mesa y la hojea un segundo de más.
        { t: 'l2+3.4', id: 'trejo', hacer: 'aparecer', en: [5.4, -2.6], rumbo: 160 },
        { t: 'l2+3.4', id: 'trejo', hacer: 'figura', nombre: 'espalda' },
        { t: 'l2+3.4', id: 'smau', hacer: 'aparecer', en: [2.9, 0.5], rumbo: 0 },
        { t: 'l2+3.4', id: 'smau', hacer: 'figura', nombre: 'hojea' },
      ],
      planos: [
        { t: 0, pos: [11, -3, 1.6], mira: [1.2, 0, 1], focal: 30 },
        { t: 1.6, pos: { actor: 'smau', adelante: 3.2, lado: 0.8, h: 1.2 }, mira: { actor: 'smau', h: 1.2 }, focal: 34 },
        { t: 'l0', tipo: 'primer', actor: 'smau', ang: -25, dist: 2.6, focal: 50, empuje: 0.1 },
        { t: 'l2-0.4', pos: [8.4, 0, 1.5], mira: [3.6, 1.5, 1.1], focal: 40 },
        { t: 'l2+3.4', pos: [5.6, 1.4, 1.35], mira: [2.9, 0.5, 1.15], focal: 50, empuje: 0.18 },
        { t: 'l2+6.4', pos: [8, 0, 1.6], mira: [1.5, 0, 1.4], focal: 32, hasta: { pos: [15, 0, 6.5], mira: [-2, 0, 3], focal: 28 } },
      ],
    },
  ],

  alTerminar: {
    jugador: { lugar: E, en: [5, 0], rumbo: 180 },
    eventos: [{ nombre: 'mision', datos: { mision: 'I-10', hecho: 'fin-acto-1' } }],
  },
};
