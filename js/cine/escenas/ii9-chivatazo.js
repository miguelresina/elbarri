// Cinemática 5 · «Chivatazo» (misión II-9, misiones/acto-2.md).
// Detienen al Porró, que cumple lo que dijo («no em coneixes de res»). Yuri lo cuenta y Trejo no le cree.
// Del guion: «Vosté qui és? Jo aquest xaval no l'he vist en ma vida», «Maestro…», las tres frases de
// Yuri, la respuesta de Trejo (la tercera de las tres posibles: en el juego la elige el jugador y solo
// cambia el respeto de Yuri) y las dos de SMAU. El café y el gesto de Yuri van en un rótulo.
//
// Lugares: `origen` es la masía del Porró (decorado de «La primera bolsa»); `barraca` es un plató con
// un muro de la lámina «Decorado 3» (la barraca de viña no existe en el mapa ni tiene lámina).
// Los Mossos no tienen lámina: salen con el maniquí y no hablan (su pregunta va en rótulo).
import { dialogo } from './voz.js';
const d = dialogo('ii9-chivatazo');
const B = 'barraca';
const CA = (es) => ({ idioma: 'ca', trad: { es } });
const AZUL = (t) => ({ t, tipo: 'fundido', de: 0.32, a: 0, dur: 0.5, color: '#2a4dff' });

export default {
  origen: { x: -18, y: 1394, rumbo: -30, plataforma: 17 },
  lugares: { barraca: { x: 184, y: 1206, rumbo: 0, plataforma: 18, alza: 1.3, suelo: '#6b5a44' } },
  actores: { trejo: {}, porron: {}, yuri: {}, smau: {}, mosso1: { como: 'agente' }, mosso2: { como: 'agente' } },
  decorados: [
    { tipo: 'masia', en: [0, 0] },
    { tipo: 'silla', en: [1.35, 1.3] },
    { tipo: 'lamina', imagen: 'muroLiso', en: [-2.2, 0], ancho: 7, lugar: B, tinte: '#8f8a9a' },
  ],

  bloques: [
    {
      nombre: 'luces azules', dur: 9,
      efectos: [
        { t: 0, tipo: 'luz', luz: 'noche' },
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 1.4 },
        { t: 1, tipo: 'titulo', texto: 'Chivatazo', sub: 'Acto II · Masía del Porró', dur: 3.6 },
        AZUL(2.2), AZUL(3.4), AZUL(5.2), AZUL(6.4), AZUL(8),
      ],
      sonido: [{ t: 0, clave: 'amb.cigarras' }],
      actores: [
        { t: 0, id: 'porron', hacer: 'aparecer', en: [3.6, 0.6], rumbo: 0 },
        { t: 0, id: 'porron', hacer: 'figura', nombre: 'esposado' },
        { t: 0, id: 'mosso1', hacer: 'aparecer', en: [3.9, 2.0], rumbo: -70 },
        { t: 0, id: 'mosso2', hacer: 'aparecer', en: [4.4, -1.2], rumbo: 60, pose: 'jarras' },
        // Trejo, agachado entre las hileras.
        { t: 0, id: 'trejo', hacer: 'aparecer', en: [11.5, -6.5], rumbo: 150 },
        { t: 0, id: 'trejo', hacer: 'figura', nombre: 'agachado' },
      ],
      planos: [
        { t: 0, pos: [20, -12, 7], mira: [3, 0, 1.5], focal: 28, hasta: { pos: [13.5, -8.5, 1.4], mira: [4, 0, 1.3], focal: 34 } },
        { t: 6, tipo: 'primer', actor: 'trejo', ang: 20, dist: 2.6, focal: 50 },
      ],
    },
    {
      nombre: 'no em coneixes de res', cola: 1,
      lineas: [
        d('porron', 'Vosté qui és? Jo aquest xaval no l\'he vist en ma vida.', { ...CA('¿Usted quién es? Yo a este chaval no lo he visto en mi vida.'), pausa: 3.4, quieto: true }),
        d('trejo', 'Maestro…', { dur: 1.8, pausa: 2.6, quieto: true }),
      ],
      efectos: [
        { t: 0.4, tipo: 'rotulo', texto: 'Mosso: «¿Y el de la cresta? ¿Trabaja para usted?»', dur: 3 },
        AZUL(1.5), AZUL(4.5), AZUL(7.5), AZUL(10),
        { t: 'fin-0.8', tipo: 'fundido', de: 0, a: 1, dur: 0.8 },
      ],
      actores: [
        { t: 0.3, id: 'mosso1', hacer: 'gesto', nombre: 'senalar', dur: 2.6 },
        // Se lo llevan; al pasar junto al escondite ni mira.
        { t: 'l0+3.6', id: 'porron', hacer: 'andar', ruta: [[8, -2.4], [13, -3.2]], v: 1.1 },
        { t: 'l0+3.6', id: 'mosso1', hacer: 'andar', ruta: [[8.3, -1.2], [13.3, -2]], v: 1.1 },
        { t: 'l1', id: 'trejo', hacer: 'figura', nombre: 'hundido' },
      ],
      planos: [
        { t: 0, pos: [8.6, 1.4, 1.5], mira: [3.7, 1, 1.3], focal: 38 },
        // Contrapicado: el Porró, esposado y digno.
        { t: 'l0', tipo: 'primer', actor: 'porron', ang: 14, dist: 2.8, focal: 50, sube: -0.5, empuje: 0.1 },
        { t: 'l0+3.6', pos: [14, -7.5, 1.3], mira: { actor: 'porron', h: 1.3 }, focal: 36 },
        { t: 'l1', tipo: 'primer', actor: 'trejo', ang: 20, dist: 2.4, focal: 55 },
      ],
    },
    {
      nombre: 'la barraca', lugar: B, cola: 1,
      lineas: [
        d('yuri', 'El vaig veure, Trejo. El de la gorra. Parlava amb un cotxe sense llums.', { ...CA('Lo vi, Trejo. El de la gorra. Hablaba con un coche sin luces.'), pausa: 3.4 }),
        d('trejo', 'Es SMAU. Durmió en el calabozo por mí. No me vengas con esa.'),
        d('yuri', 'I la llibreta? Qui l\'ha tocat, la llibreta?', CA('¿Y la libreta? ¿Quién la ha tocado, la libreta?')),
        d('yuri', 'Tu mateix. Jo t\'ho he dit.', { ...CA('Tú mismo. Yo te lo he dicho.'), pausa: 2.4, quieto: true }),
      ],
      efectos: [
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 1 },
        { t: 0.6, tipo: 'rotulo', texto: 'Una barraca de viña · Antes de que claree', dur: 3 },
        { t: 'fin-0.8', tipo: 'fundido', de: 0, a: 1, dur: 0.8 },
      ],
      actores: [
        { t: 0, id: 'porron', hacer: 'ocultar' }, { t: 0, id: 'mosso1', hacer: 'ocultar' }, { t: 0, id: 'mosso2', hacer: 'ocultar' },
        { t: 0, id: 'trejo', hacer: 'aparecer', en: [0.2, -1.4], rumbo: 40 },
        { t: 0, id: 'trejo', hacer: 'figura', nombre: 'serio' },
        { t: 0, id: 'yuri', hacer: 'aparecer', en: [7, 6.5], rumbo: 200 },
        { t: 0.4, id: 'yuri', hacer: 'andar', ruta: [[1.2, 1.3]], dur: 2.6 },
        { t: 3.1, id: 'yuri', hacer: 'mirar', a: 'trejo', dur: 0.3 },
        { t: 'l1-0.3', id: 'trejo', hacer: 'figura', nombre: 'niega' },
        { t: 'l2', id: 'trejo', hacer: 'figura', nombre: 'cruzado' },
        { t: 'l2', id: 'yuri', hacer: 'figura', nombre: 'spray' },
        { t: 'l3-1.6', id: 'yuri', hacer: 'figura' },
        { t: 'l3+2', id: 'yuri', hacer: 'andar', ruta: [[7, 6.5]], v: 1.6 },
        { t: 'l3+2', id: 'trejo', hacer: 'figura', nombre: 'abajo' },
      ],
      planos: [
        { t: 0, pos: [8, -1, 1.6], mira: [0.4, 0, 1.1], focal: 32 },
        { t: 'l0', tipo: 'primer', actor: 'yuri', ang: 40, dist: 2.5, focal: 50, empuje: 0.1 },
        { t: 'l1-0.3', tipo: 'primer', actor: 'trejo', ang: 0, dist: 2.5, focal: 50 },
        { t: 'l2', tipo: 'primer', actor: 'yuri', ang: 40, dist: 2.3, focal: 55 },
        { t: 'l2+3', tipo: 'primer', actor: 'trejo', ang: 0, dist: 2.2, focal: 60, empuje: 0.1 },
        { t: 'l3', pos: [7, -2, 1.5], mira: [0.7, 0, 1.1], focal: 34 },
      ],
    },
    {
      nombre: 'amanece', dur: 21,
      lineas: [
        d('smau', '¿Quién habrá sido, primo?', { pausa: 5.6 }),
        d('smau', 'Si yo te contara quién habla en este pueblo… Pero yo no hablo de nadie.', { pausa: 1 }),
      ],
      efectos: [
        { t: 0, tipo: 'luz', luz: 'tarde' },
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 1.4 },
        { t: 0.8, tipo: 'rotulo', texto: 'Amanece · Precinto, perros atados, la boina en el suelo', dur: 3.6 },
        { t: 'l1+5', tipo: 'rotulo', texto: '☕ Trejo coge el café. Yuri mira la funda nueva del micro y se va sin despedirse.', dur: 4 },
        { t: 'fin-1.2', tipo: 'fundido', de: 0, a: 1, dur: 1.2 },
      ],
      sonido: [{ t: 'fin-1.2', clave: 'amb.cigarras', accion: 'parar' }],
      actores: [
        { t: 0, id: 'trejo', hacer: 'aparecer', en: [5.2, 0], rumbo: 180 },
        { t: 0, id: 'trejo', hacer: 'figura', nombre: 'espalda' },
        { t: 0, id: 'yuri', hacer: 'aparecer', en: [9.5, -5], rumbo: 150, pose: 'cruzado' },
        { t: 0, id: 'yuri', hacer: 'figura' },
        { t: 1.6, id: 'smau', hacer: 'aparecer', en: [14, 6], rumbo: 200 },
        { t: 1.6, id: 'smau', hacer: 'figura' },
        { t: 1.8, id: 'smau', hacer: 'andar', ruta: [[6.6, 1.2]], dur: 3.4 },
        { t: 'l0-0.3', id: 'smau', hacer: 'figura', nombre: 'abierto' },
        { t: 'l0-0.3', id: 'trejo', hacer: 'aparecer', en: [5.2, 0], rumbo: 40 },
        { t: 'l0-0.3', id: 'trejo', hacer: 'figura', nombre: 'abajo' },
        { t: 'l1', id: 'smau', hacer: 'figura', nombre: 'crecido' },
        { t: 'l1+5', id: 'trejo', hacer: 'figura', nombre: 'recibe' },
        { t: 'l1+5.5', id: 'yuri', hacer: 'andar', ruta: [[16, -12]], v: 1.5 },
      ],
      planos: [
        // Trejo, de espaldas, ante la masía precintada.
        { t: 0, pos: [10.5, -1.5, 1.7], mira: [2, 0.5, 1.6], focal: 30, empuje: 0.1 },
        { t: 'l0-0.3', tipo: 'primer', actor: 'smau', ang: -30, dist: 2.6, focal: 50 },
        { t: 'l1', pos: [9.2, 3.4, 1.4], mira: [5.8, 0.5, 1.1], focal: 42, empuje: 0.1 },
        { t: 'l1+5', pos: [12.5, -1, 1.6], mira: { actor: 'yuri', h: 1.2 }, focal: 36 },
      ],
    },
  ],

  alTerminar: {
    jugador: { en: [6, -1], rumbo: 180 },
    eventos: [{ nombre: 'mision', datos: { mision: 'II-9', hecho: 'porro-detenido' } }],
  },
};
