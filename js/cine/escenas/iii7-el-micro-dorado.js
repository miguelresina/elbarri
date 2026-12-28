// Cinemática 8 · «El micro dorado» (misión III-7, misiones/acto-3.md).
// Entrada de la batalla final; SMAU arranca con el micro dorado; confiesa lo del paquete y delata a
// Melavo; el Lobo se va; en La Gornal ven el vídeo.
// Del guion: «Te guardé un paquete, chato…», «¡Primo! Te iba a llamar para ficharte…», «Yo soy el SMAU,
// el más…», «¡Yo dormí en el calabozo por ti!», «Tú no has pisado un calabozo en tu vida», «¡Y lo de mis
// hermanos no lo pensé yo solo! ¡Díselo, Jony!», «¡Que no fui yo solo! ¡El Jony quería la silla!» y las
// frases aprobadas de Macario, Frammy, Gamba y Lobo. «Los niños que callen» es de la ficha de voz de
// Melavo. La confesión del paquete está redactada a partir del paso 7 y queda a revisión del autor.
// La cinemática corta cuando SMAU arranca a cantar los versos robados (dependen de la libreta).
//
// Lugares: dos platós, sin lámina de fondo (el club no la tiene): `origen`, el club a oscuras, con la
// tarima y el trono de sillas de bar; `gornal`, la barra del bar de los pelaos.
// El Lobo no tiene pose quitándose la camiseta: se da la vuelta y se va; la camiseta va en un rótulo.
import { dialogo } from './voz.js';
const d = dialogo('iii7-el-micro-dorado');
const G = 'gornal';
const FOCO = (t) => ({ t, tipo: 'fundido', de: 0.8, a: 0, dur: 0.6, color: '#fff3c4' });

export default {
  origen: { x: 184, y: 1206, rumbo: 0, plataforma: 18, alza: 1.3, suelo: '#221f26' },
  lugares: { gornal: { x: 264, y: 1206, rumbo: 0, plataforma: 16, alza: 1.3, suelo: '#3a302a' }, club: { x: 270, y: 85, rumbo: 0 } },
  actores: { trejo: {}, smau: {}, melavo: {}, lobo: {}, gamba: {}, macario: {}, frammy: {}, chofer: {} },
  decorados: [
    { tipo: 'pared', caja: true, en: [-5.4, 0], ancho: 70, altura: 30, color: '#120e18' },
    { tipo: 'tarima', en: [-2.6, 0] },
    { tipo: 'lamina', imagen: 'mesa', en: [-1.2, 5.2], ancho: 2.4, gira: true, tinte: '#8a8490' },
    { tipo: 'pared', caja: true, en: [-4.4, 0], ancho: 70, altura: 30, color: '#1c1512', lugar: G },
    { tipo: 'barra', en: [-2.4, 0], lugar: G },
  ],

  bloques: [
    {
      nombre: 'se encienden los focos', dur: 12.5,
      lineas: [d('trejo', 'Te guardé un paquete, chato. Hoy te traigo el envoltorio.', { pausa: 7 })],
      efectos: [
        { t: 0, tipo: 'luz', luz: 'noche' },
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 1.4 },
        { t: 1, tipo: 'titulo', texto: 'El micro dorado', sub: 'Acto III · El club', dur: 3.8 },
        FOCO(5.4),
        { t: 5.4, tipo: 'luz', luz: 'interior' },
      ],
      sonido: [{ t: 5.4, clave: 'ui.aviso' }, { t: 5.6, clave: 'cuna.boombap' }],
      actores: [
        { t: 0, id: 'smau', hacer: 'aparecer', en: [-2.2, 0], rumbo: 0, alto: 0.45 },
        { t: 0, id: 'smau', hacer: 'figura', nombre: 'rapea' },
        { t: 0, id: 'melavo', hacer: 'aparecer', en: [-2.0, 5.2], rumbo: -30, pose: 'cruzado' },
        { t: 0, id: 'lobo', hacer: 'aparecer', en: [2.4, 6.4], rumbo: -120, pose: 'cruzado' },
        { t: 0, id: 'gamba', hacer: 'aparecer', en: [3.8, 5.4], rumbo: -130 },
        { t: 0, id: 'chofer', hacer: 'aparecer', en: [1.4, -5.6], rumbo: 120, pose: 'cruzado' },
        { t: 0, id: 'trejo', hacer: 'aparecer', en: [3.2, -1.0], rumbo: 180 },
        { t: 'l0', id: 'trejo', hacer: 'figura', nombre: 'senala' },
      ],
      planos: [
        { t: 0, pos: [12, 4, 5], mira: [-2, 0, 1.6], focal: 28, hasta: { pos: [8.4, 0.6, 1.7], focal: 32 } },
        { t: 5.4, tipo: 'primer', actor: 'smau', ang: 10, dist: 3, focal: 45, empuje: 0.1 },
        { t: 'l0', tipo: 'primer', actor: 'trejo', ang: 25, dist: 2.6, focal: 50 },
      ],
    },
    {
      nombre: 'tres caretas',
      lineas: [
        d('smau', '¡Primo! Te iba a llamar para ficharte. Tengo tres discográficas en la otra línea.'),
        d('smau', 'Yo soy el SMAU, el más… el más SMAU… espera, que esa no era.', { pausa: 0.8 }),
        d('smau', '¡Yo dormí en el calabozo por ti!', { pausa: 0.8 }),
        d('trejo', 'Tú no has pisado un calabozo en tu vida.', { pausa: 0.9, quieto: true }),
      ],
      actores: [
        { t: 0, id: 'trejo', hacer: 'figura', nombre: 'cruzado' },
        { t: 0, id: 'smau', hacer: 'figura', nombre: 'abierto' },
        { t: 'l1-0.4', id: 'smau', hacer: 'figura', nombre: 'rapea' },
        { t: 'l1+3.4', id: 'smau', hacer: 'figura', nombre: 'movil' },
        { t: 'l2-0.4', id: 'smau', hacer: 'figura', nombre: 'llora' },
        { t: 'l2+1', id: 'smau', hacer: 'figura', nombre: 'suplica' },
        { t: 'l3', id: 'trejo', hacer: 'figura', nombre: 'niega' },
        { t: 'l3', id: 'smau', hacer: 'figura', nombre: 'cabizbajo' },
      ],
      planos: [
        { t: 0, pos: [5.6, 2.4, 1.6], mira: [-2.2, 0, 1.6], focal: 36 },
        { t: 'l1-0.4', tipo: 'primer', actor: 'smau', ang: -12, dist: 2.6, focal: 50, empuje: 0.1 },
        { t: 'l2-0.4', pos: [3.4, 1.2, 1.2], mira: [-2.2, 0, 1.5], focal: 40 },
        { t: 'l3', tipo: 'primer', actor: 'trejo', ang: 25, dist: 2.3, focal: 55, empuje: 0.1 },
      ],
    },
    {
      nombre: 'no sabe caer solo', cola: 0.6,
      lineas: [
        d('smau', '¡El paquete me lo quedé yo! ¿Contento? ¡La deuda te la fabriqué yo!'),
        d('smau', '¡Y lo de mis hermanos no lo pensé yo solo! ¡Díselo, Jony!', { pausa: 2.6 }),
        d('smau', '¡Que no fui yo solo! ¡El Jony quería la silla!', { pausa: 0.6 }),
        d('melavo', 'Los niños que callen.', { pausa: 0.8, quieto: true }),
        d('lobo', 'Yo he pegado por ese. No más.', { pausa: 1.2, quieto: true }),
        d('gamba', 'Eso está montado, tío.', { pausa: 2.6 }),
      ],
      efectos: [
        { t: 'l1-2.2', tipo: 'rotulo', texto: 'Los chóferes oyen que la deuda que cobran la fabricó él. Se van sin decir nada.', dur: 3.4 },
        { t: 'l5-2.4', tipo: 'rotulo', texto: 'El Lobo deja la camiseta blanca en la tarima y se va andando.', dur: 3.2 },
        { t: 'fin-0.6', tipo: 'fundido', de: 0, a: 1, dur: 0.5 },
      ],
      sonido: [{ t: 'l0', clave: 'cuna.boombap', accion: 'parar' }],
      actores: [
        { t: 0, id: 'smau', hacer: 'figura', nombre: 'manosArriba' },
        { t: 'l1-2.2', id: 'chofer', hacer: 'andar', ruta: [[6, -11]], v: 1.4 },
        { t: 'l1', id: 'smau', hacer: 'figura', nombre: 'senala' },
        { t: 'l2', id: 'smau', hacer: 'figura', nombre: 'suplica' },
        { t: 'l3', id: 'melavo', hacer: 'figura', nombre: 'frente' },
        { t: 'l4+2.6', id: 'lobo', hacer: 'figura' },
        { t: 'l4+2.6', id: 'lobo', hacer: 'andar', ruta: [[7, 12]], v: 1.2 },
        { t: 'l5', id: 'melavo', hacer: 'andar', ruta: [[-2.4, 12]], v: 3.6 },
      ],
      planos: [
        { t: 0, tipo: 'primer', actor: 'smau', ang: 10, dist: 2.6, focal: 50, empuje: 0.12 },
        { t: 'l1-2.2', pos: [6.5, -2, 1.5], mira: { actor: 'chofer', h: 1.2 }, focal: 38 },
        { t: 'l1', pos: [3.6, -2.6, 1.3], mira: [-2.2, 0.6, 1.6], focal: 38 },
        { t: 'l2', tipo: 'primer', actor: 'smau', ang: -14, dist: 2.2, focal: 58 },
        { t: 'l3', tipo: 'primer', actor: 'melavo', ang: 30, dist: 2.6, focal: 50, empuje: 0.1 },
        { t: 'l4', tipo: 'primer', actor: 'lobo', ang: 20, dist: 2.6, focal: 50 },
        { t: 'l4+2.6', pos: [5.2, 2.6, 1.5], mira: { actor: 'lobo', h: 1.2 }, focal: 36 },
        { t: 'l5', tipo: 'primer', actor: 'gamba', ang: 14, dist: 3, focal: 45 },
      ],
    },
    {
      nombre: 'en La Gornal ven el vídeo', lugar: G, dur: 18,
      lineas: [
        d('macario', '¿Has oído eso? El Jony.', { pausa: 5.2 }),
        d('frammy', '…el Jony.', { dur: 2, pausa: 0.6 }),
      ],
      efectos: [
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 1 },
        { t: 0.8, tipo: 'rotulo', texto: 'La Gornal · El vídeo corre esa misma noche', dur: 3.4 },
        { t: 'l1+2.8', tipo: 'rotulo', texto: 'Al amanecer, el quad del Gamba aparece en la rotonda con las llaves puestas.', dur: 4 },
        { t: 'fin-1.2', tipo: 'fundido', de: 0, a: 1, dur: 1.2 },
      ],
      actores: [
        { t: 0, id: 'smau', hacer: 'ocultar' }, { t: 0, id: 'trejo', hacer: 'ocultar' }, { t: 0, id: 'gamba', hacer: 'ocultar' },
        { t: 0, id: 'lobo', hacer: 'ocultar' }, { t: 0, id: 'melavo', hacer: 'ocultar' }, { t: 0, id: 'chofer', hacer: 'ocultar' },
        { t: 0, id: 'macario', hacer: 'aparecer', en: [-0.6, -0.9], rumbo: 0 },
        { t: 0, id: 'macario', hacer: 'figura', nombre: 'movil' },
        { t: 0, id: 'frammy', hacer: 'aparecer', en: [-0.8, 0.9], rumbo: -40 },
        { t: 'l0', id: 'macario', hacer: 'figura', nombre: 'saluda' },
        { t: 'l1+2.6', id: 'macario', hacer: 'figura', nombre: 'movil' },
      ],
      planos: [
        { t: 0, pos: [7.5, 2.4, 2.2], mira: [-0.8, 0, 1.2], focal: 32, hasta: { pos: [5.4, 0.6, 1.5], focal: 38 } },
        { t: 'l0', tipo: 'primer', actor: 'macario', ang: 10, dist: 2.6, focal: 50 },
        { t: 'l1-0.2', tipo: 'primer', actor: 'frammy', ang: 30, dist: 2.6, focal: 50 },
        { t: 'l1+2.6', pos: [5.4, 0.6, 1.5], mira: [-0.8, 0, 1.2], focal: 36, hasta: { pos: [8, 0.6, 2.4] } },
      ],
    },
  ],

  alTerminar: {
    jugador: { lugar: 'club', en: [0, 0], rumbo: 0 },
    eventos: [{ nombre: 'mision', datos: { mision: 'III-7', hecho: 'smau-vencido' } }],
  },
};
