// Cinemática 6 · «Hermanos» (misión II-10, misiones/acto-2.md). Fin del acto II.
// La trastienda del bar de los pelaos; la puerta de atrás abierta y la silla de SMAU vacía: «Es el
// pequeño». Nome escribe que lo tiene grabado. Caen los dos; Nabil le cierra la estación.
// Del guion: «Aquí se habla bajito y… / …una vez / ¿Has sido tú, rapero?», «Es nuestro hermano, tío…»,
// «Es el pequeño», «Para mi madre. Tú verás», el mensaje de Nome y «No vuelvas por la estación, tete».
// «Voy a mirar la moto» y «Que venga. Así lo tenéis a mano» salen del texto de los pasos.
//
// Lugares: dos platós (ni el bar ni la estación tienen lámina): `origen`, la trastienda (barra, mesa y
// silla de las láminas de objetos, y una puerta); `anden`, un muro con firma de la lámina «Decorado 3».
// Los agentes salen con el maniquí. Roberto y Juampi no tienen pose de detenido: salen con «susto».
import { dialogo } from './voz.js';
const d = dialogo('ii10-hermanos');
const A = 'anden';
const AZUL = (t) => ({ t, tipo: 'fundido', de: 0.34, a: 0, dur: 0.5, color: '#2a4dff' });

export default {
  origen: { x: 184, y: 1206, rumbo: 0, plataforma: 18, alza: 1.3, suelo: '#3a302a' },
  lugares: { anden: { x: 264, y: 1206, rumbo: 0, plataforma: 16, alza: 1.3, suelo: '#55524e' }, plaza: { x: 0.84, y: 53.84, rumbo: -56 } },
  actores: { trejo: {}, smau: {}, roberto: {}, juampi: {}, melavo: {}, nabil: {}, mosso1: { como: 'agente' }, mosso2: { como: 'agente' } },
  decorados: [
    { tipo: 'pared', caja: true, en: [-4.4, 0], ancho: 70, altura: 30, color: '#1c1512' },
    { tipo: 'barra', en: [-3.2, -1.5] },
    { tipo: 'puertaAbierta', id: 'puerta', oculto: true, en: [-4.2, 4.2] },
    { tipo: 'lamina', imagen: 'mesa', en: [-0.6, 0], ancho: 3, gira: true, tinte: '#c0b8b0' },
    { tipo: 'lamina', imagen: 'silla', id: 'sillaVacia', oculto: true, en: [-0.2, 3.3], ancho: 0.8, gira: true },
    { tipo: 'pared', en: [-3.4, 0], ancho: 70, altura: 30, color: '#0a0c16', lugar: A },
    { tipo: 'lamina', imagen: 'muroFirma', en: [-3, 0], ancho: 8, lugar: A, tinte: '#9a98a8' },
    { tipo: 'lamina', imagen: 'banco', en: [-1.6, -2.6], ancho: 2, gira: true, lugar: A, tinte: '#9a98a8' },
  ],

  bloques: [
    {
      nombre: 'la trastienda', dur: 8,
      lineas: [d('melavo', 'Que venga. Así lo tenéis a mano.', { pausa: 4.6, quieto: true })],
      efectos: [
        { t: 0, tipo: 'luz', luz: 'interior' },
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 1.4 },
        { t: 1, tipo: 'titulo', texto: 'Hermanos', sub: 'Acto II · La Gornal', dur: 3.6 },
      ],
      sonido: [{ t: 0, clave: 'amb.murmullo' }],
      actores: [
        { t: 0, id: 'roberto', hacer: 'aparecer', en: [-1.6, -1.3], rumbo: 0 },
        { t: 0, id: 'juampi', hacer: 'aparecer', en: [-1.4, 1.1], rumbo: 0, pose: 'cruzado' },
        { t: 0, id: 'smau', hacer: 'aparecer', en: [-0.4, 3.3], rumbo: -30 },
        { t: 0, id: 'smau', hacer: 'figura', nombre: 'victima' },
        { t: 0, id: 'melavo', hacer: 'aparecer', en: [-3.2, 4.4], rumbo: -30, pose: 'cruzado' },
        { t: 0, id: 'trejo', hacer: 'aparecer', en: [2.6, -0.2], rumbo: 180 },
      ],
      planos: [
        { t: 0, pos: [11, -4, 3.4], mira: [-1, 0.6, 1.2], focal: 28, hasta: { pos: [7.8, -1.6, 1.7], focal: 32 } },
        { t: 'l0-0.4', tipo: 'primer', actor: 'melavo', ang: 30, dist: 2.6, focal: 50 },
      ],
    },
    {
      nombre: 'bajito y una vez',
      lineas: [
        d('roberto', 'Aquí se habla bajito y…'),
        d('juampi', '…una vez.', { dur: 1.6, pausa: 0.1 }),
        d('roberto', '¿Has sido tú, rapero?', { pausa: 0.5 }),
        d('juampi', 'Es nuestro hermano, tío. Nuestro. Cómo va a ser.', { pausa: 2.6 }),
        d('melavo', 'Voy a mirar la moto.', { pausa: 0.8, quieto: true }),
      ],
      efectos: [
        { t: 'l3-2.4', tipo: 'rotulo', texto: 'SMAU, con la víctima puesta, señala al «venezolano de la libretita».', dur: 3.2 },
        { t: 'fin-0.7', tipo: 'fundido', de: 0, a: 1, dur: 0.7 },
      ],
      actores: [
        { t: 'l2', id: 'roberto', hacer: 'gesto', nombre: 'senalar', dur: 2.2 },
        { t: 'l3-2.4', id: 'smau', hacer: 'figura', nombre: 'senala' },
        { t: 'l3', id: 'smau', hacer: 'figura', nombre: 'victima' },
        { t: 'l4+1.4', id: 'melavo', hacer: 'andar', ruta: [[-3.4, 9]], v: 1.4 },
      ],
      planos: [
        { t: 0, tipo: 'primer', actor: 'roberto', ang: 14, dist: 2.6, focal: 50 },
        { t: 'l1-0.1', tipo: 'primer', actor: 'juampi', ang: -14, dist: 2.6, focal: 50 },
        { t: 'l2', pos: [5.4, -1.8, 1.7], mira: [-1.4, -0.2, 1.3], focal: 36 },
        { t: 'l3-2.4', tipo: 'primer', actor: 'smau', ang: 24, dist: 2.4, focal: 50 },
        { t: 'l3', tipo: 'primer', actor: 'juampi', ang: -14, dist: 2.4, focal: 55, empuje: 0.1 },
        { t: 'l4', pos: [3.6, 1.6, 1.5], mira: { actor: 'melavo', h: 1.3 }, focal: 40 },
      ],
    },
    {
      nombre: 'la silla vacía', dur: 28,
      lineas: [
        d('roberto', 'Es el pequeño.', { pausa: 7.4, dur: 2.4, quieto: true }),
        d('roberto', 'Para mi madre. Tú verás.', { pausa: 9, quieto: true }),
      ],
      efectos: [
        { t: 0, tipo: 'decorado', id: 'puerta' }, { t: 0, tipo: 'decorado', id: 'sillaVacia' },
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 1 },
        { t: 0.6, tipo: 'rotulo', texto: 'Después de la pelea · Se hace el silencio', dur: 3 },
        { t: 'l0+3', tipo: 'rotulo', texto: '📱 Nome: «Tinc el de la gorra gravat. Dimarts, recompte dels pots, minut quatre.»', dur: 4.6 },
        AZUL('l0+8.2'), AZUL('l0+9.4'), AZUL('l0+11'), AZUL('l1+3'), AZUL('l1+4.4'), AZUL('l1+6'),
        { t: 'l1+3', tipo: 'rotulo', texto: 'Melavo se ha ido solo. Roberto y Juampi se quedan los últimos.', dur: 3.8 },
        { t: 'fin-0.8', tipo: 'fundido', de: 0, a: 1, dur: 0.8 },
      ],
      sonido: [{ t: 'l0+2.9', clave: 'ui.aviso' }],
      actores: [
        { t: 0, id: 'smau', hacer: 'ocultar' }, { t: 0, id: 'melavo', hacer: 'ocultar' },
        { t: 0, id: 'roberto', hacer: 'aparecer', en: [-1.2, 1.6], rumbo: 90 },
        { t: 0, id: 'juampi', hacer: 'aparecer', en: [-1.6, -1.2], rumbo: 0 },
        { t: 0, id: 'juampi', hacer: 'figura', nombre: 'movil' },
        { t: 0, id: 'trejo', hacer: 'aparecer', en: [2.4, 0.8], rumbo: 160 },
        { t: 0, id: 'trejo', hacer: 'figura' },
        { t: 'l0+3', id: 'trejo', hacer: 'aparecer', en: [2.4, 0.8], rumbo: 0 },
        { t: 'l0+3', id: 'trejo', hacer: 'figura', nombre: 'abajo' },
        { t: 'l1-0.6', id: 'roberto', hacer: 'aparecer', en: [-0.4, 1.0], rumbo: 0 },
        { t: 'l1-0.6', id: 'roberto', hacer: 'figura', nombre: 'llaves' },
        { t: 'l1+2.6', id: 'trejo', hacer: 'figura', nombre: 'paqueteBajo' },
        { t: 'l1+3', id: 'roberto', hacer: 'figura', nombre: 'susto' },
        { t: 'l1+3', id: 'juampi', hacer: 'figura', nombre: 'susto' },
        { t: 'l1+3', id: 'mosso1', hacer: 'aparecer', en: [1.2, 5.6], rumbo: -110 },
        { t: 'l1+3', id: 'mosso2', hacer: 'aparecer', en: [1.6, -5.6], rumbo: 110 },
        { t: 'l1+3.2', id: 'mosso1', hacer: 'andar', ruta: [[-0.2, 2.2]], v: 2.4 },
        { t: 'l1+3.2', id: 'mosso2', hacer: 'andar', ruta: [[-0.8, -2.4]], v: 2.4 },
        { t: 'l1+3.4', id: 'trejo', hacer: 'ocultar' },
      ],
      planos: [
        // La puerta de atrás, abierta, y la silla vacía de SMAU.
        { t: 0, pos: [5, 1.6, 1.5], mira: [-2.6, 3.8, 1.0], focal: 36, empuje: 0.15 },
        { t: 'l0-2.6', tipo: 'primer', actor: 'roberto', ang: -70, dist: 2.6, focal: 50, empuje: 0.12 },
        { t: 'l0+3', tipo: 'primer', actor: 'trejo', ang: 10, dist: 2.4, focal: 55 },
        { t: 'l0+8', pos: [7.6, -1.4, 1.7], mira: [-1, 0.4, 1.2], focal: 32 },
        { t: 'l1-0.6', tipo: 'primer', actor: 'roberto', ang: 16, dist: 2.6, focal: 50 },
        { t: 'l1+3', pos: [7.6, -1.4, 1.9], mira: [-1, 0.2, 1.2], focal: 30, empuje: 0.1 },
      ],
    },
    {
      nombre: 'la estación', lugar: A, dur: 20,
      lineas: [d('nabil', 'No vuelvas por la estación, tete.', { pausa: 5.2, quieto: true })],
      efectos: [
        { t: 0, tipo: 'luz', luz: 'noche' },
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 1.2 },
        { t: 0.8, tipo: 'rotulo', texto: 'De madrugada · Cuatro mensajes seguidos', dur: 3.2 },
        { t: 'l0+4', tipo: 'rotulo', texto: '📱 Para Yuri: «tenías razón»… Trejo lo borra y guarda el móvil.', dur: 4 },
        { t: 'l0+8.4', tipo: 'titulo', texto: 'Fin del acto II', sub: 'Se acabó la paz', dur: 4.4 },
        { t: 'fin-1.2', tipo: 'fundido', de: 0, a: 1, dur: 1.2 },
      ],
      sonido: [{ t: 'fin-1.2', clave: 'amb.murmullo', accion: 'parar' }],
      actores: [
        { t: 0, id: 'roberto', hacer: 'ocultar' }, { t: 0, id: 'juampi', hacer: 'ocultar' },
        { t: 0, id: 'mosso1', hacer: 'ocultar' }, { t: 0, id: 'mosso2', hacer: 'ocultar' },
        { t: 0, id: 'nabil', hacer: 'aparecer', en: [-0.6, 1.4], rumbo: -20, pose: 'cruzado' },
        { t: 0, id: 'trejo', hacer: 'aparecer', en: [-0.4, -2.4], rumbo: 20 },
        { t: 0, id: 'trejo', hacer: 'figura', nombre: 'hundido' },
        { t: 'l0+2.6', id: 'nabil', hacer: 'andar', ruta: [[-0.8, 9]], v: 1.3 },
        { t: 'l0+4', id: 'trejo', hacer: 'figura', nombre: 'abajo' },
      ],
      planos: [
        { t: 0, pos: [9.5, 2, 2.4], mira: [-0.6, -0.4, 1.1], focal: 30, hasta: { pos: [7, 0.4, 1.5], focal: 34 } },
        { t: 'l0-0.4', tipo: 'primer', actor: 'nabil', ang: 12, dist: 2.6, focal: 50, empuje: 0.1 },
        { t: 'l0+4', tipo: 'primer', actor: 'trejo', ang: -10, dist: 2.6, focal: 50 },
        { t: 'l0+8.4', pos: [6.5, -1.6, 1.5], mira: [-0.6, -1.6, 1.1], focal: 34, hasta: { pos: [12, -1.6, 4.5] } },
      ],
    },
  ],

  alTerminar: {
    jugador: { lugar: 'plaza', en: [7.5, 0.4], rumbo: 180 },   // el banco de la plaza, donde acaba la misión
    eventos: [{ nombre: 'mision', datos: { mision: 'II-10', hecho: 'fin-acto-2' } }],
  },
};
