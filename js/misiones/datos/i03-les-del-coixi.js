// I-3 · Les del Coixí (misiones/acto-1.md). Carrera contra un rumor que va andando de portal en portal.
// Del guion: «…tens un cocodril. Un cocodril!», «Tu fes els encàrrecs. Les mentides ja les faig jo…»,
// «Doncs a mi m'han dit que ara va a missa.» / «Qui, el veneçolà? Calla!». El resto, relleno a revisar.
// SIMPLIFICADO: «sin correr» y saludar a los vecinos no se comprueban; el rumor es un tiempo por nodo,
// no una vecina que se pueda adelantar; los bolillos reutilizan el minijuego de trazar; la venta de la
// Rambla es una elección (no usa clientes del módulo de dealing); «El Xafarder» es la ficha de Radio Patio.
const ENCAJE = { var: 'manera', es: 'encaje' }, RUIDO = { var: 'manera', es: 'ruido' };
const TARDE = { segundos: 70, fallo: 'El rumor llega a la peluquería antes que tú. Radio Patio sube.', tras: [['radioPatio', { distrito: 'D1', delta: 10 }]] };

export default {
  id: 'I-3',
  titulo: 'Les del Coixí',
  inicio: { en: ['voltes', 0, 0], radio: 10, texto: 'La Iaia quiere verte en los portales de Les Voltes',
    espera: { quien: 'iaia', en: ['voltes', 4, 3.3], rumbo: 200 } },
  actores: {
    iaia: {}, vecinaRambla: { como: 'vecina', figura: 'vecina', nombre: 'Una vecina', color: '#a04060' }, cliente: { como: 'cliente', figura: 'chico', nombre: 'Un cliente', color: '#1f618d', icono: true },
    puntaire1: { como: 'vecina', figura: 'vecina-mayor', nombre: 'Una puntaire', color: '#7d5a8c' }, puntaire2: { como: 'vecina', figura: 'vecina-mayor', nombre: 'Otra puntaire', color: '#4a7a6a' },
  },
  pasos: [
    // 1. (Control) Tres recados.
    { tipo: 'control', id: 'c1', en: ['voltes', 0, 1], rumbo: 0 },
    { tipo: 'actor', id: 'iaia', en: ['voltes', 4, 3.3], rumbo: 200 },
    { tipo: 'hablar', con: 'iaia', objetivo: 'Habla con la Iaia', lineas: [
      { quien: 'iaia', texto: 'Ai, fill meu… a la del segon li han dit que tens un cocodril. Un cocodril!', trad: 'Ay, hijo mío… a la del segundo le han dicho que tienes un cocodrilo. ¡Un cocodrilo!' },
      { quien: 'iaia', texto: 'Tu fes els encàrrecs. Les mentides ja les faig jo, que hi tinc pràctica.', trad: 'Tú haz los recados. Las mentiras ya las hago yo, que tengo práctica.' },
    ] },
    { tipo: 'efecto', hacer: [['bandera', { clave: 'hud.radioPatio' }], ['objeto', { id: 'cojin', delta: 1 }]] },
    { tipo: 'ayuda', texto: 'Radio Patio de D1: para que las puntaires hablen bien de ti, tres recados.', segundos: 7 },

    // 2. El cojín, a la Casa de Cultura.
    { tipo: 'entregar', objeto: 'cojin', en: ['cultura', 0, 0], radio: 4, aPie: true, boton: 'Dejar', objetivo: 'Recado 1: lleva el cojín nuevo a la Casa de Cultura, sin correr (correr descose)' },

    // 3. (Control) La receta, a la Rambla. Menudeo de ensanche.
    { tipo: 'control', id: 'c2', en: ['cultura', 0, 0], rumbo: 0 },
    { tipo: 'recoger', objeto: 'receta', en: ['farmacia', 0, 0], radio: 4, aPie: true, boton: 'Recoger', objetivo: 'Recado 2: recoge la receta en la farmacia' },
    { tipo: 'actor', id: 'vecinaRambla', en: ['rambla', 3, -2], rumbo: 180 },
    { tipo: 'actor', id: 'cliente', en: ['rambla', -8, 3], rumbo: 0 },
    { tipo: 'hablar', con: 'vecinaRambla', objetivo: 'Llévale la receta a la vecina de la Rambla Gener', lineas: [
      { quien: 'vecinaRambla', texto: 'Gràcies, maco. Ja li diré a la teva àvia que ets un sol.', trad: 'Gracias, guapo. Ya le diré a tu abuela que eres un sol.' },
      { quien: null, texto: 'En un banco, un cliente te hace una seña.' },
    ] },
    { tipo: 'efecto', hacer: [['objeto', { id: 'receta', delta: -1 }]] },
    { tipo: 'elegir', titulo: 'Menudeo de ensanche', pregunta: 'El cliente quiere lo suyo. La vecina aún mira.', opciones: [
      { texto: 'Dejarlo para luego', nota: 'Nadie ve nada' },
      { texto: 'Venderle delante de la vecina', nota: '+40 € para la deuda; el ensanche se entera', vars: { vendio: true },
        hacer: [['radioPatio', { distrito: 'D2', delta: 3 }], ['deudaNave', { delta: -40 }]] },
    ] },
    { tipo: 'quitar', actores: ['vecinaRambla', 'cliente'] },

    // 4. (Control) Contrarrumor.
    { tipo: 'control', id: 'c3', en: ['voltes', 0, 1], rumbo: 0 },
    { tipo: 'decir', lineas: [{ quien: null, texto: 'El rumor ya anda: del Carrer Major a la peluquería, de boca en boca y sin prisa.' }] },
    { tipo: 'elegir', titulo: 'Contrarrumor', pregunta: '¿Qué versión siembras?', opciones: [
      { texto: 'Creíble: «Ayuda a su abuela con los recados»', vars: { manera: 'encaje', version: 'creible' } },
      { texto: 'Dulce: «Ahora va a misa»', vars: { manera: 'encaje', version: 'dulce' } },
      { texto: 'Absurda, a voces y pagando una ronda en el bar', nota: 'Ruido: 20 €; baja deprisa y alguien se queda con la copla', vars: { manera: 'ruido', version: 'absurda' }, hacer: [['cobrar', { max: 20 }]] },
    ] },
    { tipo: 'usar', en: ['voltes', 8, 0], radio: 4, aPie: true, boton: 'Sembrar', objetivo: 'Siembra tu versión en el puesto (1 de 3) antes de que llegue el rumor', eventos: { tiempo: TARDE } },
    { tipo: 'usar', en: [-20, -22], radio: 4, aPie: true, boton: 'Sembrar', objetivo: 'En el portal (2 de 3)', eventos: { tiempo: TARDE } },
    { tipo: 'usar', en: [38, 46], radio: 4, aPie: true, boton: 'Sembrar', objetivo: 'En el bar de la plaza (3 de 3)', eventos: { tiempo: TARDE } },
    { tipo: 'elegir', titulo: 'Labia', pregunta: '«¿Y tú cómo lo sabes?»', opciones: [
      { texto: '«Porque me lo ha dicho la del segundo, que lo ve todo.»', vars: { cuela: true } },
      { texto: '«Porque lo digo yo, que soy de fiar.»' },
      { texto: '«A ti qué te importa.»' },
    ] },
    { tipo: 'decir', lineas: [
      { quien: 'puntaire1', texto: 'Doncs a mi m\'han dit que ara va a missa.', trad: 'Pues a mí me han dicho que ahora va a misa.' },
      { quien: 'puntaire2', texto: 'Qui, el veneçolà? Calla!', trad: '¿Quién, el venezolano? ¡Calla!' },
    ] },
    { tipo: 'efecto', hacer: [['bandera', { clave: 'hab.contrarrumor' }]] },

    // 5. (Control) Bolillos con las puntaires.
    { tipo: 'control', id: 'c4', en: ['voltes', 2, 1], rumbo: 0 },
    { tipo: 'actor', id: 'puntaire1', en: ['voltes', 6, 3.4], rumbo: 200 },
    { tipo: 'actor', id: 'puntaire2', en: ['voltes', 2.4, 3.4], rumbo: -20 },
    { tipo: 'usar', con: 'iaia', radio: 3.2, aPie: true, boton: 'Sentarse', objetivo: 'Recado 3: siéntate con las puntaires' },
    { tipo: 'minijuego', juego: 'pintar', resultado: 'bolillos', datos: { titulo: 'Bolillos', nota: 'Trenza el patrón: mantén el dedo y pasa por los alfileres, en orden.', firma: '' } },
    { tipo: 'decir', lineas: [{ quien: null, texto: 'Trenzas y callas. Ellas no: esta semana Robocop patrulla por donde dicen ellas.' }] },

    // 6. Veredicto.
    { tipo: 'decir', lineas: [
      { quien: 'iaia', texto: 'A partir d\'avui, el meu net «ajuda molt».', trad: 'A partir de hoy, mi nieto «ayuda mucho».' },
      { quien: null, texto: 'Te enseña la baldosa suelta de la entrada.' },
    ] },
    { tipo: 'efecto', si: ENCAJE, hacer: [['radioPatio', { distrito: 'D1', delta: -15 }]] },
    { tipo: 'efecto', si: RUIDO, hacer: [['radioPatio', { distrito: 'D1', delta: -8 }]] },
    { tipo: 'efecto', hacer: [['respeto', { tipo: 'colles', id: 'coixi', delta: 1 }], ['investigacion', { delta: -2 }]] },
  ],
  medallas: [
    { id: 'patron', texto: 'Patrón de bolillos sin levantar el dedo (en menos de 8 s)', si: { var: 'bolillosRapido' } },
    { id: 'limpio', texto: 'Los tres recados y que lo cuenten ellas', si: [ENCAJE, { var: 'cuela' }] },
  ],
  recompensa: {
    hacer: [['bandera', { clave: 'refugio.iaia' }], ['bandera', { clave: 'zulo.iaia' }], ['bandera', { clave: 'avisos.control' }], ['bandera', { clave: 'clientes.ensanche' }]],
    texto: ['Contrarrumor', 'La casa de la Iaia como refugio y zulo', 'Avisos de control', 'Clientes del ensanche'],
  },
};
