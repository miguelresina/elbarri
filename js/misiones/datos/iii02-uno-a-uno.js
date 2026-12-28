// III-2 · Uno a uno (misiones/acto-3.md). SMAU va vendiendo al Clan por turnos: hoy le toca a Nome.
// Del guion: «Ai, fill meu, aquell noi de la gorra ven els amics a pes.», «Quaranta, quaranta-un... No em parlis, que
// la Ramona és el quaranta-dos.», «Les cinc són les cinc. Que s'esperin els dolents.» y lo de SMAU (llama a la Iaia
// llorando; se le ve de lejos en el andén, saluda con el micro dorado y se va de paquete). Lo demás es RELLENO A
// REVISAR POR EL AUTOR.
// SIMPLIFICADO:
// - No hay acompañante con reglas de suelo: Nome va andando solo de un punto «apto» al siguiente y el jugador llega
//   a cada uno (tierra, losas grandes, tejado bajo). «No pisar ni una raya» no se puede medir: esa medalla no está.
// - Cubrirle mientras cuenta son dos distracciones sin entrar en el cono de un chaval del silbido; si te ve, Nome
//   empieza a contar de nuevo (no es fallo, pero quita la medalla).
// - Defender la esquina es Labia (encaje) o aguantar veinte segundos junto a él (ruido); después, la carrera es
//   una persecución a pie con un agente. Lemuria, el último refugio, es un fundido.
// - Reescribir gasta toda la Tinta. La decisión deja `historia.libreta` = 'reescrita' (y bandera `libreta.reescrita`)
//   o 'tal_cual'. El contrarrumor gratis es la bandera `contrarrumor.gratis`.
const RUIDO = { var: 'manera', es: 'ruido' }, ENCAJE = { var: 'manera', es: 'encaje' };
const MURO = [-290, 560], ANDEN = [-310, 617], ESQUINA = [-220, 470];
const SUELO = [[-276, 540], [-256, 512], [-236, 488]];

export default {
  id: 'III-2',
  titulo: 'Uno a uno',
  inicio: { en: ['portalIaia', 4, 0], radio: 8, texto: 'Los bolillos se han parado: la Iaia tiene algo que contarte, en su portal',
    espera: { quien: 'iaia', en: ['portalIaia', 1.5, 0], rumbo: 0 } },
  actores: { iaia: {}, nome: {}, smau: {},
    chaval: { como: 'silbido-tipo', nombre: 'Uno del silbido' }, chaval2: { como: 'silbido-tipo', nombre: 'Otro del silbido' },
    agente: { como: 'vecino', nombre: 'El agente', color: '#1f2f55' } },
  pasos: [
    // 1. (Control) La lista.
    { tipo: 'control', id: 'c1', en: ['portalIaia', 4, 0], rumbo: 180 },
    { tipo: 'actor', id: 'iaia', en: ['portalIaia', 1.5, 0], rumbo: 0 },
    { tipo: 'hablar', con: 'iaia', objetivo: 'Habla con la Iaia', lineas: [
      { quien: 'iaia', texto: 'Ai, fill meu, aquell noi de la gorra ven els amics a pes.', trad: 'Ay, hijo mío, ese chico de la gorra vende a los amigos al peso.' },
      { quien: null, texto: 'SMAU la llamó llorando, preguntando por todos. Ahora tiene una lista y va tachando: el siguiente es Nome.' },
    ] },
    { tipo: 'mensaje', de: 'iaia', texto: 'El Nome, al mur de les vies. Vés-hi ara. I menja alguna cosa pel camí.' },
    { tipo: 'vehiculo', id: 'ciclomotor', modelo: 'ciclomotor', color: '#d4a017', en: ['portalIaia', 8, -3], rumbo: 0, mover: true },

    // 2. Del casco al muro de las vías.
    { tipo: 'ir', a: MURO, radio: 22, objetivo: 'Cruza hasta el muro de las vías (hay un ciclomotor en el portal). Los del silbido vigilan desde su solar' },

    // 3. (Control) Nome cuenta sus botes.
    { tipo: 'control', id: 'c3', en: [-284, 548], rumbo: 90 },
    { tipo: 'actor', id: 'nome', en: MURO, rumbo: 90 },
    { tipo: 'actor', id: 'chaval', en: [-300, 530], rumbo: 0 },
    { tipo: 'actor', id: 'smau', en: ANDEN, rumbo: -90 },
    { tipo: 'mirar', a: ANDEN, segundos: 2.5, texto: 'En el andén, de lejos: SMAU.' },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'SMAU te saluda desde el andén con el micro dorado, señala a Nome a una patrulla y se va de paquete en una scooter.' },
      { quien: 'nome', texto: "Quaranta, quaranta-un... No em parlis, que la Ramona és el quaranta-dos.", trad: 'Cuarenta, cuarenta y uno... No me hables, que la Ramona es el cuarenta y dos.' },
      { quien: null, texto: 'No se moverá hasta acabar de contar. Ni aunque arda la estación.' },
    ] },
    { tipo: 'quitar', actor: 'smau' },
    { etiqueta: 'contar', tipo: 'vigilar', id: 'chaval', objeto: 'actor', ronda: [[-300, 530], [-270, 526], [-300, 530]], v: 1.1, alcance: 12, angulo: 75 },
    { tipo: 'usar', en: [-312, 548], radio: 3.2, aPie: true, boton: 'Tirar una piedra', objetivo: 'Distrae al chaval sin que te vea (1 de 2): una piedra contra el vagón',
      eventos: { visto: { de: 'chaval', vars: { recontar: true }, ir_a: 'recuento' } } },
    { tipo: 'usar', en: [-262, 544], radio: 3.2, aPie: true, boton: 'Silbar', objetivo: 'Distrae al chaval sin que te vea (2 de 2): silba como ellos, desde el otro lado',
      eventos: { visto: { de: 'chaval', vars: { recontar: true }, ir_a: 'recuento' } } },
    { tipo: 'salto', a: 'contado' },
    { etiqueta: 'recuento', tipo: 'decir', ir_a: 'contar', lineas: [
      { quien: null, texto: 'El chaval te ve y pega un silbido. Nome se queda con un bote en el aire.' },
      { quien: 'nome', texto: 'Dotze pots... tretze... espera, que torno a començar.', trad: 'Doce botes... trece... espera, que vuelvo a empezar.' },
    ] },
    { etiqueta: 'contado', tipo: 'quitar', vigilante: 'chaval', actor: 'chaval' },
    { tipo: 'decir', lineas: [{ quien: 'nome', texto: 'Quaranta-dos pots. Si en falta un, tornem.', trad: 'Cuarenta y dos botes. Si falta uno, volvemos.' }] },

    // 4. (Control) Salida a pie: Nome no pisa rayas ni juntas.
    { tipo: 'control', id: 'c4', en: [-284, 548], rumbo: -60 },
    { tipo: 'elegir', titulo: 'Dos maneras', pregunta: 'La patrulla ya dobla la esquina de la estación.', opciones: [
      { texto: 'Por los portales que marcó la Iaia', nota: 'Encaje: las vecinas entretienen a la patrulla con una multa antigua', vars: { manera: 'encaje' } },
      { texto: 'Abrir paso con botes de humo', nota: 'Ruido: Nome protesta por cada bote gastado (tienen nombre)', vars: { manera: 'ruido' } },
    ] },
    { tipo: 'ayuda', texto: 'Nome no pisa rayas ni juntas: calles de tierra, losas grandes y tejados bajos.', segundos: 7 },
    { tipo: 'actor', id: 'nome', en: MURO, rumbo: -60, anda: { ruta: SUELO, v: 2.6 } },
    { tipo: 'decir', bloquea: false, lineas: [{ quien: 'nome', texto: 'Per allà no hi puc anar. Hi ha ratlles.', trad: 'Por ahí no puedo ir. Hay rayas.' }] },
    { tipo: 'ir', a: SUELO[0], radio: 5, aPie: true, objetivo: 'Guía a Nome (1 de 3): por el camino de tierra' },
    { tipo: 'ir', a: SUELO[1], radio: 5, aPie: true, objetivo: 'Guía a Nome (2 de 3): por las losas grandes' },
    { tipo: 'decir', si: RUIDO, bloquea: false, lineas: [{ quien: 'nome', texto: 'Aquest era el Ramon! El Ramon no es gasta!', trad: '¡Ese era el Ramon! ¡El Ramon no se gasta!' }] },
    { tipo: 'ir', a: SUELO[2], radio: 5, aPie: true, objetivo: 'Guía a Nome (3 de 3): por el tejado bajo del cobertizo' },

    // 5. (Control) Las 17:00: el bocadillo.
    { tipo: 'control', id: 'c5', en: SUELO[2], rumbo: -60 },
    { tipo: 'actor', id: 'nome', en: ESQUINA, rumbo: 90 },
    { tipo: 'actor', id: 'chaval2', en: [-208, 480], rumbo: 200 },
    { tipo: 'ir', a: ESQUINA, radio: 5, aPie: true, objetivo: 'Nome se ha parado en la esquina' },
    { tipo: 'decir', lineas: [
      { quien: 'nome', texto: "Les cinc són les cinc. Que s'esperin els dolents.", trad: 'Las cinco son las cinco. Que esperen los malos.' },
      { quien: null, texto: 'Se sienta a comer su bocadillo. Los del silbido llegan a la esquina.' },
    ] },
    { tipo: 'elegir', si: ENCAJE, titulo: 'Labia', quien: 'chaval2', pregunta: '¿Y el rarito qué? ¿Se nos ha sentado?', opciones: [
      { texto: '«Merienda. Tócale el bocadillo delante de las del coixí y esta noche lo sabe tu madre.»', ir_a: 'carrera' },
      { texto: '«Nada, nada, tete, ya nos íbamos…»', ir_a: 'detenido' },
    ] },
    { tipo: 'esperar', si: RUIDO, segundos: 20, objetivo: 'Defiende la esquina con humo hasta que se acabe el bocadillo (20 s)' },
    { tipo: 'efecto', si: RUIDO, hacer: [['radioPatio', { distrito: 'D1', delta: 8 }]] },
    { tipo: 'salto', a: 'carrera' },
    { etiqueta: 'detenido', tipo: 'fallo', texto: 'Dudas. Uno silba, llega la patrulla y se llevan a Nome con el bocadillo a medias.' },
    { etiqueta: 'carrera', tipo: 'quitar', actor: 'chaval2' },
    { tipo: 'actor', id: 'agente', en: [-250, 500], rumbo: -45 },
    { tipo: 'huir', de: 'agente', objeto: 'actor', objetivo: 'Carrera al refugio: pierde a la patrulla', campanas: 1, v: 5, radio: 1.5,
      perder: { distancia: 55, lejos: 30, segundos: 6 }, atrapado: { fallo: 'Os alcanzan. A Nome se lo llevan contando los escalones del furgón.' } },
    { tipo: 'quitar', actores: ['agente', 'nome'], vehiculo: 'ciclomotor' },
    { tipo: 'viaje', a: ['lemuria', 8, 4], texto: 'El último refugio de la ruta es Lemuria.', hacer: [['hora', { minutos: 30 }]] },

    // 6. (Control) La carpeta: la libreta entera, fotografiada.
    { tipo: 'control', id: 'c6', en: ['lemuria', 8, 4], rumbo: 180 },
    { tipo: 'actor', id: 'nome', en: ['lemuria', 6, 6], rumbo: 0 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'A los que esperaban a Nome se les ha caído una carpeta del club: la libreta entera, fotografiada. Llevan meses leyéndola.' },
    ] },
    { tipo: 'elegir', titulo: 'La libreta', pregunta: 'Las fotos existen. La libreta la tienes tú.', opciones: [
      { texto: 'Reescribir los versos comprometidos', nota: 'Gasta la Tinta. Las fotos quedan en papel mojado: una carta en el juicio', vars: { libreta: 'reescrita' },
        hacer: [['historia', { libreta: 'reescrita' }], ['bandera', { clave: 'libreta.reescrita' }], ['tinta', { valor: 0 }]] },
      { texto: 'Guardarla tal cual', nota: 'Sin carta. Pero te sabes cada verso que SMAU te ha robado', vars: { libreta: 'tal_cual' }, hacer: [['historia', { libreta: 'tal_cual' }]] },
    ] },
    { tipo: 'efecto', si: ENCAJE, hacer: [['radioPatio', { distrito: 'D1', delta: -5 }]] },
    { tipo: 'efecto', hacer: [['control', { distrito: 'D1', banda: 'clan', delta: 10 }], ['investigacion', { delta: 5 }], ['bandera', { clave: 'contrarrumor.gratis' }], ['bandera', { clave: 'nome.a_salvo' }]] },
    { tipo: 'quitar', actores: ['nome', 'iaia'] },
  ],
  medallas: [
    { id: 'deUnaVez', texto: 'Que Nome no tenga que empezar a contar de nuevo', si: { no: { var: 'recontar' } } },
    { id: 'vecinas', texto: 'Sacarle por los portales de la Iaia, sin un bote de humo', si: ENCAJE },
  ],
  recompensa: {
    texto: ['Nome, a salvo y disponible para el golpe', 'Un contrarrumor gratis', 'Control del Clan en el casco: +10'],
  },
};
