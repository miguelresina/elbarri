// Cinemática 1 · «El de fuera» (inicio del juego; misiones/00-campana.md, personajes/trejo.md e iaia.md).
// Trejo niño llega de Caracas a casa de la Iaia, su abuela paterna; el banco, la primera firma; título.
// Del autor: «Ai, fill meu… que prim que estàs», «Jo no he vist res. Però la del segon, sí» y «Este
// pueblo no sabía rimar hasta que llegué yo» (personajes/voces.md). El resto del diálogo está escrito
// a partir de las fichas y queda a revisión del autor.
//
// Lugar: Plaça de la Badalota, ante el portal de la Iaia (el mismo de «La primera bolsa»).
import { dialogo } from './voz.js';
const d = dialogo('inicio');
const CA = (es) => ({ idioma: 'ca', trad: { es } });

export default {
  origen: { x: 0.84, y: 53.84, rumbo: -56 },
  actores: { nino: {}, iaia: {}, trejo: {} },
  // El muro de la primera firma (lámina «Decorado 3»): solo se ve en su bloque.
  decorados: [{ tipo: 'lamina', imagen: 'muroFirma', id: 'muro', oculto: true, en: [8.4, -2.7], rumbo: 90, ancho: 3 }],

  bloques: [
    {
      nombre: 'llegada', dur: 10.5,
      efectos: [
        { t: 0, tipo: 'luz', luz: 'tarde' },
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 1.6 },
        { t: 1.2, tipo: 'rotulo', texto: 'L\'Arboç · once años antes', dur: 4.2 },
      ],
      sonido: [{ t: 0, clave: 'amb.murmullo' }, { t: 0, clave: 'bolillos' }],
      actores: [
        { t: 0, id: 'iaia', hacer: 'aparecer', en: [0.85, 1.25], rumbo: 0 },
        { t: 0, id: 'iaia', hacer: 'figura', nombre: 'bolillos' },
        { t: 0, id: 'nino', hacer: 'aparecer', en: [13.5, -5.5], rumbo: 150 },
        { t: 0, id: 'nino', hacer: 'figura', nombre: 'andar' },
        { t: 0.4, id: 'nino', hacer: 'andar', ruta: [[8, -2.4], [3.6, 0.5]], dur: 8.6 },
        { t: 9.2, id: 'nino', hacer: 'figura', nombre: 'maleta' },
        { t: 9.2, id: 'nino', hacer: 'mirar', a: 'iaia', dur: 0.3 },
      ],
      planos: [
        // Grúa: de los tejados de la plaza al niño que la cruza con la maleta.
        { t: 0, pos: [15, 7, 9.5], mira: { actor: 'nino', h: 0.8 }, focal: 28, hasta: { pos: [9, 4.5, 1.5], focal: 34 } },
        // Por encima del cojín de la Iaia: el niño llega al portal.
        { t: 6.4, pos: [0.45, 2.2, 1.3], mira: { actor: 'nino', h: 0.8 }, focal: 38 },
      ],
    },
    {
      nombre: 'el portal',
      lineas: [
        d('iaia', 'Tu deus ser el Trejo. El fill del meu fill.', { ...CA('Tú debes de ser Trejo. El hijo de mi hijo.'), pausa: 1.6 }),
        d('nino', 'Sí, señora. Vengo de Caracas. En avión. Solo.'),
        d('iaia', 'Ai, fill meu… que prim que estàs.', CA('Ay, hijo mío… qué delgado estás.')),
        d('iaia', 'Senyora, no. Iaia. Entra, que el sopar no espera. I la maleta, a dalt.', CA('Señora, no. Iaia. Entra, que la cena no espera. Y la maleta, arriba.')),
      ],
      sonido: [{ t: 0.6, clave: 'bolillos', accion: 'parar' }],
      actores: [
        // El clac se para: la Iaia levanta la vista por encima de las gafas.
        { t: 0.6, id: 'iaia', hacer: 'figura', nombre: 'sentada' },
        { t: 'l1', id: 'nino', hacer: 'figura', nombre: 'mira' },
        { t: 'l2-0.4', id: 'iaia', hacer: 'figura', nombre: 'abierta' },
        { t: 'l2+0.2', id: 'nino', hacer: 'figura', nombre: 'maleta' },
        { t: 'l3', id: 'iaia', hacer: 'figura', nombre: 'daMano' },
        { t: 'l3+1.4', id: 'nino', hacer: 'figura', nombre: 'mano' },
      ],
      planos: [
        { t: 0, tipo: 'primer', actor: 'iaia', ang: -20, dist: 2.2, focal: 55, empuje: 0.1 },
        { t: 'l1', tipo: 'primer', actor: 'nino', ang: 22, dist: 2.2, focal: 55 },
        { t: 'l2-0.4', tipo: 'dos', a: 'iaia', b: 'nino', lado: 1, dist: 4.2, focal: 38, baja: 0.5 },
        { t: 'l3', tipo: 'primer', actor: 'iaia', ang: -24, dist: 2.4, focal: 50 },
        { t: 'l3+1.4', tipo: 'dos', a: 'iaia', b: 'nino', lado: 1, dist: 4.6, focal: 36, baja: 0.5, empuje: 0.1 },
      ],
    },
    {
      nombre: 'el banco', dur: 12,
      lineas: [
        d('nino', 'Aquí nadie habla como yo, Iaia.', { pausa: 3.2 }),
        d('iaia', 'Millor. Així se\'n recordaran, de tu.', { ...CA('Mejor. Así se acordarán de ti.'), pausa: 0.6 }),
      ],
      efectos: [
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 1.2 },
        { t: 0.6, tipo: 'rotulo', texto: 'El banco de la plaza', dur: 3 },
      ],
      actores: [
        { t: 0, id: 'nino', hacer: 'aparecer', en: [7.5, -1.0], rumbo: 120 },
        { t: 0, id: 'nino', hacer: 'figura', nombre: 'libreta' },
        { t: 0, id: 'iaia', hacer: 'aparecer', en: [5.9, -0.2], rumbo: -30 },
        { t: 0, id: 'iaia', hacer: 'figura', nombre: 'carro' },
        { t: 'l0', id: 'nino', hacer: 'figura', nombre: 'sentadoBanco' },
        { t: 'l1', id: 'iaia', hacer: 'figura', nombre: 'miraAbajo' },
        { t: 'l1+2.6', id: 'nino', hacer: 'figura', nombre: 'libreta' },
      ],
      planos: [
        { t: 0, pos: [11.5, 3.2, 1.3], mira: [7.2, -0.8, 0.7], focal: 34, hasta: { pos: [10.4, 2.4, 1.1] } },
        { t: 'l0', tipo: 'primer', actor: 'nino', ang: -15, dist: 2.2, focal: 55 },
        { t: 'l1', tipo: 'primer', actor: 'iaia', ang: 18, dist: 2.3, focal: 55 },
        { t: 'l1+2.6', pos: [10.6, 2.6, 1.2], mira: [6.9, -0.7, 0.75], focal: 40 },
      ],
    },
    {
      nombre: 'la primera firma', dur: 17,
      lineas: [
        d('iaia', 'Trejo! Això què és?', { ...CA('¡Trejo! ¿Esto qué es?'), pausa: 4.4 }),
        d('nino', 'Mi nombre, Iaia. Para que sepan que he llegado.'),
        d('iaia', 'Jo no he vist res. Però la del segon, sí.', { ...CA('Yo no he visto nada. Pero la del segundo, sí.'), pausa: 0.8 }),
      ],
      efectos: [{ t: 0, tipo: 'decorado', id: 'muro' }, { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 1 }, { t: 'fin-1', tipo: 'fundido', de: 0, a: 1, dur: 1 }],
      actores: [
        { t: 0, id: 'iaia', hacer: 'ocultar' },
        { t: 0, id: 'nino', hacer: 'aparecer', en: [8.6, -2.0], rumbo: -90 },
        { t: 0, id: 'nino', hacer: 'figura', nombre: 'pinta' },
        { t: 'l0-0.6', id: 'iaia', hacer: 'aparecer', en: [4.4, 0.2], rumbo: -20 },
        { t: 'l0-0.6', id: 'iaia', hacer: 'figura', nombre: 'rine' },
        { t: 'l1-0.3', id: 'nino', hacer: 'figura', nombre: 'mira' },
        { t: 'l2-0.4', id: 'iaia', hacer: 'figura', nombre: 'gafas' },
        { t: 'l2+3', id: 'nino', hacer: 'figura', nombre: 'frente' },
      ],
      planos: [
        // El niño pinta su primera firma; la cámara se acerca despacio.
        { t: 0, pos: [10.2, 3.6, 1.2], mira: { actor: 'nino', h: 0.75 }, focal: 36, hasta: { pos: [9.6, 2.2, 1.0], focal: 45 } },
        { t: 'l0-0.6', tipo: 'primer', actor: 'iaia', ang: 30, dist: 2.6, focal: 50 },
        { t: 'l1-0.3', tipo: 'primer', actor: 'nino', ang: -60, dist: 2.4, focal: 50 },
        { t: 'l2-0.4', tipo: 'primer', actor: 'iaia', ang: 30, dist: 2.1, focal: 60, empuje: 0.1 },
        { t: 'l2+3', pos: [10.4, 4.2, 1.5], mira: [6.6, -0.6, 0.9], focal: 32 },
      ],
    },
    {
      nombre: 'hoy', dur: 14.5,
      lineas: [d('trejo', 'Este pueblo no sabía rimar hasta que llegué yo.', { pausa: 5 })],
      efectos: [
        { t: 0, tipo: 'luz', luz: 'dia' },
        { t: 0, tipo: 'decorado', id: 'muro', ver: false },
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 1.4 },
        { t: 1, tipo: 'rotulo', texto: 'Hoy', dur: 2.6 },
        { t: 9, tipo: 'titulo', texto: 'L\'ARBRONX', sub: 'Prólogo · El de fuera', dur: 5.4 },
        { t: 13.2, tipo: 'fundido', de: 0, a: 1, dur: 1.3 },
      ],
      sonido: [{ t: 8.6, clave: 'cuna.boombap' }, { t: 13.2, clave: 'amb.murmullo', accion: 'parar' }],
      actores: [
        { t: 0, id: 'nino', hacer: 'ocultar' },
        { t: 0, id: 'iaia', hacer: 'ocultar' },
        // El mismo banco, once años después: Trejo escribe en la libreta.
        { t: 0, id: 'trejo', hacer: 'aparecer', en: [7.5, -1.0], rumbo: 120 },
        { t: 0, id: 'trejo', hacer: 'figura', nombre: 'banco' },
      ],
      planos: [
        { t: 0, pos: [10.6, 2.6, 1.2], mira: [6.9, -0.7, 0.75], focal: 40, hasta: { pos: [10.1, 2.1, 1.25], mira: [7.3, -0.9, 0.95], focal: 48 } },
        { t: 5.2, tipo: 'primer', actor: 'trejo', ang: -18, dist: 2.3, focal: 55, empuje: 0.1 },
        // Grúa final sobre la plaza.
        { t: 8.8, pos: [10.4, 2.6, 1.4], mira: [7.3, -0.9, 0.9], focal: 34, hasta: { pos: [17, 9, 10], mira: [5, -1, 2], focal: 26 } },
      ],
    },
  ],

  alTerminar: {
    jugador: { en: [7.5, 0.4], rumbo: 180 },
    eventos: [{ nombre: 'mision', datos: { mision: 'inicio', hecho: 'intro-vista' } }],
  },
};
