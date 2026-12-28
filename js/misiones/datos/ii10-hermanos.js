// II-10 · Hermanos (misiones/acto-2.md). Fin del acto II: ponerte del lado de quien te desprecia, cinco minutos
// antes de que se hunda.
// La cinemática n.º 6 (`ii10-hermanos`) resume la trastienda, la puerta abierta y los mensajes de madrugada, y
// acaba con «Fin del acto II»: se lanza al final, como cierre (deja al jugador en el banco de la plaza).
// Del guion: «Si ell hi és, jo no hi entro.», «Pues vete a tu viña, chato.», «Aquí se habla bajito y…» /
// «…una vez.» / «¿Has sido tú, rapero?», «Que venga, así lo tenéis a mano», «el venezolano de la libretita»,
// «Es nuestro hermano, tío. Nuestro. Cómo va a ser.», «Voy a mirar la moto», «Es el pequeño.», el mensaje de
// Nome, «yo saco a la gente por el patio, vosotros aguantáis», «Para mi madre. Tú verás.» y los mensajes del
// capataz («se acabó la paz»), de Melavo («has sido tú: te han visto por la puerta de atrás») y de Nabil
// («No vuelvas por la estación, tete»). TODO lo demás es RELLENO A REVISAR POR EL AUTOR, incluidas las tres
// réplicas de Labia y EL VERSO DE LA LIBRETA que sale en pantalla (el guion no lo escribe).
// SIMPLIFICADO:
//  - No hay combate ni vida: defender la persiana son dos botones «Atrancar» con tiempo mientras los del
//    silbido se acercan andando; nadie golpea a nadie. Gamba y Lobo son figurantes.
//  - El bar no tiene interior ni edificio propio: trastienda, persiana, patios y plaza son puntos alrededor del
//    bar de La Gornal, ajustados al sitio libre más próximo.
//  - Labia: tres preguntas; un error se perdona, el segundo es fallo (desde el control 1).
//  - Encaje (sacar a la gente por los patios, «Okupa») son dos botones «Abrir patio»; ruido es un botón.
//  - Cubrir a Juampi es llegar hasta él a tiempo; apartar o empujar a Nabil es una elección.
//  - Aguantar la puerta trasera es esperar en ella unos segundos. PE-2 no existe (se mira la bandera `pe2`).
//  - La huida: una persecución con un coche patrulla sobre raíles al salir de La Gornal y un fundido hasta la
//    plaza. Sin controles, sin scooters verdes en el último cruce y sin Potra.
//  - La moto de campo (recompensa) es la bandera `moto.campo`; la guerra de bandas, `guerra`; la bolsa de
//    Roberto es el objeto `bolsaRoberto` (se decide en III-4). El acto pasa a 3 con `historia.acto`.
const ENCAJE = { var: 'manera', es: 'encaje' }, RUIDO = { var: 'manera', es: 'ruido' };
// El punto del canon queda pegado a la fachada sur del edificio del bar: todo se juega en la explanada de delante (dy < 0).
const BX = -1038, BY = -1655, B = (dx, dy) => [BX + dx, BY + dy];
// Una réplica de Labia: `buena` es el índice de la que vale. Un error se perdona; el segundo, fallo.
const replica = (quien, pregunta, textos, buena) => ({ tipo: 'elegir', titulo: 'Labia', quien, pregunta, opciones: textos.flatMap((texto, i) => i === buena ? [{ texto }]
  : [{ texto, si: { no: { var: 'tocado' } }, vars: { tocado: true, labiaSucia: true } }, { texto, si: { var: 'tocado' }, ir_a: 'sinNoche' }]) });
const atrancar = (n, con, en) => ({ tipo: 'usar', en, radio: 3, aPie: true, boton: 'Atrancar', objetivo: `Defiende la persiana (${n} de 2): atráncala con ${con}`,
  eventos: { tiempo: { segundos: 30, vars: { persianaTarde: true } } } });

export default {
  id: 'II-10',
  titulo: 'Hermanos',
  inicio: { en: B(0, -14), radio: 12, rumbo: 90, texto: 'Roberto y Juampi te mandan llamar al bar de La Gornal: Yuri te lleva desde Lemuria',
    transporte: { quien: 'yuri', en: ['lemuria', 7, -6], rumbo: 120, boton: 'Subir', texto: 'Con Yuri, por las pistas, hasta La Gornal' } },
  actores: {
    yuri: {}, smau: {}, nabil: {},
    roberto: { nombre: 'Roberto' }, juampi: { nombre: 'Juampi' }, melavo: { como: 'jony-melavo', nombre: 'Jony Melavo' },
    gamba: { nombre: 'El Gamba' }, lobo: { nombre: 'El Lobo' },
    verde1: { como: 'silbido-tipo', nombre: 'Uno del silbido' }, verde2: { como: 'silbido-tipo', nombre: 'Uno del silbido' },
  },
  pasos: [
    // 1. (Control) Yuri no para el motor. La trastienda.
    { tipo: 'efecto', hacer: [['amanecer', { hora: 1320 }]] },
    { tipo: 'control', id: 'c1', en: B(0, -14), rumbo: 90 },
    { tipo: 'efecto', vars: { tocado: false } },
    { tipo: 'actor', id: 'yuri', en: B(3, -16), rumbo: 180 },
    { tipo: 'vehiculo', id: 'tractorYuri', modelo: 'tractor', color: '#b3402e', en: B(6, -18), rumbo: 180 },
    { tipo: 'actor', id: 'roberto', en: B(0, -3), rumbo: -90 },
    { tipo: 'actor', id: 'juampi', en: B(2.4, -2.2), rumbo: -110 },
    { tipo: 'actor', id: 'smau', en: B(-2.6, -2), rumbo: -60 },
    { tipo: 'actor', id: 'melavo', en: B(-6.5, -1), rumbo: -40 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Yuri te deja en la esquina del bar y no para el motor.' },
      { quien: 'yuri', texto: 'Si ell hi és, jo no hi entro.', trad: 'Si él está, yo no entro.' },
      { quien: 'trejo', texto: 'Pues vete a tu viña, chato.' },
    ] },
    { tipo: 'quitar', actor: 'yuri', vehiculo: 'tractorYuri' },
    { tipo: 'hablar', con: 'roberto', objetivo: 'Entra en la trastienda del bar de los pelaos', lineas: [
      { quien: null, texto: 'Han vendido al Porró, que también era de su negocio. Roberto habla despacio; Juampi no se sienta.' },
      { quien: 'melavo', texto: 'Que venga. Así lo tenéis a mano.' },
      { quien: 'roberto', texto: 'Aquí se habla bajito y…' },
      { quien: 'juampi', texto: '…una vez.' },
      { quien: 'roberto', texto: '¿Has sido tú, rapero?' },
      { quien: null, texto: 'SMAU, el pequeño de los tres, señala con la víctima puesta al «venezolano de la libretita». Te acuerdas de Yuri. Todavía no quieres creértelo.' },
      { quien: 'juampi', texto: 'Es nuestro hermano, tío. Nuestro. Cómo va a ser.' },
    ] },
    replica('roberto', '«El viejo plantaba para nosotros también. ¿Quién sabía dónde?»', [
      '«Los mismos que aquí dentro. Yo le compraba. Vosotros también.»', '«A mí que me registren, chato.»', '«Pregúntale a tu hermano.»'], 0),
    replica('juampi', '«¿Y la libretita, qué? ¿Qué apuntas ahí, poeta?»', [
      '«Lo apunto todo. Con nombres.»', '«Rimas. Si salierais vosotros, ya os la habrían cantado en la plaza.»', '«Nada que os importe.»'], 1),
    replica('roberto', '«¿Y a ti por qué te vamos a dar…» Y Juampi: «…ni la hora?»', [
      '«Una noche. Mañana os traigo un nombre, o venís vosotros a por el mío.»', '«Porque lo digo yo, que rimo mejor.»', '«Porque soy colega de SMAU.»'], 0),
    { tipo: 'decir', lineas: [{ quien: null, texto: 'Roberto mira a Juampi. Juampi mira el reloj: tienes una noche.' }] },

    // 2. (Control) Melavo sale «a mirar la moto». Un silbido en la calle.
    { tipo: 'control', id: 'c2', en: B(0, -6), rumbo: -90 },
    { tipo: 'decir', lineas: [
      { quien: 'melavo', texto: 'Voy a mirar la moto.' },
      { quien: null, texto: 'Sale por la puerta de atrás. En la calle, un silbido: vienen a cobrarse lo del solar.' },
    ] },
    { tipo: 'quitar', actor: 'melavo' },
    { tipo: 'actor', id: 'gamba', en: B(-4, -7), rumbo: -90 },
    { tipo: 'actor', id: 'lobo', en: B(5, -7), rumbo: -90 },
    { tipo: 'actor', id: 'verde1', en: B(-22, -46), rumbo: 70, anda: { ruta: [B(-22, -46), B(-8, -20)], v: 0.8 } },
    { tipo: 'actor', id: 'verde2', en: B(24, -48), rumbo: 110, anda: { ruta: [B(24, -48), B(9, -20)], v: 0.8 } },
    { tipo: 'ayuda', texto: 'Defender: atranca antes de que lleguen. Aquí nadie se ensaña con nadie.', segundos: 7 },
    atrancar(1, 'las sillas', B(-3, -9)),
    atrancar(2, 'la mesa de billar', B(3, -9)),
    { tipo: 'decir', bloquea: false, lineas: [{ quien: null, texto: 'El Gamba y el Lobo aguantan a tu lado sin mirarte.' }] },
    { tipo: 'elegir', titulo: 'Dos maneras', pregunta: 'Vienen más por la plaza. Dentro hay gente que no tiene nada que ver.', opciones: [
      { texto: 'Sacar a la gente por los patios antes de la oleada', nota: 'Encaje: menos golpes, más testigos que te deben una', vars: { manera: 'encaje' } },
      { texto: 'Carretilles y botes de humo en la plaza', nota: 'Ruido: barrer a los dos bandos de la puerta', vars: { manera: 'ruido' } },
    ] },
    { tipo: 'usar', si: ENCAJE, en: B(-14, -2), radio: 3, aPie: true, boton: 'Abrir patio', objetivo: 'Okupa: abre el patio de la izquierda y saca a la gente (1 de 2)' },
    { tipo: 'usar', si: ENCAJE, en: B(10, -4), radio: 3, aPie: true, boton: 'Abrir patio', objetivo: 'Abre el patio de la derecha (2 de 2)' },
    { tipo: 'usar', si: RUIDO, en: B(0, -16), radio: 3.5, aPie: true, boton: 'Encender', objetivo: 'Planta las carretilles y el humo delante de la persiana' },

    // 3. (Control) Oleada final en la plaza: cubrir a Juampi.
    { tipo: 'control', id: 'c3', en: B(0, -12), rumbo: -90 },
    { tipo: 'actor', id: 'juampi', en: B(16, -34), rumbo: 180 },
    { tipo: 'actor', id: 'nabil', en: B(12, -36), rumbo: 20 },
    { tipo: 'ir', a: B(15, -33), radio: 3.5, aPie: true, objetivo: 'Juampi se ha quedado fuera, en la plaza: cúbrele',
      eventos: { tiempo: { segundos: 25, vars: { juampiCae: true } } } },
    { tipo: 'elegir', pregunta: 'Nabil y tú os encontráis de frente.', opciones: [
      { texto: 'Apartarle sin golpearle', vars: { nabil: 'apartado' } },
      { texto: 'Empujarle para pasar', vars: { nabil: 'golpeado' } },
    ] },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Nabil baja los ojos y se aparta.', si: { var: 'nabil', es: 'apartado' } },
      { quien: null, texto: 'Nabil cae sentado y te mira como a un desconocido.', si: { var: 'nabil', es: 'golpeado' } },
      { quien: null, texto: 'Metes a Juampi dentro. Los del silbido se retiran calle abajo.' },
    ] },
    { tipo: 'quitar', actor: ['verde1', 'verde2', 'nabil', 'smau'] },

    // 4. (Control) Se hace el silencio. SMAU ya no está.
    { tipo: 'control', id: 'c4', en: B(0, -6), rumbo: 90 },
    { tipo: 'actor', id: 'juampi', en: B(2.4, -2.2), rumbo: -110 },
    { tipo: 'actor', id: 'melavo', en: B(-6.5, -1), rumbo: -40 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Se hace el silencio. SMAU ya no está. La puerta de atrás, la que solo los de casa saben que no cierra, está abierta.' },
      { quien: null, texto: 'Roberto mira la silla vacía de su hermano.' },
      { quien: 'roberto', texto: 'Es el pequeño.' },
    ] },
    { tipo: 'mensaje', de: 'nome', texto: 'Tinc el de la gorra gravat. Dimarts, recompte dels pots, minut quatre. No te\'l puc enviar, que es desordena.' },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Te vibra el móvil. Es Nome: «Tinc el de la gorra gravat. Dimarts, recompte dels pots, minut quatre. No te\'l puc enviar, que es desordena.»' },
      { quien: null, texto: 'Ya sabes que Yuri decía la verdad. Fuera, luces azules: es el sitio y la puerta que rimaste en la libreta después de la rave.' },
    ] },
    { tipo: 'titulo', texto: '«La puerta de atrás del bar no cierra, hermano: / lo sabe el de casa y el que le da la mano.»', sub: 'De la libreta de Trejo. Nunca lo ha cantado.', segundos: 5 },

    // 5. (Control) La bolsa de Roberto. Aguantar la puerta trasera.
    { tipo: 'control', id: 'c5', en: B(0, -6), rumbo: 90 },
    { tipo: 'decir', lineas: [
      { quien: 'melavo', texto: 'Yo saco a la gente por el patio, vosotros aguantáis.' },
      { quien: null, texto: 'Melavo alarga la mano hacia la bolsa de Roberto. Roberto te la tira a ti sin mirarle, con las llaves de una moto.' },
      { quien: 'roberto', texto: 'Para mi madre. Tú verás.' },
    ] },
    { tipo: 'efecto', hacer: [['objeto', { id: 'bolsaRoberto', delta: 1 }]] },
    { tipo: 'quitar', actor: 'melavo' },
    { tipo: 'ir', a: B(-7, -1.5), radio: 3, aPie: true, objetivo: 'Aguanta la puerta trasera mientras los demás salen' },
    { tipo: 'esperar', segundos: 12, objetivo: 'Aguanta la puerta: los hermanos se quedan los últimos' },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Los dos hermanos se quedan los últimos para dar tiempo a su gente, fiados de que Melavo la está sacando por el patio. Melavo se ha ido solo.' },
      { quien: null, texto: 'Caen los dos, detenidos.' },
      { quien: 'juampi', texto: 'Trejo.', si: { bandera: 'pe2' } },
    ] },

    // 6. (Control) Huida en moto por las pistas.
    { tipo: 'control', id: 'c6', en: B(-12, -6), rumbo: 180 },
    { tipo: 'quitar', actor: ['roberto', 'juampi', 'gamba', 'lobo'] },
    { tipo: 'vehiculo', id: 'motoRoberto', modelo: 'moto', color: '#d9d9d9', en: B(-16, -8), rumbo: -90, mover: true },
    { tipo: 'vehiculo', id: 'patrulla', modelo: 'policia', color: '#f2f4f6', en: B(18, -30), rumbo: 90, mover: true },
    { tipo: 'subir', vehiculo: 'motoRoberto', objetivo: 'La moto de Roberto está en el patio: súbete' },
    { tipo: 'huir', de: 'patrulla', objeto: 'vehiculo', objetivo: 'Sal de La Gornal por las pistas: campo a través les pierdes', campanas: 3, v: 15, radio: 3.6,
      perder: { distancia: 170, lejos: 40, segundos: 5 }, atrapado: { fallo: 'Te cierran la pista con dos coches. La bolsa de Roberto se queda en el maletero de un patrulla.' } },
    { tipo: 'viaje', a: ['banco', 2, 0], rumbo: 180, texto: 'Por las pistas hasta les Vinyes. De madrugada, en el banco de la plaza', hacer: [['hora', { minutos: 120 }]] },
    { tipo: 'quitar', vehiculo: ['motoRoberto', 'patrulla'] },

    // 7. En el banco de la plaza, de madrugada. Cuatro mensajes seguidos.
    { tipo: 'mensaje', de: 'capataz', texto: 'Se acabó la paz.' },
    { tipo: 'mensaje', de: 'melavo', texto: 'Has sido tú: te han visto por la puerta de atrás.' },
    { tipo: 'mensaje', de: 'nabil', texto: 'No vuelvas por la estación, tete.' },
    { tipo: 'mensaje', de: 'robocop', texto: 'Se le informa de que el agente dispone de su número. Proceda a guardarlo como «Autoridad».' },
    { tipo: 'cine', escena: 'ii10-hermanos', n: 6, si_falta: { lineas: [
      { quien: null, texto: 'Cuatro mensajes seguidos: el capataz («se acabó la paz»), Jony Melavo («has sido tú: te han visto por la puerta de atrás»), Nabil («No vuelvas por la estación, tete») y Robocop, que ha conseguido tu número.' },
      { quien: null, texto: 'SMAU no escribe. Yuri tampoco. Abres su chat, pones «tenías razón», lo borras y guardas el móvil.' },
    ] } },
    { tipo: 'efecto', si: ENCAJE, hacer: [['radioPatio', { distrito: 'D9', delta: 8 }], ['respeto', { tipo: 'personas', id: 'lobo', delta: 1 }]] },
    { tipo: 'efecto', si: RUIDO, hacer: [['radioPatio', { distrito: 'D9', delta: 20 }]] },
    { tipo: 'efecto', hacer: [
      ['investigacion', { delta: 15 }],
      ['control', { distrito: 'D9', banda: 'pelaos', delta: -30 }], ['control', { distrito: 'D9', banda: 'silbido', delta: 10 }],
      ['control', { distrito: 'D9', banda: 'nave', delta: 10 }], ['control', { distrito: 'D9', banda: 'clan', delta: 10 }],
      ['control', { distrito: 'D7', banda: 'pelaos', delta: -15 }],
      ['bandera', { clave: 'tregua.rota' }], ['bandera', { clave: 'vetado.estacion' }], ['bandera', { clave: 'hermanos.detenidos' }],
    ] },
    { tipo: 'salto', a: 'fin' },

    { etiqueta: 'sinNoche', tipo: 'fallo', texto: 'Roberto no te da la noche. Juampi te acompaña a la puerta sin tocarte.' },
    { etiqueta: 'fin', tipo: 'efecto' },
  ],
  medallas: [
    { id: 'amigo', texto: 'No golpear al amigo', si: { var: 'nabil', es: 'apartado' } },
    { id: 'juampi', texto: 'Proteger a Juampi sin que caiga', si: { no: { var: 'juampiCae' } } },
    { id: 'labia', texto: 'Ganarte la noche sin una réplica mala', si: { no: { var: 'labiaSucia' } } },
  ],
  recompensa: {
    hacer: [['historia', { acto: 3 }], ['bandera', { clave: 'moto.campo' }], ['bandera', { clave: 'guerra' }]],
    texto: ['Moto de campo', 'Guerra de bandas', 'La bolsa de Roberto: para su madre. Tú verás', 'Fin del acto II'],
  },
};
