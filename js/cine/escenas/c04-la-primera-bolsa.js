// Cinemática 4 · «La primera bolsa» (misión P4, misiones/prologo.md).
// Las cuatro normas del Porró en el porche de la masía y la Iaia, que lo ve todo desde el portal.
// Del guion: las cuatro normas, «Jo planto. Tu vens…» y «Ai, fill meu…». El resto de frases
// y el texto del mensaje del capataz (plazo provisional) quedan a revisión del autor.
//
// Dos lugares: `origen` es la masía (no hay edificio en el mapa: se monta un decorado sobre una
// era) y `plaza` es la Plaça de la Badalota, ante un portal real de una casa de tres plantas
// (para que exista «la del segon»).

const P = 'plaza';

export default {
  origen: { x: -18, y: 1394, rumbo: -30, plataforma: 17 },
  // Lado oeste de la plaza: el origen es el portal con arco (n.º 24) de una casa de tres plantas;
  // el balcón del segundo piso queda justo encima (suelo a 5,9 m).
  lugares: { plaza: { x: 0.84, y: 53.84, rumbo: -56 } },

  actores: { trejo: {}, porron: {}, iaia: {}, yuri: {}, cliente: {}, vecina: {} },
  vehiculos: { tractor: { tipo: 'tractor', color: '#b3402e', en: [15.5, -7], rumbo: 172 } },
  decorados: [
    { tipo: 'masia', en: [0, 0] },
    { tipo: 'silla', en: [1.35, 1.3] },
    { tipo: 'mesa', en: [1.6, 2.75] },
    { tipo: 'silla', en: [0.85, 1.25], lugar: P },
    { tipo: 'cojin', en: [1.4, 1.25], lugar: P },
    { tipo: 'banco', en: [8.3, -1.6], rumbo: 180, lugar: P },
  ],

  bloques: [
    {
      nombre: 'llegada en tractor', dur: 9.5,
      efectos: [
        { t: 0, tipo: 'luz', luz: 'dia' },
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 1.4 },
        { t: 1, tipo: 'titulo', texto: 'La primera bolsa', sub: 'Prólogo · Masía del Porró', dur: 3.6 },
      ],
      sonido: [{ t: 0, clave: 'amb.cigarras' }, { t: 0, clave: 'motor.tractor' }, { t: 4.2, clave: 'motor.tractor', accion: 'parar' }],
      actores: [
        { t: 0, id: 'porron', hacer: 'aparecer', en: [1.35, 1.3], rumbo: -12, pose: 'sentado' },
        { t: 0, id: 'yuri', hacer: 'aparecer', en: [15, -7], pose: 'sentado' },
        { t: 0, id: 'yuri', hacer: 'subir', a: 'tractor', asiento: [-0.75, 0, 0.83] },
        { t: 0, id: 'trejo', hacer: 'aparecer', en: [15, -7] },
        { t: 0, id: 'trejo', hacer: 'mochila' },
        // Trejo va de pie detrás, agarrado: SMAU no es el único que va de paquete.
        { t: 0, id: 'trejo', hacer: 'subir', a: 'tractor', asiento: [-1.55, 0, 0.5] },
        { t: 0, id: 'tractor', hacer: 'andar', ruta: [[9.6, -4.6]], dur: 4 },
        { t: 4.6, id: 'trejo', hacer: 'bajar', en: [10.6, -2.9] },
        { t: 4.6, id: 'trejo', hacer: 'andar', ruta: [[6, -0.6], [3.25, 0.25]], v: 1.5 },
        { t: 5.2, id: 'yuri', hacer: 'bajar', en: [8.2, -3.2] },
        { t: 5.2, id: 'yuri', hacer: 'pose', pose: 'cruzado' },
        { t: 5.2, id: 'yuri', hacer: 'mirar', a: 'trejo', dur: 0.1 },
        { t: 9.3, id: 'trejo', hacer: 'mirar', a: 'porron' },
      ],
      planos: [
        // Grúa sobre la viña hasta el porche.
        { t: 0, pos: [23, -15, 8], mira: [5, -2, 1.5], focal: 26, hasta: { pos: [14.5, -1, 2.0], mira: [3, -1.5, 1.4], focal: 30 } },
        // Travelling lateral con Trejo, del tractor al porche.
        { t: 5, pos: { actor: 'trejo', fijo: [1.6, 4.4], h: 1.3 }, mira: { actor: 'trejo', h: 1.2 }, focal: 35 },
      ],
    },
    {
      nombre: 'el de la cresta',
      lineas: [
        { quien: 'porron', texto: 'Tu ets el de la cresta. El net de la puntaire.', idioma: 'ca', trad: { es: 'Tú eres el de la cresta. El nieto de la encajera.' }, quieto: true },
        { quien: 'trejo', texto: 'Trejo. Me ha dicho el Yuri que usted…' },
        { quien: 'porron', texto: 'El Yuri parla massa. Escolta, que només ho diré un cop.', idioma: 'ca', trad: { es: 'El Yuri habla demasiado. Escucha, que solo lo diré una vez.' } },
      ],
      actores: [
        { t: 'l1', id: 'trejo', hacer: 'gesto', nombre: 'senalar', mano: 'izq', dur: 1.8 },
        { t: 'l2', id: 'porron', hacer: 'ojos', a: 'trejo' },
        { t: 'l2+1.1', id: 'yuri', hacer: 'gesto', nombre: 'encogerse', dur: 1.6 },
      ],
      planos: [
        // El Porró, sentado, ni le mira.
        { t: 0, tipo: 'primer', actor: 'porron', ang: 6, dist: 1.9, focal: 50, empuje: 0.08 },
        { t: 'l1', tipo: 'hombro', de: 'porron', a: 'trejo', lado: -1, focal: 40, sube: 0.35, dist: 1.1 },
        { t: 'l2', tipo: 'primer', actor: 'porron', ang: 14, dist: 1.75, focal: 60 },
        // Yuri, junto al tractor, se da por aludido.
        { t: 'l2+1.1', pos: [5.6, -1.6, 1.45], mira: { actor: 'yuri', h: 1.3 }, focal: 45 },
        { t: 'l2+2.6', tipo: 'primer', actor: 'porron', ang: 14, dist: 1.75, focal: 60 },
      ],
    },
    {
      nombre: 'las cuatro normas',
      lineas: [
        { quien: 'porron', texto: 'Una: no portis mai més del que puguis perdre.', idioma: 'ca', trad: { es: 'Una: no lleves nunca más de lo que puedas perder.' } },
        { quien: 'porron', texto: 'Dues: no venguis a qui no coneguis.', idioma: 'ca', trad: { es: 'Dos: no vendas a quien no conozcas.' } },
        { quien: 'porron', texto: 'Tres: no fiïs. Ni a ta mare.', idioma: 'ca', trad: { es: 'Tres: no fíes. Ni a tu madre.' } },
        { quien: 'porron', texto: 'I quatre: no presumeixis. El que presume, cae.', idioma: 'ca', trad: { es: 'Y cuatro: no presumas. El que presume, cae.' } },
      ],
      actores: [
        { t: 'l0', id: 'porron', hacer: 'gesto', nombre: 'contar', dur: 2.6 },
        { t: 'l1', id: 'porron', hacer: 'gesto', nombre: 'contar', dur: 2.4 },
        { t: 'l2', id: 'porron', hacer: 'gesto', nombre: 'contar', dur: 2.2 },
        { t: 'l2+0.4', id: 'trejo', hacer: 'gesto', nombre: 'asentir', dur: 1.6 },
        { t: 'l3', id: 'porron', hacer: 'gesto', nombre: 'senalar', dur: 2.8 },
      ],
      planos: [
        { t: 0, tipo: 'hombro', de: 'trejo', a: 'porron', lado: 1, focal: 40, sube: 0.1, dist: 1.2, abre: 0.85 },
        { t: 'l1', tipo: 'primer', actor: 'porron', ang: 10, dist: 1.6, focal: 75 },
        { t: 'l2', tipo: 'primer', actor: 'trejo', ang: 24, dist: 2.3, focal: 60 },
        // Plano general del porche, con empuje lento.
        { t: 'l3', pos: [6.4, 4.4, 1.25], mira: [2.2, 0.8, 1.2], focal: 32, hasta: { pos: [5.4, 3.5, 1.25] } },
      ],
    },
    {
      nombre: 'jo planto, tu vens', cola: 1.3,
      lineas: [
        { quien: 'trejo', texto: 'Entendido. ¿Y usted qué pone?' },
        { quien: 'porron', texto: 'Jo planto. Tu vens. I si et pillen, no em coneixes de res.', idioma: 'ca', trad: { es: 'Yo planto. Tú vendes. Y si te pillan, no me conoces de nada.' }, pausa: 2.2, quieto: true },
      ],
      efectos: [{ t: 'fin-0.9', tipo: 'fundido', de: 0, a: 1, dur: 0.8 }],
      sonido: [{ t: 'fin-0.9', clave: 'amb.cigarras', accion: 'parar' }],
      actores: [
        // Se levanta sin prisa y le planta la bolsa en el pecho.
        { t: 'l1-2.3', id: 'porron', hacer: 'pose', pose: 'reposo' },
        { t: 'l1-2.3', id: 'porron', hacer: 'ojos', a: null },
        { t: 'l1-2.1', id: 'porron', hacer: 'coger', objeto: 'bolsa', mano: 'der' },
        { t: 'l1-1.8', id: 'porron', hacer: 'andar', ruta: [[2.45, 0.6]], v: 0.8 },
        { t: 'l1-0.3', id: 'porron', hacer: 'mirar', a: 'trejo', dur: 0.3 },
        { t: 'l1+1.6', id: 'porron', hacer: 'gesto', nombre: 'dar', dur: 3.4 },
        { t: 'l1+2.6', id: 'trejo', hacer: 'gesto', nombre: 'cogerConDos', dur: 3.4 },
        { t: 'l1+3.2', id: 'porron', hacer: 'soltar' },
        { t: 'l1+3.2', id: 'trejo', hacer: 'coger', objeto: 'bolsa', mano: 'der' },
      ],
      planos: [
        { t: 0, tipo: 'primer', actor: 'trejo', ang: 24, dist: 2.3, focal: 60 },
        { t: 'l1-2.3', tipo: 'dos', a: 'porron', b: 'trejo', lado: -1, dist: 3.6, focal: 35, baja: 0.3 },
        // Contrapicado: el Porró, de pie, es una pared.
        { t: 'l1', tipo: 'dos', a: 'porron', b: 'trejo', lado: -1, dist: 2.3, focal: 35, sube: -0.75, baja: 0.05, empuje: 0.08 },
        { t: 'l1+2.6', tipo: 'hombro', de: 'porron', a: 'trejo', lado: -1, focal: 50, sube: 0.1 },
      ],
    },
    {
      nombre: 'la primera venta', lugar: P, dur: 7.6,
      efectos: [
        { t: 0, tipo: 'luz', luz: 'tarde' },
        { t: 0, tipo: 'fundido', de: 1, a: 0, dur: 1 },
      ],
      sonido: [{ t: 0, clave: 'amb.murmullo' }, { t: 0, clave: 'bolillos' }, { t: 5.2, clave: 'bolillos', accion: 'parar' }],
      actores: [
        { t: 0, id: 'porron', hacer: 'ocultar' },
        { t: 0, id: 'yuri', hacer: 'ocultar' },
        { t: 0, id: 'iaia', hacer: 'aparecer', en: [0.85, 1.25], rumbo: 0, pose: 'bolillos' },
        // La del segundo, asomada al balcón, haciendo que riega.
        { t: 0, id: 'vecina', hacer: 'aparecer', en: [0.42, 0.1], rumbo: 0, alto: 5.9, pose: 'jarras' },
        { t: 0, id: 'vecina', hacer: 'ojos', a: 'trejo' },
        { t: 0, id: 'trejo', hacer: 'aparecer', en: [7.5, -0.9], rumbo: -90 },
        { t: 0, id: 'cliente', hacer: 'aparecer', en: [7.5, -2.1], rumbo: 90 },
        { t: 0, id: 'cliente', hacer: 'coger', objeto: 'billetes' },
        { t: 0.6, id: 'cliente', hacer: 'gesto', nombre: 'mirarLados', dur: 1.6 },
        { t: 2.0, id: 'trejo', hacer: 'gesto', nombre: 'dar', dur: 1.8 },
        { t: 2.0, id: 'cliente', hacer: 'gesto', nombre: 'dar', dur: 1.8 },
        { t: 2.9, id: 'cliente', hacer: 'soltar' },
        { t: 2.9, id: 'trejo', hacer: 'soltar' },
        { t: 2.9, id: 'cliente', hacer: 'coger', objeto: 'bolsa', mano: 'izq' },
        { t: 2.9, id: 'trejo', hacer: 'coger', objeto: 'billetes' },
        { t: 4.0, id: 'cliente', hacer: 'andar', ruta: [[9.8, -5], [9.6, -12]], v: 1.9 },
        { t: 4.2, id: 'trejo', hacer: 'gesto', nombre: 'contar', dur: 2.2 },
        // El clac de los bolillos se para.
        { t: 5.2, id: 'iaia', hacer: 'pose', pose: 'sentado' },
        { t: 5.2, id: 'iaia', hacer: 'ojos', a: 'trejo' },
        { t: 6.6, id: 'trejo', hacer: 'mirar', a: 'iaia', dur: 0.6 },
      ],
      planos: [
        // Desde el portal, por encima del hombro de la Iaia: el trato al fondo, en el banco.
        { t: 0, pos: [0.4, 2.15, 1.2], mira: [7.5, -1.5, 0.95], focal: 36 },
        { t: 1.8, tipo: 'dos', a: 'trejo', b: 'cliente', lado: 1, dist: 2.9, focal: 60, baja: 0.45 },
        { t: 4, tipo: 'primer', actor: 'trejo', ang: 35, dist: 2.3, focal: 50 },
        { t: 5.1, tipo: 'primer', actor: 'iaia', ang: -18, dist: 1.6, focal: 60, empuje: 0.12 },
      ],
    },
    {
      nombre: 'la Iaia lo ve todo', lugar: P, cola: 1.6,
      lineas: [
        { quien: 'trejo', texto: 'Iaia…', dur: 1.6, pausa: 2.6, quieto: true },
        { quien: 'iaia', texto: 'Ai, fill meu… jo no he vist res. Però la del segon, sí.', idioma: 'ca', trad: { es: 'Ay, hijo mío… yo no he visto nada. Pero la del segundo, sí.' }, dur: 5.6, pausa: 0.5, quieto: true },
      ],
      actores: [
        { t: 0, id: 'cliente', hacer: 'ocultar' },
        { t: 0, id: 'trejo', hacer: 'soltar' },
        { t: 0.2, id: 'trejo', hacer: 'gesto', nombre: 'nuca', dur: 2 },
        { t: 1, id: 'trejo', hacer: 'andar', ruta: [[2.7, 0.55]], v: 1.5 },
        { t: 'l0', id: 'trejo', hacer: 'mirar', a: 'iaia', dur: 0.3 },
        { t: 'l0', id: 'trejo', hacer: 'pose', pose: 'cabizbajo' },
        { t: 'l1+3.4', id: 'trejo', hacer: 'pose', pose: 'reposo' },
        { t: 'l1+3.6', id: 'trejo', hacer: 'gesto', nombre: 'mirarArriba', dur: 3 },
        { t: 'l1+3.2', id: 'iaia', hacer: 'gesto', nombre: 'mirarArriba', dur: 2.4 },
        // Pillada mirando: se mete para dentro.
        { t: 'l1+5.4', id: 'vecina', hacer: 'ojos', a: null },
        { t: 'l1+5.5', id: 'vecina', hacer: 'andar', ruta: [[0.05, 0.1]], v: 1.2, atras: true },
        { t: 'l1+5.8', id: 'vecina', hacer: 'ocultar' },
      ],
      planos: [
        // Trejo cruza la plaza hacia el portal; la cámara le acompaña.
        { t: 0, pos: { actor: 'trejo', fijo: [2.6, 3.4], h: 1.3 }, mira: { actor: 'trejo', h: 1.25 }, focal: 35 },
        { t: 'l0', tipo: 'hombro', de: 'iaia', a: 'trejo', lado: 1, focal: 40, sube: 0.3, dist: 1.0 },
        { t: 'l1', tipo: 'primer', actor: 'iaia', ang: -22, dist: 1.4, focal: 65 },
        // «La del segon»: la cámara sube por la fachada hasta los balcones.
        { t: 'l1+3.3', pos: [5.6, 1.6, 1.2], mira: [0.6, 0.8, 1.3], focal: 30, hasta: { mira: [0.3, 0.1, 6.8], focal: 42 }, dur: 2 },
      ],
    },
    {
      nombre: 'el mensaje', lugar: P, dur: 10.5,
      efectos: [
        // Plazo provisional (misiones/CANON.md §3: la deuda queda en 1.900 €).
        { t: 1.6, tipo: 'rotulo', texto: '📱 Capataz: «1.900. El viernes.»', dur: 4.2 },
        { t: 5.6, tipo: 'titulo', texto: 'Carretillada', sub: '', dur: 4.9 },
        { t: 9.3, tipo: 'fundido', de: 0, a: 1, dur: 1.2 },
      ],
      sonido: [{ t: 1.5, clave: 'ui.aviso' }, { t: 5.4, clave: 'cuna.boombap' }],
      actores: [
        { t: 0.6, id: 'trejo', hacer: 'mirar', a: [9, 6], dur: 0.8 },
        { t: 1.2, id: 'trejo', hacer: 'coger', objeto: 'movil' },
        { t: 1.3, id: 'trejo', hacer: 'gesto', nombre: 'cogerConDos', dur: 4.2 },
        { t: 5.4, id: 'trejo', hacer: 'soltar' },
        { t: 5.4, id: 'trejo', hacer: 'gesto', nombre: 'mirarArriba', dur: 4 },
        { t: 0.4, id: 'iaia', hacer: 'ojos', a: null },
        { t: 0.6, id: 'iaia', hacer: 'pose', pose: 'bolillos' },
      ],
      planos: [
        { t: 0, tipo: 'primer', actor: 'trejo', ang: 0, dist: 2.3, focal: 50, sube: -0.1, empuje: 0.1 },
        // Grúa final: Trejo y la Iaia, pequeños, y la plaza.
        { t: 5.4, pos: [5.5, 3.2, 1.6], mira: [1.8, 0.8, 1.2], focal: 30, hasta: { pos: [13, 8, 9.5], mira: [1.5, 0.5, 2.5], focal: 26 } },
      ],
    },
  ],

  alTerminar: {
    jugador: { lugar: P, en: [2.7, 0.55], rumbo: 180 },
    eventos: [
      { nombre: 'mision', datos: { mision: 'P4', hecho: 'primera-venta', deuda: 1900 } },
      { nombre: 'radio-patio', datos: { distrito: 'D1', presentar: true } },
    ],
  },
};
