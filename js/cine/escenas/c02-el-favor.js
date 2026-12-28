// Cinemática 2 · «El favor» (misión P2, misiones/prologo.md).
// SMAU pasa por sus tres caretas —colega, víctima, fantasma— hasta que Trejo acepta el paquete.
// Solo la frase «Primo, hermano, a ti te lo pido…» viene del guion; el resto está escrito
// a partir de las fichas de SMAU y Trejo y queda a revisión del autor.
//
// Adaptada a las láminas extra (27-12-2026): los gestos enseñan la pose dibujada de cada uno
// (alias en sprites/cine/<quien>/atlas.json) y los momentos del paquete usan sus figuras propias
// (SMAU lo ofrece con la cinta marrón; Trejo lo coge, lo baja y lo guarda en la mochila).
// Las líneas no cambian de número: los audios de SMAU ya grabados siguen valiendo.
//
// Lugar: delante de Les Voltes. El canon da (-28, -39), que cae dentro del edificio; la escena
// se rueda en la calle, frente a los arcos. u = a lo largo de la calle (este); v = hacia los arcos.

const SUR = -1;   // la cámara se queda siempre del lado de la plaza (regla de los 180°)

export default {
  origen: { x: -47, y: -53, rumbo: 22 },
  actores: { trejo: {}, smau: {} },

  bloques: [
    {
      nombre: 'llegada', dur: 5.6,
      efectos: [
        { t: 0, tipo: 'luz', luz: 'dia' },
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 1.4 },
        { t: 1, tipo: 'titulo', texto: 'El favor', sub: 'Prólogo · Les Voltes', dur: 3.6 },
      ],
      sonido: [{ t: 0, clave: 'amb.murmullo' }, { t: 0.5, clave: 'cuna.boombap' }],
      actores: [
        { t: 0, id: 'trejo', hacer: 'aparecer', en: [0, 2.4], rumbo: -75, pose: 'escribir' },
        { t: 0, id: 'trejo', hacer: 'figura', nombre: 'libreta' },
        { t: 0, id: 'trejo', hacer: 'mochila' },
        { t: 0, id: 'trejo', hacer: 'coger', objeto: 'libreta', mano: 'izq' },
      ],
      planos: [
        // Grúa: baja desde los tejados hasta Trejo, que escribe apoyado frente a los arcos.
        { t: 0, pos: [-14, -1, 9.5], mira: [0, 2.4, 1.6], focal: 26, hasta: { pos: [-3.2, -2.4, 1.6], mira: [0, 2.4, 1.3], focal: 32 } },
      ],
    },
    {
      nombre: 'grito',
      lineas: [
        { quien: 'smau', texto: '¡Trejooo! ¡Primo! ¡Hermano!', clave: 'c02-el-favor/1' },
        { quien: 'trejo', texto: 'Ya estamos… Què vols, SMAU?', idioma: 'ca', trad: { es: 'Ya estamos… ¿Qué quieres, SMAU?' }, clave: 'c02-el-favor/2' },
      ],
      actores: [
        { t: 0, id: 'smau', hacer: 'aparecer', en: [12.5, 2.7], rumbo: 180 },
        { t: 0, id: 'smau', hacer: 'coger', objeto: 'micro', mano: 'der' },
        { t: 0, id: 'smau', hacer: 'andar', ruta: [[1.3, 2.35]], v: 2.9 },
        { t: 0.2, id: 'smau', hacer: 'gesto', nombre: 'brazosAbiertos', dur: 3 },
        { t: 1.1, id: 'trejo', hacer: 'figura' },
        { t: 1.1, id: 'trejo', hacer: 'pose', pose: 'reposo' },
        { t: 1.1, id: 'trejo', hacer: 'mirar', a: 'smau', dur: 0.7 },
        { t: 'l1', id: 'trejo', hacer: 'soltar', mano: 'izq' },
        { t: 'l1', id: 'smau', hacer: 'mirar', a: 'trejo' },
      ],
      planos: [
        // Seguimiento: la cámara retrocede delante de SMAU mientras llega.
        { t: 0, pos: { actor: 'smau', adelante: 3.1, lado: 1.0, h: 1.2 }, mira: { actor: 'smau', h: 1.3 }, focal: 32 },
        { t: 'l1-0.2', tipo: 'primer', actor: 'trejo', ang: -32, dist: 2.3, focal: 50 },
      ],
    },
    {
      nombre: 'careta 1: colega',
      lineas: [
        { quien: 'smau', texto: '¿Yo? Nada, tío. Verte. Que hace mil que no nos vemos.', clave: 'c02-el-favor/3' },
        { quien: 'trejo', texto: 'Nos vimos ayer, vato.', quieto: true, clave: 'c02-el-favor/4' },
        { quien: 'smau', texto: 'Pues eso, mil. Oye… guárdame esto un par de días. Dos. Ni lo abras.', clave: 'c02-el-favor/5' },
        { quien: 'trejo', texto: 'Ni de conya. ¿Qué hay ahí dentro?', idioma: 'ca', trad: { es: 'Ni de coña. ¿Qué hay ahí dentro?' }, clave: 'c02-el-favor/6' },
      ],
      actores: [
        { t: 0.1, id: 'smau', hacer: 'andar', ruta: [[0.62, 2.4]], v: 1.4 },
        { t: 0.5, id: 'smau', hacer: 'gesto', nombre: 'abrazo', dur: 3.4 },
        { t: 0.6, id: 'trejo', hacer: 'gesto', nombre: 'mirarArriba', dur: 3 },
        { t: 'l1-0.3', id: 'smau', hacer: 'andar', ruta: [[1.2, 2.35]], v: 1.2, atras: true },
        { t: 'l1', id: 'smau', hacer: 'mirar', a: 'trejo', dur: 0.1 },
        { t: 'l1', id: 'smau', hacer: 'coger', objeto: 'paquete', mano: 'izq' },
        { t: 'l2+1.5', id: 'smau', hacer: 'gesto', nombre: 'dar', mano: 'izq', dur: 4.6 },
        { t: 'l2+1.5', id: 'smau', hacer: 'figura', nombre: 'ofreceCinta' },
        { t: 'l3+2.6', id: 'smau', hacer: 'figura' },
        { t: 'l3', id: 'trejo', hacer: 'gesto', nombre: 'negar', dur: 1.2 },
        { t: 'l3+1.2', id: 'trejo', hacer: 'gesto', nombre: 'senalar', dur: 1.6 },
      ],
      planos: [
        { t: 0, tipo: 'dos', a: 'trejo', b: 'smau', lado: SUR, dist: 3.3, focal: 35, empuje: 0.18 },
        { t: 'l1', tipo: 'primer', actor: 'trejo', ang: -30, dist: 2.4, focal: 60 },
        { t: 'l2', tipo: 'hombro', de: 'trejo', a: 'smau', lado: SUR, focal: 42, abre: 0.8, dist: 1.1 },
        { t: 'l3', tipo: 'hombro', de: 'smau', a: 'trejo', lado: -SUR, focal: 45 },
      ],
    },
    {
      nombre: 'careta 2: víctima',
      lineas: [
        { quien: 'smau', texto: '¿Así me lo pagas? ¿Quién te dejó el altavoz para tu primer bolo?', clave: 'c02-el-favor/7' },
        { quien: 'trejo', texto: 'Me lo cobraste.', quieto: true, clave: 'c02-el-favor/8' },
        { quien: 'smau', texto: 'Te lo juro por mi madre, Trejo: si me pillan con esto en casa, me matan. ¿Tú quieres eso?', clave: 'c02-el-favor/9' },
      ],
      actores: [
        { t: 0.3, id: 'smau', hacer: 'gesto', nombre: 'senalar', dur: 3.4 },
        { t: 'l1', id: 'trejo', hacer: 'pose', pose: 'cruzado' },
        { t: 'l1-0.2', id: 'smau', hacer: 'figura', nombre: 'cabizbajo' },
        { t: 'l2-0.2', id: 'smau', hacer: 'figura' },
        { t: 'l2-0.2', id: 'smau', hacer: 'pose', pose: 'cabizbajo' },
        { t: 'l2', id: 'smau', hacer: 'gesto', nombre: 'llorar', dur: 6.6 },
      ],
      planos: [
        { t: 0, tipo: 'primer', actor: 'smau', ang: 36, dist: 2.1, focal: 55 },
        { t: 'l1', tipo: 'primer', actor: 'trejo', ang: -24, dist: 1.7, focal: 70 },
        // Contrapicado mientras llora.
        { t: 'l2', pos: { actor: 'smau', adelante: 1.5, lado: 1.0, h: 0.85 }, mira: { actor: 'smau', h: 1.32 }, focal: 40, empuje: 0.18 },
        { t: 'l2+3.6', tipo: 'hombro', de: 'smau', a: 'trejo', lado: -SUR, focal: 50, abre: 0.5 },
      ],
    },
    {
      nombre: 'careta 3: fantasma',
      lineas: [
        { quien: 'trejo', texto: 'Chato, no llores, que nos mira toda la plaza.', clave: 'c02-el-favor/10' },
        { quien: 'smau', texto: 'Además, esto es una inversión. Tengo a uno de una discográfica de Barcelona comiéndome de la mano.', clave: 'c02-el-favor/11' },
        { quien: 'smau', texto: 'Dos semanas y teloneamos a quien tú digas.', clave: 'c02-el-favor/12' },
        { quien: 'trejo', texto: 'Tú no tienes ni saldo.', quieto: true, clave: 'c02-el-favor/13' },
      ],
      actores: [
        { t: 0, id: 'trejo', hacer: 'pose', pose: 'reposo' },
        { t: 0.3, id: 'trejo', hacer: 'gesto', nombre: 'mirarLados', dur: 2.6 },
        { t: 'l1-0.4', id: 'smau', hacer: 'pose', pose: 'reposo' },
        { t: 'l1', id: 'smau', hacer: 'gesto', nombre: 'brazosAbiertos', dur: 3.2 },
        { t: 'l2', id: 'smau', hacer: 'gesto', nombre: 'firmeza', dur: 3 },
        { t: 'l2', id: 'smau', hacer: 'figura', nombre: 'crecido' },
        { t: 'l3+1', id: 'smau', hacer: 'figura' },
        { t: 'l3', id: 'trejo', hacer: 'gesto', nombre: 'negar', dur: 1.6 },
      ],
      planos: [
        { t: 0, tipo: 'dos', a: 'trejo', b: 'smau', lado: SUR, dist: 4.4, focal: 30, ang: -18 },
        // Órbita baja alrededor de SMAU, que se crece.
        { t: 'l1', tipo: 'orbita', centro: { actor: 'smau', h: 1.3 }, radio: 2.3, desde: -45, hasta: -100, alto: 1.0, radioFin: 2.7, focal: 30 },
        { t: 'l3', tipo: 'primer', actor: 'trejo', ang: -26, dist: 2.4, focal: 60 },
      ],
    },
    {
      nombre: 'el único legal',
      lineas: [
        { quien: 'smau', texto: 'Primo, hermano, a ti te lo pido porque eres el único legal de este pueblo.', clave: 'c02-el-favor/14' },
        { quien: 'trejo', texto: '…Dos días.', pausa: 2.4, dur: 2, quieto: true, clave: 'c02-el-favor/15' },
        { quien: 'smau', texto: '¡Dos días! ¡Ese es mi hermano! Y te caen veinte pavos, ¿eh? Ya te los daré.', clave: 'c02-el-favor/16' },
      ],
      efectos: [{ t: 'l1-2.2', tipo: 'lento', dur: 2, factor: 0.35 }],
      actores: [
        { t: 0.2, id: 'smau', hacer: 'gesto', nombre: 'suplicar', dur: 7.6 },
        { t: 'l1-2.2', id: 'trejo', hacer: 'gesto', nombre: 'mirarAbajo', dur: 2.4 },
        { t: 'l1+1.2', id: 'trejo', hacer: 'gesto', nombre: 'cogerConDos', dur: 3 },
        { t: 'l1+1.7', id: 'smau', hacer: 'soltar', mano: 'izq' },
        { t: 'l1+1.7', id: 'trejo', hacer: 'coger', objeto: 'paquete', mano: 'der' },
        { t: 'l0', id: 'smau', hacer: 'figura', nombre: 'suplica' },
        { t: 'l1+1.7', id: 'smau', hacer: 'figura' },
        { t: 'l1+1.2', id: 'trejo', hacer: 'figura', nombre: 'paquete' },
        { t: 'l2', id: 'smau', hacer: 'gesto', nombre: 'brazosAbiertos', dur: 2.2 },
        { t: 'l2+2.3', id: 'smau', hacer: 'gesto', nombre: 'firmeza', dur: 2.5 },
      ],
      planos: [
        { t: 0, tipo: 'primer', actor: 'smau', ang: 30, dist: 2.3, focal: 65, empuje: 0.2 },
        // El silencio: Trejo mira el paquete, a cámara lenta.
        { t: 'l1-2.3', tipo: 'primer', actor: 'trejo', ang: -20, dist: 1.9, focal: 75, empuje: 0.12 },
        { t: 'l2', tipo: 'dos', a: 'trejo', b: 'smau', lado: SUR, dist: 3.1, focal: 35 },
      ],
    },
    {
      nombre: 'la mochila', dur: 10.5,
      lineas: [{ quien: 'trejo', texto: 'Dos días… Malandro.', pausa: 4.6, clave: 'c02-el-favor/17' }],
      efectos: [
        { t: 3, tipo: 'rotulo', texto: '🎒 Paquete en la mochila', dur: 3.4 },
        { t: 9.2, tipo: 'fundido', de: 0, a: 1, dur: 1.2 },
      ],
      sonido: [{ t: 3, clave: 'ui.dinero' }, { t: 9.2, clave: 'amb.murmullo', accion: 'parar' }],
      actores: [
        { t: 0.2, id: 'smau', hacer: 'andar', ruta: [[8, -0.6], [17, -0.4]], v: 3.4 },
        { t: 5.4, id: 'smau', hacer: 'ocultar' },
        { t: 0.4, id: 'trejo', hacer: 'figura', nombre: 'paqueteBajo' },
        { t: 2.7, id: 'trejo', hacer: 'figura', nombre: 'guarda' },
        { t: 4.4, id: 'trejo', hacer: 'figura', nombre: 'mochila' },
        { t: 0.4, id: 'trejo', hacer: 'gesto', nombre: 'cogerConDos', dur: 2.6 },
        { t: 2.7, id: 'trejo', hacer: 'gesto', nombre: 'nuca', dur: 1.5 },
        { t: 3.2, id: 'trejo', hacer: 'soltar', mano: 'der' },
        { t: 4.4, id: 'trejo', hacer: 'mirar', a: [17, -0.4], dur: 0.8 },
        { t: 5.2, id: 'trejo', hacer: 'gesto', nombre: 'negar', dur: 1.6 },
      ],
      planos: [
        // Por detrás de Trejo: la mochila y SMAU, que se va con prisa.
        { t: 0, pos: { actor: 'trejo', fijo: [-2.7, -1.4], h: 1.95 }, mira: { actor: 'smau', h: 1.35 }, focal: 35 },
        { t: 2.6, tipo: 'primer', actor: 'trejo', ang: -34, dist: 2.3, focal: 45, sube: 0 },
        { t: 7, pos: [-3.2, -2.4, 1.6], mira: [0, 2.4, 1.3], focal: 32, hasta: { pos: [-13, -1, 10], mira: [0, 2.4, 1.4], focal: 26 } },
      ],
    },
  ],

  alTerminar: {
    jugador: { en: [0, 2.4], rumbo: 0 },
    eventos: [{ nombre: 'mision', datos: { mision: 'P2', hecho: 'paquete-aceptado', mochila: 'paquete' } }],
  },
};
