// III-5 · La oferta (misiones/acto-3.md). Un día fuera del pueblo, en tren: la discográfica quiere a Mala Cosecha.
// Del guion: «Yo me voy con la música, bro. Si tú vienes con la mochila, no subes al tren.», «Chato, la mochila no es
// mía. Es que se me ha pegado.», «Todo se te pega. Despégate.», «dicen que el venezolano se va» y la faena de SMAU
// («el representante de Trejo», su artista «no viene limpio»; la denuncia por ruido que le corta la luz a Kcho).
// La encargada, sus preguntas, las respuestas y los versos son RELLENO A REVISAR POR EL AUTOR.
// SIMPLIFICADO:
// - El tren, el vagón y la oficina no existen: son fundidos y todo se juega en el andén con elecciones y con el
//   minijuego de batalla de I-6 (ensayo: un turno; improvisación: un turno, dos si el móvil sigue encendido).
// - La convicción no es una barra: la fantasmada obliga a remontar con una segunda respuesta, y fallarla es el
//   fallo («Kcho pide otra oportunidad»). «Perder el compás tres veces» no se mide.
// - La lista «para salir limpio» es un mensaje; la oferta guardada es la bandera `oferta.guardada` (la puerta de
//   Triunfar mira que III-5 esté completada). El bolo de Banyeres no está. La faena de SMAU deja `smau.luz`.
const ANDEN = [-310, 617];
const RESPUESTA = r => ({ var: 'respuesta', es: r });

export default {
  id: 'III-5',
  titulo: 'La oferta',
  inicio: { en: [-306, 612], radio: 10, texto: 'Kcho te espera en el andén de la estación, con la guitarra' },
  actores: { kcho: { como: 'chaval', nombre: 'Kcho', color: '#2c2c34' }, smau: {}, encargada: { como: 'vecina', nombre: 'La encargada', color: '#4a3a6a' } },
  pasos: [
    // 1. (Control) El andén. El móvil.
    { tipo: 'control', id: 'c1', en: [-306, 612], rumbo: 120 },
    { tipo: 'actor', id: 'kcho', en: ANDEN, rumbo: -60 },
    { tipo: 'hablar', con: 'kcho', objetivo: 'Habla con Kcho en el andén', lineas: [
      { quien: null, texto: 'Una discográfica quiere a Mala Cosecha, y Kcho ya tiene la maqueta colocada. La condición va de palabra: quien firme, que venga limpio.' },
      { quien: 'kcho', texto: 'Yo me voy con la música, bro. Si tú vienes con la mochila, no subes al tren.' },
      { quien: 'trejo', texto: 'Chato, la mochila no es mía. Es que se me ha pegado.' },
      { quien: 'kcho', texto: 'Todo se te pega. Despégate.' },
    ] },
    { tipo: 'elegir', titulo: 'El móvil', pregunta: 'El móvil vibra: clientes. Once mensajes.', opciones: [
      { texto: 'Apagarlo', vars: { movil: 'apagado' } },
      { texto: 'Dejarlo encendido', nota: 'Por si acaso', vars: { movil: 'encendido' } },
    ] },

    // 2. En el vagón: ensayar.
    { tipo: 'viaje', a: [-306, 612], texto: 'El tren sale del pueblo. En el vagón, Kcho marca el compás en la funda de la guitarra.', hacer: [['hora', { minutos: 50 }]] },
    { tipo: 'minijuego', juego: 'batalla', resultado: 'ensayo', datos: { arbitro: 'Kcho', turnos: [
      { rival: 'Kcho: «Dame el estribillo, pero el de verdad: / sin bolsa, sin esquina y sin casualidad.»', remates: [
        { texto: 'Mala Cosecha suena aunque no llueva en un año: / lo que duele se canta y lo que sobra hace daño.', bueno: true },
        { texto: 'Mala Cosecha… eh… buena cosecha… ¿cómo era?' },
        { texto: 'El estribillo lo traía apuntado. En el móvil.' },
      ] },
    ] } },

    // 3. (Control) La oficina.
    { tipo: 'control', id: 'c3', en: [-306, 612], rumbo: 120 },
    { tipo: 'titulo', texto: 'La ciudad', sub: 'Una oficina con discos en la pared', segundos: 3 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'La encargada escucha la maqueta entera, sin móvil y sin prisa. Luego gira su pantalla: un mensaje de un tal «representante de Trejo» avisa de que su artista «no viene limpio».' },
      { quien: 'encargada', texto: 'La música me vale. Ahora cuéntame lo otro.' },
    ] },
    { tipo: 'esperar', segundos: 0.45 },   // respiro: el toque que cierra el bocadillo no debe caer sobre una opción
    { tipo: 'elegir', titulo: 'Labia', quien: 'encargada', pregunta: '¿Qué es «lo otro»?', opciones: [
      { texto: 'La verdad, sin nombres', nota: 'Encaje: cuesta más, y gana su confianza', vars: { respuesta: 'verdad', manera: 'encaje' } },
      { texto: 'Media verdad', vars: { respuesta: 'media' } },
      { texto: 'Venderte como el malandro del disco', nota: 'Ruido: la fantasmada es la manera de SMAU, y se nota', vars: { respuesta: 'fantasmada', manera: 'ruido', fantasmada: true } },
    ] },
    { tipo: 'decir', lineas: [
      { quien: 'trejo', texto: 'He vendido. En un banco, para pagar una deuda que no era mía. Lo estoy dejando. No sé si llego a tiempo.', si: RESPUESTA('verdad') },
      { quien: 'encargada', texto: 'Eso es lo primero que me creo hoy.', si: RESPUESTA('verdad') },
      { quien: 'trejo', texto: 'Hubo una época rara. Ya pasó. Casi.', si: RESPUESTA('media') },
      { quien: 'encargada', texto: 'El «casi» lo apunto. Antes de firmar, quiero verlo en pasado.', si: RESPUESTA('media') },
      { quien: 'trejo', texto: 'Señora, yo soy la calle. Yo en mi pueblo muevo lo que haga falta, pregunte por mí…', si: RESPUESTA('fantasmada') },
      { quien: null, texto: 'La encargada mira a Kcho. Kcho mira al suelo.', si: RESPUESTA('fantasmada') },
    ] },
    { tipo: 'elegir', si: RESPUESTA('fantasmada'), titulo: 'Remontar', quien: 'encargada', pregunta: 'He oído eso mismo esta mañana, por escrito. ¿Algo tuyo?', opciones: [
      { texto: '«Perdone. Eso era otro hablando por mi boca. Yo escribo; lo demás se me pegó.»', ir_a: 'improvisar' },
      { texto: '«Es que tengo tres discográficas en la otra línea.»', ir_a: 'otraVez' },
    ] },
    { tipo: 'decir', si: RESPUESTA('fantasmada'), lineas: [{ quien: 'encargada', texto: 'Convencer, convences rápido. Pero antes de firmar quiero prueba de que vienes limpio.' }] },
    { tipo: 'salto', a: 'improvisar' },
    { etiqueta: 'otraVez', tipo: 'fallo', texto: 'La encargada cierra la carpeta. Kcho pide otra oportunidad, por los dos.' },

    // 4. (Control) «Algo que no esté grabado.»
    { etiqueta: 'improvisar', tipo: 'control', id: 'c4', en: [-306, 612], rumbo: 120 },
    { tipo: 'decir', lineas: [
      { quien: 'encargada', texto: 'Ahora algo que no esté grabado.' },
      { quien: null, texto: 'A mitad del primer verso suena el móvil. En la pantalla, una sola palabra: «¿Tienes?»', si: { var: 'movil', es: 'encendido' } },
    ] },
    { tipo: 'minijuego', juego: 'batalla', resultado: 'improvisacion', datos: { arbitro: 'Kcho', turnos: [
      { rival: 'La encargada: «Sin libreta, sin maqueta y sin testigo: / dime quién eres cuando no hay nadie contigo.»', remates: [
        { texto: 'Llegué de fuera sin un duro y con libreta: / lo que escribo no se vende; lo demás, a la cuneta.', bueno: true },
        { texto: 'Soy… Trejo. De L\'Arboç. Encantado.' },
        { texto: '¿Puedo mirar una cosa en el móvil?' },
      ] },
    ] } },
    { tipo: 'minijuego', si: { var: 'movil', es: 'encendido' }, juego: 'batalla', resultado: 'improvisacion2', datos: { arbitro: 'Kcho', turnos: [
      { rival: 'El móvil, otra vez: «¿Tienes?» / La encargada levanta una ceja y no dice ni «¿vienes?».', remates: [
        { texto: 'Lo apago delante suyo y que suene lo que es mío: / hoy el único encargo es no quedarme vacío.', bueno: true },
        { texto: 'Un segundo, que contesto y sigo.' },
        { texto: 'Es mi abuela. Seguro que es mi abuela.' },
      ] },
    ] } },

    // 5. Vuelta en tren.
    { tipo: 'viaje', a: [-306, 612], texto: 'Vuelta en tren. Kcho firma la suya. La de Trejo queda guardada en el móvil, sin firmar.', hacer: [['hora', { minutos: 60 }]] },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Esa misma noche, en un bolo, a Kcho le cortan la luz a media canción: una denuncia por ruido, anónima. Sigue cantando a pelo.' },
      { quien: null, texto: 'Radio Patio: «dicen que el venezolano se va».' },
    ] },
    { tipo: 'mensaje', de: null, texto: 'Para salir limpio: género en zulos 0 · corredores 0 · cultivos 0 · la libreta, sin cantar.' },
    { tipo: 'efecto', hacer: [['fama', { delta: 1 }], ['radioPatio', { distrito: 'D1', delta: 5 }], ['bandera', { clave: 'oferta.guardada' }], ['bandera', { clave: 'smau.luz' }], ['bandera', { clave: 'abierto.D10' }]] },
    { tipo: 'quitar', actor: 'kcho' },
  ],
  medallas: [
    { id: 'sinFantasmada', texto: 'Contestar sin una sola fantasmada', si: { no: { var: 'fantasmada' } } },
    { id: 'verso', texto: 'Verso improvisado sin fallos', si: { var: 'batallaLimpia' } },
  ],
  recompensa: {
    texto: ['La oferta, guardada: se abre la puerta de Triunfar', 'Fama +1', 'Se abre Banyeres (D10)'],
  },
};
