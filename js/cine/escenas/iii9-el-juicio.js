// Cinemática 9 · «El juicio» (misión III-9, misiones/acto-3.md). Dos versiones: absolución o condena.
// Big S, recién jurado y con la toga prestada, hace su primer alegato; SMAU declara con sus tres
// caretas y canta también a la nave; Trejo dice su última palabra. Todo es común salvo la sentencia.
// Del guion: «Con la venia. / Llevo seis años queriendo decirlo», «Señoría, a mí me obligaron…», «Un
// chivato solo no condena a nadie…», «Señoría, eso es una canción…», «He hecho cosas…»; de las fichas
// de voz, «¡Yo os lo cuento todo, pero a mí no me encierren!» (SMAU) y «Esto se puede pelear…» (Big S).
// «Son canciones, no confesiones» es del resumen de la lista. La tercera careta de SMAU y la línea de
// Big S en la absolución están redactadas a partir de los pasos y quedan a revisión del autor.
//
// Lugar: un plató con la lámina «Decorado 5 · Sala de vistas» (el juzgado queda fuera del mapa).
// El tribunal no tiene lámina: la sentencia sale en un rótulo.
import { dialogo } from './voz.js';
const d = dialogo('iii9-el-juicio');
const GENERAL = { pos: [7.2, 0.4, 1.8], mira: [-1, 0.2, 1.5], focal: 40 };

export default {
  origen: { x: 184, y: 1206, rumbo: 0, plataforma: 18, alza: 1.3, suelo: '#b9a58c' },
  lugares: { plaza: { x: 0.84, y: 53.84, rumbo: -56 } },
  actores: { bigs: {}, trejo: {}, smau: {}, iaia: {} },
  decorados: [
    { tipo: 'pared', caja: true, en: [-5.4, 0], ancho: 80, altura: 34, color: '#2a211b' },
    { tipo: 'lamina', imagen: 'sala', en: [-5, 0], ancho: 15.5 },
  ],

  bloques: [
    {
      nombre: 'con la venia', dur: 15,
      lineas: [
        d('bigs', 'Con la venia.', { pausa: 6.2, dur: 2.2, quieto: true }),
        d('bigs', 'Llevo seis años queriendo decirlo.', { pausa: 1.2 }),
      ],
      efectos: [
        { t: 0, tipo: 'luz', luz: 'dia' },
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 1.4 },
        { t: 1, tipo: 'titulo', texto: 'El juicio', sub: 'Acto III · Sala de vistas', dur: 3.8 },
      ],
      actores: [
        { t: 0, id: 'bigs', hacer: 'aparecer', en: [0.4, -2.2], rumbo: 10 },
        { t: 0, id: 'bigs', hacer: 'figura', nombre: 'papeles' },
        { t: 0, id: 'trejo', hacer: 'aparecer', en: [0.2, -4.4], rumbo: 20 },
        { t: 0, id: 'trejo', hacer: 'figura', nombre: 'serio' },
        { t: 0, id: 'smau', hacer: 'aparecer', en: [-0.4, 3.2], rumbo: -20 },
        { t: 0, id: 'smau', hacer: 'figura', nombre: 'sentado' },
        { t: 0, id: 'iaia', hacer: 'aparecer', en: [3.4, -5.6], rumbo: 180 },
        { t: 'l0', id: 'bigs', hacer: 'figura', nombre: 'toga' },
        { t: 'l1-0.6', id: 'bigs', hacer: 'figura', nombre: 'togaCuartos' },
      ],
      planos: [
        { t: 0, pos: [10, 2, 4], mira: [-2, 0, 2], focal: 40, hasta: GENERAL },
        { t: 'l0-0.4', tipo: 'primer', actor: 'bigs', ang: -8, dist: 3, focal: 50, empuje: 0.1 },
        // Más bajo, a Trejo.
        { t: 'l1-0.6', pos: [4.6, -2.6, 1.5], mira: [0.3, -3.4, 1.3], focal: 42 },
      ],
    },
    {
      nombre: 'declara SMAU', cola: 0.8,
      lineas: [
        d('smau', 'Señoría, a mí me obligaron. Era mi primo. Bueno, no es mi primo.', { pausa: 3.2 }),
        d('smau', '¡Yo os lo cuento todo, pero a mí no me encierren!', { pausa: 0.6 }),
        d('smau', 'Y los de la nave, igual: el capataz, la grúa… Apunte, apunte, que tengo más.', { pausa: 0.8 }),
        d('bigs', 'Un chivato solo no condena a nadie. Vamos a dejarlo solo.', { pausa: 4.4 }),
      ],
      efectos: [
        { t: 0.6, tipo: 'rotulo', texto: 'Declara SMAU, custodiado. Con sus tres caretas, como en el prólogo.', dur: 3.4 },
        { t: 'l3-4', tipo: 'rotulo', texto: 'Esa mañana detienen al capataz y precintan la grúa. La deuda desaparece del móvil.', dur: 3.8 },
      ],
      actores: [
        { t: 0, id: 'bigs', hacer: 'figura', nombre: 'papeles' },
        { t: 'l0-0.4', id: 'smau', hacer: 'figura', nombre: 'colega' },
        { t: 'l1-0.4', id: 'smau', hacer: 'figura', nombre: 'victima' },
        { t: 'l2-0.4', id: 'smau', hacer: 'figura', nombre: 'fantasma' },
        { t: 'l3-0.4', id: 'smau', hacer: 'figura', nombre: 'sentado' },
        { t: 'l3-0.4', id: 'bigs', hacer: 'figura', nombre: 'togaCuartos' },
      ],
      planos: [
        { t: 0, pos: [7.4, 4.4, 1.8], mira: [-0.4, 2.6, 1.2], focal: 34, empuje: 0.1 },
        { t: 'l0-0.4', tipo: 'primer', actor: 'smau', ang: 14, dist: 2.8, focal: 50 },
        { t: 'l1-0.4', tipo: 'primer', actor: 'smau', ang: -6, dist: 2.4, focal: 55 },
        { t: 'l2-0.4', tipo: 'primer', actor: 'smau', ang: 20, dist: 2.8, focal: 50, empuje: 0.1 },
        { t: 'l3-4', ...GENERAL },
        { t: 'l3-0.4', pos: [4.6, -2.6, 1.5], mira: [0.3, -3.3, 1.3], focal: 42 },
      ],
    },
    {
      nombre: 'el alegato', cola: 0.8,
      lineas: [
        d('bigs', 'Señoría, eso es una canción. Si rimar fuera declarar, aquí faltarían banquillos.', { pausa: 3.6 }),
        d('bigs', 'Son canciones, no confesiones.', { pausa: 0.8, quieto: true }),
      ],
      efectos: [{ t: 0.4, tipo: 'rotulo', texto: 'La acusación presenta las fotos de la libreta como confesión.', dur: 3.2 }],
      actores: [
        { t: 0, id: 'bigs', hacer: 'aparecer', en: [1.2, -0.6], rumbo: 0 },
        { t: 0, id: 'bigs', hacer: 'figura', nombre: 'papeles' },
        { t: 'l0-0.3', id: 'bigs', hacer: 'figura', nombre: 'alega' },
        { t: 'l1-0.3', id: 'bigs', hacer: 'figura', nombre: 'toga' },
      ],
      planos: [
        { t: 0, ...GENERAL, empuje: 0.15 },
        { t: 'l0-0.3', tipo: 'primer', actor: 'bigs', ang: 12, dist: 3.4, focal: 42, empuje: 0.12 },
        { t: 'l0+3', pos: [6, 3.2, 1.3], mira: [1.2, -0.6, 1.5], focal: 38 },
        { t: 'l1-0.3', tipo: 'primer', actor: 'bigs', ang: -6, dist: 2.6, focal: 55, empuje: 0.1 },
      ],
    },
    {
      nombre: 'la última palabra', cola: 3.4,
      lineas: [d('trejo', 'He hecho cosas. Esas que cuenta él, contadas así, no.', { pausa: 4, quieto: true })],
      efectos: [
        { t: 0.4, tipo: 'rotulo', texto: 'Última palabra', dur: 2.8 },
        { t: 'fin-3', tipo: 'rotulo', texto: 'Visto para sentencia.', dur: 2.6 },
        { t: 'fin-0.6', tipo: 'fundido', de: 0, a: 1, dur: 0.6 },
      ],
      actores: [
        { t: 0, id: 'bigs', hacer: 'aparecer', en: [0.4, -2.2], rumbo: 10 },
        { t: 0, id: 'bigs', hacer: 'figura', nombre: 'papeles' },
        { t: 1.6, id: 'trejo', hacer: 'aparecer', en: [1.2, -0.4], rumbo: 0 },
        { t: 1.6, id: 'trejo', hacer: 'figura', nombre: 'escucha' },
        { t: 'l0', id: 'trejo', hacer: 'figura', nombre: 'habla' },
        { t: 'l0+3.6', id: 'trejo', hacer: 'figura', nombre: 'escucha' },
      ],
      planos: [
        { t: 0, ...GENERAL },
        { t: 'l0-1.4', tipo: 'primer', actor: 'trejo', ang: 8, dist: 2.8, focal: 50, empuje: 0.15 },
        // La Iaia, de público.
        { t: 'l0+3.6', pos: [7.6, -3.2, 1.6], mira: [1.2, -1.4, 1.2], focal: 36 },
      ],
    },
    {
      nombre: 'sentencia: absolución', si: { sentencia: 'absolucion' }, dur: 13,
      lineas: [d('bigs', 'Absuelto, Trejo. Ahora sí: a casa.', { pausa: 5.2 })],
      efectos: [
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 0.8 },
        { t: 0.8, tipo: 'titulo', texto: 'Absuelto', sub: 'Investigación a cero', dur: 3.8 },
      ],
      sonido: [{ t: 0.8, clave: 'campanas' }],
      actores: [
        { t: 0, id: 'trejo', hacer: 'figura', nombre: 'celebra' },
        { t: 0, id: 'bigs', hacer: 'aparecer', en: [0.9, -2.0], rumbo: 40 },
        { t: 0, id: 'bigs', hacer: 'figura', nombre: 'togaCuartos' },
        { t: 0, id: 'smau', hacer: 'figura', nombre: 'victima' },
        { t: 'l0+2.6', id: 'trejo', hacer: 'figura', nombre: 'habla' },
      ],
      planos: [
        { t: 0, pos: [6.4, -0.6, 1.5], mira: [1, -1, 1.3], focal: 36, empuje: 0.1 },
        { t: 'l0-0.3', tipo: 'primer', actor: 'bigs', ang: -30, dist: 2.8, focal: 50 },
        { t: 'l0+2.6', ...GENERAL, empuje: 0.1 },
      ],
    },
    {
      nombre: 'sentencia: condena', si: { sentencia: 'condena' }, dur: 13,
      lineas: [d('bigs', 'Esto se puede pelear. Lo que no se puede es pelearlo gratis.', { pausa: 5.2 })],
      efectos: [
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 0.8 },
        { t: 0.8, tipo: 'titulo', texto: 'Condenado', sub: 'La puerta de Triunfar se cierra', dur: 3.8 },
      ],
      actores: [
        { t: 0, id: 'trejo', hacer: 'figura', nombre: 'hundido' },
        { t: 0, id: 'bigs', hacer: 'aparecer', en: [0.9, -2.0], rumbo: 40 },
        { t: 0, id: 'bigs', hacer: 'figura', nombre: 'papeles' },
        { t: 0, id: 'smau', hacer: 'figura', nombre: 'fantasma' },
        { t: 'l0-0.3', id: 'bigs', hacer: 'figura', nombre: 'togaCuartos' },
      ],
      planos: [
        { t: 0, tipo: 'primer', actor: 'trejo', ang: 8, dist: 2.8, focal: 50, empuje: 0.1 },
        { t: 'l0-0.3', tipo: 'primer', actor: 'bigs', ang: -30, dist: 2.8, focal: 50 },
        { t: 'l0+3.6', ...GENERAL, empuje: 0.1 },
      ],
    },
    {
      nombre: 'cierre', dur: 3.2,
      efectos: [{ t: 2, tipo: 'fundido', de: 0, a: 1, dur: 1.2 }],
      planos: [{ t: 0, ...GENERAL, hasta: { pos: [8.4, 0.4, 2.4] } }],
    },
  ],

  alTerminar: {
    jugador: { lugar: 'plaza', en: [7.5, 0.4], rumbo: 180 },   // a la vuelta del juzgado, en el banco de la plaza
    eventos: [{ nombre: 'mision', datos: { mision: 'III-9', hecho: 'juicio-visto' } }],
  },
};
