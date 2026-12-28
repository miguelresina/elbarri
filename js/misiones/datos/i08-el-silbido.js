// I-8 · El silbido (misiones/acto-1.md). Vender en la esquina de tu amigo de infancia.
// Del guion: «Tete, tú y yo compartíamos el bocadillo. La esquina no.», «Te fuiste con el rap y ni adiós…»,
// «La estación es de todos, vato.» / «De todos los que silban.», «¿Cuánto llevas vendido en mi andén?»,
// «Hoy somos amigos. Mira el calendario.», «Recuerdos a tu abuela…». El resto, relleno a revisar.
// SIMPLIFICADO: no hay combate: «plantar cara» se resuelve con batalla de rimas (el guion la admite si
// hay Tinta); el reto de Labia es una elección; la prueba de los cinco clientes es un trato y elegir a
// cuál no vender (el secreta); no hay reloj de tren ni CAP. El género de la misión lo da el motor
// (9 u de hierba del Porró) para que se pueda jugar aunque llegues sin nada.
const PACTO = { var: 'manera', es: 'encaje' }, CARA = { var: 'manera', es: 'ruido' };
const VIGIA = { como: 'silbido-tipo', nombre: 'Uno del silbido' };

export default {
  id: 'I-8',
  titulo: 'El silbido',
  inicio: { en: ['estacion', 1, -48], radio: 14, texto: 'En la estación baja gente de fuera con dinero: Carrer de l\'Estació' },
  actores: { nabil: {}, vigia1: VIGIA, vigia2: VIGIA,
    cliente1: { como: 'cliente', figura: 'obrero', nombre: 'Uno del tren', color: '#8e6f3e', icono: true }, cliente2: { como: 'cliente', figura: 'chica', nombre: 'Otra del tren', color: '#7d3c98', icono: true },
    cliente3: { como: 'cliente', figura: 'chico', nombre: 'Un cliente', color: '#1f618d', icono: true } },
  pasos: [
    // 1. (Control) Tres minutos de venta en el andén.
    { tipo: 'control', id: 'c1', en: ['estacion', 1, -48], rumbo: 90 },
    { tipo: 'dealing', bloquear: true, dar: { producto: 'hierba', cantidad: 9, calidad: 4, origen: 'porron' } },   // justo lo que se vende: no sobra nada encima al acabar
    { tipo: 'efecto', hacer: [['bandera', { clave: 'hud.genero' }]] },
    { tipo: 'actor', id: 'cliente1', en: ['estacion', 6, -30], rumbo: 200 },
    { tipo: 'actor', id: 'cliente2', en: ['estacion', -5, -24], rumbo: -20 },
    { tipo: 'ayuda', texto: 'Puntos de venta: cada uno tiene su demanda por hora y su dueño. Este es de los del silbido.', segundos: 8 },
    { tipo: 'usar', con: 'cliente1', radio: 3, aPie: true, boton: 'Trato', objetivo: 'Vende a los que bajan del tren (1 de 2)' },
    { tipo: 'minijuego', juego: 'trato', datos: { cliente: 'i8-cliente1', nombre: 'Uno del tren', producto: 'hierba', cantidad: 3, punto: 'estacion' } },
    { tipo: 'usar', con: 'cliente2', radio: 3, aPie: true, boton: 'Trato', objetivo: 'Vende a los que bajan del tren (2 de 2)' },
    { tipo: 'minijuego', juego: 'trato', datos: { cliente: 'i8-cliente2', nombre: 'Otra del tren', producto: 'hierba', cantidad: 3, punto: 'estacion' } },
    { tipo: 'quitar', actores: ['cliente1', 'cliente2'] },

    // 2. (Control) El silbido.
    { tipo: 'control', id: 'c2', en: ['estacion', 0, -28], rumbo: -90 },
    { tipo: 'actor', id: 'vigia1', en: ['estacion', 14, -20], rumbo: 180 },
    { tipo: 'actor', id: 'vigia2', en: ['estacion', -14, -18], rumbo: 0 },
    { tipo: 'decir', bloquea: false, lineas: [{ quien: null, texto: 'Un silbido en el andén. Capuchas, mochilas, scooters sin matrícula.' }] },
    { tipo: 'huir', de: 'vigia1', objeto: 'actor', objetivo: 'Sal de la estación por el paso sobre la vía', v: 5, radio: 1.4, campanas: 0, perder: { distancia: 55, lejos: 28, segundos: 6 },
      atrapado: { ir_a: 'solar' } },
    { etiqueta: 'solar', tipo: 'quitar', actores: ['vigia1', 'vigia2'] },

    // 3. (Control) Nabil.
    { tipo: 'actor', id: 'nabil', en: ['campoViejo', 0, 0], rumbo: 200 },
    { tipo: 'hablar', con: 'nabil', objetivo: 'Te llevan, o llegas, al antiguo campo de fútbol: Nabil', lineas: [
      { quien: null, texto: 'Cinco segundos de abrazo. Las chapas, el portal, el bocadillo a medias.' },
      { quien: 'nabil', texto: 'Te fuiste con el rap y ni adiós. No vengas ahora de colega.' },
      { quien: 'nabil', texto: 'Tete, tú y yo compartíamos el bocadillo. La esquina no.' },
      { quien: 'trejo', texto: 'La estación es de todos, vato.' },
      { quien: 'nabil', texto: 'De todos los que silban. ¿Cuánto llevas vendido en mi andén?' },
    ] },

    // 4. (Control) Pactar o plantar cara.
    { tipo: 'control', id: 'c4', en: ['campoViejo', 3, 2], rumbo: 200 },
    { tipo: 'elegir', titulo: 'Dos maneras', pregunta: 'Nabil espera.', opciones: [
      { texto: 'Pactar', nota: 'Encaje: vendes con su permiso y pagas un 20 %', vars: { manera: 'encaje' }, ir_a: 'pactar' },
      { texto: 'Plantar cara', nota: 'Ruido: te quedas la esquina; sus scooters te buscarán', vars: { manera: 'ruido' }, ir_a: 'cara' },
    ] },
    { etiqueta: 'pactar', tipo: 'elegir', titulo: 'Labia', quien: 'nabil', pregunta: '«¿Y por qué te iba a dejar yo vender aquí?»', opciones: [
      { texto: '«Porque te doy el veinte, vendo solo de día y si viene la poli silbo yo también.»', vars: { labia: true } },
      { texto: '«Porque compartíamos el bocadillo, tete.»', nota: 'Sube al treinta', vars: { caro: true } },
    ] },
    { tipo: 'salto', a: 'prueba' },
    { etiqueta: 'cara', tipo: 'minijuego', juego: 'batalla', resultado: 'duelo', datos: { arbitro: 'Nabil', turnos: [
      { rival: 'Te fuiste a rimar y me dejaste en la acera: / ahora vuelves con hambre a mi escalera.', remates: [
        { texto: 'Me fui con una libreta y volví con lo que cuento: / la acera era de los dos, tú pusiste el cemento.', bueno: true },
        { texto: 'Tampoco me fui tan lejos, tete.' } ] },
      { rival: 'Aquí se silba y se calla, aquí manda el andén: / el que vende sin permiso no coge el tren.', remates: [
        { texto: 'Ya. Bueno. Eso.' },
        { texto: 'Tu silbido marca el paso y mi verso marca el suelo: / la esquina es del que aguante, no del que llegó primero.', bueno: true } ] },
    ] } },

    // 5. (Control) La prueba: clientes en la esquina, con un secreta.
    { etiqueta: 'prueba', tipo: 'control', id: 'c5', en: ['estacion', 0, -30], rumbo: 90 },
    { tipo: 'viaje', a: ['estacion', 0, -30], rumbo: 90, texto: 'De vuelta en la esquina, antes de que llegue el tren' },
    { tipo: 'actor', id: 'cliente3', en: ['estacion', 5, -27], rumbo: 200 },
    { tipo: 'usar', con: 'cliente3', radio: 3, aPie: true, boton: 'Trato', objetivo: 'Atiende la esquina antes de que llegue el tren' },
    { tipo: 'minijuego', juego: 'trato', datos: { cliente: 'i8-cliente3', nombre: 'Un cliente', producto: 'hierba', cantidad: 3, punto: 'estacion' } },
    { tipo: 'elegir', titulo: 'Quedan dos en la cola', pregunta: 'Uno lleva zapatos nuevos y ha preguntado el precio dos veces. ¿A quién no le vendes?', opciones: [
      { texto: 'Al de los zapatos nuevos', vars: { secreta: true } },
      { texto: 'Al del chándal, que tiene prisa', ir_a: 'vendido' },
    ] },
    { tipo: 'salto', a: 'fin' },
    { etiqueta: 'vendido', tipo: 'fallo', texto: 'Era un secreta. Sales por piernas con dos campanas detrás.' },

    // 6. Despedida.
    { etiqueta: 'fin', tipo: 'quitar', actor: 'cliente3' },
    { tipo: 'actor', id: 'nabil', en: ['estacion', 3, -32], rumbo: 200 },
    { tipo: 'decir', lineas: [
      { quien: null, si: PACTO, texto: 'Nabil se guarda el dinero.' },
      { quien: null, si: CARA, texto: 'Nabil se guarda la nariz.' },
      { quien: 'nabil', texto: 'Hoy somos amigos. Mira el calendario.' },
      { quien: 'nabil', texto: 'Recuerdos a tu abuela. En serio. Y no vuelvas sin avisar.' },
    ] },
    { tipo: 'efecto', si: PACTO, hacer: [['radioPatio', { distrito: 'D3', delta: 5 }], ['investigacion', { delta: 5 }], ['control', { distrito: 'D3', banda: 'silbido', delta: 80 }], ['control', { distrito: 'D3', banda: 'clan', delta: 10 }], ['bandera', { clave: 'i8.pacto', valor: 'pactado' }]] },
    { tipo: 'efecto', si: CARA, hacer: [['radioPatio', { distrito: 'D3', delta: 15 }], ['investigacion', { delta: 10 }], ['control', { distrito: 'D3', banda: 'silbido', delta: 65 }], ['control', { distrito: 'D3', banda: 'clan', delta: 20 }], ['bandera', { clave: 'i8.pacto', valor: 'peleado' }]] },
    { tipo: 'efecto', hacer: [['deudaNave', { delta: -150 }], ['respeto', { tipo: 'colles', id: 'pagesia', delta: 1 }], ['respeto', { tipo: 'personas', id: 'nabil', delta: 1 }]] },
    { tipo: 'dealing', bloquear: false },
  ],
  medallas: [
    { id: 'secreta', texto: 'Detectar al secreta a la primera', si: { var: 'secreta' } },
    { id: 'sinGolpe', texto: 'Resolverlo sin dar ni recibir un golpe', si: [PACTO] },
  ],
  recompensa: {
    hacer: [['bandera', { clave: 'puntosVenta' }], ['bandera', { clave: 'viaje.estacion' }]],
    texto: ['Puntos de venta propios', 'La estación como viaje rápido', 'Deuda: −150 €'],
  },
};
