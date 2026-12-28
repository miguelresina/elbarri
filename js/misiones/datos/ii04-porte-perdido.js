// II-4 · Porte perdido (misiones/acto-2.md). Un camión que sale lleno y no llega.
// Del guion: «Camión no está. Dinero no está. Tú estás. Mira qué suerte.», «Primo, por la nacional ni se te
// ocurra, ¿eh? ¿O ibas por los caminos? Dime, que yo por ti me preocupo.», «Haberte ido por otro lado, tete. Yo
// no he visto a nadie.» El resto (la oferta del capataz, las narraciones, el mensaje) es RELLENO a revisar.
// SIMPLIFICADO: la ruta no se marca en un mapa: es una elección (nacional o caminos) y la emboscada cae en un
// punto de cada una; hasta la rotonda de la estación te acerca un chófer (fundido); no se miden velocidad,
// espejos ni vuelcos; de las cinco scooters persigue una (la de Nabil, sobre raíles) y las demás son decorado;
// el camión «acaba en la cuneta» con un fundido que te deja ya a pie entre las naves; no hay muelles que saltar
// ni palés: son dos puntos donde esconderse lejos de la ronda de una scooter; la paliza es un fundido al CAP;
// las cuotas «a golpes» son una bandera y 800 € más de deuda (las visitas no existen); la medalla de no rozar
// coches civiles no se puede medir: en su lugar hay una, inventada, por abandonar el camión a tiempo (a revisar).
const ENCAJE = { var: 'manera', es: 'encaje' }, RUIDO = { var: 'manera', es: 'ruido' };
const NACIONAL = { var: 'ruta', es: 'nacional' }, CAMINOS = { var: 'ruta', es: 'caminos' };
const NAVE = [1490, 1660], ROT = [-203, 385], CAP = [-486, -432];
const EMB_N = [290, 60], EMB_C = [316, 693], POL = [1320, 1470], H1 = [1372, 1512], H2 = [1442, 1562];
// La scooter de Nabil espera a más de 90 m para que el motor la saque siempre a 45 m del jugador (`aparece` + `distancia`),
// igual en el primer intento que al reintentar.
const LEJOS = en => [en[0] - 90, en[1] - 80];
const persecucion = (en, si) => ({ tipo: 'huir', si, de: 'scoNabil', objeto: 'vehiculo', objetivo: 'No embistas: ciérrales el paso y busca las luces del polígono',
  aparece: LEJOS(en), distancia: 45, retraso: 2, campanas: 2, v: 11, radio: 3,
  perder: { distancia: 170, lejos: 40, segundos: 8 }, atrapado: { fallo: 'Te rodean antes de las primeras naves. Bajan cinco; tú eres uno.' } });
const emboscada = (en, si, id) => [
  { tipo: 'ir', si, a: en, radio: 22, enVehiculo: 'camion', objetivo: 'Vuelve a la nave con el camión por la ruta que dijiste', sinVehiculo: 'Vuelve al camión' },
  { tipo: 'control', si, id, en, rumbo: 45, vehiculo: 'camion' },
  { tipo: 'vehiculo', si, id: 'scoNabil', modelo: 'scooter', color: '#2f8f5b', en: LEJOS(en), rumbo: 45, mover: true },
  { tipo: 'vehiculo', si, id: 'sco2', modelo: 'scooter', color: '#3a3a3a', en: [en[0] + 30, en[1] + 22], rumbo: -135, mover: true },
  { tipo: 'vehiculo', si, id: 'sco3', modelo: 'scooter', color: '#8a2f2f', en: [en[0] + 34, en[1] + 16], rumbo: -135, mover: true },
];

export default {
  id: 'II-4',
  titulo: 'Porte perdido',
  inicio: { en: [NAVE[0] - 8, NAVE[1] - 6], radio: 14, texto: 'El capataz ofrece quitar dos plazos de golpe: nave del Polígon del Foix',
    espera: { quien: 'capataz', en: [NAVE[0] - 4, NAVE[1] - 4], rumbo: 180 } },
  actores: {
    capataz: {}, smau: {}, nabil: {},
    chofer: { como: 'nave-tipo', nombre: 'Un chófer' },
    silbido: { como: 'silbido-tipo', nombre: 'Uno del silbido' },
  },
  pasos: [
    // 1. (Control) Las llaves y la hora.
    { tipo: 'control', id: 'c1', en: [NAVE[0] - 8, NAVE[1] - 6], rumbo: 0 },
    { tipo: 'actor', id: 'capataz', en: [NAVE[0] - 4, NAVE[1] - 4], rumbo: 180 },
    { tipo: 'actor', id: 'smau', en: [NAVE[0] - 6, NAVE[1] - 1], rumbo: -120 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'El capataz, manos negras y chaleco, te da unas llaves y una hora. Un camión pequeño. A cambio, dos plazos menos, de golpe.' },
      { quien: null, texto: 'Es la clase de oferta que solo se hace cuando algo huele mal. SMAU anda por el muelle «de casualidad» y te abraza.' },
      { quien: 'smau', texto: 'Primo, por la nacional ni se te ocurra, ¿eh? ¿O ibas por los caminos? Dime, que yo por ti me preocupo.' },
    ] },
    { tipo: 'elegir', titulo: 'La ruta de vuelta', quien: 'smau', pregunta: 'Va, primo, hermano: ¿por dónde tiras?', opciones: [
      { texto: '«Por la nacional, y a casa.»', nota: 'Más rápida, más a la vista', vars: { ruta: 'nacional' } },
      { texto: '«Por los caminos, como las cabras.»', nota: 'Más lenta, más sola', vars: { ruta: 'caminos' } },
    ] },
    { tipo: 'decir', lineas: [{ quien: null, texto: 'SMAU asiente, te da dos palmadas y saca el móvil antes de que te gires.' }] },

    // 2. Recoger el camión en la rotonda de la estación.
    { tipo: 'viaje', a: [ROT[0] + 40, ROT[1] + 30], rumbo: 180, texto: 'Un chófer te acerca en la grúa hasta la rotonda de la estación. No habla.' },
    { tipo: 'quitar', actores: ['capataz', 'smau'] },
    { tipo: 'vehiculo', id: 'camion', modelo: 'camion', color: '#d8d6cf', en: [ROT[0] + 48, ROT[1] + 36], rumbo: 30, mover: true },
    { tipo: 'subir', vehiculo: 'camion', objetivo: 'Sube al camión sin rótulos' },
    { tipo: 'ayuda', texto: 'Camión: frenada larga y giros abiertos. Frena mucho antes de cada curva.', segundos: 8 },

    // 3. (Control) La vuelta.
    { tipo: 'control', id: 'c3', en: [ROT[0] + 48, ROT[1] + 36], rumbo: 30, vehiculo: 'camion' },
    { tipo: 'decir', bloquea: false, lineas: [{ quien: null, texto: 'En el espejo, una luz de scooter aparece, desaparece y aparece.' }] },
    ...emboscada(EMB_N, NACIONAL, 'c4'),
    ...emboscada(EMB_C, CAMINOS, 'c4c'),

    // 4. (Control) Emboscada.
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Un silbido. Dos scooters delante, tres detrás. Es la gente de Nabil, y él va en una.' },
    ] },
    { tipo: 'elegir', titulo: 'Dos maneras', pregunta: 'Te están cerrando.', opciones: [
      { texto: 'Aguantar al volante y abrirte paso hasta las luces del polígono', nota: 'Ruido: el camión llega más lejos', vars: { manera: 'ruido' } },
      { texto: 'Apagar luces, meterte en un camino de viña y abandonar antes de que te rodeen', nota: 'Encaje: menos ruido', vars: { manera: 'encaje' }, ir_a: 'abandonar' },
    ] },
    persecucion(EMB_N, NACIONAL), persecucion(EMB_C, CAMINOS),
    { tipo: 'salto', a: 'cuneta' },
    { etiqueta: 'abandonar', tipo: 'usar', vehiculo: 'camion', boton: 'Abandonar', radio: 60, objetivo: 'Apaga las luces y abandona el camión',
      eventos: { tiempo: { segundos: 20, fallo: 'Tardas demasiado en decidirte. Te rodean con el motor en marcha.' } } },

    // 5. (Control) A pie entre naves.
    { etiqueta: 'cuneta', tipo: 'viaje', a: POL, rumbo: 40, texto: 'El camión acaba en la cuneta. Coges la documentación del porte y echas a correr entre naves.' },
    { tipo: 'quitar', vehiculo: ['camion', 'scoNabil', 'sco2', 'sco3'] },
    { tipo: 'efecto', hacer: [['objeto', { id: 'documentacion', delta: 1 }]] },
    { tipo: 'control', id: 'c5', en: POL, rumbo: 40 },
    { tipo: 'actor', id: 'silbido', en: [1420, 1490], rumbo: 40 },
    { tipo: 'vigilar', id: 'silbido', objeto: 'actor', ronda: [[1420, 1490], [1470, 1530], [1420, 1490]], v: 2.2, alcance: 12, angulo: 80 },
    { tipo: 'ayuda', texto: 'A pie: rompe la línea de visión. Escóndete y deja que pasen.', segundos: 7 },
    { tipo: 'usar', en: H1, radio: 3.5, aPie: true, boton: 'Esconderse', objetivo: 'Escóndete entre los palés del primer muelle',
      eventos: { visto: { de: 'silbido', vars: { visto: true } } } },
    { tipo: 'usar', si: { no: { var: 'visto' } }, en: H2, radio: 3.5, aPie: true, boton: 'Esconderse', objetivo: 'Cruza hasta el contenedor del fondo',
      eventos: { visto: { de: 'silbido', vars: { visto: true } } } },
    { tipo: 'quitar', vigilante: 'silbido' },
    { tipo: 'huir', si: { var: 'visto' }, de: 'silbido', objeto: 'actor', objetivo: 'Te han visto: corre entre las naves', v: 5, radio: 1.6,
      perder: { distancia: 60, lejos: 30, segundos: 6 }, atrapado: { fallo: 'Te alcanzan contra una persiana. La documentación cambia de manos.' } },
    { tipo: 'actor', id: 'nabil', en: [H2[0] + 3, H2[1] + 2], rumbo: 180 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Detrás de un contenedor, un casco que se levanta: Nabil. Te ve. Duda.' },
      { quien: 'nabil', texto: 'Haberte ido por otro lado, tete. Yo no he visto a nadie.' },
      { quien: null, texto: 'Silba para el otro lado. Las scooters se van detrás del silbido.' },
    ] },
    { tipo: 'quitar', actores: ['nabil', 'silbido'] },

    // 6. La nave. Persiana que baja.
    { tipo: 'actor', id: 'capataz', en: [NAVE[0] - 4, NAVE[1] - 4], rumbo: 180 },
    { tipo: 'actor', id: 'chofer', en: [NAVE[0] - 6, NAVE[1] - 8], rumbo: 120 },
    { tipo: 'hablar', con: 'capataz', radio: 4, objetivo: 'Vuelve a la nave y cuéntaselo al capataz', lineas: [
      { quien: null, texto: 'El capataz escucha sin pestañear. Mira los papeles del porte. Luego te mira a ti.' },
      { quien: 'capataz', texto: 'Camión no está. Dinero no está. Tú estás. Mira qué suerte.' },
    ] },
    { tipo: 'viaje', a: [CAP[0] + 6, CAP[1] + 4], rumbo: 0, texto: 'Una persiana que baja.', segundos: 3.5, hacer: [['amanecer', { hora: 540 }], ['salud', { valor: 40 }]] },
    { tipo: 'quitar', actores: ['capataz', 'chofer'] },
    { tipo: 'decir', lineas: [{ quien: null, texto: 'Despiertas en el CAP con una factura en la mano y un mensaje en el móvil.' }] },
    { tipo: 'mensaje', de: 'capataz', texto: 'Mercancía debes tú. Ochocientos. Cuatro viernes. Si falta viernes, voy yo.' },
    { tipo: 'efecto', hacer: [['objeto', { id: 'documentacion', delta: -1 }], ['deudaNave', { delta: 800 }], ['bandera', { clave: 'deuda.aGolpes' }], ['bandera', { clave: 'nabil.yaVeremos' }],
      ['investigacion', { delta: 8 }], ['control', { distrito: 'D4', banda: 'silbido', delta: 5 }]] },
    { tipo: 'efecto', si: ENCAJE, hacer: [['radioPatio', { distrito: 'D6', delta: 3 }]] },
    { tipo: 'efecto', si: RUIDO, hacer: [['radioPatio', { distrito: 'D6', delta: 8 }]] },
  ],
  medallas: [
    { id: 'sinSerVisto', texto: 'Escapar a pie sin ser visto por las scooters', si: { no: { var: 'visto' } } },
    { id: 'lucesApagadas', texto: 'Abandonar el camión antes de que te rodeen', si: [ENCAJE] },
  ],
  recompensa: {
    hacer: [['bandera', { clave: 'golpes' }]],
    texto: ['Golpes: mirar, elegir equipo, ejecutar, escapar', 'Deuda: +800 € «a golpes»', 'Ningún euro'],
  },
};
