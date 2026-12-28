// II-6 · El día del desalojo (misiones/acto-2.md). Dos frentes: la puerta y el papel. Lemuria se salva siempre.
// No es cinemática (canon §1, punto 24): todo es texto.
// Del guion: «Yo no prometo que os quedéis. Prometo que no os echan sin leer.», «Ai, fill meu, jo només venia
// a fer puntes. Aquí mateix, a la porta.», «Quaranta-dos pots. Quaranta-dos. Si entren són quaranta-tres i
// això no pot ser.», «Big S está escribiendo…» y «SUSPENDIDO». TODO lo demás es RELLENO A REVISAR POR EL AUTOR.
// SIMPLIFICADO:
//  - Prueba 1 (el papel): tres escondites de Nome con botón «Buscar» y un tiempo por escondite; si se acaba,
//    suena el claxon y se sigue sin papel.
//  - Prueba 2 (el inventario): no hay minijuego de cuenta ni juntas: tres cosas que tocar en orden, con tiempo;
//    cada una que se pasa de tiempo es un fallo de Nome. Hay inventario salvo que fallen las tres.
//  - Prueba 3 (las firmas): las dan si Radio Patio D1 < 50; si no, una pregunta de Labia. IA-1 no existe aún
//    (se mira la bandera `ia1`, que hoy nadie pone).
//  - Aguante: no hay barra ni asignación del Clan a puertas y ventanas. Son dos botones «Apuntalar» y tres
//    turnos de elección (a quién mandas); el primer error se perdona, el segundo es «Aguante a cero» y se
//    repite desde el control 4.
//  - El juzgado no existe: es un fundido y tres asaltos de elección; cada prueba reunida es una opción más.
//    No hay pulso de ritmo de remate.
//  - No hay comisión con modelo propio, ni grúa rotulada del cerrajero (es la grúa gris), ni puntaires
//    (salen la Iaia y Brian), ni Kcho en el tejado (está en la era). Nadie puede agredir a nadie.
//  - El coleccionable (papel sellado) y la carta extra de III-9 son banderas: `coleccion.papelJuzgado` y
//    `carta.papelSellado`. La pintada LEMURIA es un fijo del mundo que enciende la bandera `firma.lemuria`.
const ENCAJE = { var: 'manera', es: 'encaje' }, RUIDO = { var: 'manera', es: 'ruido' };
const TRES = [{ var: 'papel' }, { var: 'inventario' }, { var: 'firmas' }];
const buscar = (n, donde, en, mas = {}) => ({ tipo: 'usar', en, radio: 2.8, aPie: true, boton: 'Buscar', objetivo: `Busca el papel del juzgado en los escondites de Nome (${n} de 3): ${donde}`,
  eventos: { tiempo: { segundos: 40, ir_a: 'claxon' } }, ...mas });
const contar = (n, nombre, en) => ({ tipo: 'usar', en, radio: 2.8, aPie: true, boton: 'Contar', objetivo: `Cuenta con Nome (${n} de 3): ${nombre}. Rápido, que pierde el hilo`,
  eventos: { tiempo: { segundos: 30, vars: { ['hilo' + n]: true, juntas: true } } } });
// Un turno de Aguante: `buena` es el índice de la respuesta que aguanta. Un error se perdona; el segundo es Aguante a cero.
const turno = (pregunta, textos, buena) => ({ tipo: 'elegir', titulo: 'Aguante', pregunta, opciones: textos.flatMap((texto, i) => i === buena ? [{ texto }]
  : [{ texto, si: { no: { var: 'tocado' } }, vars: { tocado: true } }, { texto, si: { var: 'tocado' }, ir_a: 'aguanteCero' }]) });

export default {
  id: 'II-6',
  titulo: 'El día del desalojo',
  inicio: { en: ['lemuria', 8, 0], radio: 14, rumbo: 180, texto: 'Día 0 del desalojo. Big S te espera en Lemuria, con corbata',
    espera: { quien: 'bigs', en: ['lemuria', 5, -2], rumbo: 20 } },
  actores: {
    bigs: {}, nome: {}, yuri: {}, brian: {}, iaia: {}, robocop: {},
    kcho: { como: 'chaval', nombre: 'Kcho', color: '#2c2c34' }, perro: { como: 'perro', nombre: 'El perro' },
    secretaria: { como: 'vecina', nombre: 'La comisión judicial', color: '#4a4f66' },
    cerrajero: { como: 'vecino', nombre: 'El cerrajero', color: '#c27a2c' },
    letrada: { como: 'vecina', nombre: 'La letrada de oficio', color: '#333a55' },
  },
  pasos: [
    // 1. (Control) Amanecer. Big S pide tres cosas. Prueba 1: el papel.
    { tipo: 'efecto', hacer: [['amanecer', { hora: 420 }]] },
    { tipo: 'control', id: 'c1', en: ['lemuria', 8, 0], rumbo: 180 },
    { tipo: 'actor', id: 'bigs', en: ['lemuria', 5, -2], rumbo: 20 },
    { tipo: 'actor', id: 'nome', en: ['lemuria', 4, 6], rumbo: -120 },
    { tipo: 'prop', id: 'botesNome', modelo: 'botes', en: ['lemuria', 4.9, 6.9] },
    { tipo: 'hablar', con: 'bigs', objetivo: 'Habla con Big S: lleva camisa, corbata y prisa', lineas: [
      { quien: null, texto: 'Amanece. Big S con corbata: tiene el tren en veinte minutos.' },
      { quien: 'bigs', texto: 'Tres cosas. El papel que arrancaste de la puerta, el original. Lo que hay dentro, contado. Y firmas de vecinos, de las de boli.' },
      { quien: 'bigs', texto: 'Yo no prometo que os quedéis. Prometo que no os echan sin leer.' },
      { quien: 'nome', texto: 'El paper el tinc jo. En un lloc segur… En tinc tres, de llocs segurs.', trad: 'El papel lo tengo yo. En un sitio seguro… Tengo tres, de sitios seguros.' },
    ] },
    { tipo: 'quitar', actor: 'bigs' },
    { tipo: 'ayuda', texto: 'Cada prueba que reúnas será una carta de Big S en el juzgado.', segundos: 7 },
    buscar(1, 'detrás de los botes', ['lemuria', 4.9, 6.9]),
    buscar(2, 'bajo la trampilla', ['lemuria', -3, 8.6]),
    buscar(3, 'en el canalón de atrás', ['lemuria', -9.6, 3], { vars: { papel: true }, lineas: [{ quien: null, texto: 'Doblado en ocho dentro de una bolsa de pipas. Con su sello y una mancha de espray lila.' }] }),
    { etiqueta: 'claxon', tipo: 'decir', si: { no: { var: 'papel' } }, lineas: [{ quien: null, texto: 'Claxon en el camino. El papel sigue en algún lugar seguro.' }] },

    // 2. (Control) Prueba 2: el inventario de Nome.
    { tipo: 'control', id: 'c2', en: ['lemuria', 6, 5], rumbo: 180 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Nome le da al dictáfono. Lo graba todo: botes, escalones, colchones.' },
      { quien: 'nome', texto: 'Quaranta-dos pots. Quaranta-dos. Si entren són quaranta-tres i això no pot ser.', trad: 'Cuarenta y dos botes. Cuarenta y dos. Si entran son cuarenta y tres y eso no puede ser.' },
    ] },
    contar(1, 'los botes', ['lemuria', 4.9, 6.9]),
    contar(2, 'los escalones de la puerta', ['lemuria', 1.4, -0.4]),
    contar(3, 'los colchones, por la ventana', ['lemuria', 1.4, 3]),
    { tipo: 'efecto', vars: { inventario: true }, si: { no: [{ var: 'hilo1' }, { var: 'hilo2' }, { var: 'hilo3' }] } },
    { tipo: 'decir', si: { var: 'inventario' }, lineas: [{ quien: null, texto: 'Clac. Cinta llena: todo lo que hay en la casa, dicho en voz alta y con fecha.' }] },
    { tipo: 'decir', si: { no: { var: 'inventario' } }, lineas: [{ quien: 'nome', texto: 'Espera, que torno a començar. Un pot…', trad: 'Espera, que vuelvo a empezar. Un bote…' }, { quien: null, texto: 'Van tres veces. De aquí no sale inventario antes de que llegue la comisión.' }] },

    // 3. Prueba 3: las firmas. La Iaia sube en el carro de la compra, empujada por Brian.
    { tipo: 'actor', id: 'iaia', en: ['lemuria', 9, -3], rumbo: 170 },
    { tipo: 'actor', id: 'brian', en: ['lemuria', 10.4, -3.6], rumbo: 170 },
    { tipo: 'actor', id: 'perro', en: ['lemuria', 10.8, -2.4], rumbo: 170 },
    { tipo: 'hablar', con: 'iaia', objetivo: 'La Iaia sube por el camino en el carro de la compra: habla con ella', lineas: [
      { quien: null, texto: 'La Iaia llega sentada en el carro de la compra, empujada por Brian, con las puntaires detrás.' },
      { quien: 'iaia', texto: 'Ai, fill meu, jo només venia a fer puntes. Aquí mateix, a la porta.', trad: 'Ay, hijo mío, yo solo venía a hacer encaje. Aquí mismo, en la puerta.' },
    ] },
    { tipo: 'efecto', vars: { firmas: true }, si: { alguna: [{ partida: 'radioPatio.D1', menor: 50 }, { bandera: 'ia1' }] } },
    { tipo: 'decir', si: { var: 'firmas' }, lineas: [{ quien: null, texto: 'En el mercado hoy no tocaba hablar mal de ti. Firman todas, una detrás de otra, sin soltar el bolillo.' }] },
    { tipo: 'elegir', titulo: 'Labia', quien: 'iaia', si: { no: { var: 'firmas' } }, pregunta: 'Al mercat diuen que aquí es ven de tot, fill meu. Què els dic, a aquestes?', opciones: [
      { texto: '«Que hoy es Lemuria y mañana el timbre que suena es el suyo.»', vars: { firmas: true } },
      { texto: '«Que firmen, que es un papelito de nada.»' },
      { texto: '«Que hay coca para la que firme.»' },
    ] },
    { tipo: 'decir', si: { no: { var: 'firmas' } }, lineas: [{ quien: null, texto: 'Las vecinas se miran. A mirar se quedan todas; a firmar, ninguna.' }] },
    { tipo: 'elegir', titulo: 'Dos maneras', pregunta: 'La comisión está al caer. ¿Cómo los recibe Lemuria?', opciones: [
      { texto: 'Mesa en la puerta, café y las firmas a la vista', nota: 'Encaje: nadie tiene nada que denunciar', vars: { manera: 'encaje' } },
      { texto: 'Barricada, carretillas y botes de humo', nota: 'Ruido: Robocop llena la libreta', vars: { manera: 'ruido' } },
    ] },

    // 4. (Control) Llegan la comisión, la grúa del cerrajero y Robocop. Aguante.
    { tipo: 'control', id: 'c4', en: ['lemuria', 6, 0], rumbo: 0 },
    { tipo: 'efecto', vars: { tocado: false } },
    { tipo: 'vehiculo', id: 'gruaCerrajero', modelo: 'grua', color: '#c9c2b0', en: ['lemuria', 30, -10], rumbo: 160 },
    { tipo: 'vehiculo', id: 'patrulla', modelo: 'policia', color: '#f2f4f6', en: ['lemuria', 34, -2], rumbo: 170 },
    { tipo: 'vehiculo', id: 'tractorYuri', modelo: 'tractor', color: '#b3402e', en: ['lemuria', 20, 12], rumbo: 200 },
    { tipo: 'actor', id: 'secretaria', en: ['lemuria', 18, -3], rumbo: 180 },
    { tipo: 'actor', id: 'cerrajero', en: ['lemuria', 20, -5.5], rumbo: 180 },
    { tipo: 'actor', id: 'robocop', en: ['lemuria', 19.5, -0.5], rumbo: 180 },
    { tipo: 'actor', id: 'yuri', en: ['lemuria', 16, 10], rumbo: 200 },
    { tipo: 'actor', id: 'kcho', en: ['lemuria', 3, -8], rumbo: 30 },
    { tipo: 'decir', lineas: [
      { quien: 'secretaria', texto: 'Comisión judicial. Venimos a practicar el lanzamiento acordado para el día de hoy.' },
      { quien: 'robocop', texto: 'El agente acompaña a la comisión. El agente procede a apuntarlo todo. También esto.' },
      { quien: null, texto: 'Detrás, la grúa del cerrajero. Aquí no se toca a nadie: se aguanta.' },
    ] },
    { tipo: 'ayuda', texto: 'Aguante: apuntala y reparte al Clan. Un error se perdona; dos, y hay que volver a empezar.', segundos: 8 },
    { tipo: 'usar', en: ['lemuria', 1.4, -0.4], radio: 3, aPie: true, boton: 'Apuntalar', objetivo: 'Apuntala la puerta' },
    { tipo: 'usar', en: ['lemuria', 1.4, 3], radio: 3, aPie: true, boton: 'Apuntalar', objetivo: 'Apuntala la ventana de abajo' },
    turno('El cerrajero arranca la grúa hacia la puerta.', ['«Yuri, vato: cruza el tractor.»', '«Kcho, cántale algo al cerrajero.»', '«Brian, háblale del perro.»'], 0),
    { tipo: 'vehiculo', id: 'tractorYuri', en: ['lemuria', 22, -7], rumbo: 250, mover: true },
    { tipo: 'decir', bloquea: false, lineas: [{ quien: null, texto: 'El tractor se queda cruzado en mitad del camino.' }, { quien: 'yuri', texto: 'Ui. S\'ha calat.', trad: 'Uy. Se ha calado.' }] },
    turno('Las vecinas recogen las sillas: empiezan a irse.', ['«Yuri, córtales el paso con el tractor.»', '«Kcho, toca, que no se vaya ni una.»', '«Nome, cuéntales los botes.»'], 1),
    turno('Robocop echa a andar para rodear la casa con la libreta abierta.', ['«Brian, suéltale el perro. Sin morder.»', 'Plantarme yo delante', '«Yuri, dale al claxon.»'], 0),

    // 5. (Control) El juzgado: tres asaltos.
    { etiqueta: 'juzgado', tipo: 'control', id: 'c5', en: ['lemuria', 6, 0], rumbo: 0 },
    { tipo: 'viaje', a: ['lemuria', 6, 0], rumbo: 0, texto: 'Mientras tanto, en el juzgado' },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Big S todavía no ha jurado y no puede hablar en sala. El escrito es suyo; lo firma una letrada del turno de oficio y él se lo va soplando desde el banco de atrás.' },
    ] },
    { tipo: 'elegir', titulo: 'Primer asalto · La notificación', quien: 'letrada', pregunta: '(Sin girarse.) Notificación. ¿Qué tengo?', opciones: [
      { texto: 'El papel original, arrancado de la puerta: no se entregó a nadie', nota: 'Prueba 1', si: { var: 'papel' }, vars: { asalto1: true } },
      { texto: 'Alegarlo de memoria', nota: 'Sin prueba' },
      { texto: 'Pedir un receso', nota: 'Sin prueba' },
    ] },
    { tipo: 'elegir', titulo: 'Segundo asalto · Quién vive allí', quien: 'letrada', pregunta: '¿Quién vive ahí? Deprisa.', opciones: [
      { texto: 'El inventario de Nome: fecha, voz y cuarenta y dos botes', nota: 'Prueba 2', si: { var: 'inventario' }, vars: { asalto2: true } },
      { texto: 'Decir que vive «gente»', nota: 'Sin prueba' },
      { texto: 'Enseñar una foto del móvil', nota: 'Sin prueba' },
    ] },
    { tipo: 'elegir', titulo: 'Tercer asalto · Por qué no hay prisa', quien: 'letrada', pregunta: 'Me preguntan que qué prisa hay. ¿Qué prisa hay?', opciones: [
      { texto: 'Las firmas de los vecinos: nadie de alrededor pide que se vayan', nota: 'Prueba 3', si: { var: 'firmas' }, vars: { asalto3: true } },
      { texto: 'Porque hoy hace muy mal día', nota: 'Sin prueba' },
      { texto: 'Buscar un defecto de forma en la última página', nota: 'Sin prueba' },
    ] },
    { tipo: 'viaje', a: ['lemuria', 6, 0], rumbo: 0, texto: 'En Lemuria' },

    // 6. (Control) Último empujón.
    { tipo: 'control', id: 'c6', en: ['lemuria', 6, 0], rumbo: 0 },
    { tipo: 'mensaje', de: 'bigs', texto: 'Big S está escribiendo…' },
    { tipo: 'ir', a: ['lemuria', 2.2, -0.4], radio: 3, aPie: true, objetivo: 'Último empujón: vuelve a la puerta' },
    { tipo: 'esperar', segundos: 14, objetivo: 'Aguanta en la puerta hasta que llegue el mensaje de Big S' },

    // 7. SUSPENDIDO.
    { tipo: 'mensaje', de: 'bigs', texto: 'SUSPENDIDO' },
    { tipo: 'titulo', texto: 'SUSPENDIDO', sub: 'El lanzamiento se para. Sigue habiendo pleito.', segundos: 3.5 },
    { tipo: 'quitar', actor: ['secretaria', 'cerrajero'], vehiculo: 'gruaCerrajero' },
    // La pintada es un fijo del mundo (lugares.js, `firma-lemuria`): aparece al poner la bandera.
    { tipo: 'efecto', hacer: [['bandera', { clave: 'firma.lemuria' }]] },
    { tipo: 'decir', si: TRES, lineas: [{ quien: null, texto: 'Suspensión limpia: tres pruebas, tres asaltos. Big S se guarda el papel sellado.' }] },
    { tipo: 'decir', si: { no: TRES }, lineas: [{ quien: null, texto: 'Se para por los pelos: un defecto de forma que Big S pesca en la última página. Robocop se lo toma como algo personal.' }] },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'La comisión recoge, el cerrajero se lleva la grúa y Robocop se queda solo con la libreta abierta.' },
      { quien: null, texto: 'Nome pinta el nombre en el muro: LEMURIA.' },
    ] },
    { tipo: 'efecto', si: ENCAJE, hacer: [['radioPatio', { distrito: 'D1', delta: -10 }]] },
    { tipo: 'efecto', si: RUIDO, hacer: [['radioPatio', { distrito: 'D1', delta: 15 }], ['investigacion', { delta: 15 }]] },
    { tipo: 'efecto', si: { var: 'firmas' }, hacer: [['respeto', { tipo: 'colles', id: 'coixi', delta: 1 }]] },
    { tipo: 'efecto', si: TRES, hacer: [['bandera', { clave: 'carta.papelSellado' }], ['bandera', { clave: 'coleccion.papelJuzgado' }]] },
    { tipo: 'efecto', si: { no: TRES }, hacer: [['investigacion', { delta: 5 }]] },
    { tipo: 'efecto', hacer: [
      ['radioPatio', { distrito: 'D7', delta: 10 }], ['respeto', { tipo: 'personas', id: 'bigs', delta: 1 }],
      ['control', { distrito: 'D7', banda: 'clan', delta: 15 }], ['historia', { desalojoDias: null }], ['bandera', { clave: 'firma.lemuria' }],
    ] },
    { tipo: 'salto', a: 'fin' },

    // Aguante a cero: la casa no se pierde nunca; se repite desde el control 4.
    { etiqueta: 'aguanteCero', tipo: 'fallo', texto: 'Aguante a cero: el cerrajero llega a la puerta. La casa no se pierde, pero hay que aguantar otra vez.' },
    { etiqueta: 'fin', tipo: 'efecto' },
  ],
  medallas: [
    { id: 'tresPruebas', texto: 'Las tres pruebas', si: TRES },
    { id: 'ceroPetardos', texto: 'Cero petardos', si: [ENCAJE] },
    { id: 'juntas', texto: 'Nome sin pisar una sola junta', si: { no: { var: 'juntas' } } },
  ],
  recompensa: {
    hacer: [['bandera', { clave: 'lemuria.salvada' }]],
    texto: ['Lemuria a salvo: base del Clan para el acto III', 'El contador del desalojo desaparece'],
  },
};
