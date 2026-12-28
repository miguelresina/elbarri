// II-1 · Corredores (misiones/acto-2.md). Montar una plantilla sin decir la palabra «plantilla».
// Del guion: «Tú no vendes, tete. Tú preocúpate de que vendan. Es peor.», «¿Hay contrato? Vale. ¿Hay lunes
// libres? Porque sin lunes libres no.», «Chato, aquí no hay jefe. Hay uno que paga, que soy yo, y ya me duele.»
// El resto de frases (las de los candidatos, las respuestas de Labia, las cuentas) es RELLENO a revisar por el autor.
// SIMPLIFICADO: no existe el sistema de corredores (lealtad, discreción, labia): los contratados quedan como
// banderas `corredor.<id>` y no dan ingresos entre misiones; la ficha del móvil es una línea de ayuda; el saludo
// de Nabil cambia con la bandera `i8.pacto` (dos narraciones de relleno); el scooter prestado se da desde el principio (el guion lo da en el paso 3);
// «surtir» es un botón en cada punto, sin género de verdad; el aviso es un botón «Claxon» con diez segundos
// el campo y el pabellón se usan en el punto libre más próximo al del canon (que cae dentro de lo construido);
// (el municipal no ve: solo pasa); el corredor «quemado» es la pantalla de fallo; los puntos de venta no se
// gestionan, solo se eligen entre esquinas verdes (ruido) o el ensanche (encaje).
const ENCAJE = { var: 'manera', es: 'encaje' }, RUIDO = { var: 'manera', es: 'ruido' }, MONI = { var: 'moni' };
const EST = [-310, 617], CAMPO = [-298, 394], PAB = [-398, -290], MURO = [-290, 560], ENS = [-382, 364];
const QUEMADO = 'La local identifica a tu corredor: pierde el género que llevaba y queda «quemado» dos días.';

// Un punto de venta de la prueba de fuego: llegar, surtir y avisar a tiempo cuando pasa la local.
const punto = (n, quien, nombre, en, si) => [
  { tipo: 'actor', id: quien, en: [en[0] + 2, en[1] + 1], rumbo: 180, si },
  { tipo: 'usar', si, con: quien, boton: 'Surtir', radio: 4, objetivo: `Surte a ${nombre} en su punto (${n} de 2)` },
  { tipo: 'actor', si, id: 'local', en: [en[0] + 12, en[1] + 4], rumbo: 180, anda: { ruta: [[en[0] + 6, en[1] + 4], [en[0] - 20, en[1] + 4]], v: 1.3 } },
  { tipo: 'usar', si, en, radio: 40, boton: 'Claxon', objetivo: '¡La local dobla la esquina! Claxon, ya', cronoInicia: 'aviso' + n,
    eventos: { tiempo: { segundos: 10, fallo: QUEMADO } } },
  { tipo: 'efecto', si, cronoPara: 'aviso' + n },
  { tipo: 'decir', si, bloquea: false, lineas: [{ quien: null, texto: `Pitas, y ${nombre} ya está mirando un escaparate. El municipal pasa de largo.` }] },
  { tipo: 'quitar', si, actor: 'local' },
];

export default {
  id: 'II-1',
  titulo: 'Corredores',
  inicio: { en: EST, radio: 10, texto: 'Un silbido desde el andén: Nabil te espera en la estación',
    espera: { quien: 'nabil', en: [EST[0] + 3, EST[1] + 2], rumbo: 180 } },
  actores: {
    nabil: {},
    pelut: { como: 'chaval', nombre: 'El Pelut', color: '#7a5c3a' },
    sole: { como: 'vecina', nombre: 'La Sole', color: '#b0486b' },
    moni: { como: 'chaval', nombre: 'El Moni', color: '#3f7fbf' },
    local: { como: 'vecino', nombre: 'El municipal', color: '#1f2f55' },
  },
  pasos: [
    // 1. (Control) El silbido.
    { tipo: 'control', id: 'c1', en: EST, rumbo: 0 },
    { tipo: 'actor', id: 'nabil', en: [EST[0] + 3, EST[1] + 2], rumbo: 180 },
    { tipo: 'vehiculo', id: 'scooter', modelo: 'scooter', color: '#2f8f5b', en: [EST[0] + 5, EST[1] - 2], rumbo: 180 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Un silbido desde el andén. Nabil está sentado en su scooter, con las llaves de otra en el dedo.' },
      { quien: null, si: { bandera: 'i8.pacto', es: 'pactado' }, texto: 'Se baja y te choca el puño.' },
      { quien: null, si: { bandera: 'i8.pacto', es: 'peleado' }, texto: 'No se baja. Saluda con la barbilla.' },
      { quien: 'nabil', texto: 'Tú no vendes, tete. Tú preocúpate de que vendan. Es peor.' },
      { quien: 'nabil', texto: 'Que no te sise, que no cante y que sepa vender. Las tres en el mismo chaval no las he visto nunca.' },
      { quien: 'nabil', texto: 'Coge la scooter. Prestada, ¿eh? Que tú eres de irte sin decir adiós.' },
    ] },
    { tipo: 'ayuda', texto: 'Corredores: mira su lealtad, su discreción y su labia. Ellos venden; tú surtes, pagas y das la cara.', segundos: 8 },
    { tipo: 'subir', vehiculo: 'scooter', objetivo: 'Sube a la scooter prestada' },

    // 2. (Control) El Pelut, en el antiguo campo.
    { tipo: 'control', id: 'c2', en: [EST[0] + 5, EST[1] - 2], rumbo: 180, vehiculo: 'scooter' },
    { tipo: 'actor', id: 'pelut', en: CAMPO, rumbo: 90 },
    { tipo: 'hablar', con: 'pelut', radio: 4, objetivo: 'Primer candidato: el Pelut, en el antiguo campo de fútbol', lineas: [
      { quien: null, texto: 'El Pelut, veinte años. Repartió publicidad un verano y tiró la mitad al contenedor.' },
      { quien: 'pelut', texto: "Eh, que l'altra meitat la repartí. Buzón por buzón. Bueno, portal por portal." },
    ] },
    { tipo: 'elegir', titulo: 'Labia', quien: 'pelut', pregunta: 'Va, ¿i jo què? ¿Cuánto cae?', opciones: [
      { texto: '«Uno de cada cinco, chato. Y lo que acabe en el contenedor lo pagas tú.»', nota: 'Comisión a la baja', vars: { bajaPelut: true } },
      { texto: '«La mitad, vato. Como hermanos.»', nota: 'Comisión alta' },
      { texto: '«Eso luego. Tú vende.»', nota: 'Comisión alta: lo hablará él' },
    ] },
    { tipo: 'efecto', hacer: [['bandera', { clave: 'corredor.pelut' }]] },

    // 3. La Sole, en el aparcamiento del pabellón.
    { tipo: 'actor', id: 'sole', en: PAB, rumbo: 90 },
    { tipo: 'hablar', con: 'sole', radio: 4, objetivo: 'Segunda candidata: la Sole, en el aparcamiento del pabellón', lineas: [
      { quien: null, texto: 'La Sole, veintiún años, cajera a media jornada. Lo apunta todo en una libreta más ordenada que la tuya.' },
      { quien: 'sole', texto: '¿Hay contrato? Vale. ¿Hay lunes libres? Porque sin lunes libres no.' },
      { quien: 'trejo', texto: 'Chato, aquí no hay jefe. Hay uno que paga, que soy yo, y ya me duele.' },
    ] },
    { tipo: 'elegir', titulo: 'Labia', quien: 'sole', pregunta: 'Cobro los viernes. Y el lunes yo no existo.', opciones: [
      { texto: '«Por día. Y el lunes la gente también tiene vicios.»', nota: 'Comisión alta: se lo cobra' },
      { texto: '«Viernes y lunes, tuyos. A cambio, tu parte a la baja. Apúntalo, que tú lo apuntas todo.»', nota: 'Comisión a la baja', vars: { bajaSole: true } },
      { texto: '«Lo que tú digas, jefa.»', nota: 'Comisión alta' },
    ] },
    { tipo: 'efecto', hacer: [['bandera', { clave: 'corredor.sole' }]] },

    // 4. (Control) El Moni, en la Rambla Gener.
    { tipo: 'control', id: 'c4', en: PAB, rumbo: 0, vehiculo: 'scooter' },
    { tipo: 'actor', id: 'moni', en: ['rambla', 0, 0], rumbo: 90 },
    { tipo: 'hablar', con: 'moni', radio: 4, objetivo: 'Tercer candidato: el Moni, en la Rambla Gener', lineas: [
      { quien: null, texto: 'El Moni. Mayor de edad y con cara de no haberlo sido nunca.' },
      { quien: 'moni', texto: 'Yo vendo lo que sea, bro. A mi primo le vendí su bici. La suya. Dos veces. Tú pregunta, pregunta.' },
    ] },
    { tipo: 'elegir', titulo: 'Decisión', pregunta: 'El Moni vende mucho y canta fácil.', opciones: [
      { texto: 'Dejarlo estar', nota: 'Dos corredores que saben callar' },
      { texto: 'Contratarlo', nota: 'Más ingresos, más Investigación', vars: { moni: true }, hacer: [['bandera', { clave: 'corredor.moni' }]] },
    ] },
    { tipo: 'elegir', si: MONI, titulo: 'Labia', quien: 'moni', pregunta: 'Yo valgo por dos, bro. Dos sueldos.', opciones: [
      { texto: '«Vales por dos y hablas por cuatro. Cobras por uno.»', nota: 'Comisión a la baja', vars: { bajaMoni: true } },
      { texto: '«Venga, por dos. Pero calladito.»', nota: 'Comisión alta' },
    ] },
    { tipo: 'elegir', titulo: 'Dos maneras', pregunta: '¿Dónde los colocas?', opciones: [
      { texto: 'En el ensanche, donde no manda nadie, y a Nabil su parte', nota: 'Encaje: menos ingresos, pacto intacto', vars: { manera: 'encaje' } },
      { texto: 'En las esquinas verdes de la estación, sin pagar peaje', nota: 'Ruido: más ingresos; los del silbido toman nota', vars: { manera: 'ruido' } },
    ] },

    // 5. (Control) Prueba de fuego.
    { tipo: 'control', id: 'c5', en: ['rambla', 0, 4], rumbo: 0, vehiculo: 'scooter' },
    { tipo: 'quitar', actores: ['pelut', 'sole', 'moni'] },
    { tipo: 'ayuda', texto: 'Surte a los tuyos en sus puntos antes de que se enfríe la tarde. Si pasa la local, claxon.', segundos: 8 },
    ...punto(1, 'sole', 'la Sole', PAB, ENCAJE),
    ...punto(2, 'pelut', 'el Pelut', ENS, ENCAJE),
    ...punto(1, 'pelut', 'el Pelut', CAMPO, RUIDO),
    ...punto(2, 'sole', 'la Sole', MURO, RUIDO),
    { tipo: 'efecto', si: ENCAJE, hacer: [['dinero', { sucio: 80 }]] },
    { tipo: 'efecto', si: RUIDO, hacer: [['dinero', { sucio: 120 }]] },
    { tipo: 'efecto', si: MONI, hacer: [['dinero', { sucio: 40 }]] },

    // 6. Cuentas en el banco del andén.
    { tipo: 'actor', id: 'nabil', en: [EST[0] + 3, EST[1] + 2], rumbo: 180 },
    { tipo: 'ir', a: EST, radio: 8, objetivo: 'Cuentas en el banco del andén de la estación' },
    { tipo: 'quitar', actores: ['pelut', 'sole'] },
    { tipo: 'actor', id: 'pelut', en: [EST[0] + 1, EST[1] - 2], rumbo: 90 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Cuentas en el banco del andén. A la Sole le cuadra al céntimo. Al Pelut le faltan diez euros.' },
      { quien: 'pelut', texto: 'Se me habrán caído, tete. Del bolsillo. Del de dentro. El de la cremallera.' },
    ] },
    { tipo: 'elegir', titulo: 'Decisión', pregunta: 'Faltan diez euros.', opciones: [
      { texto: 'Perdonárselos', nota: 'Lealtad +', vars: { cuentas: 'perdonar' }, hacer: [['bandera', { clave: 'corredor.pelut.lealtad', valor: 1 }]] },
      { texto: 'Descontárselos', nota: 'Lealtad −', vars: { cuentas: 'descontar' }, hacer: [['bandera', { clave: 'corredor.pelut.lealtad', valor: -1 }], ['dinero', { sucio: 10 }]] },
      { texto: 'Reírte y apuntarlo', nota: 'Nada, de momento', vars: { cuentas: 'apuntar' } },
    ] },
    { tipo: 'decir', si: ENCAJE, lineas: [{ quien: null, texto: 'Nabil se guarda su parte sin contarla y choca el puño.' }] },
    { tipo: 'decir', si: RUIDO, lineas: [{ quien: null, texto: 'Nabil no se baja. «Esta esquina tiene dueño», dice, y arranca.' }] },
    { tipo: 'efecto', si: ENCAJE, hacer: [['radioPatio', { distrito: 'D2', delta: 3 }], ['respeto', { tipo: 'personas', id: 'nabil', delta: 1 }], ['cobrar', { max: 20 }]] },
    { tipo: 'efecto', si: RUIDO, hacer: [['radioPatio', { distrito: 'D2', delta: 8 }], ['control', { distrito: 'D3', banda: 'silbido', delta: -5 }]] },
    { tipo: 'efecto', hacer: [['investigacion', { delta: 5 }], ['control', { distrito: 'D2', banda: 'clan', delta: 15 }]] },
    { tipo: 'efecto', si: MONI, hacer: [['investigacion', { delta: 5 }]] },
    { tipo: 'quitar', vehiculo: 'scooter', actores: ['pelut', 'nabil'] },
  ],
  medallas: [
    { id: 'sinAlarma', texto: 'Surtir los dos puntos avisando a la primera (claxon en menos de 4 s)', si: [{ crono: 'aviso1', menor: 4 }, { crono: 'aviso2', menor: 4 }] },
    { id: 'comisiones', texto: 'Cerrar todas las comisiones a la baja', si: [{ var: 'bajaPelut' }, { var: 'bajaSole' }, { alguna: [{ no: MONI }, { var: 'bajaMoni' }] }] },
    { id: 'sinMoni', texto: 'No contratar al Moni', si: { no: MONI } },
  ],
  recompensa: {
    hacer: [['bandera', { clave: 'corredores' }]],
    texto: ['Corredores: el Pelut y la Sole venden por ti', 'Panel de plantilla en «Notas»'],
  },
};
