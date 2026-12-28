// P3 · Papel del juzgado (misiones/prologo.md). La primera mala noticia: el desalojo, Big S, el móvil
// del juego, el zulo vacío y la deuda. No es cinemática (canon §1, punto 24): va con texto.
// Del guion: las frases de Big S y de Trejo ante el zulo. Los 42 botes y la cinta marrón, del canon.
export default {
  id: 'P3',
  titulo: 'Papel del juzgado',
  inicio: { en: ['lemuria', 6, 0], radio: 14, rumbo: 180, encadena: true, texto: 'Vuelve a Lemuria' },
  actores: { yuri: {}, nome: {}, bigs: {}, smau: {} },
  pasos: [
    // 1. (Control) Mañana en Lemuria. El papel de la puerta.
    { tipo: 'viaje', a: ['lemuria', 6, 0], rumbo: 180, texto: 'A la mañana siguiente', hacer: [['amanecer', { hora: 480 }]] },
    { tipo: 'control', id: 'c1', en: ['lemuria', 6, 0], rumbo: 180 },
    { tipo: 'actor', id: 'yuri', en: ['lemuria', 7, -6], rumbo: 120 },
    { tipo: 'vehiculo', id: 'tractorYuri', modelo: 'tractor', color: '#b3402e', en: ['lemuria', 15, -10], rumbo: 60 },
    { tipo: 'actor', id: 'nome', en: ['lemuria', 4, 6], rumbo: -120 },
    { tipo: 'prop', id: 'botes', modelo: 'botes', en: ['lemuria', 4.9, 6.9] },
    { tipo: 'prop', id: 'papel', modelo: 'papel', en: ['lemuria', 0.06, -0.4], rumbo: 0 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Lemuria, temprano. Café de puchero en la era.' },
      { quien: 'yuri', texto: 'Bon dia. El tractor ja és fora. Tu segueix dormint, artista.', trad: 'Buenos días. El tractor ya está fuera. Tú sigue durmiendo, artista.' },
      { quien: 'nome', texto: 'Quaranta… quaranta-un… quaranta-dos. Hi són tots.', trad: 'Cuarenta… cuarenta y uno… cuarenta y dos. Están todos.' },
      { quien: 'nome', texto: 'A la porta hi ha un paper. Quatre grapes. Jo n\'hauria posat tres. No l\'he tocat.', trad: 'En la puerta hay un papel. Cuatro grapas. Yo habría puesto tres. No lo he tocado.' },
    ] },
    { tipo: 'recoger', objeto: 'papel', en: ['lemuria', 0.9, -0.4], radio: 2.4, aPie: true, boton: 'Arrancar', objetivo: 'Arranca el papel de la puerta', quitaProp: 'papel' },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Juzgado de Primera Instancia. Diligencia de lanzamiento: desalojo en pocas semanas.' },
      { quien: 'trejo', texto: 'Esto se lo come Big S con patatas. O nos come a nosotros.' },
    ] },

    // 2. Bajar al casco. Por la carretera, o abriendo la casa vacía (Okupa): ver `extras`.
    { tipo: 'ayuda', texto: 'Okupa: junto al camino hay una casa vacía. Si la abres, se queda como piso franco.', segundos: 8 },
    { etiqueta: 'bajar', tipo: 'ir', a: ['estudio', 0, 0], radio: 7, objetivo: 'Baja al casco: Big S está en el estudio La Plaza Azul (Carrer Jussà)' },

    // 3. (Control) Big S lee el papel. El móvil del juego.
    { tipo: 'control', id: 'c2', en: ['estudio', 0, -1], rumbo: 90 },
    { tipo: 'actor', id: 'bigs', en: ['estudio', 2.2, 1.4], rumbo: 200 },
    { tipo: 'hablar', con: 'bigs', objetivo: 'Enséñale el papel a Big S', lineas: [
      { quien: null, texto: 'Big S se pone las gafas y lee el papel dos veces.' },
      { quien: 'bigs', texto: 'Hay plazo. Corto, como tú de dinero.' },
      { quien: 'bigs', texto: 'Esto se puede pelear. Lo que no se puede es pelearlo gratis.' },
      { quien: 'bigs', texto: 'Toma. Móvil viejo del estudio. Apúntame el primero. Y no me llames para llorar.' },
    ] },
    { tipo: 'efecto', hacer: [['objeto', { id: 'papel', delta: -1 }], ['bandera', { clave: 'movil' }], ['bandera', { clave: 'contacto.bigs' }]] },
    { tipo: 'ayuda', texto: 'Móvil del juego: tócalo junto al objetivo. Contactos, notas y contadores.', segundos: 7 },
    { tipo: 'esperar', segundos: 2.5 },

    // 4. SMAU viene a por lo suyo. El zulo, vacío.
    { tipo: 'mensaje', de: 'smau', texto: 'Primo!! Voy pa Lemuria a por lo mío. Tenlo a mano 🙏' },
    { etiqueta: 'volver', tipo: 'ir', a: ['lemuria', 6, 0], radio: 12, objetivo: 'Vuelve a Lemuria: SMAU viene a por lo suyo' },
    { tipo: 'usar', en: ['lemuria', -3, 8.6], radio: 2.8, aPie: true, boton: 'Abrir', objetivo: 'Abre el zulo' },
    { tipo: 'efecto', hacer: [['bandera', { clave: 'zulo.lemuria', valor: 'vacio' }]] },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'La trampilla, mal encajada. Dentro, ni paquete ni cinta marrón.' },
      { quien: 'trejo', texto: 'Yo no creo en la mala suerte. Creo en los malos amigos.' },
    ] },

    // 5. SMAU: la deuda es de Trejo. La grúa sin rótulos.
    { tipo: 'control', id: 'c3', en: ['lemuria', -2, 10], rumbo: -90 },
    { tipo: 'actor', id: 'smau', en: ['lemuria', 3.5, 5], rumbo: 140 },
    { tipo: 'vehiculo', id: 'gruaNave', modelo: 'grua', color: '#6b6e72', en: ['lemuria', 26, -16], rumbo: 135 },
    { tipo: 'hablar', con: 'smau', objetivo: 'SMAU ya está aquí: díselo', lineas: [
      { quien: 'smau', texto: '¡Primo! ¿Lo tienes? Dime que lo tienes.' },
      { quien: 'trejo', texto: 'Vacío, SMAU. Ni el polvo.' },
      { quien: null, texto: 'SMAU llora. Se seca con la manga. Jura por su madre.' },
      { quien: 'smau', texto: 'Te lo juro por mi madre, yo no he tocado nada.' },
      { quien: 'smau', texto: 'Pero eso era de los de la nave, primo. Y esos no preguntan: cobran.' },
      { quien: 'smau', texto: 'Dos mil. Y lo guardabas tú… Hermano, la deuda es tuya.' },
      { quien: null, texto: 'Por la ventana, una grúa sin rótulos da una ráfaga de largas.' },
    ] },
    { tipo: 'efecto', hacer: [['historia', { deuda: { nave: 2000 }, desalojoDias: 60 }], ['bandera', { clave: 'hud.deuda' }], ['bandera', { clave: 'hud.desalojo' }]] },
    { tipo: 'ayuda', texto: 'En el móvil hay dos contadores nuevos: días para el desalojo y deuda con los de la nave.', segundos: 8 },
  ],
  extras: [
    // Dos maneras del paso 2: abrir la casa vacía del camino.
    { id: 'casaVacia', pasos: ['bajar', 'volver'], en: ['casaVacia', 0, 0], radio: 3.2, boton: 'Okupar', marca: true,
      hacer: [['propiedad', { id: 'piso-franco-cami' }], ['bandera', { clave: 'hab.okupa' }]],
      lineas: [{ quien: null, texto: 'Una patada donde toca y la puerta cede. Persianas bajadas, polvo, nadie: primer piso franco.' }] },
    // Medalla: los tres escondites de Nome.
    { id: 'esc1', en: ['lemuria', -9.6, 3], boton: 'Mirar', hacer: [['coleccionar', { tipo: 'escondites', id: 'lemuria-1' }]], ayuda: 'Un bote de Nome, detrás de la masía.' },
    { id: 'esc2', en: ['lemuria', -4, -7.6], boton: 'Mirar', hacer: [['coleccionar', { tipo: 'escondites', id: 'lemuria-2' }]], ayuda: 'Otro bote de Nome, bajo la ventana.' },
    { id: 'esc3', en: ['lemuria', 11, 9], boton: 'Mirar', hacer: [['coleccionar', { tipo: 'escondites', id: 'lemuria-3' }]], ayuda: 'Un bote de Nome, entre las cepas de la era.' },
  ],
  medallas: [
    { id: 'escondites', texto: 'Encontrar los tres escondites de Nome en Lemuria', si: [{ var: 'extra:esc1' }, { var: 'extra:esc2' }, { var: 'extra:esc3' }] },
  ],
  recompensa: {
    hacer: [],
    texto: ['Móvil del juego', 'Big S como contacto (rebaja multas)', 'Primer piso franco, si abriste la casa vacía'],
  },
};
