// II-8 · La libreta (misiones/acto-2.md). Carrera contra alguien que está leyendo.
// La cinemática n.º 4 (`ii8-la-libreta`) resume la misión y acaba en casa de la Iaia: se lanza al final, como
// cierre (deja al jugador en el portal). Si no estuviera, salen las líneas de `si_falta`.
// Del guion: «Yo no la he abierto, primo. Que me caiga muerto. ¿Tú me ves a mí leyendo?», «por mi madre que
// sí», «el menut de la gorra», «¿Qué es “canela en la Rambla”? ¿Es contraseña?», «Recuperada, primo. ¿Ves
// como te cuido?» y «Aquest noi abraça massa. Qui abraça tant, busca la butxaca.». TODO lo demás es RELLENO A
// REVISAR POR EL AUTOR.
// SIMPLIFICADO:
//  - La barra de Lectura no se dibuja: es un cronómetro (`lectura`) y un tiempo límite en cada tramo de la
//    persecución; si se acaba, «el capataz llega a la página de la Iaia» y se repite desde el control 3.
//  - Perseguir al chófer: la furgoneta va sola por las calles (sobre raíles) y hay que llegar a la plaza a pie
//    y a la rotonda este en patinete antes de que se acabe el tiempo. Sin callejones ni tejados (no hay parkour).
//  - El club cerrado no tiene interior ni edificio propio: la escena se juega en la parcela de la rotonda este.
//    Encaje (tejado) = esquivar el cono de uno de la nave, «apagar la luz», «tirar una botella» y coger la
//    libreta; ruido = petardo en el recibidor y cogerla en el humo. Solo un hombre lleva cono.
//  - La pista de que SMAU guarda el móvil demasiado deprisa solo se ve en la cinemática.
//  - La pista de la Iaia es un `extra` (botón «Preguntar» en su portal, durante el primer tramo).
//  - «La libreta con candado propio en el móvil» y «el club como lugar» son banderas (`libreta.candado`, `lugar.club`).
const ENCAJE = { var: 'manera', es: 'encaje' }, RUIDO = { var: 'manera', es: 'ruido' };
const LEIDA = { fallo: 'La Lectura se llena: el capataz llega a una página que compromete a la Iaia.' };
const DENTRO = { fallo: 'Te cogen dentro del club. El capataz cierra la libreta con tu dedo en medio.' };

export default {
  id: 'II-8',
  titulo: 'La libreta',
  inicio: { en: ['voltes', 0, 0], radio: 9, texto: 'La libreta no está en la mochila. Ve a Les Voltes' },
  actores: {
    smau: {}, iaia: {}, capataz: {},
    chofer: { como: 'nave-tipo', nombre: 'El chófer' }, hombre: { como: 'nave-tipo', nombre: 'Uno de la nave' }, hombre2: { como: 'nave-tipo', nombre: 'Uno de la nave' },
  },
  pasos: [
    // 1. (Control) La mochila vacía. SMAU ya sabe quién la tiene.
    { tipo: 'control', id: 'c1', en: ['voltes', 0, 0], rumbo: 0 },
    { tipo: 'actor', id: 'smau', en: ['voltes', 2.2, 1.2], rumbo: 200 },
    { tipo: 'actor', id: 'iaia', en: ['portalIaia', 0.85, 1.25], rumbo: 0 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Vacías la mochila en el banco. La libreta no está. Dentro hay nombres, sitios y fechas puestos en verso.' },
      { quien: 'smau', texto: 'Yo no la he abierto, primo. Que me caiga muerto. ¿Tú me ves a mí leyendo?' },
      { quien: 'smau', texto: 'Pero yo he visto a un chófer de la nave con un cuadernito, primo. Así, pequeñito. Por mi madre que sí.' },
    ] },
    { tipo: 'ayuda', texto: 'Lectura: alguien está leyendo tu libreta. Cada minuto es una página.', segundos: 8, cronoInicia: 'lectura' },

    // 2-3. (Control) El chófer monta en la furgoneta. Por el casco hasta la plaza; la Iaia, de paso (opcional).
    { tipo: 'control', id: 'c3', en: ['voltes', 0, 0], rumbo: 0 },
    { tipo: 'actor', id: 'chofer', en: ['voltes', 14, -3], rumbo: 0 },
    { tipo: 'vehiculo', id: 'furgoChofer', modelo: 'furgoneta', color: '#6b6e72', en: ['voltes', 18, -4], rumbo: 0, mover: true },
    { tipo: 'decir', bloquea: false, lineas: [{ quien: null, texto: 'En Les Voltes, el chófer monta en su furgoneta y arranca hacia la plaza.' }] },
    { tipo: 'quitar', actor: ['chofer', 'smau'] },
    { tipo: 'vigilar', id: 'furgoChofer', objeto: 'vehiculo', ronda: [['voltes', 18, -4], ['banco', 0, -14], ['club', -10, -24]], v: 6, alcance: 0.5, angulo: 10, unaVez: true },
    { etiqueta: 'aLaPlaza', tipo: 'ir', a: ['banco', 0, -6], radio: 9, aPie: true, objetivo: 'Síguele a pie por el casco hasta la Plaça de la Badalota',
      eventos: { tiempo: { segundos: 85, ...LEIDA } } },
    { tipo: 'vehiculo', id: 'patinete', modelo: 'patinete', color: '#3c8dbc', en: ['banco', 3, -8], rumbo: 0, mover: true },
    { tipo: 'ir', a: ['club', 0, -22], radio: 14, enVehiculo: 'patinete', sinVehiculo: 'Sale del casco: coge el patinete', objetivo: 'En patinete hasta el club cerrado de la rotonda este',
      eventos: { tiempo: { segundos: 130, ...LEIDA } } },

    // 4. (Control) El club cerrado: primera visita.
    { tipo: 'control', id: 'c4', en: ['club', 0, -22], rumbo: 0 },
    { tipo: 'quitar', vigilante: 'furgoChofer' },
    { tipo: 'vehiculo', id: 'furgoChofer', en: ['club', 26, -30], rumbo: 90, mover: true },
    { tipo: 'actor', id: 'capataz', en: ['club', 34, -44], rumbo: 180 },
    { tipo: 'actor', id: 'hombre', en: ['club', 24, -36], rumbo: -90 },
    { tipo: 'actor', id: 'hombre2', en: ['club', 36, -47], rumbo: 150 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'El club cerrado. Rótulo apagado, sillas apiladas, goteras. Dentro, luz de una sola bombilla.' },
      { quien: null, texto: 'El capataz, con las gafas de cerca, intenta entender una rima en catalán, castellano y caraqueño. Le acaban de llegar además unas fotos de otras páginas, y tampoco las entiende.' },
      { quien: 'capataz', texto: '¿Qué es “canela en la Rambla”? ¿Es contraseña?' },
    ] },
    { tipo: 'elegir', titulo: 'Dos maneras', pregunta: '¿Cómo entras?', opciones: [
      { texto: 'Por el tejado, a oscuras', nota: 'Encaje: el capataz creerá que la ha perdido él', vars: { manera: 'encaje' } },
      { texto: 'Un petardo en el recibidor', nota: 'Ruido: cogerla en el humo y salir a la carrera', vars: { manera: 'ruido' }, ir_a: 'petardo' },
    ] },

    // 5. (Control) La sala grande. Encaje: apagar la luz, tirar una botella, llevarse la libreta.
    { tipo: 'control', id: 'c5', en: ['club', 12, -30], rumbo: -45 },
    { tipo: 'vigilar', id: 'hombre', objeto: 'actor', ronda: [['club', 24, -36], ['club', 24, -52]], v: 1.1, alcance: 9, angulo: 70 },
    { tipo: 'usar', en: ['club', 14, -44], radio: 2.8, aPie: true, boton: 'Apagar la luz', objetivo: 'Llega al cuadro de luces sin entrar en el cono del que ronda',
      eventos: { visto: { de: 'hombre', ...DENTRO } } },
    { tipo: 'usar', en: ['club', 35, -38], radio: 2.8, aPie: true, boton: 'Tirar botella', objetivo: 'A oscuras: cruza por detrás del que ronda y tira una botella al fondo',
      eventos: { visto: { de: 'hombre', ...DENTRO } } },
    { tipo: 'quitar', vigilante: 'hombre' },
    { tipo: 'actor', id: 'hombre', en: ['club', 30, -54], rumbo: -90 },
    { tipo: 'efecto', vars: { sinSerVisto: true }, ir_a: 'coger' },

    // Ruido: petardo en el recibidor.
    { etiqueta: 'petardo', tipo: 'usar', en: ['club', 20, -36], radio: 3, aPie: true, boton: 'Petardo', objetivo: 'Enciende el petardo en el recibidor' },
    { tipo: 'decir', bloquea: false, lineas: [{ quien: null, texto: 'Humo hasta el techo. Los de la nave tosen en dos idiomas y buscan la puerta.' }] },

    { etiqueta: 'coger', tipo: 'recoger', objeto: 'libreta', en: ['club', 33, -43], radio: 2.8, aPie: true, boton: 'Coger la libreta', objetivo: 'La libreta está en la mesa del capataz: cógela', cronoPara: 'lectura' },

    // 6. (Control) Alguien pisa un cristal.
    { tipo: 'control', id: 'c6', en: ['club', 33, -43], rumbo: 180 },
    { tipo: 'decir', bloquea: false, lineas: [{ quien: null, texto: 'Alguien pisa un cristal. Eres tú.' }] },
    { tipo: 'huir', de: 'hombre', objeto: 'actor', objetivo: 'Corre por los campos hacia el casco hasta perderles', v: 5, radio: 1.5, perder: { distancia: 60, lejos: 30, segundos: 6 },
      atrapado: { fallo: 'Te alcanzan en el aparcamiento. La libreta vuelve a la mesa del capataz.' } },
    { tipo: 'quitar', actor: ['capataz', 'hombre', 'hombre2'], vehiculo: ['furgoChofer', 'patinete'] },
    { tipo: 'ir', a: ['portalIaia', 2.7, 0.55], radio: 4, aPie: true, objetivo: 'A casa de la Iaia, en la Plaça de la Badalota: te cerrará la puerta por dentro' },

    // 7. En la cocina. Están todas las páginas.
    { tipo: 'cine', escena: 'ii8-la-libreta', n: 4, si_falta: { lineas: [
      { quien: null, texto: 'En la cocina de la Iaia pasas las páginas. Están todas.' },
      { quien: 'smau', texto: 'Recuperada, primo. ¿Ves como te cuido?' },
      { quien: null, texto: 'SMAU te abraza. Guarda el móvil demasiado deprisa.' },
    ] } },
    { tipo: 'actor', id: 'iaia', en: ['portalIaia', 0.85, 1.25], rumbo: 0 },
    { tipo: 'decir', lineas: [{ quien: 'iaia', texto: 'Aquest noi abraça massa. Qui abraça tant, busca la butxaca.', trad: 'Este chico abraza demasiado. Quien abraza tanto, busca el bolsillo.' }] },
    { tipo: 'efecto', si: ENCAJE, hacer: [['radioPatio', { distrito: 'D1', delta: 2 }]] },
    { tipo: 'efecto', si: RUIDO, hacer: [['radioPatio', { distrito: 'D1', delta: 8 }]] },
    { tipo: 'efecto', hacer: [
      ['objeto', { id: 'libreta', delta: -1 }], ['historia', { libreta: 'fotografiada' }], ['radioPatio', { distrito: 'D4', delta: 5 }], ['investigacion', { delta: 5 }],
      ['respeto', { tipo: 'personas', id: 'iaia', delta: 1 }], ['control', { distrito: 'D4', banda: 'clan', delta: 5 }],
    ] },
  ],
  extras: [
    { id: 'iaia', en: ['portalIaia', 2.2, 0.8], radio: 3.2, boton: 'Preguntar', marca: true, pasos: ['aLaPlaza'],
      hacer: [['radioPatio', { distrito: 'D1', delta: -2 }]],
      lineas: [
        { quien: null, texto: 'El clac de los bolillos se para.' },
        { quien: 'iaia', texto: 'Entrar, ha entrat el menut de la gorra. Sortir… jo ja no mirava.', trad: 'Entrar, ha entrado el pequeño de la gorra. Salir… yo ya no estaba mirando.' },
      ] },
  ],
  medallas: [
    { id: 'lectura', texto: 'Llegar con la Lectura por debajo de la mitad', si: { crono: 'lectura', menor: 150 } },
    { id: 'noVisto', texto: 'No ser visto en el club', si: { var: 'sinSerVisto' } },
    { id: 'pistaIaia', texto: 'Escuchar la pista de la Iaia', si: { var: 'extra:iaia' } },
  ],
  recompensa: {
    hacer: [['bandera', { clave: 'lugar.club' }], ['bandera', { clave: 'libreta.candado' }]],
    texto: ['La libreta, entera', 'El club cerrado como lugar', 'La libreta con candado propio en el móvil'],
  },
};
