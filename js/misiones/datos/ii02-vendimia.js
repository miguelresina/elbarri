// II-2 · Vendimia (misiones/acto-2.md). Género bajo la uva, en caravana de tractores.
// Del guion: «El raïm a sobre. Sempre a sobre. Qui mira a baix és que ja sap.», «Enganxa't al meu cul i no
// frenis com si fossis de ciutat.», «El conductor de la cresta procede a exhibir… ¿esto es garnacha?», «para
// cuando yo no esté fino», la scooter con dos encima y la gorra enorme. El resto (respuestas de Labia, el
// encargado, las narraciones de enlace y las traducciones) es RELLENO a revisar por el autor.
// SIMPLIFICADO: el minijuego de carga es una elección (bien repartido / de cualquier manera); la caravana no
// se mueve sola: el tractor de Yuri te espera en cada tramo y no se mide la distancia ni la sospecha; el
// frenazo no se detecta: si cargaste mal, la uva cae en el margen derrumbado y hay que bajar a recogerla; el
// perro es decorado; el control es una elección de Labia (o Yuri calándose); «soltar el remolque» no cambia
// el vehículo, solo la paga (y te sigue el coche patrulla sobre raíles); la descarga en la cooperativa es llegar a la trasera sin entrar en el cono del
// encargado; no hay báscula ni recinto: la escena ocurre en el punto del mapa de la cooperativa.
const ENCAJE = { var: 'manera', es: 'encaje' }, RUIDO = { var: 'manera', es: 'ruido' };
const MAL = { var: 'carga', es: 'mal' };
const ROT = [-203, 385], COOP = [-830, 472], MARGEN = [-40, 880], DESVIO = [-330, 640];

export default {
  id: 'II-2',
  titulo: 'Vendimia',
  inicio: { en: ['porron', 10, 4], radio: 14, texto: 'Vendimia: Yuri y el Porró te esperan en la masía',
    espera: { quien: 'porron', en: ['porron', 2.6, 0.5], rumbo: 0 } },
  actores: {
    porron: {}, yuri: {}, robocop: {},
    encargado: { como: 'vecino', nombre: 'El encargado', color: '#6b5a3a' },
    gos: { como: 'perro', nombre: 'Un perro' },
  },
  pasos: [
    // 1. (Control) El porche: cargar.
    { tipo: 'control', id: 'c1', en: ['porron', 10, 4], rumbo: 180 },
    { tipo: 'actor', id: 'porron', en: ['porron', 2.6, 0.5], rumbo: 0 },
    { tipo: 'actor', id: 'yuri', en: ['porron', 12, -6], rumbo: 120 },
    { tipo: 'vehiculo', id: 'tractor', modelo: 'tractor_remolque', color: '#7a5a2e', en: ['porron', 16, -10], rumbo: 180 },
    { tipo: 'vehiculo', id: 'tractorYuri', modelo: 'tractor_remolque', color: '#b0392e', en: ['porron', 30, 22], rumbo: 180 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Septiembre. Medio término va en tractor cargado de uva. El Porró tiene una cosecha de la otra que no cabe en el porche.' },
      { quien: 'porron', texto: "El raïm a sobre. Sempre a sobre. Qui mira a baix és que ja sap.", trad: 'La uva encima. Siempre encima. Quien mira abajo es que ya sabe.' },
    ] },
    { tipo: 'elegir', titulo: 'Cargar el remolque', pregunta: 'Fardos abajo, uva encima. ¿Cómo los pones?', opciones: [
      { texto: 'Repartidos por todo el fondo, a ras, y la uva bien colmada', nota: 'Pesa igual en los baches', vars: { carga: 'bien' } },
      { texto: 'Todos atrás, a puñados, y la uva por encima como caiga', nota: 'Más rápido; lo mal puesto asoma', vars: { carga: 'mal' } },
    ] },

    // 2. (Control) Sale la caravana.
    { tipo: 'control', id: 'c2', en: ['porron', 12, -4], rumbo: 180 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Tres tractores de vecinos ya bajan por el camino. Yuri arranca el suyo.' },
      { quien: 'yuri', texto: "Enganxa't al meu cul i no frenis com si fossis de ciutat.", trad: 'Pégate a mi culo y no frenes como si fueras de ciudad.' },
    ] },
    { tipo: 'quitar', actor: 'yuri' },
    { tipo: 'subir', vehiculo: 'tractor', objetivo: 'Sube al tractor con el remolque de uva' },
    { tipo: 'ayuda', texto: 'Tapaderas: cada vehículo y cada carga tienen su nivel de sospecha. En vendimia, nadie mira un tractor con uva.', segundos: 8 },

    // 3. El camino: el margen derrumbado y el perro.
    { tipo: 'vehiculo', id: 'tractorYuri', en: [MARGEN[0] - 6, MARGEN[1] - 14], rumbo: -90, mover: true },
    { tipo: 'actor', id: 'gos', en: [MARGEN[0] + 3, MARGEN[1] - 6], rumbo: 90 },
    { tipo: 'ir', a: MARGEN, radio: 16, enVehiculo: 'tractor', objetivo: 'Sigue a la caravana por el camino de tierra, hacia el pueblo' },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Un margen derrumbado se come medio camino y, en el otro medio, un perro que no piensa moverse. La caravana frena en seco.' },
      { quien: null, si: MAL, texto: 'El remolque cabecea: una caja de uva se va al suelo y debajo asoma una esquina de fardo.' },
      { quien: null, si: { no: MAL }, texto: 'El remolque ni se entera. La uva sigue donde estaba.' },
    ] },
    { tipo: 'usar', si: MAL, en: [MARGEN[0] + 5, MARGEN[1] + 3], radio: 3.5, aPie: true, boton: 'Recoger', objetivo: 'Baja a recoger la uva y tapa la carga', vars: { perdioUva: true } },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Lejos, detrás de la caravana desde la masía, una scooter con dos encima. El de atrás lleva una gorra enorme. Nadie mira.' },
    ] },
    { tipo: 'quitar', actor: 'gos' },
    { tipo: 'elegir', titulo: 'Dos maneras', pregunta: 'En la rotonda de la estación hay control. Los tractores pasan de uno en uno.', opciones: [
      { texto: 'Seguir en la fila y pasar el control con la caravana', nota: 'Encaje: sin abrir la boca de más', vars: { manera: 'encaje' } },
      { texto: 'Salirte de la caravana y rodear la rotonda por los caminos', nota: 'Ruido: más largo y a toda pastilla', vars: { manera: 'ruido' }, ir_a: 'caminos' },
    ] },

    // 4. (Control) Encaje: el control de la rotonda de la estación.
    { tipo: 'vehiculo', id: 'tractorYuri', en: [ROT[0] + 30, ROT[1] + 22], rumbo: -150, mover: true },
    { tipo: 'ir', a: [ROT[0] + 46, ROT[1] + 34], radio: 14, enVehiculo: 'tractor', objetivo: 'Con la caravana hasta la rotonda de la estación' },
    { etiqueta: 'control', tipo: 'control', id: 'c4', en: [ROT[0] + 46, ROT[1] + 34], rumbo: -150, vehiculo: 'tractor' },
    { tipo: 'actor', id: 'robocop', en: [ROT[0] + 36, ROT[1] + 30], rumbo: 30 },
    { tipo: 'vehiculo', id: 'patrullaRot', modelo: 'policia', color: '#f2f4f6', en: [ROT[0] + 30, ROT[1] + 38], rumbo: 30, mover: true },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Robocop, prestado para regular el tráfico, mete la mano en los remolques. Uno a uno.' },
      { quien: 'robocop', texto: 'El conductor de la cresta procede a exhibir… ¿esto es garnacha?' },
    ] },
    { tipo: 'elegir', titulo: 'El control', pregunta: 'Tiene la mano dentro de tu uva.', opciones: [
      { texto: 'Hablarle del grado de la uva', nota: 'Labia', vars: { labia: true }, ir_a: 'labia' },
      { texto: 'Que Yuri se le cale delante adrede', nota: 'Yuri monta el tapón; pasas detrás', vars: { yuriCala: true }, ir_a: 'pasa' },
    ] },
    { etiqueta: 'labia', tipo: 'elegir', titulo: 'Labia', quien: 'robocop', pregunta: 'Se requiere al conductor para que identifique la variedad.', opciones: [
      { texto: '«Xarel·lo, jefe. Once y medio de grado. Y no me la apriete, que la cooperativa me la paga como mosto.»', ir_a: 'pasa' },
      { texto: '«Uva, agente. De la de comer.»', ir_a: 'fardo' },
      { texto: '«Usted mismo, chato. Meta, meta hasta el fondo.»', ir_a: 'fardo' },
    ] },
    { etiqueta: 'fardo', tipo: 'elegir', titulo: 'Toca fardo', pregunta: 'Robocop se queda quieto. Debajo de la uva hay algo que no es uva.', opciones: [
      { texto: 'Soltar el remolque y huir a las viñas', nota: 'Se pierde media carga', vars: { mediaCarga: true }, ir_a: 'huida' },
      { texto: 'Quedarte y sonreír', ir_a: 'pillado' },
    ] },
    { etiqueta: 'pillado', tipo: 'fallo', texto: 'Robocop levanta acta del fardo, de la uva y de la sonrisa.' },
    { etiqueta: 'huida', tipo: 'huir', de: 'patrullaRot', objeto: 'vehiculo', objetivo: 'Huye por las viñas hasta perder a Robocop', campanas: 2, v: 8, radio: 3.8,
      perder: { distancia: 120, lejos: 30, segundos: 6 }, atrapado: { fallo: 'Robocop te cierra el paso entre dos hileras. Acta larga.' } },
    { tipo: 'efecto', hacer: [['investigacion', { delta: 5 }]], ir_a: 'aCoop' },
    { etiqueta: 'pasa', tipo: 'decir', lineas: [
      { quien: null, si: { var: 'yuriCala' }, texto: 'Yuri cala el tractor y lo deja cruzado: «Ai, agent, que és vell i fa el que vol». Robocop le estrena libreta y tú pasas por detrás.' },
      { quien: null, si: { no: { var: 'yuriCala' } }, texto: 'Robocop saca la mano, la huele y apunta «once y medio». Te da paso con la libreta.' },
    ], ir_a: 'aCoop' },

    // 4 bis. Ruido: por los caminos, esquivando la rotonda.
    { etiqueta: 'caminos', tipo: 'control', id: 'c4r', en: MARGEN, rumbo: -90, vehiculo: 'tractor' },
    { tipo: 'ir', a: DESVIO, radio: 18, enVehiculo: 'tractor', objetivo: 'Rodea la rotonda por los caminos, sin pisar la carretera más de lo justo' },
    { tipo: 'vehiculo', si: MAL, id: 'patrulla', modelo: 'policia', color: '#f2f4f6', en: [DESVIO[0] + 60, DESVIO[1] - 50], rumbo: 150, mover: true },
    { tipo: 'decir', si: MAL, bloquea: false, lineas: [{ quien: null, texto: 'El remolque va dejando racimos en el asfalto. Detrás, unas luces azules los van siguiendo.' }] },
    { tipo: 'huir', si: MAL, de: 'patrulla', objeto: 'vehiculo', objetivo: 'Te siguen el rastro de uva: piérdelos por las viñas', campanas: 2, v: 9, radio: 3.8,
      perder: { distancia: 150, lejos: 30, segundos: 6 }, atrapado: { fallo: 'Te cierran el camino. El remolque, la uva y lo de debajo, al depósito.' } },
    { tipo: 'efecto', si: MAL, vars: { perdioUva: true } },
    { tipo: 'quitar', si: MAL, vehiculo: 'patrulla' },

    // 5. (Control) La cooperativa.
    { etiqueta: 'aCoop', tipo: 'quitar', actor: 'robocop', vehiculo: 'patrullaRot' },
    { tipo: 'vehiculo', id: 'tractorYuri', en: [COOP[0] + 20, COOP[1] + 14], rumbo: 180, mover: true },
    { tipo: 'ir', a: [COOP[0] + 30, COOP[1] + 4], radio: 14, enVehiculo: 'tractor', objetivo: 'Lleva la uva a la bodega cooperativa' },
    { tipo: 'control', id: 'c5', en: [COOP[0] + 30, COOP[1] + 4], rumbo: 180, vehiculo: 'tractor' },
    { tipo: 'actor', id: 'encargado', en: [COOP[0] + 18, COOP[1] + 2], rumbo: 0 },
    { tipo: 'vigilar', id: 'encargado', objeto: 'actor', ronda: [[COOP[0] + 18, COOP[1] + 2], [COOP[0] + 18, COOP[1] + 12], [COOP[0] + 18, COOP[1] + 2]], v: 1, alcance: 9, angulo: 70 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Cola en la báscula. La uva se descarga delante; los fardos, por detrás, mientras el encargado mira el ticket.' },
      { quien: 'encargado', texto: "Tiquet, matrícula i varietat. I a la bàscula no m'hi aparqueu, collons, que després peso tractors.", trad: 'Ticket, matrícula y variedad. Y en la báscula no me aparquéis, cojones, que luego peso tractores.' },
    ] },
    { tipo: 'usar', en: [COOP[0] - 14, COOP[1] - 20], radio: 4, aPie: true, boton: 'Descargar', objetivo: 'Descarga los fardos por la trasera mientras el encargado mira el ticket',
      eventos: { visto: { de: 'encargado', fallo: 'El encargado levanta la vista del ticket. «I tu, què hi portes, aquí darrere?»' } } },
    { tipo: 'quitar', vigilante: 'encargado' },

    // 6. La paga y el saquito.
    { tipo: 'actor', id: 'porron', en: [COOP[0] - 11, COOP[1] - 22], rumbo: 180 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'El Porró cuenta billetes con el pulgar mojado y te paga tu parte.' },
      { quien: null, si: { var: 'mediaCarga' }, texto: 'La mitad: la otra media carga se quedó en la rotonda con el remolque.' },
      { quien: null, texto: 'Luego saca un saquito de tela y te lo guarda aparte: «para cuando yo no esté fino». Semillas.' },
    ] },
    { tipo: 'efecto', si: { no: { var: 'mediaCarga' } }, hacer: [['dinero', { sucio: 300 }]] },
    { tipo: 'efecto', si: { var: 'mediaCarga' }, hacer: [['dinero', { sucio: 150 }]] },
    { tipo: 'efecto', hacer: [['deudaNave', { delta: -200 }], ['objeto', { id: 'saquito', delta: 1 }], ['bandera', { clave: 'cultivo.saquito' }],
      ['investigacion', { delta: 5 }], ['respeto', { tipo: 'personas', id: 'porron', delta: 1 }], ['respeto', { tipo: 'colles', id: 'pagesia', delta: 1 }],
      ['control', { distrito: 'D7', banda: 'clan', delta: 10 }]] },
    { tipo: 'efecto', si: ENCAJE, hacer: [['radioPatio', { distrito: 'D7', delta: 2 }]] },
    { tipo: 'efecto', si: RUIDO, hacer: [['radioPatio', { distrito: 'D7', delta: 8 }]] },
    { tipo: 'quitar', actores: ['porron', 'encargado'], vehiculo: 'tractorYuri' },
  ],
  medallas: [
    { id: 'racimo', texto: 'Llegar sin perder un racimo', si: [{ no: { var: 'perdioUva' } }, { no: { var: 'mediaCarga' } }] },
    { id: 'sinLabia', texto: 'Cruzar la rotonda sin usar Labia', si: [ENCAJE, { no: { var: 'labia' } }] },
    { id: 'fila', texto: 'No salirse de la fila', si: [ENCAJE, { no: { var: 'mediaCarga' } }] },
  ],
  recompensa: {
    hacer: [['bandera', { clave: 'tapaderas' }], ['bandera', { clave: 'tapadera.tractorRemolque' }]],
    texto: ['Tapaderas: cada vehículo y carga, con su sospecha', 'Tractor con remolque disponible', 'Deuda: −200 €', 'Un saquito de semillas'],
  },
};
