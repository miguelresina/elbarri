// III-9 · El juicio, y las tres puertas (misiones/acto-3.md, «III-9» y «Finales»; 00-campana.md, «Finales»).
// Del guion: «Con la venia.» / «Llevo seis años queriendo decirlo.», «Un chivato solo no condena a nadie.
// Vamos a dejarlo solo.», «Señoría, eso es una canción. Si rimar fuera declarar, aquí faltarían banquillos.»,
// «Señoría, a mí me obligaron. Era mi primo. Bueno, no es mi primo.», «He hecho cosas. Esas que cuenta él,
// contadas así, no.», «¡yo dormí en el calabozo por ti!», «Tengo tres discográficas en la otra línea.»,
// «¿Tienes?». Todo lo demás (preguntas de la fiscal, respuestas, sala de visitas, textos de las puertas)
// es RELLENO A REVISAR POR EL AUTOR.
//
// LA SENTENCIA sale de los contadores de campaña, sin reintento (acto-3.md, «Fallo y reintento»):
//   cartas = encargos de «La Plaza Azul» (misiones.cadenas.plazaAzul, 0-4)
//          + el papel de II-6 (bandera carta.papelSellado) + la prueba, si se entrega (historia.prueba)
//          + la libreta reescrita (bandera libreta.reescrita)
//          − 1 si la libreta quedó cantada (historia.libreta = 'cantada') − 1 si se contesta a SMAU (ruido)
//   absuelto con 4 cartas, o con 3 si Investigación ≤ 40. Deja la bandera `sentencia` ('absolucion' | 'condena'),
//   que es la que lee la variante de la cinemática `iii9-el-juicio`.
// LOS FINALES: `historia.final` ('triunfar' | 'reinar' | 'quemarlo-todo') y la bandera `banda` (remate de la
//   cinemática `finales`: la banda con más respeto; con empate o ninguna, 'clan').
//   Triunfar: absuelto · III-5 hecha · libreta sin cantar · negocio cerrado.
//   Reinar: control del Clan en D1 ≥ 60 y en D4 ≥ 50.   Quemarlo todo: siempre.
//
// SIMPLIFICADO:
// - Las cartas se cuentan con el objeto de inventario `cartaJuicio` (las condiciones del motor no suman);
//   se vacía al dictar sentencia.
// - PROVISIONAL: la cadena «La Plaza Azul» aún no está programada. Para que la absolución (y Triunfar) se
//   puedan alcanzar hoy, la «última ocasión» del paso 1 deja hacer en el casco, como cuatro recados cortos,
//   los encargos que falten (testigo, grabación, recibo, coartada). Cuando exista la cadena, se quita el
//   bloque RECADOS y queda solo el aviso.
// - El juzgado no existe en el mapa: el tren es un fundido y la vista se juega con elecciones; después la
//   cinemática `iii9-el-juicio` enseña la vista entera con la sentencia que toque (repite lo jugado).
// - «Marcar contradicciones» y «Labia con freno» son elecciones; equivocarse repite ese turno (y quita medalla).
//   No está la contradicción extra de SF-4. La última palabra no gasta Tinta.
// - La bici vuelve con la bandera `bici` = 'trejo': aparece donde la pone `lugares.js` (Lemuria), no en el banco.
// - Las puertas: tras la sentencia el jugador queda libre con la misión abierta; cada puerta es un sitio con
//   botón (a pie). «Mantener el botón» es pulsar y confirmar. No hay ranura de guardado aparte: el punto de
//   control «puertas» hace ese papel (si se dice que no al confirmar, se sigue libre).
// - Los epílogos jugables (bolo, cobros, pintar el muro) no se juegan: los cuenta la cinemática `finales`.
// - Negocio cerrado: condición `{ negocio: 'cerrado' }` y acción `cerrarNegocio` del motor. La condena y Quemarlo
//   todo lo cierran solos. PROVISIONAL: para que Triunfar no dependa de que el dealing deje vaciar zulos y despedir
//   corredores uno a uno, si solo falta eso aparece un cuarto sitio, el zulo de Lemuria, con «Cerrar el negocio».
const NEGOCIO_CERRADO = { negocio: 'cerrado' };

const CARTAS = 'jugador.inventario.cartaJuicio';
const CADENA = 'misiones.cadenas.plazaAzul';
const masCarta = (si, extra = {}) => ({ tipo: 'efecto', si, hacer: [['objeto', { id: 'cartaJuicio', delta: 1 }]], ...extra });
const menosCarta = si => ({ tipo: 'efecto', si: [si, { partida: CARTAS, min: 1 }], hacer: [['objeto', { id: 'cartaJuicio', delta: -1 }]] });
const vaciarCartas = () => Array.from({ length: 10 }, () => ({ tipo: 'efecto', si: { partida: CARTAS, min: 1 }, hacer: [['objeto', { id: 'cartaJuicio', delta: -1 }]] }));

const ABSUELTO_POR_CARTAS = { alguna: [{ partida: CARTAS, min: 4 }, [{ partida: CARTAS, min: 3 }, { partida: 'investigacion.valor', max: 40 }]] };
const ABSUELTO = { bandera: 'sentencia', es: 'absolucion' }, CONDENA = { bandera: 'sentencia', es: 'condena' };
const CANTADA = { partida: 'historia.libreta', es: 'cantada' }, REESCRITA = { bandera: 'libreta.reescrita' };
const TIENE_PRUEBA = { partida: 'historia.prueba' };

const CASI_TRIUNFAR = [ABSUELTO, { mision: 'III-5', es: 'completada' }, { no: CANTADA }];
export const TRIUNFAR = [...CASI_TRIUNFAR, NEGOCIO_CERRADO];
export const REINAR = [{ partida: 'control.D1.clan', min: 60 }, { partida: 'control.D4.clan', min: 50 }];

// Los cuatro encargos de la cadena, en su orden, y dónde se hace cada recado provisional.
const ENCARGOS = [
  { n: 1, carta: 'el testigo', en: ['portalIaia', 3, 0], boton: 'Pedir', objetivo: 'Recado (testigo): pídele a una vecina del portal de la Iaia que declare',
    linea: { quien: null, texto: 'La del segundo declara: «Jo no he vist res». Y luego lo cuenta todo, con horas.' } },
  { n: 2, carta: 'la grabación', en: ['mirador', -4, -3], boton: 'Coger', objetivo: 'Recado (grabación): Nome ha dejado una cinta numerada en el mirador',
    linea: { quien: null, texto: 'Cinta 114. La voz de SMAU, de fondo, repartiendo lo de sus hermanos.' } },
  { n: 3, carta: 'el recibo', en: ['cultura', 0, -6], boton: 'Pedir', objetivo: 'Recado (recibo): el del bolo en la Casa de Cultura',
    linea: { quien: null, texto: 'Un recibo con sello: esa noche Trejo cobró por cantar, no por vender.' } },
  { n: 4, carta: 'la coartada', en: ['banco', 3, 2], boton: 'Hablar', objetivo: 'Recado (coartada): Brian, en el banco de la plaza',
    linea: { quien: 'brian', texto: 'Estuvo aquí. Conmigo y con el perro. Y el perro no miente.' } },
];
const faltaEncargo = n => ({ no: { partida: CADENA, min: n } });

// La banda de más confianza (respeto.bandas, 0-5): la que supera a las otras dos; si no, el Clan.
const BANDAS = ['nave', 'silbido', 'pelaos'];
const bandaDeConfianza = () => [
  { tipo: 'efecto', hacer: [['bandera', { clave: 'banda', valor: 'clan' }]] },
  ...BANDAS.flatMap(b => [5, 4, 3, 2, 1].map(n => ({
    tipo: 'efecto',
    si: [{ partida: `respeto.bandas.${b}`, min: n }, ...BANDAS.filter(o => o !== b).map(o => ({ no: { partida: `respeto.bandas.${o}`, min: n } }))],
    hacer: [['bandera', { clave: 'banda', valor: b }]],
  }))),
];

const ANDEN = [-310, 617];
const TRONO = ['club', 14, -30], PUERTA = ['club', -8, -30];

// Una pregunta con respuesta buena: la mala repite el turno.
const turno = (etiqueta, cab, buena, malas, alFallar) => [
  { etiqueta, tipo: 'elegir', ...cab, opciones: [
    { texto: buena, ir_a: etiqueta + '-ok' },
    ...malas.map(t => ({ texto: t, vars: alFallar, ir_a: etiqueta + '-mal' })),
  ] },
  { etiqueta: etiqueta + '-mal', tipo: 'decir', ir_a: etiqueta, lineas: [{ quien: null, texto: 'Big S te pisa el pie por debajo de la mesa. La jueza repite el turno.' }] },
  { etiqueta: etiqueta + '-ok', tipo: 'efecto' },
];

export default {
  id: 'III-9',
  titulo: 'El juicio',
  inicio: { en: ['estudio', 0, -1], radio: 9, texto: 'Ha llegado la citación. Big S te espera en La Plaza Azul (cuando entres al juzgado ya no podrás ayudarle más)',
    espera: { quien: 'bigs', en: ['estudio', 2.2, 1.4], rumbo: 200 } },
  actores: {
    bigs: {}, smau: {}, iaia: {}, brian: {}, kcho: { como: 'chaval', nombre: 'Kcho', color: '#2c2c34' },
    fiscal: { como: 'vecina', nombre: 'La fiscal', color: '#2d2d3a' },
    jueza: { como: 'vecina', nombre: 'La jueza', color: '#1c1c22' },
  },
  pasos: [
    // 1. (Control) Las cartas sobre la mesa.
    { tipo: 'control', id: 'c1', en: ['estudio', 0, -1], rumbo: 90 },
    { tipo: 'actor', id: 'bigs', en: ['estudio', 2.2, 1.4], rumbo: 200 },
    ...vaciarCartas(),
    ...[1, 2, 3, 4].map(n => masCarta({ partida: CADENA, min: n })),
    masCarta({ bandera: 'carta.papelSellado' }),
    { tipo: 'hablar', con: 'bigs', objetivo: 'Habla con Big S: lo que hay para el juicio', lineas: [
      { quien: null, texto: 'La declaración de SMAU sienta a Trejo en el banquillo. Big S, que juró la semana pasada, extiende sobre la mesa de mezclas lo que tiene.' },
      { quien: 'bigs', texto: 'Un chivato solo no condena a nadie. Vamos a dejarlo solo.' },
      { quien: null, texto: 'Carta: el testigo.', si: { partida: CADENA, min: 1 } },
      { quien: null, texto: 'Carta: la grabación (la cinta de Nome).', si: { partida: CADENA, min: 2 } },
      { quien: null, texto: 'Carta: el recibo.', si: { partida: CADENA, min: 3 } },
      { quien: null, texto: 'Carta: la coartada.', si: { partida: CADENA, min: 4 } },
      { quien: null, texto: 'Carta: el papel que paró el desalojo de Lemuria.', si: { bandera: 'carta.papelSellado' } },
      { quien: null, texto: 'La libreta está reescrita: las fotos de la acusación ya no coinciden con ella.', si: REESCRITA },
      { quien: null, texto: 'La libreta quedó cantada en el club: esa va para la acusación.', si: CANTADA },
      { quien: 'bigs', texto: 'Con cuatro, sales. Con tres, depende de lo gordo que venga tu expediente.' },
    ] },
    // La prueba: entregarla o guardarla.
    { tipo: 'elegir', si: TIENE_PRUEBA, titulo: 'El móvil de Melavo', quien: 'bigs', pregunta: '¿Eso es lo que creo que es?', opciones: [
      { texto: 'Entregárselo a Big S', nota: 'Una carta; a Melavo lo detienen hoy mismo, en la puerta del juzgado', vars: { pruebaEntregada: true }, hacer: [['bandera', { clave: 'prueba.entregada' }], ['objeto', { id: 'cartaJuicio', delta: 1 }]] },
      { texto: 'Guardárselo', nota: 'Sin carta; Melavo aguanta unas semanas más en la calle' },
    ] },
    // RECADOS (provisional): la última ocasión de hacer los encargos que falten.
    { tipo: 'elegir', si: faltaEncargo(4), titulo: 'Última ocasión', quien: 'bigs', pregunta: 'Me faltan papeles. En cuanto crucemos esa puerta, lo que no esté en el maletín no existe.', opciones: [
      { texto: 'Hacer ahora los recados que faltan', nota: 'Por el casco, a pie o como quieras' },
      { texto: 'Entrar con lo que hay', ir_a: 'tren' },
    ] },
    ...ENCARGOS.flatMap(x => [
      { tipo: 'usar', si: faltaEncargo(x.n), en: x.en, radio: 4, aPie: true, boton: x.boton, objetivo: x.objetivo, lineas: [x.linea, { quien: null, texto: `Carta: ${x.carta}.` }] },
      masCarta(faltaEncargo(x.n)),
    ]),
    { tipo: 'hablar', si: faltaEncargo(4), con: 'bigs', objetivo: 'Vuelve al estudio con lo que has reunido', lineas: [
      { quien: 'bigs', texto: 'Como abogado, esto ya es un maletín. Como productor, vamos tarde: andando.' },
    ] },

    // 2. Tren al juzgado. Ensayo: cuándo hablar y cuándo callar.
    { etiqueta: 'tren', tipo: 'viaje', a: ANDEN, texto: 'Tren al juzgado. Big S, con una toga prestada que le viene corta, y el maletín en las rodillas.', hacer: [['hora', { minutos: 50 }]] },
    { tipo: 'quitar', actor: 'bigs' },
    { tipo: 'elegir', titulo: 'Ensayo en el vagón', quien: 'bigs', pregunta: 'Ensayo. Yo soy la fiscal: «¿Conoce usted al testigo?»', opciones: [
      { texto: '«Sí.»', nota: 'Y nada más' },
      { texto: '«Uy, si yo le contara, señoría…»', nota: 'Adorno', vars: { ensayoAdorno: true } },
    ] },
    { tipo: 'decir', lineas: [
      { quien: 'bigs', texto: 'No declares nada. Nada es nada. Y «sí» ya era mucho.', si: { var: 'ensayoAdorno' } },
      { quien: 'bigs', texto: 'Eso. Así. Corto. Que parezca que te aburres.', si: { no: { var: 'ensayoAdorno' } } },
    ] },

    // 3. (Control) Declara SMAU, con sus tres caretas.
    { tipo: 'control', id: 'c3', en: ANDEN, rumbo: 0 },
    { tipo: 'titulo', texto: 'Sala de vistas', sub: 'Declara el testigo protegido', segundos: 3 },
    { tipo: 'decir', lineas: [
      { quien: 'bigs', texto: 'Con la venia.' },
      { quien: 'bigs', texto: 'Llevo seis años queriendo decirlo.' },
      { quien: null, texto: 'Entra SMAU, custodiado, con la gorra en la mano. La Iaia, entre el público, deja los bolillos en la falda.' },
      { quien: 'smau', texto: 'Señoría, a mí me obligaron. Era mi primo. Bueno, no es mi primo.' },
    ] },
    { tipo: 'elegir', titulo: 'Dos maneras', pregunta: 'SMAU te mira desde el estrado y sonríe.', opciones: [
      { texto: 'Callar, mirar y dejar que Big S le haga hablar', nota: 'Encaje', vars: { manera: 'encaje' } },
      { texto: 'Contestarle desde el banquillo', nota: 'Ruido: el pueblo lo celebra, la sala te llama la atención y hace falta una carta más', vars: { manera: 'ruido' } },
    ] },
    menosCarta({ var: 'manera', es: 'ruido' }),
    { tipo: 'decir', si: { var: 'manera', es: 'ruido' }, lineas: [
      { quien: 'trejo', texto: '¡Tú no has pisado un calabozo en tu vida, chato!' },
      { quien: 'jueza', texto: 'Letrado, controle a su cliente o lo controlo yo.' },
    ] },
    // Careta 1: colega.
    { tipo: 'decir', lineas: [{ quien: 'smau', texto: 'Yo a Trejo le quiero como a un hermano, señoría, te lo juro por mi madre. Por eso le guardaba yo las cosas. Para que no se perdieran.' }] },
    ...turno('careta1', { titulo: 'Marca la contradicción · el colega', pregunta: '«Le guardaba yo las cosas.»' },
      'El paquete lo guardó Trejo, y se lo pidió él', ['Que lleva gorra dentro de la sala', 'Que no son hermanos'], { caretaFallada: true }),
    { tipo: 'decir', lineas: [{ quien: 'bigs', texto: 'Señoría: el testigo pidió el favor, el testigo recogió el paquete y el testigo cobró la deuda. Lo único que guardó fue silencio.' }] },
    // Careta 2: víctima.
    { tipo: 'decir', lineas: [{ quien: 'smau', texto: '¡Yo dormí en el calabozo por él! ¡Una noche entera! ¡Sin manta!' }] },
    ...turno('careta2', { titulo: 'Marca la contradicción · la víctima', pregunta: '«Dormí en el calabozo por él.»' },
      'Ni lo pisó: lo dijo el municipal por el megáfono, delante de todo el pueblo', ['Que en el calabozo sí hay mantas', 'Que fueron dos noches'], { caretaFallada: true }),
    { tipo: 'decir', lineas: [{ quien: null, texto: 'La Iaia levanta el móvil desde el público: lo grabó todo. La fiscal mira al techo.' }] },
    // Careta 3: fantasma.
    { tipo: 'decir', lineas: [{ quien: 'smau', texto: 'Además, yo ya no estoy en eso. Tengo tres discográficas en la otra línea.' }] },
    ...turno('careta3', { titulo: 'Marca la contradicción · el fantasma', pregunta: '«Tres discográficas.»' },
      'La única que existe la llamó él, para avisar de que Trejo «no venía limpio»', ['Que son cuatro', 'Que no tiene otra línea'], { caretaFallada: true }),
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'SMAU, liado, busca a quién más echar. Para rebajarse lo suyo, canta también a los de la nave.' },
      { quien: 'smau', texto: '¡Yo os lo cuento todo, pero a mí no me encierren!' },
      { quien: null, texto: 'Esa misma mañana detienen al capataz en el bar de carretera y precintan la grúa. La deuda la fabricó SMAU y la borra SMAU: no queda quien la cobre.' },
      { quien: null, texto: 'En la puerta del juzgado, dos agentes esperan a Jony Melavo con su propio móvil en una bolsa de pruebas.', si: { var: 'pruebaEntregada' } },
    ] },
    { tipo: 'efecto', hacer: [['deudaNave', { delta: -100000 }], ['historia', { deuda: { proximoVencimiento: null } }], ['bandera', { clave: 'deuda.borrada' }], ['bandera', { clave: 'capataz.detenido' }], ['bandera', { clave: 'bici', valor: 'trejo' }]] },
    { tipo: 'efecto', si: { var: 'pruebaEntregada' }, hacer: [['bandera', { clave: 'melavo.detenido' }]] },

    // 4. (Control) Declara Trejo. Labia con freno.
    { tipo: 'control', id: 'c4', en: ANDEN, rumbo: 0 },
    ...turno('trejo1', { titulo: 'Labia con freno', quien: 'fiscal', pregunta: '¿Vendía usted en el banco de la plaza?' },
      '«He estado en ese banco. Mucho. Escribiendo.»', ['«¿Yo? Yo en ese banco he hecho hasta de alcalde, señoría, pregunte, pregunte…»'], { adorno: true }),
    ...turno('trejo2', { titulo: 'Labia con freno', quien: 'fiscal', pregunta: '¿Y la casa de las viñas? ¿Un almacén?' },
      '«Una casa. Hay un papel del juzgado que dice quién entraba.»', ['«Almacén, almacén… lo que se dice almacén… a ver, botes había, y un tractor, y…»'], { adorno: true }),
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'La fiscal proyecta las fotos de la libreta, página a página, como una confesión.' },
      { quien: 'bigs', texto: 'Señoría, eso es una canción. Si rimar fuera declarar, aquí faltarían banquillos.' },
      { quien: null, texto: 'Big S abre la libreta de verdad junto a la pantalla: los versos no coinciden. Una carta más.', si: REESCRITA },
      { quien: null, texto: 'Las fotos y la libreta dicen lo mismo. Big S solo puede defender que son canciones, no declaraciones.', si: [{ no: REESCRITA }, { no: CANTADA }] },
      { quien: null, texto: 'La fiscal pone el vídeo del club: los nombres, dichos por el micro, delante de todos. Esa es para la acusación.', si: CANTADA },
    ] },
    masCarta(REESCRITA),
    menosCarta(CANTADA),

    // 5. (Control) Última palabra. Sentencia.
    { tipo: 'control', id: 'c5', en: ANDEN, rumbo: 0 },
    { tipo: 'elegir', titulo: 'Última palabra', quien: 'jueza', pregunta: '¿Tiene el acusado algo que añadir?', opciones: [
      { texto: '«He hecho cosas. Esas que cuenta él, contadas así, no.»', nota: 'Sin rima' },
      { texto: '«Señoría, si me deja el micro, se lo explico en dieciséis barras.»', nota: 'Con rima', vars: { adorno: true } },
    ] },
    { tipo: 'efecto', si: ABSUELTO_POR_CARTAS, hacer: [['bandera', { clave: 'sentencia', valor: 'absolucion' }]] },
    { tipo: 'efecto', si: { no: ABSUELTO_POR_CARTAS }, hacer: [['bandera', { clave: 'sentencia', valor: 'condena' }]] },
    ...vaciarCartas(),
    { tipo: 'cine', escena: 'iii9-el-juicio', n: 9, despues: { en: ['banco', 2, -2], rumbo: 0 }, si_falta: { lineas: [
      { quien: 'trejo', texto: 'He hecho cosas. Esas que cuenta él, contadas así, no.' },
      { quien: null, texto: 'Visto para sentencia.' },
      { quien: null, texto: 'Absuelto.', si: ABSUELTO },
      { quien: null, texto: 'Condenado.', si: CONDENA },
    ] } },
    { tipo: 'efecto', si: ABSUELTO, hacer: [['investigacion', { delta: -100 }], ['radioPatio', { distrito: 'D1', delta: -20 }]] },

    // Si hubo condena: un minuto en la sala de visitas y «tiempo después».
    { tipo: 'efecto', si: CONDENA, hacer: [['control', { distrito: 'D1', banda: 'clan', delta: -10 }], ['control', { distrito: 'D4', banda: 'clan', delta: -10 }], ['cerrarNegocio', {}], ['bandera', { clave: 'negocio.perdido' }]] },
    { tipo: 'titulo', si: CONDENA, texto: 'Sala de visitas', sub: 'Un minuto', segundos: 3 },
    { tipo: 'decir', si: CONDENA, lineas: [
      { quien: null, texto: 'Al otro lado del cristal, la Iaia. Ha traído los bolillos; no le han dejado pasar las agujas.' },
      { quien: 'iaia', texto: 'Menja, fill meu. Que aquí dins no saben fer res amb oli.', trad: 'Come, hijo mío. Que aquí dentro no saben hacer nada con aceite.' },
      { quien: null, texto: 'Una postal de Kcho, con matasellos de lejos: «Aquí suena bien, bro. Te guardo un compás.»' },
    ] },
    { tipo: 'esperar', segundos: 0.45 },   // respiro: el toque que cierra el bocadillo no debe caer sobre una opción
    { tipo: 'elegir', si: CONDENA, titulo: 'Tres líneas', pregunta: 'En el reverso de la postal, Trejo escribe:', opciones: [
      { texto: '«Me quitaron el pueblo, no la letra.»' },
      { texto: '«Cuento los días como Nome cuenta los botes.»' },
      { texto: '«Guárdame el banco, iaia.»' },
    ] },
    { tipo: 'titulo', si: CONDENA, texto: 'Tiempo después', sub: 'El género y los corredores se perdieron por el camino. El tren ya salió.', segundos: 4.5 },
    { tipo: 'efecto', si: CONDENA, hacer: [['hora', { minutos: 1440 * 200 }]] },
    { tipo: 'viaje', si: CONDENA, a: ['banco', 2, -2], texto: 'Trejo sale. El banco de la plaza sigue en su sitio.' },

    // 6. (Control) Las tres puertas: el jugador queda libre.
    { tipo: 'control', id: 'puertas', en: ['banco', 2, -2], rumbo: 0, antesDeDecision: true },   // crea la ranura «Antes de la última decisión» (directora)
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Sin municipal, sin deuda y con SMAU cantando en otra parte, queda una cosa por decidir. Ninguna puerta es la buena.' },
      { quien: null, texto: 'La bici ha vuelto: alguien de la nave la ha dejado en Lemuria, con las ruedas hinchadas.' },
    ] },
    { tipo: 'decir', lineas: [
      { quien: null, si: TRIUNFAR, texto: 'TRIUNFAR · abierta. Andén de la estación: firmar la oferta.' },
      { quien: null, si: [CASI_TRIUNFAR, { negocio: 'abierto' }], texto: 'TRIUNFAR · casi. Solo falta cerrar el negocio: ni género, ni corredores, ni cultivos. Se puede hacer de una vez en el zulo de Lemuria.' },
      { quien: null, si: { no: CASI_TRIUNFAR }, texto: 'TRIUNFAR · cerrada. Pide: absuelto, la oferta de Kcho (III-5), la libreta sin cantar y el negocio cerrado.' },
      { quien: null, si: REINAR, texto: 'REINAR · abierta. El club de la nacional: sentarse en el trono.' },
      { quien: null, si: { no: REINAR }, texto: 'REINAR · cerrada. Pide control del Clan: 60 en el casco (D1) y 50 en la Nacional (D4). Pinta, defiende y vuelve.' },
      { quien: null, texto: 'QUEMARLO TODO · siempre abierta. La puerta del club, con la traca.' },
    ] },
    { tipo: 'mensaje', de: null, texto: 'Tres puertas: el andén, el trono del club y la puerta del club. Sin prisa.' },
    { tipo: 'ayuda', texto: 'Las puertas salen en el minimapa. Ve a pie y pulsa. Sin prisa.', segundos: 9 },
    { etiqueta: 'libre', tipo: 'esperar', segundos: 0.7, objetivo: 'La última decisión: el andén (Triunfar), el trono del club (Reinar) o la puerta del club (Quemarlo todo)' },
    { tipo: 'salto', si: { var: 'extra:triunfar' }, a: 'puertaTriunfar' },
    { tipo: 'salto', si: { var: 'extra:reinar' }, a: 'puertaReinar' },
    { tipo: 'salto', si: { var: 'extra:quemar' }, a: 'puertaQuemar' },
    { tipo: 'salto', a: 'libre' },

    // Final A · Triunfar.
    { etiqueta: 'puertaTriunfar', tipo: 'elegir', titulo: 'Triunfar', pregunta: 'El andén, con la mochila. La Iaia espera detrás, sin decir nada. No hay vuelta atrás.', opciones: [
      { texto: 'Vaciar la mochila y firmar', nota: 'Trejo se va con la música' },
      { texto: 'Todavía no', vars: { 'extra:triunfar': false }, ir_a: 'libre' },
    ] },
    { tipo: 'actor', id: 'iaia', en: [-306, 612], rumbo: 120 },
    { tipo: 'actor', id: 'kcho', en: [-314, 620], rumbo: -60 },
    { tipo: 'usar', en: [-312, 614], radio: 4, aPie: true, boton: 'Vaciar', objetivo: 'Vacía la mochila en la papelera del andén', lineas: [
      { quien: null, texto: 'El móvil de los clientes y las llaves de los zulos. Suenan al caer.' },
    ] },
    { tipo: 'usar', con: 'kcho', radio: 3.2, boton: 'Firmar', objetivo: 'Firma la oferta, con Kcho', lineas: [
      { quien: 'kcho', texto: 'Todo se te pegaba. Mira tú: te has despegado.' },
    ] },
    { tipo: 'efecto', hacer: [['historia', { final: 'triunfar' }]], ir_a: 'epilogo' },

    // Final B · Reinar.
    { etiqueta: 'puertaReinar', tipo: 'elegir', titulo: 'Reinar', pregunta: 'El club vacío. La tarima, el trono de sillas de bar. No hay vuelta atrás.', opciones: [
      { texto: 'Dejar la oferta, cerrar la libreta y sentarse', nota: 'Trejo se queda el pueblo' },
      { texto: 'Todavía no', vars: { 'extra:reinar': false }, ir_a: 'libre' },
    ] },
    { tipo: 'usar', en: ['club', 17, -32], radio: 4, aPie: true, boton: 'Dejar', objetivo: 'Deja la oferta sobre la tarima' },
    { tipo: 'usar', en: ['club', 20, -29], radio: 4, aPie: true, boton: 'Cerrar', objetivo: 'Cierra la libreta en el cajón', lineas: [
      { quien: null, texto: 'El cajón cierra mal. La libreta, dentro, no hace ruido.' },
    ] },
    { tipo: 'usar', en: TRONO, radio: 4, aPie: true, boton: 'Sentarse', objetivo: 'Siéntate en el trono' },
    { tipo: 'efecto', hacer: [['historia', { final: 'reinar' }]], ir_a: 'epilogo' },

    // Final C · Quemarlo todo.
    { etiqueta: 'puertaQuemar', tipo: 'elegir', titulo: 'Quemarlo todo', pregunta: 'El Clan en la puerta del club, con la carretilla de los diables. No hay vuelta atrás.', opciones: [
      { texto: 'Romper la oferta, tirar el género y encender', nota: 'El pueblo, libre; él, sin nada' },
      { texto: 'Todavía no', vars: { 'extra:quemar': false }, ir_a: 'libre' },
    ] },
    { tipo: 'usar', en: PUERTA, radio: 4, aPie: true, boton: 'Romper', objetivo: 'Rompe la oferta', lineas: [
      { quien: null, texto: 'Cuatro trozos, luego ocho; con ellos, las llaves de los zulos y las fotos. La libreta se la queda: es lo único que no arde.' },
    ] },
    { tipo: 'usar', en: ['club', -2, -34], radio: 4, aPie: true, boton: 'Mirar', objetivo: 'Comprueba sala por sala que no hay nadie (1 de 2)' },
    { tipo: 'usar', en: ['club', 4, -28], radio: 4, aPie: true, boton: 'Mirar', objetivo: 'Comprueba sala por sala que no hay nadie (2 de 2)', lineas: [
      { quien: null, texto: 'Nadie. Solo el micro dorado, en el suelo, donde cayó.' },
    ] },
    { tipo: 'usar', en: PUERTA, radio: 4, aPie: true, boton: 'Encender', objetivo: 'Enciende la primera carretilla' },
    { tipo: 'efecto', hacer: [['historia', { final: 'quemarlo-todo' }], ['bandera', { clave: 'club.quemado' }], ['cerrarNegocio', {}], ['bandera', { clave: 'negocio.perdido' }], ['alarma', { campanas: 0 }]] },

    // Epílogo: la cinemática `finales`, con el final elegido y el remate de la banda de confianza.
    { etiqueta: 'epilogo', tipo: 'quitar', actores: ['iaia', 'kcho'] },
    ...bandaDeConfianza(),
    { tipo: 'cine', escena: 'finales', n: 10, despues: { en: ['banco', 2, -2], rumbo: 0 }, si_falta: { lineas: [
      { quien: null, texto: 'Epílogo.' },
      { quien: null, texto: "L'ARBRONX. Ningún final es el bueno." },
    ] } },
    { tipo: 'efecto', hacer: [['bandera', { clave: 'juego.terminado' }]] },
  ],
  extras: [
    { id: 'triunfar', en: ANDEN, radio: 6, boton: 'Triunfar', marca: true, pasos: ['libre'], si: TRIUNFAR },
    { id: 'reinar', en: TRONO, radio: 5, boton: 'Reinar', marca: true, pasos: ['libre'], si: REINAR },
    { id: 'cerrar', en: ['lemuria', -3, 8.6], radio: 5, boton: 'Cerrar el negocio', marca: true, pasos: ['libre'], si: [CASI_TRIUNFAR, { negocio: 'abierto' }],
      hacer: [['cerrarNegocio', {}], ['bandera', { clave: 'negocio.cerrado' }]], ayuda: 'El género, al barranco. Los corredores, despedidos con finiquito. Las plantas, arrancadas. Ya se puede firmar en el andén.' },
    { id: 'quemar', en: PUERTA, radio: 5, boton: 'Quemarlo todo', marca: true, pasos: ['libre'] },
  ],
  medallas: [
    { id: 'caretas', texto: 'Cazar las tres caretas de SMAU a la primera', si: { no: { var: 'caretaFallada' } } },
    { id: 'sinAdorno', texto: 'Absuelto sin adornar una sola respuesta', si: [ABSUELTO, { no: { var: 'adorno' } }] },
  ],
  recompensa: {
    texto: ['La deuda, borrada', 'La bici, de vuelta', 'Fin de la historia'],
  },
};
