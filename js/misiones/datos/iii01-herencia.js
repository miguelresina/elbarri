// III-1 · Herencia (misiones/acto-3.md). El Porró, preso, cede la masía a Yuri; Melavo viene a por las plantaciones.
// Del guion: «No és herència si el vell respira. Jo l'hi guardo.», «Tenías razón, chato. Era él y no te creí.
// Perdóname.», «T'ho vaig dir aquella nit. Ara agafa la mànega.», «Los hermanos ya no están. Las plantas, sí. Y las
// plantas son mías.», «Chato, aquí el único que manda es el tractor.», «i qui ens va seguir a la verema», «Tú sacaste
// a los míos. El Jony no estaba», y el audio de SMAU: «Primo, ¿todo bien por la viña? Yo rezando por ti. Si necesitas
// algo, me dices.» Lo demás (narración, el Gamba) es RELLENO A REVISAR POR EL AUTOR.
// SIMPLIFICADO:
// - No hay parcelas, balsa ni pirotecnia: las tres plantaciones son tres puntos; «colocar las piezas» es
//   una elección (dónde cruzar el remolque) que solo cambia el texto. La primera oleada es llegar con el tractor a
//   tres hileras antes de que se acabe el tiempo; la segunda es una pelea a puños (paso `pelea`) en ruido y dos
//   bengalas con botón en encaje.
// - La respuesta de Yuri mira `historia.respuestaYuri` (II-9): 'mil_gorras' = mano tendida (+1), 'no_creido' = solo
//   el remolque (−1), cualquier otra cosa = la garrafa (0). El Lobo baja los puños si en II-10 se sacó a la gente
//   por los patios, que es lo único que hasta aquí da respeto del Lobo (`respeto.personas.lobo` ≥ 1).
// - La persecución de Melavo es por tiempo, en moto de campo, hasta la cantera; en encaje es coger la mochila sin
//   entrar en su cono. El audio de SMAU es texto (no suena).
// - «Dos de tres plantaciones perdidas» no se cuenta: quedarse sin tiempo en la primera oleada es el fallo.
const RUIDO = { var: 'manera', es: 'ruido' }, ENCAJE = { var: 'manera', es: 'encaje' };
const M = (u, v) => ['porron', u, v];
const PLANTAS = [M(40, 30), M(70, -20), M(110, 40)];
const CANTERA = [665, -1699];
const SACO_GENTE = { partida: 'respeto.personas.lobo', min: 1 };
const CAES = { fallo: 'Trejo cae entre las cepas. Se llevan una plantación entera.' };
const TARDE = { fallo: 'Las motos llegan antes que el tractor. Arrancan dos plantaciones de cuajo.' };

export default {
  id: 'III-1',
  titulo: 'Herencia',
  inicio: { en: M(8, -6), radio: 10, texto: 'Yuri te espera en la masía del Porró: han llegado los papeles de la prisión',
    espera: { quien: 'yuri', en: M(5, -3), rumbo: 180 } },
  actores: { yuri: {}, bigs: {}, smau: {},
    melavo: { como: 'jony-melavo', nombre: 'Jony Melavo' }, gamba: { nombre: 'El Gamba' }, lobo: { nombre: 'El Lobo' } },
  pasos: [
    // 1. (Control) El porche. La boina. El perdón.
    { tipo: 'control', id: 'c1', en: M(8, -6), rumbo: 90 },
    { tipo: 'actor', id: 'yuri', en: M(5, -3), rumbo: 180 },
    { tipo: 'hablar', con: 'yuri', objetivo: 'Habla con Yuri en el porche', lineas: [
      { quien: null, texto: 'El Porró ha firmado desde la prisión: la masía, las viñas y el tractor, a nombre de Yuri. En el porche, Yuri se prueba la boina del viejo y la cuelga.' },
      { quien: 'yuri', texto: "No és herència si el vell respira. Jo l'hi guardo.", trad: 'No es herencia si el viejo respira. Yo se lo guardo.' },
      { quien: 'trejo', texto: 'Tenías razón, chato. Era él y no te creí. Perdóname.' },
      { quien: null, texto: 'Yuri tarda en contestar.' },
      { quien: 'yuri', texto: "T'ho vaig dir aquella nit. Ara agafa la mànega.", trad: 'Te lo dije aquella noche. Ahora coge la manguera.' },
      { quien: null, texto: 'Y le tiende la mano.', si: { partida: 'historia.respuestaYuri', es: 'mil_gorras' } },
      { quien: null, texto: 'Solo le señala el remolque.', si: { partida: 'historia.respuestaYuri', es: 'no_creido' } },
      { quien: null, texto: 'Le da una garrafa, sin más.', si: [{ no: { partida: 'historia.respuestaYuri', es: 'mil_gorras' } }, { no: { partida: 'historia.respuestaYuri', es: 'no_creido' } }] },
    ] },
    { tipo: 'efecto', si: { partida: 'historia.respuestaYuri', es: 'mil_gorras' }, hacer: [['respeto', { tipo: 'personas', id: 'yuri', delta: 1 }]] },
    { tipo: 'efecto', si: { partida: 'historia.respuestaYuri', es: 'no_creido' }, hacer: [['respeto', { tipo: 'personas', id: 'yuri', delta: -1 }]] },
    ...PLANTAS.map((en, i) => ({ tipo: 'usar', en, radio: 5, boton: 'Marcar', objetivo: `Recorre las viñas con Yuri y marca las plantaciones (${i + 1} de 3)` })),

    // 2. Atardecer: preparar la defensa.
    { tipo: 'decir', lineas: [{ quien: null, texto: 'Atardece, y al fondo del valle suena bakalao. Viene gente que no ha vendimiado en su vida.' }] },
    { tipo: 'esperar', segundos: 0.45 },   // respiro: el toque que cierra el bocadillo no debe caer sobre una opción
    { tipo: 'elegir', titulo: 'Preparar la defensa', pregunta: '¿Dónde cruzas el remolque?', opciones: [
      { texto: 'En el camino de entrada', vars: { remolque: 'camino' } },
      { texto: 'Delante de la plantación grande', nota: 'La que solo conocían el Porró y Yuri', vars: { remolque: 'grande' } },
      { texto: 'Junto a la balsa', vars: { remolque: 'balsa' } },
    ] },
    { tipo: 'elegir', titulo: 'Dos maneras', pregunta: '¿Cómo los recibes?', opciones: [
      { texto: 'Con una traca en la entrada', nota: 'Ruido: 2 campanas y todo el valle enterado de que la masía tiene dueño', vars: { manera: 'ruido' } },
      { texto: 'Apagar las luces y mover los lotes a una barraca', nota: 'Encaje: que registren campos vacíos', vars: { manera: 'encaje' } },
    ] },

    // 3. (Control) Primera oleada.
    { tipo: 'control', id: 'c3', en: M(8, -6), rumbo: 0 },
    { tipo: 'vehiculo', id: 'tractorPorro', modelo: 'tractor', color: '#7a8a3a', en: M(14, -8), rumbo: 0, mover: true },
    { tipo: 'actor', id: 'melavo', en: M(120, 44), rumbo: 180 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Motos de campo y un quad por las hileras. Melavo va derecho a la plantación grande.' },
      { quien: 'yuri', texto: 'I qui ens va seguir a la verema…', trad: 'Y quién nos siguió en la vendimia…' },
      { quien: 'melavo', texto: 'Los hermanos ya no están. Las plantas, sí. Y las plantas son mías.' },
    ] },
    // Ruido: cortarles el paso con el tractor.
    { tipo: 'efecto', si: RUIDO, hacer: [['alarma', { campanas: 2 }]] },
    { tipo: 'subir', si: RUIDO, vehiculo: 'tractorPorro', objetivo: 'Sube al tractor viejo: es lento e imparable' },
    { tipo: 'decir', si: RUIDO, bloquea: false, lineas: [{ quien: 'trejo', texto: 'Chato, aquí el único que manda es el tractor.' }] },
    ...PLANTAS.map((en, i) => ({ tipo: 'ir', si: RUIDO, a: en, radio: 9, enVehiculo: 'tractorPorro', objetivo: `Córtales el paso con el tractor (${i + 1} de 3)`, eventos: { tiempo: { segundos: 70, ...TARDE } } })),
    // Encaje: mover los lotes.
    ...PLANTAS.map((en, i) => ({ tipo: 'usar', si: ENCAJE, en, radio: 5, boton: 'Cargar', objetivo: `A oscuras: lleva los lotes a la barraca (${i + 1} de 3)`, eventos: { tiempo: { segundos: 90, ...TARDE } } })),
    { tipo: 'decir', si: ENCAJE, lineas: [{ quien: null, texto: 'Registran campos vacíos con las linternas de los móviles. Melavo arranca una cepa por arrancar algo.' }] },
    { tipo: 'mensaje', de: 'smau', texto: '🎤 Nota de voz: «Primo, ¿todo bien por la viña? Yo rezando por ti. Si necesitas algo, me dices.»' },
    { tipo: 'decir', lineas: [
      { quien: 'smau', texto: 'Primo, ¿todo bien por la viña? Yo rezando por ti. Si necesitas algo, me dices.' },
      { quien: null, texto: 'De fondo, en el audio, suena el mismo bakalao que en las viñas.' },
    ] },
    { tipo: 'efecto', si: RUIDO, hacer: [['alarma', { campanas: 0 }]] },

    // 4. (Control) Segunda oleada: el Gamba y el Lobo, por la balsa.
    { tipo: 'control', id: 'c4', en: M(60, 0), rumbo: 0 },
    { tipo: 'actor', id: 'gamba', en: M(84, 14), rumbo: 180 },
    { tipo: 'actor', id: 'lobo', en: M(90, 6), rumbo: 180 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'El Gamba y el Lobo entran a pie por la balsa. El Lobo trae la foto de un verso sobre los dos hermanos: para los pelaos, el chivato es quien lo escribió.' },
      { quien: null, texto: 'Trejo reconoce su letra. Aún no sabe de dónde ha salido.' },
      { quien: 'gamba', texto: '¿Tú de qué vas, payaso?' },
      { quien: 'lobo', texto: 'Te he visto.' },
    ] },
    // Encaje: desde lo oscuro, a bengalazos. Ruido: a puños.
    { tipo: 'usar', si: ENCAJE, con: 'gamba', radio: 6, aPie: true, boton: 'Bengala', objetivo: 'Desde lo oscuro: una bengala a los pies del Gamba', lineas: [{ quien: null, texto: 'El Gamba sale corriendo hacia el quad con una bengala rebotándole en los talones.' }] },
    { tipo: 'quitar', actor: 'gamba' },
    { tipo: 'hablar', si: SACO_GENTE, con: 'lobo', objetivo: 'El Lobo no se mueve. Acércate', lineas: [
      { quien: 'lobo', texto: 'Tú sacaste a los míos. El Jony no estaba.' },
      { quien: null, texto: 'Baja los puños y te deja pasar. No se va: sigue con Melavo hasta saber la verdad.' },
    ] },
    { tipo: 'usar', si: [ENCAJE, { no: SACO_GENTE }], con: 'lobo', radio: 6, aPie: true, boton: 'Bengala', objetivo: 'Y otra al Lobo', lineas: [{ quien: null, texto: 'El Lobo aguanta dos petardos de pie. Al tercero se retira andando, sin correr.' }] },
    { tipo: 'quitar', actor: 'lobo' },
    { tipo: 'ir', si: RUIDO, a: M(66, 2), radio: 6, aPie: true, objetivo: 'Baja del tractor: entran a pie por la balsa' },
    { tipo: 'pelea', si: [RUIDO, SACO_GENTE], objetivo: 'Petardos, bengalas y puños: tumba al Gamba', caido: CAES, huida: CAES, rivales: [
      { id: 'gamba', quien: 'gamba', nombre: 'El Gamba', en: M(84, 14), salud: 45 }] },
    { tipo: 'pelea', si: [RUIDO, { no: SACO_GENTE }], objetivo: 'Petardos, bengalas y puños: el Gamba y el Lobo', caido: CAES, huida: CAES, rivales: [
      { id: 'gamba', quien: 'gamba', nombre: 'El Gamba', en: M(84, 14), salud: 45 }, { id: 'lobo', quien: 'lobo', nombre: 'El Lobo', en: M(90, 6), salud: 60, dano: 12 }] },
    { tipo: 'decir', si: RUIDO, lineas: [{ quien: null, texto: 'El quad arranca solo, sin el Gamba, y el Gamba detrás, gritándole al quad.' }] },

    // 5. (Control) La mochila de esquejes. Elipsis hasta la pedrera.
    { tipo: 'viaje', a: [640, -1660], texto: 'Melavo arranca con una mochila de esquejes hacia la pedrera. Medio mapa después…' },
    { tipo: 'control', id: 'c5', en: [640, -1660], rumbo: -45 },
    { tipo: 'actor', id: 'melavo', en: CANTERA, rumbo: 135 },
    // Ruido: persecución por las pistas.
    { tipo: 'vehiculo', si: RUIDO, id: 'motoCampo', modelo: 'moto', color: '#c0392b', en: [644, -1664], rumbo: -45, mover: true },
    { tipo: 'ir', si: RUIDO, a: [700, -1640], radio: 14, enVehiculo: 'motoCampo', objetivo: 'Por las pistas de la cantera: no le pierdas (1 de 2)', eventos: { tiempo: { segundos: 60, fallo: 'Se pierde entre los montones de grava con la mochila.' } } },
    { tipo: 'ir', si: RUIDO, a: CANTERA, radio: 14, enVehiculo: 'motoCampo', objetivo: 'Por las pistas de la cantera: no le pierdas (2 de 2)', eventos: { tiempo: { segundos: 60, fallo: 'Se pierde entre los montones de grava con la mochila.' } } },
    { tipo: 'decir', si: RUIDO, lineas: [{ quien: null, texto: 'Melavo derrapa, suelta la mochila para no caerse y sigue sin ella.' }] },
    // Encaje: recuperarla sin que te vea.
    { tipo: 'prop', si: ENCAJE, id: 'mochila', modelo: 'papel', en: [675, -1688], rumbo: 0 },
    { tipo: 'vigilar', si: ENCAJE, id: 'melavo', objeto: 'actor', ronda: [CANTERA, [650, -1710], CANTERA], v: 1, alcance: 13, angulo: 75 },
    { tipo: 'usar', si: ENCAJE, en: [675, -1688], radio: 3.2, aPie: true, boton: 'Coger', quitaProp: 'mochila', objetivo: 'Melavo ha dejado la mochila para llamar por teléfono: cógela sin que te vea',
      eventos: { visto: { de: 'melavo', fallo: 'Melavo se gira, sin prisa. «Los niños que callen.» Se cuelga la mochila y arranca.' } } },
    { tipo: 'quitar', actor: 'melavo', vigilante: 'melavo', vehiculo: ['motoCampo', 'tractorPorro'] },
    { tipo: 'efecto', si: RUIDO, hacer: [['radioPatio', { distrito: 'D7', delta: 10 }]] },
    { tipo: 'efecto', si: ENCAJE, hacer: [['radioPatio', { distrito: 'D7', delta: 2 }]] },
    { tipo: 'efecto', hacer: [['control', { distrito: 'D7', banda: 'pelaos', delta: -25 }], ['control', { distrito: 'D7', banda: 'clan', delta: 25 }],
      ['propiedad', { id: 'masia-yuri' }], ['bandera', { clave: 'masia.yuri' }], ['bandera', { clave: 'tractor.llamable' }], ['bandera', { clave: 'abierto.D8' }], ['bandera', { clave: 'smau.audioVina' }]] },
    { tipo: 'viaje', a: M(8, -6), texto: 'De vuelta en la masía, Yuri planta por fin el saquito que el Porró guardó «para cuando yo no esté fino».' },
  ],
  medallas: [
    { id: 'intactas', texto: 'Las tres plantaciones intactas (sin repetir)', si: { partida: 'misiones.estados.III-1.intentos', max: 1 } },
    { id: 'sinAlarma', texto: 'Sin disparar la Alarma', si: ENCAJE },
  ],
  recompensa: {
    texto: ['La masía de Yuri, segunda base', 'El tractor, llamable desde el móvil', 'La primera cosecha propia', 'D7: 25 puntos de los pelaos pasan al Clan'],
  },
};
