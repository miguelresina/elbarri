// II-3 · Rave en la cantera (misiones/acto-2.md). Primer contacto con los pelaos.
// Del guion: «Yo no fío, ¿eh? Esto es un préstamo de confianza sin confianza.» / «…sin confianza.», «¿El de las
// rimitas? Que rime la cuenta, a ver.», «Vato, me has mirado menos que a una señal de stop. Ya me mirarás.»,
// «Baja la persiana, cuentan los dos; la de atrás no cierra ni con Dios», la gorra enorme y el destello dorado.
// El resto (el Gamba, el Lobo, las narraciones) y TODAS las rimas de la batalla a capela son RELLENO a revisar.
// SIMPLIFICADO: ni el bar ni la cantera tienen edificio, escenario ni público: son personajes sueltos en el punto
// del mapa; los faros son una elección (encendidos, el Gamba te ve llegar); trepar no tiene puntos de agarre (es un
// botón lejos del cono); el disfraz es una bandera y no cambia el dibujo; la venta no usa el sistema de dealing ni
// el compás del bombo: cada cliente es un botón «Pasar» y el dinero entra directo (las pastillas son un objeto de
// inventario, no género); el secreta es una elección entre dos que piden y un «extra» para detectarlo antes;
// venderle al secreta es fallo directo (sin huida por el pinar); la batalla contra la pista reutiliza el minijuego
// de batalla y no gasta Tinta; la noche se pone adelantando el reloj.
const ENCAJE = { var: 'manera', es: 'encaje' }, RUIDO = { var: 'manera', es: 'ruido' };
const VIA = v => ({ var: 'via', es: v });
const BAR = [-1038, -1655], PED = [665, -1699];
const PUERTA = [PED[0] - 40, PED[1]], DENTRO = [PED[0], PED[1]];
const ZAPATILLA = 'El Gamba te devuelve a la pista de acceso. Sin sangre y sin zapatilla.';
const venta = (n, quien) => [
  { etiqueta: 'venta' + n, tipo: 'entregar', con: quien, objeto: 'pastillas', boton: 'Pasar', radio: 3, objetivo: `Vende el lote entre los golpes de luz (${n} de 3)` },
  { tipo: 'efecto', hacer: [['dinero', { sucio: 150 }]] },
  { tipo: 'quitar', actor: quien },
];

export default {
  id: 'II-3',
  titulo: 'Rave en la cantera',
  inicio: { en: [BAR[0] + 6, BAR[1] + 4], radio: 12, texto: 'El Porró solo planta hierba: bar de los pelaos, en La Gornal',
    espera: { quien: 'macario', en: [BAR[0] + 2, BAR[1] + 2], rumbo: 0 } },
  actores: {
    macario: { nombre: 'El Macario' }, frammy: { nombre: 'El Frammy' }, gamba: { nombre: 'El Gamba' }, lobo: { nombre: 'El Lobo' },
    cliente1: { como: 'cliente', figura: 'chico', nombre: 'Uno con visera', color: '#8e6f3e', icono: true },
    cliente2: { como: 'cliente', figura: 'chica', nombre: 'Una con plataformas', color: '#a04a7a', icono: true },
    cliente3: { como: 'cliente', figura: 'chico', nombre: 'Uno que lleva el compás', color: '#4a7aa0', icono: true },
    secreta: { como: 'cliente', nombre: 'Uno que no baila a tiempo', color: '#5f6a5a', icono: true },
  },
  pasos: [
    // 1. (Control) El bar de La Gornal.
    { tipo: 'control', id: 'c1', en: [BAR[0] + 6, BAR[1] + 4], rumbo: 180 },
    { tipo: 'actor', id: 'macario', en: [BAR[0] + 2, BAR[1] + 2], rumbo: 90 },
    { tipo: 'actor', id: 'frammy', en: [BAR[0] + 2, BAR[1] + 4], rumbo: 0 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'El bar de La Gornal: la música llega antes que la puerta. El Macario no te mira.' },
      { quien: 'frammy', texto: '¿El de las rimitas? Que rime la cuenta, a ver.' },
      { quien: null, texto: 'Pagas la primera ronda. El Macario sigue mirando la tragaperras.' },
      { quien: 'frammy', texto: 'Esta noche, fiesta en la Pedrera. A ti no te ha invitado nadie. Si entras igual, hablamos de pastillas.' },
      { quien: 'trejo', texto: 'Vato, me has mirado menos que a una señal de stop. Ya me mirarás.' },
    ] },
    { tipo: 'efecto', hacer: [['cobrar', { max: 20 }]] },

    // 2. A la Pedrera, de noche, por pistas.
    { tipo: 'viaje', a: [BAR[0] + 10, BAR[1] + 8], rumbo: 0, texto: 'Esa noche', hacer: [['amanecer', { hora: 1380 }]] },
    { tipo: 'quitar', actores: ['macario', 'frammy'] },
    { tipo: 'vehiculo', id: 'moto', modelo: 'moto', color: '#c9a227', en: [BAR[0] + 13, BAR[1] + 10], rumbo: 0 },
    { tipo: 'subir', vehiculo: 'moto', objetivo: 'Sube a la moto de campo' },
    { tipo: 'elegir', titulo: 'Los faros', pregunta: 'La pista a la cantera no tiene ni una farola.', opciones: [
      { texto: 'Apagados: seguir el retumbar', nota: 'Nadie te ve llegar' },
      { texto: 'Encendidos', nota: 'Ves la pista; la puerta te ve a ti', vars: { faros: true, gambaMira: true } },
    ] },
    { tipo: 'ir', a: [PUERTA[0] - 40, PUERTA[1] + 6], radio: 22, objetivo: 'Ve a la Pedrera por las pistas, siguiendo el retumbar' },

    // 3. (Control) La entrada: el Gamba.
    { tipo: 'control', id: 'c3', en: [PUERTA[0] - 40, PUERTA[1] + 6], rumbo: 0, vehiculo: 'moto' },
    { tipo: 'actor', id: 'gamba', en: PUERTA, rumbo: 180 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'En la entrada manda el Gamba: brazos cruzados y más cuello que cabeza.' },
      { quien: null, si: { var: 'faros' }, texto: 'Ha visto tus faros desde la primera curva.' },
    ] },
    { tipo: 'elegir', titulo: 'Cómo entrar', pregunta: 'Nadie te ha invitado.', opciones: [
      { texto: 'Chándal y cadena del mercadillo', nota: 'Encaje: disfraz de bakala', vars: { manera: 'encaje', via: 'disfraz' }, hacer: [['bandera', { clave: 'disfraz.bakala' }]], ir_a: 'disfraz' },
      { texto: 'Trepar por el frente de la cantera', nota: 'Encaje: lejos de la puerta y de su cono', vars: { manera: 'encaje', via: 'trepar' }, ir_a: 'trepar' },
      { texto: 'Entrar cargando un bidón de gasoil para el generador', nota: 'Encaje: te mira, pero mira el bidón', vars: { manera: 'encaje', via: 'bidon', gambaMira: true }, ir_a: 'bidon' },
      { texto: 'Tirar un petardo lejos y colarte en la confusión', nota: 'Ruido', vars: { manera: 'ruido', via: 'petardo' }, ir_a: 'petardo' },
    ] },
    { etiqueta: 'disfraz', tipo: 'ir', a: [PUERTA[0] + 8, PUERTA[1]], radio: 4, aPie: true, objetivo: 'Cruza la puerta de la Pedrera andando, sin correr' },
    { tipo: 'decir', bloquea: false, lineas: [{ quien: null, texto: 'El Gamba te ve pasar y no te ve.' }], ir_a: 'dentro' },
    { etiqueta: 'trepar', tipo: 'vigilar', id: 'gamba', objeto: 'actor', ronda: [PUERTA, [PUERTA[0], PUERTA[1] + 10], PUERTA, [PUERTA[0], PUERTA[1] - 10]], v: 1.1, alcance: 14, angulo: 80 },
    { tipo: 'usar', en: [PUERTA[0] + 4, PUERTA[1] - 34], radio: 3.5, aPie: true, boton: 'Trepar', objetivo: 'Rodea por el sur y trepa por el frente de la cantera, fuera del cono del Gamba',
      eventos: { visto: { de: 'gamba', fallo: ZAPATILLA } } },
    { tipo: 'quitar', vigilante: 'gamba', ir_a: 'dentro' },
    { etiqueta: 'bidon', tipo: 'recoger', en: [PUERTA[0] - 14, PUERTA[1] - 8], objeto: 'bidon', boton: 'Cargar', radio: 3, aPie: true, objetivo: 'Coge un bidón de gasoil de la pick-up del generador' },
    { tipo: 'ir', a: [PUERTA[0] + 8, PUERTA[1]], radio: 4, aPie: true, objetivo: 'Entra con el bidón al hombro' },
    { tipo: 'efecto', hacer: [['objeto', { id: 'bidon', delta: -1 }]] },
    { tipo: 'decir', bloquea: false, lineas: [{ quien: 'gamba', texto: '¡Eh, el del bidón! Al generador. Y ni una gota fuera, payaso.' }], ir_a: 'dentro' },
    { etiqueta: 'petardo', tipo: 'usar', en: [PUERTA[0] - 20, PUERTA[1] + 26], radio: 3.5, aPie: true, boton: 'Petardo', objetivo: 'Tira un petardo lejos de la puerta' },
    { tipo: 'actor', id: 'gamba', en: [PUERTA[0] - 14, PUERTA[1] + 20], rumbo: 120 },
    { tipo: 'ir', a: [PUERTA[0] + 8, PUERTA[1]], radio: 4, aPie: true, objetivo: 'Cuélate mientras el Gamba va a mirar' },

    // 4. (Control) Dentro: vender el lote.
    { etiqueta: 'dentro', tipo: 'control', id: 'c4', en: [PUERTA[0] + 8, PUERTA[1]], rumbo: 0 },
    { tipo: 'actor', id: 'macario', en: [DENTRO[0] - 20, DENTRO[1] + 4], rumbo: 180 },
    { tipo: 'actor', id: 'frammy', en: [DENTRO[0] - 20, DENTRO[1] + 6], rumbo: 180 },
    { tipo: 'actor', id: 'lobo', en: [DENTRO[0] + 16, DENTRO[1] - 10], rumbo: 180 },
    { tipo: 'actor', id: 'cliente1', en: [DENTRO[0] - 6, DENTRO[1] - 8], rumbo: 90 },
    { tipo: 'actor', id: 'cliente2', en: [DENTRO[0] + 4, DENTRO[1] + 10], rumbo: -90 },
    { tipo: 'actor', id: 'cliente3', en: [DENTRO[0] + 12, DENTRO[1] + 2], rumbo: 180 },
    { tipo: 'actor', id: 'secreta', en: [DENTRO[0] + 8, DENTRO[1] - 6], rumbo: 180 },
    { tipo: 'hablar', con: 'macario', radio: 3.5, aPie: true, objetivo: 'Busca al Macario dentro de la cantera', lineas: [
      { quien: 'macario', texto: 'Yo no fío, ¿eh? Esto es un préstamo de confianza sin confianza.' },
      { quien: 'frammy', texto: '…sin confianza.' },
      { quien: null, texto: 'Un lote pequeño de pastillas. Los clientes solo se distinguen en los golpes de luz. Hay uno que no baila nunca a tiempo.' },
    ] },
    { tipo: 'efecto', hacer: [['objeto', { id: 'pastillas', delta: 3 }]] },
    ...venta(1, 'cliente1'),
    ...venta(2, 'cliente2'),
    { etiqueta: 'ultima', tipo: 'elegir', si: ENCAJE, titulo: 'El último', pregunta: 'Dos te hacen señas a la vez.', opciones: [
      { texto: 'El que lleva el compás con la cabeza', ir_a: 'buena' },
      { texto: 'El que aplaude un poco tarde', ir_a: 'secreta' },
    ] },
    { tipo: 'decir', si: RUIDO, lineas: [{ quien: null, texto: 'Vendes sin mirar a quién. Uno de los que te ha visto vender no bailaba a tiempo.' }] },
    { tipo: 'efecto', si: RUIDO, hacer: [['investigacion', { delta: 5 }]], ir_a: 'buena' },
    { etiqueta: 'secreta', tipo: 'fallo', texto: 'Era el secreta. Tres campanas y carrera por el pinar.' },
    { etiqueta: 'buena', tipo: 'quitar', actor: 'secreta' },
    ...venta(3, 'cliente3'),

    // 5. (Control) El generador se para.
    { tipo: 'control', id: 'c5', en: DENTRO, rumbo: 0 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'El generador tose y se para. Silencio de cantera. El Lobo te busca con la linterna del móvil.' },
      { quien: 'lobo', texto: 'Tú. Has sido tú.' },
      { quien: null, texto: 'Agarras el micro, sin pista y sin luz. O aguantas la fiesta a capela o el Lobo te aguanta a ti.' },
    ] },
    { tipo: 'minijuego', juego: 'batalla', resultado: 'capela', datos: { arbitro: 'La cantera', turnos: [
      { rival: 'Silencio. Trescientos bakalas esperando un bombo. Primer turno:', remates: [
        { texto: 'Se fue la luz y de aquí no se va ni Dios: / si falta el bombo lo pongo yo, con el pecho y con la voz.', bueno: true },
        { texto: 'Eh… un, dos, probando. ¿Se oye?' } ] },
      { rival: 'Alguien da palmas. Mal. Segundo turno:', remates: [
        { texto: 'Tranquis, que será un fusible. Creo.' },
        { texto: 'A mí nadie me invitó y mira dónde estoy: / la piedra me hace los coros, el DJ de la cantera soy.', bueno: true } ] },
      { rival: 'El Lobo se cruza de brazos. Tercer turno:', remates: [
        { texto: 'Yo no toqué tu cable, Lobo, yo toco el compás: / quien apagó la fiesta que la encienda, yo la aguanto un rato más.', bueno: true },
        { texto: 'Yo no he sido, ¿eh? Yo pasaba.' } ] },
    ] } },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Vuelve la luz. Con el primer foco se ve, detrás del generador, una gorra enorme y un destello dorado hablando con un bakala de chándal de 1990, mayor que el Macario.' },
      { quien: null, texto: 'Al segundo foco ya no están. Nadie lo comenta.' },
    ] },

    // 6. El pico de la casa.
    { tipo: 'hablar', con: 'macario', radio: 3.5, aPie: true, objetivo: 'Lleva la caja al Macario', lineas: [
      { quien: null, texto: 'El Macario cobra, cuenta, vuelve a contar y se queda «el pico de la casa». Acepta seguir sirviendo. Sigue sin aprenderse tu nombre.' },
    ] },
    { tipo: 'efecto', hacer: [['cobrar', { max: 200 }], ['radioPatio', { distrito: 'D9', delta: 10 }], ['investigacion', { delta: 10 }],
      ['control', { distrito: 'D9', banda: 'clan', delta: 5 }], ['bandera', { clave: 'proveedor.pelaos' }], ['bandera', { clave: 'pelaos.tolera' }], ['bandera', { clave: 'acceso.pedrera' }], ['bandera', { clave: 'disfraz.bakala' }]] },
    { tipo: 'quitar', actores: ['macario', 'frammy', 'lobo', 'gamba'] },
    { tipo: 'viaje', a: [BAR[0] + 10, BAR[1] + 8], rumbo: 0, lleva: 'moto', llevaA: [BAR[0] + 13, BAR[1] + 10], texto: 'De vuelta, con el día clareando', hacer: [['amanecer', { hora: 420 }]] },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'De vuelta, apuntas en la libreta lo que has oído de los hermanos:' },
      { quien: 'trejo', texto: 'Baja la persiana, cuentan los dos; la de atrás no cierra ni con Dios.' },
    ] },
  ],
  extras: [
    { id: 'secreta', en: [DENTRO[0] + 8, DENTRO[1] - 4], radio: 3, boton: 'Fijarte', pasos: ['venta1', 'venta2'],
      ayuda: 'Ese no baila: cuenta. Aplaude medio tiempo tarde y lleva las zapatillas demasiado limpias.' },
  ],
  medallas: [
    { id: 'sinMirar', texto: 'Entrar sin que el Gamba te mire', si: { no: { var: 'gambaMira' } } },
    { id: 'compas', texto: 'Aguantar la fiesta a capela sin fallar un compás', si: { var: 'batallaLimpia' } },
    { id: 'secreta', texto: 'Detectar al secreta antes de que se acerque', si: { var: 'extra:secreta' } },
  ],
  recompensa: {
    hacer: [['bandera', { clave: 'escalon3' }]],
    texto: ['Escalón 3: pastillas, con los pelaos de proveedor', 'Acceso a la Pedrera', 'Disfraz de bakala', '250 €'],
  },
};
