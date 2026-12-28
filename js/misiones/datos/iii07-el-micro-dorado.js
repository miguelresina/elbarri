// III-7 · El micro dorado (misiones/acto-3.md). Jefe final, primera y segunda fase: colarse en el club y la batalla.
// Del guion: «¿Echamos unas rimas o te da cosa?», «Te guardé un paquete, chato. Hoy te traigo el envoltorio.»,
// «¡Primo! Te iba a llamar para ficharte. Tengo tres discográficas en la otra línea.», «Yo soy el SMAU, el más...
// el más SMAU... espera, que esa no era.», «¡yo dormí en el calabozo por ti!», «Tú no has pisado un calabozo en
// tu vida.», «¡Y lo de mis hermanos no lo pensé yo solo! ¡Díselo, Jony!», «¡Que no fui yo solo! ¡El Jony quería
// la silla!», «Yo he pegado por ese. No más.» y los nombres de los remates («el tabaco del Porró», «la caja de tu
// madre», «la carta de Big S», «la luz de Kcho»). Los versos de la batalla, las réplicas del chófer y la
// narración son RELLENO A REVISAR POR EL AUTOR.
// SIMPLIFICADO:
// - El club no tiene edificio ni interior: todo ocurre en el solar junto a la rotonda este (tres «salas» son
//   tres puntos). El cebo se monta contado (no se va al zulo de Lemuria) y la Potra no existe.
// - Fase 1: tejado y patio son llegar a un punto sin entrar en el cono de un chófer; la puerta es Labia con
//   chaleco o pólvora (ruido). Dentro, SMAU es un vigilante que va y viene entre el bulto y la sala.
//   Si te ven: te echan y se repite desde el control 2.
// - Fase 2: tres asaltos con el minijuego de batalla de P1 (un turno cada uno; no se pierde: SMAU pide otra).
//   Antes de cada asalto se elige con qué se remata: un recuerdo, una faena vista de «Lo de SMAU» (banderas
//   smau.tabaco / smau.caja / smau.carta / smau.luz) o un remate de libreta, que gana el asalto sin jugarlo y
//   deja `historia.libreta` = 'cantada'. Con la libreta «tal cual», el tercer asalto se gana pisándole el verso.
//   El remate de lástima no quita Tinta. La medalla «tres asaltos sin fallar» no se puede medir y no está.
// - La cinemática `iii7-el-micro-dorado` va después de la batalla y repite la entrada y las caretas.
// - La prueba (móvil de Melavo) es un sitio opcional con botón mientras se conectan la luz y la megafonía;
//   solo aparece si no se consiguió en III-4. Deja `historia.prueba` = true.
const ENTRADA = e => ({ var: 'entrada', es: e });
const VISTO = { fallo: 'Un chófer te coge del cuello de la sudadera y te deja en la rotonda. «Hoy no miramos. Pero tampoco somos tontos.»', tras: [['bandera', { clave: 'iii7.visto' }]] };
const VISTO_SMAU = { fallo: 'SMAU se gira con el bulto en brazos. «¡TÚ!» Los chóferes te sacan en volandas.', tras: [['bandera', { clave: 'iii7.visto' }]] };
const TAL_CUAL = { partida: 'historia.libreta', es: 'tal_cual' }, REESCRITA = { bandera: 'libreta.reescrita' };
const C = (u, v) => ['club', u, v];
const BULTO = C(8, -36), LUZ = C(30, -46), MEGAFONIA = C(34, -30), TARIMA = C(22, -34), MOVIL = C(30, -38);

const RECUERDOS = [
  { texto: 'El banco', linea: 'En un banco escribí la primera. Tú en ese banco solo has dejado deudas.' },
  { texto: 'El Porró', linea: 'Un viejo me enseñó a plantar y a callar. Tú le llevaste tabaco después de venderlo.' },
  { texto: 'Los bolillos', linea: 'En mi portal hay una señora que lo oye todo. Y a ti ya no te abraza.' },
  { texto: 'El zulo vacío', linea: 'Abrí el zulo y no había nada. Desde entonces sé lo que pesa tu palabra.' },
];
const FAENAS = [
  { bandera: 'smau.tabaco', texto: 'El tabaco del Porró', linea: '«Al abuelo solo voy yo.» A verle la cara al que tú mismo encerraste.' },
  { bandera: 'smau.caja', texto: 'La caja de tu madre', linea: 'Le pediste para el abogado de tus hermanos. Y te llevaste hasta el cambio.' },
  { bandera: 'smau.carta', texto: 'La carta de Big S', linea: 'Anónimo, con tres faltas en «delincuentes». Firmas hasta cuando no firmas.' },
  { bandera: 'smau.luz', texto: 'La luz de Kcho', linea: 'Le cortaste la luz a media canción. Él siguió cantando. Tú no sabes ni empezar.' },
];

/** Un asalto: SMAU «rapea», se elige el remate y se juega un turno de batalla (o se gana con la libreta). */
function asalto(n, careta, smau, rival, remates, recuerdo) {
  const fin = `asalto${n}-fin`;
  return [
    { tipo: 'control', id: `a${n}`, en: TARIMA, rumbo: 0 },
    { tipo: 'titulo', texto: `Asalto ${n}`, sub: careta, segundos: 2.4 },
    { tipo: 'decir', lineas: smau },
    { tipo: 'esperar', segundos: 0.45 },   // respiro: que el toque del bocadillo no elija sin querer el remate de libreta
    { tipo: 'elegir', titulo: `Asalto ${n} · tu remate`, pregunta: '¿Con qué le rematas?', opciones: [
      { texto: recuerdo.texto, nota: 'Recuerdo', vars: { ['remate' + n]: recuerdo.linea } },
      ...FAENAS.map(f => ({ texto: f.texto, nota: 'Lo de SMAU: lo viste', si: { bandera: f.bandera }, vars: { ['remate' + n]: f.linea } })),
      { texto: 'Remate de libreta', nota: 'Pega el doble, con nombres reales: la libreta queda «cantada»', vars: { cantada: true }, hacer: [['historia', { libreta: 'cantada' }]], ir_a: fin + '-libreta' },
    ] },
    { tipo: 'minijuego', juego: 'batalla', resultado: 'batalla' + n, datos: { arbitro: 'El chófer de la puerta', turnos: [{ rival, remates }] } },
    { tipo: 'salto', a: fin },
    { etiqueta: fin + '-libreta', tipo: 'decir', lineas: [
      { quien: null, texto: 'Trejo abre la libreta y lee nombres, los de verdad. Los oye la sala entera, y los móviles también.' },
    ] },
    { etiqueta: fin, tipo: 'decir', lineas: [
      ...[recuerdo, ...FAENAS].map(r => ({ quien: 'trejo', texto: r.linea, si: { var: 'remate' + n, es: r.linea } })),
      { quien: null, texto: 'Los chóferes hacen «uuuh». SMAU pide otra, «porque le ha gustado».' },
    ] },
  ];
}

export default {
  id: 'III-7',
  titulo: 'El micro dorado',
  inicio: { en: C(0, -22), radio: 12, texto: 'SMAU te ha llamado él mismo. El club de la nacional, junto a la rotonda este' },
  actores: {
    smau: {}, yuri: {}, nome: {},
    melavo: { como: 'jony-melavo', nombre: 'Jony Melavo' },
    lobo: { nombre: 'El Lobo' },
    chofer: { como: 'nave-tipo', nombre: 'Un chófer' },
    chofer2: { como: 'nave-tipo', nombre: 'Otro chófer' },
  },
  pasos: [
    // 1. (Control) El cebo.
    { tipo: 'control', id: 'c1', en: C(0, -22), rumbo: 0 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'SMAU no sale del club y no se fía de nadie. Pero no puede con dos cosas: un paquete envuelto como el del prólogo y que alguien diga que no sabe rapear.' },
      { quien: null, texto: 'El Clan envuelve un bulto idéntico al de aquel día, con los botes vacíos de Nome dentro, pesados y contados. Yuri lo deja donde SMAU lo vea.' },
      { quien: 'trejo', texto: '¿Echamos unas rimas o te da cosa?' },
    ] },
    { tipo: 'prop', id: 'bulto', modelo: 'botes', en: BULTO, rumbo: 0 },

    // 2. (Control) El club de noche: tres entradas.
    { tipo: 'control', id: 'c2', en: C(0, -22), rumbo: 0 },
    { tipo: 'actor', id: 'chofer', en: C(12, -24), rumbo: 180 },
    { tipo: 'actor', id: 'chofer2', en: C(18, -22), rumbo: 180 },
    { tipo: 'actor', id: 'melavo', en: MEGAFONIA, rumbo: 200 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Fachada chillona, rótulo apagado. En la puerta, los chóferes de la nave, que esta noche cobran por no mirar; en la mesa de sonido, Jony Melavo.' },
    ] },
    { tipo: 'esperar', segundos: 0.45 },   // respiro: el toque que cierra el bocadillo no debe caer sobre una opción
    { tipo: 'elegir', titulo: 'Colarse', pregunta: '¿Por dónde entras?', opciones: [
      { texto: 'Por el tejado', nota: 'Encaje: sin que nadie te vea, hasta aparecer sentado en su trono', vars: { entrada: 'tejado', manera: 'encaje' } },
      { texto: 'Por el patio trasero', nota: 'Sigilo', vars: { entrada: 'patio', manera: 'encaje' } },
      { texto: 'Por la puerta, con chaleco reflectante', nota: 'Labia', vars: { entrada: 'chaleco', manera: 'encaje' } },
      { texto: 'Por la puerta, con pólvora', nota: 'Ruido: retarle entre humo', vars: { entrada: 'polvora', manera: 'ruido' } },
    ] },
    { tipo: 'vigilar', id: 'chofer', objeto: 'actor', si: { alguna: [ENTRADA('tejado'), ENTRADA('patio')] }, ronda: [C(12, -24), C(12, -40), C(30, -48)], v: 1.1, alcance: 13, angulo: 75 },
    { tipo: 'usar', si: ENTRADA('tejado'), en: C(44, -34), radio: 3.4, aPie: true, boton: 'Trepar', objetivo: 'Rodea el club y trepa al tejado por el canalón, fuera del cono del chófer', eventos: { visto: { de: 'chofer', ...VISTO } } },
    { tipo: 'usar', si: ENTRADA('patio'), en: C(36, -22), radio: 3.4, aPie: true, boton: 'Colarse', objetivo: 'Cuélate por el patio trasero cuando el chófer mire a otro lado', eventos: { visto: { de: 'chofer', ...VISTO } } },
    { tipo: 'hablar', si: ENTRADA('chaleco'), con: 'chofer', objetivo: 'Preséntate en la puerta con el chaleco', lineas: [{ quien: 'chofer', texto: '¿Y tú de qué empresa eres?' }] },
    { tipo: 'elegir', si: ENTRADA('chaleco'), titulo: 'Labia', quien: 'chofer', pregunta: '¿De qué empresa?', opciones: [
      { texto: '«De la que os ha pagado para no preguntar.»', ir_a: 'dentro' },
      { texto: '«De… mantenimiento. De micros.»', ir_a: 'echado' },
    ] },
    { tipo: 'efecto', si: ENTRADA('polvora'), hacer: [['radioPatio', { distrito: 'D4', delta: 10 }]] },
    { tipo: 'decir', si: ENTRADA('polvora'), lineas: [{ quien: null, texto: 'Una traca en la puerta. Los chóferes se apartan del humo sin prisa: no era su guerra.' }] },
    { tipo: 'salto', a: 'dentro' },
    { etiqueta: 'echado', tipo: 'fallo', texto: VISTO.fallo, tras: VISTO.tras },

    // 3. Dentro, a oscuras: la luz y la megafonía mientras SMAU mira el bulto.
    { etiqueta: 'dentro', tipo: 'quitar', vigilante: 'chofer' },
    { tipo: 'efecto', si: { no: ENTRADA('polvora') }, vars: { sigilo: true } },
    { tipo: 'actor', id: 'smau', en: BULTO, rumbo: 0 },
    { tipo: 'vigilar', id: 'smau', objeto: 'actor', si: { var: 'sigilo' }, ronda: [BULTO, C(16, -36), BULTO], v: 0.9, alcance: 12, angulo: 70 },
    { tipo: 'ayuda', si: { var: 'sigilo' }, texto: 'SMAU sale a por el bulto. Muévete cuando mira el paquete; párate cuando mira la sala.', segundos: 8 },
    { etiqueta: 'luz', tipo: 'usar', en: LUZ, radio: 3.2, aPie: true, boton: 'Conectar', objetivo: 'Conecta la luz en el cuadro (Okupa)', eventos: { visto: { de: 'smau', ...VISTO_SMAU } } },
    { etiqueta: 'megafonia', tipo: 'usar', en: MEGAFONIA, radio: 3.2, aPie: true, boton: 'Conectar', objetivo: 'Conecta la megafonía en la mesa de sonido', eventos: { visto: { de: 'smau', ...VISTO_SMAU } } },
    { tipo: 'quitar', vigilante: 'smau' },

    // 4. (Control) Se encienden los focos.
    { tipo: 'control', id: 'c4', en: TARIMA, rumbo: 0 },
    { tipo: 'actor', id: 'smau', en: C(26, -34), rumbo: 180 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Se encienden los focos. Trejo está sentado en el trono de sillas de bar.', si: ENTRADA('tejado') },
      { quien: null, texto: 'Se encienden los focos. Trejo reta en voz alta y los chóferes miran a su «estrella»: no puede negarse.', si: { no: ENTRADA('tejado') } },
      { quien: 'trejo', texto: 'Te guardé un paquete, chato. Hoy te traigo el envoltorio.' },
      { quien: 'smau', texto: '¡Primo! Te iba a llamar para ficharte. Tengo tres discográficas en la otra línea.' },
      { quien: null, texto: 'SMAU se sube a la tarima y empuña el micro dorado, que acopla.' },
      { quien: null, texto: 'Trae tus versos, robados de las fotos. Como los reescribiste, ya no dicen nada.', si: REESCRITA },
      { quien: null, texto: 'Trae tus versos, robados de las fotos. Te los sabes de memoria.', si: TAL_CUAL },
    ] },

    // 5-6. Tres asaltos, uno por careta.
    ...asalto(1, 'El colega', [
      { quien: 'smau', texto: 'Yo soy el SMAU, el más... el más SMAU... espera, que esa no era.' },
      { quien: null, texto: 'Rima «primo» con «primo» y abre los brazos para abrazarte.' },
    ], 'Ven aquí, primo, dame un abrazo, primo: / lo que es mío es tuyo y lo tuyo… es mío, primo.', [
      { texto: 'Guárdate el abrazo, que ya sé lo que cuesta: / el último me salió por dos mil y una cresta.', bueno: true },
      { texto: 'Bueno, un abrazo sí… pero cortito, ¿eh?' },
      { texto: 'Primo, primo… ¿y qué rima con primo?' },
    ], RECUERDOS[0]),
    ...asalto(2, 'La víctima', [
      { quien: 'smau', texto: '¡Yo dormí en el calabozo por ti!' },
      { quien: null, texto: 'Llora por la megafonía. El micro acopla con cada sollozo.' },
    ], 'Yo que me comí el marrón, yo que pasé la noche: / ¡dormí en el calabozo, y tú paseando en coche!', [
      { texto: 'Tú no has pisado un calabozo en tu vida: / te invitaron a un bocadillo y aún pediste bebida.', bueno: true },
      { texto: 'Pobre… si es que en el fondo lo ha pasado fatal.' },
      { texto: 'Yo no tengo coche. Tengo un patinete.' },
    ], RECUERDOS[2]),
    { tipo: 'efecto', si: TAL_CUAL, vars: { pisado: true } },
    { tipo: 'decir', si: TAL_CUAL, lineas: [
      { quien: null, texto: 'SMAU arranca con un verso tuyo y tú se lo acabas antes que él, uno tras otro. Se queda con la boca abierta y el micro pitando.' },
    ] },
    { tipo: 'salto', si: TAL_CUAL, a: 'hundido' },
    ...asalto(3, 'El fantasma', [
      { quien: 'smau', texto: '¡Señoras y señores, exclusiva: me ficha una multinacional! ¡Gira mundial! ¡Con bailarines!' },
      { quien: null, texto: 'Nadie aplaude. Un chófer mira el reloj.' },
    ], 'Tengo tres discográficas, un jet y un chalé: / tú tienes una libreta y no sabes ni pa qué.', [
      { texto: 'Tengo un banco, una abuela y un pueblo de testigo: / tú tienes tres mentiras y ni un solo amigo.', bueno: true },
      { texto: 'Yo también tengo un jet. Bueno, un amigo.' },
      { texto: '¿Bailarines de qué estilo?' },
    ], RECUERDOS[3]),

    // 7. (Control) No sabe caer solo.
    { etiqueta: 'hundido', tipo: 'control', id: 'c7', en: TARIMA, rumbo: 0 },
    { tipo: 'cine', escena: 'iii7-el-micro-dorado', n: 8, despues: { en: TARIMA, rumbo: 0 }, si_falta: { lineas: [
      { quien: null, texto: 'SMAU, roto el compás, grita que el paquete del prólogo se lo quedó él. Los chóferes oyen que la deuda que cobran la fabricó él, y se van sin decir nada.' },
      { quien: 'smau', texto: '¡Y lo de mis hermanos no lo pensé yo solo! ¡Díselo, Jony!' },
      { quien: 'smau', texto: '¡Que no fui yo solo! ¡El Jony quería la silla!' },
      { quien: null, texto: 'El Lobo se quita la camiseta blanca, la deja en la tarima y se va andando.' },
      { quien: 'lobo', texto: 'Yo he pegado por ese. No más.' },
    ] } },
    { tipo: 'quitar', actores: ['smau', 'melavo', 'chofer', 'chofer2'], prop: 'bulto' },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Melavo corta la luz y sale a arrancar la scooter. Cuando vuelve, el Gamba no está: al amanecer aparecerá su quad en la rotonda, con las llaves puestas.' },
      { quien: null, texto: 'El micro dorado ha quedado en el suelo de la tarima.' },
    ] },
    { tipo: 'efecto', hacer: [
      ...['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10'].map(d => ['radioPatio', { distrito: d, delta: 5 }]),
      ['control', { distrito: 'D4', banda: 'clan', delta: 40 }], ['control', { distrito: 'D1', banda: 'clan', delta: 10 }],
      ['fama', { delta: 1 }], ['bandera', { clave: 'club.vacio' }], ['bandera', { clave: 'smau.vencido' }],
    ] },
    { etiqueta: 'salir', tipo: 'usar', en: C(0, -22), radio: 6, aPie: true, boton: 'Salir', objetivo: 'Sal a la rotonda: SMAU ha saltado por el tejado (el micro sigue en la tarima)' },
  ],
  extras: [
    { id: 'movil', en: MOVIL, radio: 3, boton: 'Coger', marca: true, pasos: ['luz', 'megafonia'], si: { no: { partida: 'historia.prueba' } },
      hacer: [['historia', { prueba: true }], ['bandera', { clave: 'prueba.origen', valor: 'III-7' }]],
      ayuda: 'El móvil de Melavo, cargando junto a la mesa: los audios en que él y SMAU reparten la caída de Roberto y Juampi. La prueba.' },
    { id: 'micro', en: C(24, -34), radio: 3, boton: 'Coger', marca: true, pasos: ['salir'],
      hacer: [['coleccionar', { tipo: 'trofeos', id: 'micro-dorado' }]], ayuda: 'El micro dorado. Pesa menos de lo que parecía.' },
  ],
  medallas: [
    { id: 'sinSerVisto', texto: 'Entrar sin ser visto', si: [{ no: { bandera: 'iii7.visto' } }, { no: { var: 'entrada', es: 'polvora' } }] },
    { id: 'sinLibreta', texto: 'Ganar sin abrir la libreta', si: { no: { var: 'cantada' } } },
    { id: 'micro', texto: 'Recoger el micro dorado', si: { var: 'extra:micro' } },
  ],
  recompensa: {
    texto: ['El club, vacío y marcado en el mapa', 'Control del Clan: +40 en la Nacional, +10 en el casco', 'Fama +1'],
  },
};
