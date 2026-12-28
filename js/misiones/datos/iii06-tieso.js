// III-6 · Tieso (misiones/acto-3.md). Festa Major: el gran ridículo de Robocop y la mentira de la Carretillada.
// Del guion: «Yo soy la ley, la ley del Penedès», «El individuo de la cresta procede a comparecer disfrazado de
// abuelo.», «Jo no he vist res. Però ho he gravat tot.», «Durmió en el calabozo por mí, decía. Ni lo pisó.», «Ya no
// hace falta que te lo creas.», «Ja no abraça. Ara ja sabem qui és.» y lo que hace SMAU entre III-6 y III-7
// (smau-acto-3.md). Las frases del megáfono de la sábana están en la cinemática. Lo demás (Nome contando, los
// derechos leídos al gigante y al alcalde, la narración) es RELLENO A REVISAR POR EL AUTOR.
// SIMPLIFICADO:
// - No hay cercavila, gegants ni gente en la calle: son narración (se pone `mundo.evento` = 'festaMajor' mientras
//   dura, por si el mundo lo usa). «Elegir tres sitios» es colgar las tres piezas en tres puntos fijos de la plaza.
// - El mural es el minijuego de pintar de P1, una pasada. Si RC-4 «La lona» está hecha (bandera `rc4.lona`),
//   los pasos 1 y 2 se saltan.
// - La persecución es la de a pie del motor (Robocop sobre raíles), a 1 campana; los disfraces son dos portales
//   con botón y un tercero opcional (el capgròs) para la medalla de las tres confusiones.
// - Llevarlo hasta la sábana es volver a la plaza: ahí ya no puede atraparte. La risa y las tracas no se miden.
// - La cinemática `iii6-tieso` cuenta el paso 6 entero. Los tres avisos de «Lo de SMAU» de después son texto
//   (la nota de voz no suena).
const RUIDO = { var: 'manera', es: 'ruido' }, ENCAJE = { var: 'manera', es: 'encaje' };
const LONA_HECHA = { bandera: 'rc4.lona' }, SIN_LONA = { no: LONA_HECHA };
const FACHADA = ['banco', 10, -6];
const ESPOSADO = { fallo: 'Te agarra. «Procedo a…» Y se esposa él solo a una barandilla. Así no llega a la sábana.' };

export default {
  id: 'III-6',
  titulo: 'Tieso',
  inicio: { en: ['banco', 0, 0], radio: 10, texto: 'Festa Major. Robocop ha anunciado que hoy te detiene delante de las autoridades: Plaça de la Badalota',
    espera: { quien: 'nome', en: ['banco', 3, 2], rumbo: 200 } },
  actores: { nome: {}, yuri: {}, robocop: {}, iaia: {}, smau: {},
    jubilado: { como: 'vecino', figura: 'vecino-mayor', nombre: 'Un jubilado', color: '#8a7a5a' }, alcalde: { como: 'vecino', nombre: 'El alcalde', color: '#3a3a44' } },
  pasos: [
    // 1. (Control) Antes de la cercavila: la lona, el cordel y la sábana.
    { tipo: 'control', id: 'c1', en: ['banco', 0, 0], rumbo: 0 },
    { tipo: 'efecto', hacer: [['mundo', { evento: 'festaMajor' }]] },
    { tipo: 'actor', id: 'nome', en: ['banco', 3, 2], rumbo: 200 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Festa Major, un año justo después de la Carretillada: todo el pueblo en la calle. Robocop persigue a Trejo por envidia: él también rapea, a escondidas, y tiene una maqueta de catorce pistas que no ha oído nadie.' },
      { quien: 'nome', texto: 'Una lona, un cordill i un llençol. Tres coses. Tres està bé.', trad: 'Una lona, un cordel y una sábana. Tres cosas. Tres está bien.' },
      { quien: null, texto: 'La lona ya viene pintada y enrollada de «La lona»: solo queda colgarla.', si: LONA_HECHA },
    ] },
    { tipo: 'usar', si: SIN_LONA, en: FACHADA, radio: 3.6, aPie: true, boton: 'Colgar', objetivo: 'Montaje (1 de 3): la lona enorme, en la fachada de la plaza' },
    { tipo: 'usar', si: SIN_LONA, en: ['banco', 14, 2], radio: 3.6, aPie: true, boton: 'Atar', objetivo: 'Montaje (2 de 3): el cordel' },
    { tipo: 'usar', si: SIN_LONA, en: ['banco', 6, -8], radio: 3.6, aPie: true, boton: 'Tapar', objetivo: 'Montaje (3 de 3): la sábana que la tapa' },

    // 2. Pintar el mural, a escondidas.
    { tipo: 'decir', si: SIN_LONA, lineas: [
      { quien: null, texto: 'Detrás de la sábana, cada uno pinta un trozo: Robocop rapeando, con las gafas de sol y el micro en la mano. Debajo, su estribillo: «Yo soy la ley, la ley del Penedès».' },
      { quien: 'nome', texto: 'Disset pots. Si en gastes divuit, ho sabré.', trad: 'Diecisiete botes. Si gastas dieciocho, lo sabré.' },
    ] },
    { tipo: 'minijuego', si: SIN_LONA, juego: 'pintar', resultado: 'mural', datos: { titulo: 'El mural', nota: 'Tu trozo: el micro y el estribillo. Mantén el dedo y pasa por los puntos, del 1 al 6.', firma: 'LA LEY' } },
    { tipo: 'elegir', titulo: 'Dos maneras', pregunta: 'Yuri enseña una caja de tracas y un saco de confeti.', opciones: [
      { texto: 'Sin una sola traca', nota: 'Encaje: la fiesta sigue y las vecinas te cubren', vars: { manera: 'encaje' } },
      { texto: 'Tracas y confeti a su paso', nota: 'Ruido: el ridículo es más grande y la cercavila se para', vars: { manera: 'ruido' } },
    ] },

    // 3. (Control) Hacerse ver.
    { tipo: 'control', id: 'c3', en: ['banco', 0, 0], rumbo: 0 },
    { tipo: 'quitar', actor: 'nome' },
    { tipo: 'actor', id: 'robocop', en: ['banco', 24, 6], rumbo: 180 },
    { tipo: 'decir', bloquea: false, lineas: [{ quien: 'robocop', texto: 'El individuo de la cresta. Proceda a detenerse. Delante de las autoridades.' }] },
    { tipo: 'huir', de: 'robocop', objeto: 'actor', objetivo: 'Que te vea, y corre: piérdele entre gegants y capgrossos, sin parar la cercavila', campanas: 1, v: 5.2, radio: 1.5,
      perder: { distancia: 55, lejos: 30, segundos: 6 }, atrapado: ESPOSADO },

    // 4. (Control) Cambiar de ropa dos veces.
    { tipo: 'control', id: 'c4', en: ['voltes', 0, 0], rumbo: 0 },
    { etiqueta: 'ropa1', tipo: 'usar', en: ['farmacia', 0, -4], radio: 3.6, aPie: true, boton: 'Cambiarse', objetivo: 'Cámbiate de ropa en un portal (1 de 2)', lineas: [
      { quien: 'robocop', texto: 'El individuo de la cresta procede a comparecer disfrazado de abuelo.' },
      { quien: 'jubilado', texto: 'Jo tinc vuitanta-dos anys, nano.', trad: 'Yo tengo ochenta y dos años, chaval.' },
      { quien: null, texto: 'Le lee sus derechos igualmente. La gente empieza a mirar.' },
    ] },
    { etiqueta: 'ropa2', tipo: 'usar', en: ['cultura', 0, -6], radio: 3.6, aPie: true, boton: 'Cambiarse', objetivo: 'Cámbiate otra vez (2 de 2)', lineas: [
      { quien: null, texto: 'Ahora Robocop «reconoce» a Trejo en un gigante de tres metros y medio.' },
      { quien: 'robocop', texto: 'Se le informa de que le tengo muy visto. Proceda a bajar a mi altura.' },
      { quien: null, texto: 'El gigante, de cartón piedra, no contesta. «Resistencia pasiva», apunta.' },
    ] },
    { tipo: 'efecto', si: RUIDO, hacer: [['radioPatio', { distrito: 'D1', delta: 15 }]] },

    // 5. (Control) Llevarlo hasta la sábana.
    { tipo: 'control', id: 'c5', en: ['cultura', 0, -6], rumbo: 0 },
    { tipo: 'actor', id: 'robocop', en: ['voltes', 0, 0], rumbo: 0, anda: { ruta: [['farmacia', 0, -4], ['banco', 8, 0]], v: 3.6 } },
    { tipo: 'actor', id: 'iaia', en: ['portalIaia', 3, 0], rumbo: 0 },
    { etiqueta: 'sabana', tipo: 'ir', a: ['banco', 4, -2], radio: 6, aPie: true, objetivo: 'Llévale hasta la sábana, en la plaza: la gente te abre paso' },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Robocop llega sin aliento, con el megáfono abierto. Está convencido de que la sábana tapa el alijo.' },
      { quien: null, texto: 'Por el camino le ha leído sus derechos al alcalde.', si: { var: 'extra:capgros' } },
    ] },

    // 6. La sábana, el mural y el megáfono.
    { tipo: 'cine', escena: 'iii6-tieso', n: 7, despues: { en: ['banco', 2, -2], rumbo: 0 }, si_falta: { lineas: [
      { quien: null, texto: 'Arranca la sábana él mismo, delante de las autoridades. El pueblo ve el mural y canta el estribillo: lo conoce, se oía desde la biblioteca.' },
      { quien: 'robocop', texto: 'Que conste en acta que ese no soy yo. Yo tengo más pecho.' },
      { quien: 'robocop', texto: '¡Yo tengo confidentes! ¡El de la gorra me lo canta todo! ¡Lo del año pasado, el callejón, la mochila: teatro! ¡Ni el calabozo pisó, que le invité yo a un bocadillo!' },
      { quien: null, texto: 'Se hace el silencio. Trejo deja de reír: aquella noche fue todo mentira.' },
      { quien: 'robocop', texto: 'Son catorce pistas. Catorce. Y al de la cresta le dan la plaza.' },
    ] } },
    { tipo: 'quitar', actor: 'robocop' },
    { tipo: 'actor', id: 'yuri', en: ['banco', 4, 1], rumbo: 200 },
    { tipo: 'decir', lineas: [
      { quien: 'iaia', texto: 'Jo no he vist res. Però ho he gravat tot.', trad: 'Yo no he visto nada. Pero lo he grabado todo.' },
      { quien: 'trejo', texto: 'Durmió en el calabozo por mí, decía. Ni lo pisó.' },
      { quien: null, texto: 'A «Notas»: las dos cosas que no cuadraban de la Carretillada, tachadas.' },
    ] },
    { tipo: 'efecto', si: ENCAJE, hacer: [['radioPatio', { distrito: 'D1', delta: -20 }], ['bandera', { clave: 'refugio.portales' }]] },
    { tipo: 'efecto', si: RUIDO, hacer: [['radioPatio', { distrito: 'D1', delta: -20 }]] },   // +15 de las tracas: queda en -5
    { tipo: 'efecto', hacer: [['control', { distrito: 'D1', banda: 'clan', delta: 15 }], ['bandera', { clave: 'robocop.fuera' }], ['bandera', { clave: 'smau.teatro' }],
      ['coleccionar', { tipo: 'trofeos', id: 'lona-robocop' }], ['mundo', { evento: null }]] },

    // Entre III-6 y III-7: «Lo de SMAU», ya sin careta.
    { tipo: 'control', id: 'c7', en: ['banco', 2, -2], rumbo: 0 },
    { tipo: 'mensaje', de: 'smau', texto: 'Ya no hace falta que te lo creas.' },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Lo de SMAU. Tres avisos seguidos, sin llanto, sin emoticonos y, por primera vez, sin «primo».' },
      { quien: 'smau', texto: 'Ya no hace falta que te lo creas.' },
      { quien: null, texto: 'Un aviso por los papeles del tractor le para la vendimia a Yuri. A Brian le llega un cobrador «de sus tiempos».' },
      { quien: null, texto: 'Y en la puerta de la Iaia aparece un paquete envuelto como el del prólogo. Vacío. La Iaia lo barre a la calle.' },
      { quien: 'iaia', texto: 'Ja no abraça. Ara ja sabem qui és.', trad: 'Ya no abraza. Ahora ya sabemos quién es.' },
    ] },
    { tipo: 'quitar', actores: ['yuri', 'iaia'] },
  ],
  extras: [
    { id: 'capgros', en: ['voltes', 6, 4], radio: 3, boton: 'Ponerse el capgròs', marca: true, pasos: ['ropa1', 'ropa2', 'sabana'],
      ayuda: 'Con el capgròs puesto, Robocop «te reconoce» en el alcalde y le lee sus derechos. Tercera confusión.' },
  ],
  medallas: [
    { id: 'tresVeces', texto: 'Que confunda a Trejo tres veces', si: { var: 'extra:capgros' } },
    { id: 'cercavila', texto: 'Que la cercavila no se pare', si: ENCAJE },
  ],
  recompensa: {
    texto: ['Robocop, fuera de juego: la policía local ya no persigue', 'Se sabe que lo de SMAU en la Carretillada fue teatro', 'La lona, para el muro', 'Control del Clan en el casco: +15'],
  },
};
