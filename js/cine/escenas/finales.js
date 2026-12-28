// Cinemática 10 · «Epílogo» (finales, misiones/acto-3.md). Tres versiones (Triunfar, Reinar, Quemarlo
// todo) y, al final de cualquiera, un remate corto según la banda (nave, silbido, pelaos o el Clan).
// Del autor: la línea de Big S de cada final y, en el remate de los pelaos, el Macario diciendo el
// nombre de Trejo y el Frammy repitiéndolo. «¿Tienes?» es del guion; «Una más y lo dejo. Palabra» es de
// la ficha de voz de Trejo. Las otras dos frases de Trejo («Yo ya no vivo aquí…», «Iaia.») están
// redactadas a partir de los pasos y quedan a revisión del autor.
//
// Lugares: `plaza` (Plaça de la Badalota, el banco y el portal de la Iaia) y `lemuria` son del mapa;
// `fiesta`, `club`, `muro` y `gornal` son platós con piezas de las láminas (Correfoc, muro con firma,
// banco) y decorado de cajas (tablado, tarima, barra).
// Sin lámina propia: el desconocido del banco (figurante genérico), el camión de la nave, las scooters
// del silbido y el fuego del club (va con destellos de color).
import { dialogo } from './voz.js';
const d = dialogo('finales');
const PZ = 'plaza', F = 'fiesta', C = 'club', M = 'muro', G = 'gornal', L = 'lemuria';
const T = { final: 'triunfar' }, R = { final: 'reinar' }, Q = { final: 'quemarlo-todo' };
const FUEGO = (t) => ({ t, tipo: 'fundido', de: 0.5, a: 0.12, dur: 0.9, color: '#ff6a1a' });

export default {
  origen: { x: 0.84, y: 53.84, rumbo: -56 },
  lugares: {
    plaza: { x: 0.84, y: 53.84, rumbo: -56 },
    fiesta: { x: 184, y: 1206, rumbo: 0, plataforma: 18, alza: 1.3, suelo: '#5a4638' },
    club: { x: 264, y: 1206, rumbo: 0, plataforma: 16, alza: 1.3, suelo: '#221f26' },
    muro: { x: 344, y: 1206, rumbo: 0, plataforma: 16, alza: 1.3, suelo: '#6b6660' },
    gornal: { x: 424, y: 1206, rumbo: 0, plataforma: 16, alza: 1.3, suelo: '#3a302a' },
    lemuria: { x: 184, y: 1006, rumbo: 0, plataforma: 16, alza: 1.3, suelo: '#b59c78' },
  },
  actores: {
    trejo: {}, bigs: {}, kcho: {}, brian: {}, iaia: {}, yuri: {}, nome: {},
    desconocido: {}, macario: {}, frammy: {}, chofer: {}, silbador: {}, silbador2: { como: 'silbador' },
    v1: { como: 'vecino' }, v2: { como: 'silbador' },
  },
  decorados: [
    { tipo: 'pared', en: [-6.4, 0], ancho: 70, altura: 30, color: '#3a4a6a', lugar: F },
    { tipo: 'lamina', imagen: 'correfoc', en: [-6, 0], ancho: 17, lugar: F },
    { tipo: 'tablado', en: [-2.4, 0], lugar: F },
    { tipo: 'pared', caja: true, en: [-5.4, 0], ancho: 70, altura: 30, color: '#120e18', lugar: C },
    { tipo: 'tarima', en: [-2.6, 0], lugar: C },
    { tipo: 'lamina', imagen: 'muroFirma', en: [-2.4, 2.6], ancho: 6, lugar: M },
    { tipo: 'lamina', imagen: 'muroLiso', en: [-2.4, -3.3], ancho: 6, lugar: M },
    { tipo: 'pared', caja: true, en: [-4.4, 0], ancho: 70, altura: 30, color: '#1c1512', lugar: G },
    { tipo: 'barra', en: [-2.4, 0], lugar: G },
    { tipo: 'lamina', imagen: 'silla', en: [1.2, 2.2], ancho: 0.85, gira: true, lugar: G },
    { tipo: 'lamina', imagen: 'lemuria', en: [-5, 0], ancho: 14, lugar: L },
    { tipo: 'silla', en: [0.85, 1.25], lugar: PZ },
  ],

  bloques: [
    // ---------- Final A · Triunfar ----------
    {
      nombre: 'triunfar: la plaza', si: T, lugar: F, dur: 23,
      lineas: [d('bigs', 'El disco es legal. Lo he mirado dos veces.', { pausa: 12 })],
      efectos: [
        { t: 0, tipo: 'luz', luz: 'tarde' },
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 1.4 },
        { t: 1, tipo: 'titulo', texto: 'Triunfar', sub: 'Epílogo · La plaza', dur: 3.8 },
        { t: 5.4, tipo: 'rotulo', texto: 'Festa Major del año siguiente · Trejo llega en tren', dur: 3.6 },
        { t: 'fin-0.8', tipo: 'fundido', de: 0, a: 1, dur: 0.8 },
      ],
      sonido: [{ t: 0, clave: 'amb.murmullo' }, { t: 1, clave: 'cuna.boombap' }, { t: 'fin-0.8', clave: 'cuna.boombap', accion: 'parar' }],
      actores: [
        { t: 0, id: 'trejo', hacer: 'aparecer', en: [-1.4, -0.6], rumbo: 0, alto: 0.9 },
        { t: 0, id: 'trejo', hacer: 'figura', nombre: 'rapSenala' },
        { t: 0, id: 'kcho', hacer: 'aparecer', en: [-2.2, 2.2], rumbo: -20, alto: 0.9 },
        { t: 0, id: 'kcho', hacer: 'figura', nombre: 'guitarra' },
        { t: 0, id: 'bigs', hacer: 'aparecer', en: [1.4, -4.8], rumbo: 50 },
        { t: 0, id: 'v1', hacer: 'aparecer', en: [2.6, -1.6], rumbo: 180 },
        { t: 0, id: 'v2', hacer: 'aparecer', en: [3.2, 1.0], rumbo: 180 },
        { t: 4, id: 'trejo', hacer: 'figura', nombre: 'rapArriba' },
        { t: 8, id: 'trejo', hacer: 'figura', nombre: 'rapeando' },
        { t: 'l0', id: 'bigs', hacer: 'figura', nombre: 'habla' },
        { t: 'l0+3.6', id: 'bigs', hacer: 'figura', nombre: 'saluda' },
        { t: 'l0+3.6', id: 'trejo', hacer: 'figura', nombre: 'rapArriba' },
      ],
      planos: [
        { t: 0, pos: [13, 5, 6], mira: [-2, 0, 2], focal: 28, hasta: { pos: [8.5, 1.5, 1.7], focal: 32 } },
        { t: 5.4, tipo: 'primer', actor: 'trejo', ang: 14, dist: 3, focal: 45, empuje: 0.1 },
        { t: 9, pos: [7.5, -3.5, 1.4], mira: [-1.8, 0.6, 2.1], focal: 34 },
        { t: 'l0-0.4', tipo: 'primer', actor: 'bigs', ang: -20, dist: 3, focal: 48, empuje: 0.1 },
        { t: 'l0+3.6', pos: [9, 0, 1.8], mira: [-2, 0, 2], focal: 30, hasta: { pos: [12, 0, 3.4] } },
      ],
    },
    {
      nombre: 'triunfar: el banco', si: T, lugar: PZ, dur: 24,
      lineas: [
        d('desconocido', '¿Tienes?', { pausa: 9.4, dur: 1.8 }),
        d('trejo', 'Yo ya no vivo aquí, chato. Vengo de visita.', { pausa: 2.2 }),
      ],
      efectos: [
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 1.2 },
        { t: 0.8, tipo: 'rotulo', texto: 'El banco · Un desconocido de diecinueve años ocupa la esquina de siempre', dur: 4 },
        { t: 'l1+3.6', tipo: 'rotulo', texto: 'La esquina sigue ocupada. Trejo ya no vive aquí.', dur: 3.6 },
        { t: 'fin-0.8', tipo: 'fundido', de: 0, a: 1, dur: 0.8 },
      ],
      actores: [
        { t: 0, id: 'kcho', hacer: 'ocultar' }, { t: 0, id: 'bigs', hacer: 'ocultar' }, { t: 0, id: 'v1', hacer: 'ocultar' }, { t: 0, id: 'v2', hacer: 'ocultar' },
        { t: 0, id: 'desconocido', hacer: 'aparecer', en: [7.5, -1.0], rumbo: 120 },
        { t: 0, id: 'brian', hacer: 'aparecer', en: [10.4, 1.2], rumbo: 200 },
        { t: 0, id: 'brian', hacer: 'figura', nombre: 'perro' },
        { t: 0, id: 'trejo', hacer: 'aparecer', en: [14, -5.6], rumbo: 150 },
        { t: 0, id: 'trejo', hacer: 'figura' },
        { t: 1.2, id: 'trejo', hacer: 'andar', ruta: [[9.4, -2.2], [8.6, -1.4]], dur: 6 },
        { t: 7.4, id: 'trejo', hacer: 'mirar', a: 'desconocido', dur: 0.4 },
        { t: 7.4, id: 'desconocido', hacer: 'mirar', a: 'trejo', dur: 0.4 },
        { t: 'l0', id: 'desconocido', hacer: 'figura', nombre: 'mano' },
        { t: 'l1-1.6', id: 'trejo', hacer: 'figura', nombre: 'niega' },
        { t: 'l1', id: 'trejo', hacer: 'figura', nombre: 'habla' },
        { t: 'l1+3.4', id: 'trejo', hacer: 'figura', nombre: 'mochila' },
        { t: 'l1+3.4', id: 'desconocido', hacer: 'figura' },
      ],
      planos: [
        { t: 0, pos: [11.5, 3.2, 1.5], mira: [7.4, -0.9, 1.0], focal: 32 },
        { t: 3, pos: { actor: 'trejo', fijo: [2.2, 3.4], h: 1.3 }, mira: { actor: 'trejo', h: 1.2 }, focal: 36 },
        { t: 'l0-0.6', tipo: 'primer', actor: 'desconocido', ang: -30, dist: 2.6, focal: 50 },
        { t: 'l1-1.6', tipo: 'primer', actor: 'trejo', ang: 30, dist: 2.5, focal: 50, empuje: 0.1 },
        { t: 'l1+3.4', pos: [11.6, 3.4, 1.5], mira: [8, -1, 1.1], focal: 32, hasta: { pos: [15, 7, 6] } },
      ],
    },
    // ---------- Final B · Reinar ----------
    {
      nombre: 'reinar: horario de oficina', si: R, lugar: C, dur: 25,
      lineas: [d('bigs', 'Como tu abogado, ya no quiero saber cómo.', { pausa: 16.4, quieto: true })],
      efectos: [
        { t: 0, tipo: 'luz', luz: 'interior' },
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 1.4 },
        { t: 1, tipo: 'titulo', texto: 'Reinar', sub: 'Epílogo · Horario de oficina', dur: 3.8 },
        { t: 5.4, tipo: 'rotulo', texto: '📱 Un corredor que debe.', dur: 3 },
        { t: 8.8, tipo: 'rotulo', texto: '📱 Un vecino que se queja.', dur: 3 },
        { t: 12.2, tipo: 'rotulo', texto: '📱 La banda que queda, pidiendo su parte. No hay opción amable para los tres.', dur: 3.8 },
        { t: 'fin-0.8', tipo: 'fundido', de: 0, a: 1, dur: 0.8 },
      ],
      sonido: [{ t: 5.3, clave: 'ui.aviso' }, { t: 8.7, clave: 'ui.aviso' }, { t: 12.1, clave: 'ui.aviso' }],
      actores: [
        // Trejo, en el trono de sillas de bar.
        { t: 0, id: 'trejo', hacer: 'aparecer', en: [-3.2, 0], rumbo: 0, alto: 0.5 },
        { t: 0, id: 'trejo', hacer: 'figura', nombre: 'serio' },
        { t: 0, id: 'bigs', hacer: 'aparecer', en: [1.2, 3.4], rumbo: -140 },
        { t: 0, id: 'bigs', hacer: 'figura' },
        { t: 'l0-0.4', id: 'bigs', hacer: 'aparecer', en: [1.2, 3.4], rumbo: -20 },
        { t: 'l0+3.2', id: 'bigs', hacer: 'andar', ruta: [[6, 10]], v: 1.2 },
      ],
      planos: [
        { t: 0, pos: [12, 3, 5], mira: [-3, 0, 1.6], focal: 28, hasta: { pos: [7, 0.4, 1.6], focal: 34 } },
        { t: 5.4, tipo: 'primer', actor: 'trejo', ang: 10, dist: 2.8, focal: 50, empuje: 0.15 },
        { t: 12.2, pos: [4.5, -2.4, 1.2], mira: [-3.2, 0, 1.6], focal: 38 },
        { t: 'l0-0.4', tipo: 'primer', actor: 'bigs', ang: 12, dist: 3, focal: 48 },
        { t: 'l0+3.2', pos: [7, 0.4, 1.6], mira: [-3, 0, 1.6], focal: 32, hasta: { pos: [10, 0.4, 2.6] } },
      ],
    },
    {
      nombre: 'reinar: el portal', si: R, lugar: PZ, dur: 22,
      lineas: [d('trejo', 'Iaia.', { pausa: 9, dur: 1.8, quieto: true })],
      efectos: [
        { t: 0, tipo: 'luz', luz: 'tarde' },
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 1.2 },
        { t: 0.8, tipo: 'rotulo', texto: 'Primavera · El portal de la Iaia', dur: 3.4 },
        { t: 'l0+3', tipo: 'rotulo', texto: 'El clac no se para. No levanta la vista. Deja un plato tapado en la silla de al lado.', dur: 4.4 },
        { t: 'l0+8', tipo: 'rotulo', texto: 'Tiene la casa, el pueblo y el dinero. No escribe.', dur: 3.2 },
        { t: 'fin-0.8', tipo: 'fundido', de: 0, a: 1, dur: 0.8 },
      ],
      sonido: [{ t: 0, clave: 'bolillos' }, { t: 'fin-0.8', clave: 'bolillos', accion: 'parar' }],
      actores: [
        { t: 0, id: 'bigs', hacer: 'ocultar' },
        { t: 0, id: 'iaia', hacer: 'aparecer', en: [0.85, 2.4], rumbo: 0 },
        { t: 0, id: 'iaia', hacer: 'figura', nombre: 'bolillos' },
        { t: 0, id: 'trejo', hacer: 'aparecer', en: [9, -3], rumbo: 150 },
        { t: 0, id: 'trejo', hacer: 'figura' },
        { t: 1, id: 'trejo', hacer: 'andar', ruta: [[3.4, 0.4]], dur: 6 },
        { t: 7.2, id: 'trejo', hacer: 'mirar', a: 'iaia', dur: 0.4 },
        { t: 'l0+3', id: 'trejo', hacer: 'figura', nombre: 'abajo' },
      ],
      planos: [
        { t: 0, pos: [0.45, 3.4, 1.3], mira: { actor: 'trejo', h: 1.1 }, focal: 36 },
        { t: 7.4, tipo: 'primer', actor: 'trejo', ang: 20, dist: 2.6, focal: 50 },
        { t: 'l0+3', tipo: 'primer', actor: 'iaia', ang: -20, dist: 2.2, focal: 55, empuje: 0.1 },
        { t: 'l0+8', pos: [6.4, 3.2, 1.5], mira: [2, 1.2, 1.1], focal: 32, hasta: { pos: [11, 6, 6] } },
      ],
    },
    // ---------- Final C · Quemarlo todo ----------
    {
      nombre: 'quemarlo todo: el club', si: Q, lugar: C, dur: 22,
      lineas: [d('bigs', 'La última no te la cobro.', { pausa: 13 })],
      efectos: [
        { t: 0, tipo: 'luz', luz: 'noche' },
        { t: 0, tipo: 'fundido', de: 1, a: 0.12, dur: 1.4, color: '#ff6a1a' },
        { t: 1, tipo: 'titulo', texto: 'Quemarlo todo', sub: 'Epílogo · El muro', dur: 3.8 },
        FUEGO(2), FUEGO(3.6), FUEGO(5.2), FUEGO(6.8), FUEGO(8.4), FUEGO(10), FUEGO(11.6), FUEGO(13.2), FUEGO(15), FUEGO(17), FUEGO(19),
        { t: 5.4, tipo: 'rotulo', texto: 'Arde el rótulo apagado. Dentro, las llaves de los zulos y las fotos. La libreta, no.', dur: 4.4 },
        { t: 'fin-0.9', tipo: 'fundido', de: 0.12, a: 1, dur: 0.9 },
      ],
      sonido: [{ t: 0.5, clave: 'traca' }, { t: 4, clave: 'petardo' }],
      actores: [
        { t: 0, id: 'trejo', hacer: 'aparecer', en: [2.2, -0.8], rumbo: 180 },
        { t: 0, id: 'trejo', hacer: 'figura', nombre: 'espalda' },
        { t: 0, id: 'bigs', hacer: 'aparecer', en: [3, 2.4], rumbo: -150 },
        { t: 0, id: 'yuri', hacer: 'aparecer', en: [2.6, -3.4], rumbo: 150 },
        { t: 0, id: 'nome', hacer: 'aparecer', en: [3.4, -5], rumbo: 150 },
        { t: 9.6, id: 'trejo', hacer: 'aparecer', en: [2.2, -0.8], rumbo: 20 },
        { t: 9.6, id: 'trejo', hacer: 'figura', nombre: 'hojea' },
        { t: 'l0-0.4', id: 'bigs', hacer: 'aparecer', en: [3, 2.4], rumbo: -40 },
        { t: 'l0-0.4', id: 'bigs', hacer: 'figura', nombre: 'habla' },
        { t: 'l0+3', id: 'bigs', hacer: 'figura', nombre: 'saluda' },
      ],
      planos: [
        // El Clan, de espaldas, ante el club que arde.
        { t: 0, pos: [10, 0, 2.2], mira: [-2, 0, 2], focal: 30, empuje: 0.15 },
        { t: 9.6, tipo: 'primer', actor: 'trejo', ang: -10, dist: 2.6, focal: 50, empuje: 0.1 },
        { t: 'l0-0.4', tipo: 'primer', actor: 'bigs', ang: 16, dist: 3, focal: 48 },
        { t: 'l0+3', pos: [9, 0, 1.8], mira: [0, 0, 1.6], focal: 32, hasta: { pos: [13, 0, 3.6] } },
      ],
    },
    {
      nombre: 'quemarlo todo: el muro', si: Q, lugar: M, dur: 24,
      lineas: [d('trejo', 'Una más y lo dejo. Palabra.', { pausa: 11 })],
      efectos: [
        { t: 0, tipo: 'luz', luz: 'dia' },
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 1.2 },
        { t: 0.8, tipo: 'rotulo', texto: 'Otoño, sin un euro · El muro de las vías', dur: 3.4 },
        { t: 5, tipo: 'rotulo', texto: 'Sin Alarma y sin contador. Pasa el tren.', dur: 3.6 },
        { t: 'l0+3.4', tipo: 'rotulo', texto: 'El pueblo respira. Él empieza en la casilla de salida.', dur: 3.6 },
        { t: 'fin-0.8', tipo: 'fundido', de: 0, a: 1, dur: 0.8 },
      ],
      sonido: [{ t: 0, clave: 'amb.cigarras' }, { t: 'fin-0.8', clave: 'amb.cigarras', accion: 'parar' }],
      actores: [
        { t: 0, id: 'bigs', hacer: 'ocultar' }, { t: 0, id: 'nome', hacer: 'ocultar' },
        { t: 0, id: 'yuri', hacer: 'aparecer', en: [-1.4, -3.4], rumbo: 180 },
        { t: 0, id: 'yuri', hacer: 'figura', nombre: 'pinta' },
        { t: 0, id: 'trejo', hacer: 'aparecer', en: [-1.2, 1.4], rumbo: 0 },
        { t: 0, id: 'trejo', hacer: 'figura', nombre: 'libreta' },
        { t: 'l0-0.4', id: 'trejo', hacer: 'figura', nombre: 'habla' },
        { t: 'l0', id: 'yuri', hacer: 'figura', nombre: 'spray' },
        { t: 'l0+3.2', id: 'trejo', hacer: 'figura', nombre: 'libreta' },
      ],
      planos: [
        { t: 0, pos: [10, -1, 3], mira: [-1.6, -0.4, 1.3], focal: 30, hasta: { pos: [7, -0.6, 1.6], focal: 34 } },
        { t: 5, tipo: 'primer', actor: 'trejo', ang: -12, dist: 2.8, focal: 48, empuje: 0.1 },
        { t: 'l0-0.4', tipo: 'primer', actor: 'trejo', ang: 14, dist: 2.4, focal: 55 },
        { t: 'l0+3.2', pos: [7, -0.6, 1.6], mira: [-1.6, -0.4, 1.3], focal: 32, hasta: { pos: [11, -0.6, 3.4] } },
      ],
    },
    // ---------- Remate según la banda (vale para los tres finales) ----------
    {
      nombre: 'remate: la nave', si: { remate: 'nave' }, lugar: M, dur: 11,
      efectos: [
        { t: 0, tipo: 'luz', luz: 'tarde' },
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 1 },
        { t: 1.6, tipo: 'fundido', de: 0.6, a: 0, dur: 0.35, color: '#fff3c4' },
        { t: 2.3, tipo: 'fundido', de: 0.6, a: 0, dur: 0.35, color: '#fff3c4' },
        { t: 3, tipo: 'rotulo', texto: 'Dos largas: la señal del prólogo, ahora de saludo.', dur: 3.2 },
        { t: 6.6, tipo: 'rotulo', texto: '🚲 En la bici, un candado nuevo y una luz. Sin nota.', dur: 3.4 },
      ],
      actores: [
        { t: 0, id: 'bigs', hacer: 'ocultar' }, { t: 0, id: 'yuri', hacer: 'ocultar' }, { t: 0, id: 'kcho', hacer: 'ocultar' }, { t: 0, id: 'brian', hacer: 'ocultar' }, { t: 0, id: 'iaia', hacer: 'ocultar' }, { t: 0, id: 'nome', hacer: 'ocultar' }, { t: 0, id: 'desconocido', hacer: 'ocultar' }, { t: 0, id: 'v1', hacer: 'ocultar' }, { t: 0, id: 'v2', hacer: 'ocultar' },
        { t: 0, id: 'chofer', hacer: 'aparecer', en: [0.4, 1.6], rumbo: -30, pose: 'cruzado' },
        { t: 0, id: 'trejo', hacer: 'aparecer', en: [1.6, -1.6], rumbo: 110 },
        { t: 0, id: 'trejo', hacer: 'figura', nombre: 'mochila' },
        { t: 3, id: 'chofer', hacer: 'pose', pose: 'reposo' },
        { t: 3, id: 'chofer', hacer: 'gesto', nombre: 'asentir', dur: 2 },
      ],
      planos: [
        { t: 0, pos: [8, 0, 1.6], mira: [0.6, 0, 1.2], focal: 34 },
        { t: 3, tipo: 'primer', actor: 'chofer', ang: -16, dist: 2.6, focal: 50, empuje: 0.1 },
        { t: 6.6, tipo: 'primer', actor: 'trejo', ang: -40, dist: 2.6, focal: 50 },
      ],
    },
    {
      nombre: 'remate: el silbido', si: { remate: 'silbido' }, lugar: M, dur: 11,
      efectos: [
        { t: 0, tipo: 'luz', luz: 'tarde' },
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 1 },
        { t: 2, tipo: 'rotulo', texto: 'Los primos de Nabil silban desde las scooters el estribillo de Trejo.', dur: 3.6 },
        { t: 6.2, tipo: 'rotulo', texto: 'Su sitio en el andén: nadie vende en esa baldosa.', dur: 3.6 },
      ],
      sonido: [{ t: 1.6, clave: 'silbido' }],
      actores: [
        { t: 0, id: 'bigs', hacer: 'ocultar' }, { t: 0, id: 'yuri', hacer: 'ocultar' }, { t: 0, id: 'kcho', hacer: 'ocultar' }, { t: 0, id: 'brian', hacer: 'ocultar' }, { t: 0, id: 'iaia', hacer: 'ocultar' }, { t: 0, id: 'nome', hacer: 'ocultar' }, { t: 0, id: 'desconocido', hacer: 'ocultar' }, { t: 0, id: 'v1', hacer: 'ocultar' }, { t: 0, id: 'v2', hacer: 'ocultar' },
        { t: 0, id: 'silbador', hacer: 'aparecer', en: [0.2, 2.2], rumbo: -30 },
        { t: 0, id: 'silbador2', hacer: 'aparecer', en: [-0.2, 3.6], rumbo: -40 },
        { t: 0, id: 'trejo', hacer: 'aparecer', en: [1.6, -1.6], rumbo: 110 },
        { t: 0, id: 'trejo', hacer: 'figura', nombre: 'mochila' },
        { t: 6, id: 'trejo', hacer: 'figura', nombre: 'habla' },
      ],
      planos: [
        { t: 0, pos: [8, 0.6, 1.6], mira: [0.4, 0.8, 1.2], focal: 34 },
        { t: 2, pos: [4.6, 1.4, 1.4], mira: [0, 2.9, 1.2], focal: 42, empuje: 0.1 },
        { t: 6.2, tipo: 'primer', actor: 'trejo', ang: -40, dist: 2.6, focal: 50 },
      ],
    },
    {
      nombre: 'remate: los pelaos', si: { remate: 'pelaos' }, lugar: G, dur: 11,
      lineas: [
        d('macario', 'Trejo.', { pausa: 2.4, dur: 1.6, quieto: true }),
        d('frammy', '…Trejo.', { pausa: 0.5, dur: 1.6 }),
      ],
      efectos: [
        { t: 0, tipo: 'luz', luz: 'interior' },
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 1 },
        { t: 6.8, tipo: 'rotulo', texto: 'Una silla en el bar de La Gornal, con su nombre a rotulador por debajo.', dur: 3.6 },
      ],
      actores: [
        { t: 0, id: 'bigs', hacer: 'ocultar' }, { t: 0, id: 'yuri', hacer: 'ocultar' }, { t: 0, id: 'kcho', hacer: 'ocultar' }, { t: 0, id: 'brian', hacer: 'ocultar' }, { t: 0, id: 'iaia', hacer: 'ocultar' }, { t: 0, id: 'nome', hacer: 'ocultar' }, { t: 0, id: 'desconocido', hacer: 'ocultar' }, { t: 0, id: 'v1', hacer: 'ocultar' }, { t: 0, id: 'v2', hacer: 'ocultar' },
        { t: 0, id: 'trejo', hacer: 'ocultar' },
        { t: 0, id: 'macario', hacer: 'aparecer', en: [-0.6, -0.9], rumbo: 0 },
        { t: 0, id: 'macario', hacer: 'figura', nombre: 'mechero' },
        { t: 0, id: 'frammy', hacer: 'aparecer', en: [-0.8, 0.7], rumbo: -30 },
        { t: 'l0', id: 'macario', hacer: 'figura', nombre: 'saluda' },
        { t: 'l1', id: 'frammy', hacer: 'figura', nombre: 'saluda' },
      ],
      planos: [
        { t: 0, pos: [6.4, 1.6, 1.7], mira: [-0.6, 0.2, 1.2], focal: 34 },
        { t: 'l0-0.3', tipo: 'primer', actor: 'macario', ang: 10, dist: 2.6, focal: 50 },
        { t: 'l1-0.2', tipo: 'primer', actor: 'frammy', ang: 24, dist: 2.6, focal: 50 },
        // La silla guardada.
        { t: 6.8, pos: [4.2, 3.4, 1.1], mira: [1.2, 2.2, 0.6], focal: 45, empuje: 0.12 },
      ],
    },
    {
      nombre: 'remate: el Clan', si: { remate: 'clan' }, lugar: L, dur: 11,
      efectos: [
        { t: 0, tipo: 'luz', luz: 'tarde' },
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 1 },
        { t: 2, tipo: 'rotulo', texto: 'El Clan entero, delante de Lemuria.', dur: 3.4 },
        { t: 6.2, tipo: 'rotulo', texto: 'Su sitio en la era y un plato tapado.', dur: 3.6 },
      ],
      sonido: [{ t: 0, clave: 'amb.cigarras' }],
      actores: [
        { t: 0, id: 'iaia', hacer: 'ocultar' }, { t: 0, id: 'desconocido', hacer: 'ocultar' }, { t: 0, id: 'v1', hacer: 'ocultar' }, { t: 0, id: 'v2', hacer: 'ocultar' }, { t: 0, id: 'trejo', hacer: 'ocultar' },
        { t: 0, id: 'yuri', hacer: 'aparecer', en: [1.2, -3.4], rumbo: 10 },
        { t: 0, id: 'yuri', hacer: 'figura', nombre: 'sentado' },
        { t: 0, id: 'kcho', hacer: 'aparecer', en: [1.2, -1.7], rumbo: 5 },
        { t: 0, id: 'kcho', hacer: 'figura', nombre: 'guitarra' },
        { t: 0, id: 'bigs', hacer: 'aparecer', en: [1.2, 0], rumbo: 0 },
        { t: 0, id: 'bigs', hacer: 'figura', nombre: 'saluda' },
        { t: 0, id: 'nome', hacer: 'aparecer', en: [1.2, 1.8], rumbo: -5 },
        { t: 0, id: 'nome', hacer: 'figura', nombre: 'sentado' },
        { t: 0, id: 'brian', hacer: 'aparecer', en: [1.2, 3.6], rumbo: -10 },
        { t: 0, id: 'brian', hacer: 'figura', nombre: 'perro' },
        { t: 3, id: 'nome', hacer: 'figura', nombre: 'saluda' },
        { t: 3.6, id: 'yuri', hacer: 'figura', nombre: 'spray' },
      ],
      planos: [
        { t: 0, pos: [13, 0, 4], mira: [0, 0, 1.4], focal: 28, hasta: { pos: [9, 0, 1.6], focal: 32 } },
        { t: 6.2, pos: [8, 3, 1.5], mira: [1.2, 0, 1.2], focal: 36, hasta: { pos: [8, -3, 1.5] } },
      ],
    },
    {
      nombre: 'cierre', dur: 7,
      efectos: [
        { t: 0, tipo: 'fundido', de: 0, a: 1, dur: 1 },
        { t: 1, tipo: 'titulo', texto: 'L\'ARBRONX', sub: 'Ningún final es el bueno', dur: 5.2 },
        { t: 5.8, tipo: 'fundido', de: 1, a: 1, dur: 1.2 },
      ],
      sonido: [{ t: 0.5, clave: 'cuna.boombap' }],
    },
  ],

  alTerminar: {
    eventos: [{ nombre: 'mision', datos: { mision: 'finales', hecho: 'epilogo-visto' } }],
  },
};
