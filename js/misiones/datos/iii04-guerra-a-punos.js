// III-4 · Guerra a puños (misiones/acto-3.md). Cuatro salidas: con el silbido, con los pelaos, por nadie (batalla
// de rimas) o con Melavo, fingiendo (la prueba).
// Del guion: «Nos comimos el mismo pan, Trejo. ¿Hoy de quién eres?», «Me pidió para el abogado. De sus hermanos,
// dijo. Y se llevó hasta el cambio.», «El de las rimitas. Los hermanos te dieron la bolsa a ti. Algo verían, ¿eh?» /
// «…algo verían.», «…está hablado», «Tres turnos. El que saque un hierro, pierde y friega.», «¿Tú conmigo, rapero?
// ¿Desde cuándo?» / «Desde que no queda nadie más.», «Graba, que se vea quién vuelve». Los versos de la batalla, las
// réplicas de Labia y la narración son RELLENO A REVISAR POR EL AUTOR.
// SIMPLIFICADO:
// - Elegir bando son dos peleas a puños (paso `pelea`, dos rivales cada una; sin motos ni pólvora) en el local rival
//   y una retirada que es una persecución a pie. Los pelaos sin recortable propio salen con el recortable genérico (el del silbido): falta un «pelao-tipo» del
//   combate. Los viajes entre el solar, La Gornal, la cantera y Lemuria son fundidos.
// - «Por nadie»: dos Labias (Nabil y el Macario; la mala repite) y el minijuego de batalla, dos turnos, con Brian.
// - «Fingiendo»: tres réplicas (se perdona una duda; a la segunda, Melavo te echa y se repite), copiar los audios
//   sin entrar en el cono del Gamba y avisar al Macario con dos toques antes de un tiempo. Deja `historia.prueba`.
// - El móvil no enseña qué distritos gana cada opción: lo dice la nota de cada una. El resultado queda en la
//   bandera `iii4.bando` ('silbido' | 'pelaos' | 'nadie' | 'fingiendo'); elegir bando da además +2 de respeto con esa
//   banda (cifra mía, para el remate del epílogo). La faena de SMAU deja `smau.caja`.
// - La bolsa de Roberto: entregarla da respeto del Lobo; quedársela, 300 € y la bandera `lobo.seEntera`.
const BANDO = b => ({ var: 'bando', es: b });
const CON_BANDO = { alguna: [BANDO('silbido'), BANDO('pelaos')] };
// Los dos locales se juegan en sitio abierto, sin edificio entre el jugador y los rivales (el combate no rodea muros):
// el solar, en la acera junto al lugar `campoViejo`; La Gornal, en la explanada al sur del bar (lugar `gornal`).
const SOLAR = [-298, 396], GORNAL = [-1038, -1690], CANTERA = [665, -1699], TIERRA = ['lemuria', 30, -20];
const G = (u, v) => [GORNAL[0] + u, GORNAL[1] + v], S = (u, v) => [SOLAR[0] + u, SOLAR[1] + v], Q = (u, v) => [CANTERA[0] + u, CANTERA[1] + v];
const PIERDES = { fallo: 'Te tumban entre dos. Pierdes la pelea.' };
const control = (d, delta) => ['control', { distrito: d, banda: 'clan', delta }];

// Labia en la que la respuesta mala repite la pregunta.
const labia = (etiqueta, si, cab, buena, mala, pega) => [
  { etiqueta, tipo: 'elegir', si, titulo: 'Labia', ...cab, opciones: [{ texto: buena, ir_a: etiqueta + '-ok' }, { texto: mala }] },
  { tipo: 'decir', si, ir_a: etiqueta, lineas: [{ quien: null, texto: pega }] },
  { etiqueta: etiqueta + '-ok', tipo: 'efecto' },
];
// Réplica fingida: la primera duda se perdona; a la segunda, Melavo te echa.
const replica = (n, pregunta, buena, mala) => [
  { tipo: 'elegir', si: BANDO('fingiendo'), titulo: `Mentir bien (${n} de 3)`, quien: 'melavo', pregunta, opciones: [{ texto: buena, ir_a: `rep${n}-ok` }, { texto: mala }] },
  { tipo: 'fallo', si: [BANDO('fingiendo'), { var: 'duda' }], texto: 'Melavo te mira un rato largo. «Tú no has venido a quedarte.» Te echa a empujones.' },
  { tipo: 'efecto', si: BANDO('fingiendo'), vars: { duda: true } },
  { tipo: 'decir', si: BANDO('fingiendo'), lineas: [{ quien: null, texto: 'El Gamba deja de mascar. El Lobo mira al suelo.' }] },
  { etiqueta: `rep${n}-ok`, tipo: 'efecto' },
];

export default {
  id: 'III-4',
  titulo: 'Guerra a puños',
  inicio: { en: S(4, -4), radio: 10, texto: 'Un silbido en el solar del antiguo campo de fútbol: Nabil quiere verte',
    espera: { quien: 'nabil', en: S(0, 0), rumbo: -45 } },
  actores: { nabil: {}, brian: {}, smau: {},
    macario: { nombre: 'El Macario' }, frammy: { nombre: 'El Frammy' }, gamba: { nombre: 'El Gamba' }, lobo: { nombre: 'El Lobo' },
    melavo: { como: 'jony-melavo', nombre: 'Jony Melavo' }, madre: { como: 'vecina', nombre: 'La madre', color: '#7a4a5a' },
    campeon1: { como: 'silbido-tipo', nombre: 'El campeón del silbido' }, campeon2: { como: 'vecino', nombre: 'El campeón de los pelaos', color: '#e8e8e8' },
    rival: { como: 'vecino', nombre: 'Uno de ellos', color: '#555' } },
  pasos: [
    // 1. (Control) En el solar.
    { tipo: 'control', id: 'c1', en: S(4, -4), rumbo: 135 },
    { tipo: 'actor', id: 'nabil', en: S(0, 0), rumbo: -45 },
    { tipo: 'hablar', con: 'nabil', objetivo: 'Habla con Nabil', lineas: [
      { quien: null, texto: 'Silbido y pelaos ya no se esperan a la salida: se buscan. Nabil enseña la moto rota de un primo; sabe quién voló su caja, y se lo ha contado SMAU.' },
      { quien: 'nabil', texto: 'Nos comimos el mismo pan, Trejo. ¿Hoy de quién eres?' },
      { quien: null, texto: 'Pide respuesta antes del anochecer.' },
    ] },

    // 2. Bajar a La Gornal. La bolsa de Roberto.
    { tipo: 'viaje', a: G(6, -6), texto: 'En coche, a La Gornal, a oír al Macario.', hacer: [['hora', { minutos: 35 }]] },
    { tipo: 'quitar', actor: 'nabil' },
    { tipo: 'actor', id: 'macario', en: G(0, 0), rumbo: -45 },
    { tipo: 'actor', id: 'frammy', en: G(-2, 2), rumbo: -45 },
    { tipo: 'actor', id: 'madre', en: G(4, 4), rumbo: 200 },
    { tipo: 'hablar', con: 'macario', objetivo: 'El bar de La Gornal: habla con el Macario', lineas: [
      { quien: null, texto: 'La Gornal se ha partido: tras el fiasco de la masía, el Macario y el Frammy han echado a Melavo del bar y aguantan en nombre de Roberto y Juampi.' },
      { quien: 'macario', texto: 'El de las rimitas. Los hermanos te dieron la bolsa a ti. Algo verían, ¿eh?' },
      { quien: 'frammy', texto: '…algo verían.' },
      { quien: null, texto: 'El Frammy, que ronda por la puerta, repite lo último que le oyó a Melavo:' },
      { quien: 'frammy', texto: '…está hablado.' },
    ] },
    { tipo: 'elegir', titulo: 'La bolsa de Roberto', pregunta: 'La madre de los tres hermanos seca vasos detrás de la barra.', opciones: [
      { texto: 'Entregársela a ella', nota: 'Respeto del Lobo', vars: { bolsa: 'madre' }, hacer: [['respeto', { tipo: 'personas', id: 'lobo', delta: 1 }], ['bandera', { clave: 'bolsaRoberto', valor: 'madre' }]] },
      { texto: 'Quedársela', nota: '300 €; el Lobo se entera', vars: { bolsa: 'trejo' }, hacer: [['dinero', { sucio: 300 }], ['bandera', { clave: 'bolsaRoberto', valor: 'trejo' }], ['bandera', { clave: 'lobo.seEntera' }]] },
    ] },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Coge la bolsa sin mirarla. Dice que Melavo vino a pedírsela esa misma mañana.', si: { var: 'bolsa', es: 'madre' } },
      { quien: null, texto: 'Te ve guardarte la bolsa y no dice nada de eso.', si: { var: 'bolsa', es: 'trejo' } },
      { quien: 'madre', texto: 'Me pidió para el abogado. De sus hermanos, dijo. Y se llevó hasta el cambio.' },
      { quien: null, texto: 'Lo de SMAU: vació la caja del bar de su madre y se lo ha gastado en focos para el club.' },
    ] },
    { tipo: 'efecto', hacer: [['bandera', { clave: 'smau.caja' }]] },

    // 3. (Control) Decidir.
    { tipo: 'control', id: 'c3', en: G(6, -6), rumbo: 135 },
    { tipo: 'esperar', segundos: 0.45 },   // respiro: el toque que cierra el bocadillo no debe caer sobre una opción
    { tipo: 'elegir', titulo: 'Guerra a puños', pregunta: '¿De quién eres hoy?', opciones: [
      { texto: 'Con el silbido', nota: 'Ruido. Control del Clan: +20 en D7, D8 y D9; +5 en el casco. El Macario no te lo perdona', vars: { bando: 'silbido' } },
      { texto: 'Con los pelaos', nota: 'Ruido. Control del Clan: +20 en D3 y D5; +5 en el casco. Nabil no vuelve a silbarte', vars: { bando: 'pelaos' } },
      { texto: 'Por nadie', nota: 'Encaje: una batalla de rimas. +25 en el casco y tregua', vars: { bando: 'nadie' } },
      { texto: 'Con Melavo, fingiendo', nota: 'No hay alianza de verdad: es para sacarle la prueba. +10 en D9', vars: { bando: 'fingiendo' } },
    ] },
    { tipo: 'quitar', actor: 'madre' },

    // 4-5. Con un bando: asalto corto al local rival y retirada.
    { tipo: 'viaje', si: BANDO('pelaos'), a: S(12, -10), texto: 'Con los del Macario, en motos de campo, al solar del silbido.' },
    { tipo: 'control', id: 'c4', si: BANDO('silbido'), en: G(10, -10), rumbo: 135 },
    { tipo: 'control', id: 'c4b', si: BANDO('pelaos'), en: S(12, -10), rumbo: 135 },
    { tipo: 'quitar', si: CON_BANDO, actores: ['macario', 'frammy'] },
    { tipo: 'ir', si: BANDO('silbido'), a: G(5, -5), radio: 5, aPie: true, objetivo: 'A pie, hasta la puerta del bar' },
    { tipo: 'ir', si: BANDO('pelaos'), a: S(5, -5), radio: 5, aPie: true, objetivo: 'A pie, hasta la caseta del solar' },
    { tipo: 'pelea', si: BANDO('silbido'), objetivo: 'Primera tanda: el Macario y el Frammy, en la puerta del bar', caido: PIERDES, huida: PIERDES, rivales: [
      { id: 'r1', quien: 'macario', nombre: 'El Macario', en: G(0, 0), salud: 45 }, { id: 'r2', quien: 'frammy', nombre: 'El Frammy', en: G(-3, 3), salud: 30 }] },
    { tipo: 'pelea', si: BANDO('silbido'), objetivo: 'Segunda tanda: los del almacén de las raves', caido: PIERDES, huida: PIERDES, rivales: [
      { id: 'r3', quien: 'silbido-tipo', nombre: 'Un pelao', en: G(-8, 6) }, { id: 'r4', quien: 'silbido-tipo', nombre: 'Otro pelao', en: G(-11, 9) }] },
    { tipo: 'pelea', si: BANDO('pelaos'), objetivo: 'Primera tanda: los de la caseta del solar', caido: PIERDES, huida: PIERDES, rivales: [
      { id: 'r1', quien: 'silbido-tipo', nombre: 'Uno del silbido', en: S(0, 0) }, { id: 'r2', quien: 'silbido-tipo', nombre: 'Otro del silbido', en: S(-3, 3) }] },
    { tipo: 'pelea', si: BANDO('pelaos'), objetivo: 'Segunda tanda: los primos de las scooters', caido: PIERDES, huida: PIERDES, rivales: [
      { id: 'r3', quien: 'silbido-tipo', nombre: 'Un primo de Nabil', en: S(-8, 6), salud: 45 }, { id: 'r4', quien: 'silbido-tipo', nombre: 'Otro primo', en: S(-11, 9) }] },
    { tipo: 'control', id: 'c5', si: BANDO('silbido'), en: G(-8, 6), rumbo: 0 },
    { tipo: 'control', id: 'c5b', si: BANDO('pelaos'), en: S(-8, 6), rumbo: 0 },
    { tipo: 'actor', si: BANDO('silbido'), id: 'rival', en: G(4, 10), rumbo: 200 },
    { tipo: 'actor', si: BANDO('pelaos'), id: 'rival', en: S(4, 10), rumbo: 200 },
    { tipo: 'huir', si: CON_BANDO, de: 'rival', objeto: 'actor', objetivo: 'Defiende la retirada: que no te alcancen', campanas: 2, v: 5, radio: 1.5,
      perder: { distancia: 55, lejos: 30, segundos: 6 }, atrapado: { fallo: 'Te alcanzan entre tres. Pierdes la pelea.' } },
    { tipo: 'quitar', si: CON_BANDO, actor: 'rival' },
    { tipo: 'efecto', si: BANDO('silbido'), hacer: [control('D7', 20), control('D8', 20), control('D9', 20), control('D1', 5), ['respeto', { tipo: 'bandas', id: 'silbido', delta: 2 }], ['bandera', { clave: 'macario.rencor' }]] },
    { tipo: 'efecto', si: BANDO('pelaos'), hacer: [control('D3', 20), control('D5', 20), control('D1', 5), ['respeto', { tipo: 'bandas', id: 'pelaos', delta: 2 }], ['bandera', { clave: 'nabil.callado' }]] },
    { tipo: 'decir', si: BANDO('silbido'), lineas: [{ quien: null, texto: 'La Gornal pierde las raves. Al Macario y al Frammy les dejan el bar, por pringados.' }] },
    { tipo: 'decir', si: BANDO('pelaos'), lineas: [{ quien: null, texto: 'Nabil no vuelve a silbarte. El Macario dice tu nombre por primera vez.' }] },

    // 4-5. Por nadie: convencer a los dos y batalla en tierra de nadie.
    { tipo: 'control', id: 'c4n', si: BANDO('nadie'), en: G(6, -6), rumbo: 135 },
    ...labia('labiaMacario', BANDO('nadie'), { quien: 'macario', pregunta: '¿Rimas? ¿En una viña? ¿Y eso quién lo ha montado?' },
      '«Si ganas rimando, lo ve el pueblo entero. Si ganas pegando, lo ve un juez.»', '«Porque… estaría bonito.»', 'El Macario se ríe. El Frammy se ríe después. Otra vez.'),
    { tipo: 'viaje', si: BANDO('nadie'), a: S(4, -4), texto: 'Y vuelta al solar, a decírselo a Nabil.' },
    { tipo: 'actor', si: BANDO('nadie'), id: 'nabil', en: S(0, 0), rumbo: -45 },
    ...labia('labiaNabil', BANDO('nadie'), { quien: 'nabil', pregunta: '¿Rimas, tete? Me han roto una moto.' },
      '«Una moto se arregla. Un primo en el calabozo, no.»', '«Las motos van y vienen.»', 'Nabil escupe a un lado. Otra vez.'),
    { tipo: 'viaje', si: BANDO('nadie'), a: TIERRA, texto: 'Tierra de nadie: el camino de viña junto a Lemuria. El Clan juega en casa.' },
    { tipo: 'control', id: 'c5n', si: BANDO('nadie'), en: TIERRA, rumbo: 0 },
    { tipo: 'quitar', si: BANDO('nadie'), actores: ['macario', 'frammy', 'nabil'] },
    { tipo: 'actor', si: BANDO('nadie'), id: 'brian', en: ['lemuria', 34, -18], rumbo: 200 },
    { tipo: 'actor', si: BANDO('nadie'), id: 'campeon1', en: ['lemuria', 36, -22], rumbo: 180 },
    { tipo: 'actor', si: BANDO('nadie'), id: 'campeon2', en: ['lemuria', 36, -16], rumbo: 180 },
    { tipo: 'decir', si: BANDO('nadie'), lineas: [{ quien: 'brian', texto: 'Tres turnos. El que saque un hierro, pierde y friega.' }] },
    { tipo: 'minijuego', si: BANDO('nadie'), juego: 'batalla', resultado: 'batalla', datos: { arbitro: 'Brian', turnos: [
      { rival: 'Te fuiste con el rap y no dijiste ni adiós: / ahora bajas a la vía a mandarnos a los dos.', remates: [
        { texto: 'Comimos del mismo pan, tete, y no se me ha olvidado: / pregunta quién te vino con el cuento, que ese sí te ha robado.', bueno: true },
        { texto: 'Adiós sí que dije. Bajito.' }, { texto: 'Pues tu andén… está muy sucio.' } ] },
      { rival: 'En La Gornal mandamos, tú mandas en un banco: / vuelve con tu abuela, que aquí vamos de blanco.', remates: [
        { texto: 'Muy de blanco y muy de bota, muy valientes en manada: / sin Roberto y sin Juampi no os abren ni la entrada.', bueno: true },
        { texto: 'Mi abuela os manda recuerdos.' }, { texto: 'El blanco se ensucia mucho, ¿no?' } ] },
    ] } },
    { tipo: 'decir', si: BANDO('nadie'), lineas: [{ quien: null, texto: 'Nadie pega. El que pierde recoge y se va a su zona.' }] },
    { tipo: 'efecto', si: BANDO('nadie'), hacer: [control('D1', 25), ['radioPatio', { distrito: 'D1', delta: -15 }], ['respeto', { tipo: 'personas', id: 'brian', delta: 1 }], ['bandera', { clave: 'tregua' }]] },
    { tipo: 'quitar', si: BANDO('nadie'), actores: ['brian', 'campeon1', 'campeon2'] },

    // 6-8. Con Melavo, fingiendo.
    { tipo: 'viaje', si: BANDO('fingiendo'), a: Q(-20, 20), texto: 'Melavo quiere recuperar el bar y manda recado: le faltan manos. En la cantera.' },
    { tipo: 'control', id: 'c6', si: BANDO('fingiendo'), en: Q(-20, 20), rumbo: -45 },
    { tipo: 'quitar', si: BANDO('fingiendo'), actores: ['macario', 'frammy'] },
    { tipo: 'actor', si: BANDO('fingiendo'), id: 'melavo', en: Q(0, 0), rumbo: 135 },
    { tipo: 'actor', si: BANDO('fingiendo'), id: 'gamba', en: Q(4, 4), rumbo: 135 },
    { tipo: 'actor', si: BANDO('fingiendo'), id: 'lobo', en: Q(-4, -4), rumbo: 135 },
    { tipo: 'hablar', si: BANDO('fingiendo'), con: 'melavo', objetivo: 'Dile a Melavo que vas con él', lineas: [
      { quien: 'melavo', texto: '¿Tú conmigo, rapero? ¿Desde cuándo?' },
      { quien: 'trejo', texto: 'Desde que no queda nadie más.' },
    ] },
    ...replica(1, '¿Y tu Clan qué dice?', '«Mi Clan pinta paredes. Yo quiero cobrar.»', '«Bueno, ellos… no lo saben del todo.»'),
    ...replica(2, '¿Y el de la gorra? Ese es amigo tuyo.', '«Ese no es amigo de nadie. Por eso os entendéis.»', '«¿SMAU? Ni idea de qué hace. ¿Tú sabes algo?»'),
    ...replica(3, 'Mañana se entra al bar. A hostias.', '«Dime a qué hora.»', '«Hombre, pegar, pegar…»'),
    { tipo: 'viaje', si: BANDO('fingiendo'), a: G(30, -30), texto: 'Camino de La Gornal, con Melavo, el Gamba y el Lobo.' },
    { tipo: 'control', id: 'c7', si: BANDO('fingiendo'), en: G(30, -30), rumbo: 135 },
    { tipo: 'actor', si: BANDO('fingiendo'), id: 'melavo', en: G(26, -24), rumbo: 135 },
    { tipo: 'actor', si: BANDO('fingiendo'), id: 'gamba', en: G(22, -30), rumbo: 135 },
    { tipo: 'decir', si: BANDO('fingiendo'), lineas: [
      { quien: null, texto: 'Melavo te da su móvil.' },
      { quien: 'melavo', texto: 'Graba, que se vea quién vuelve.' },
      { quien: null, texto: 'En ese móvil están los audios en que él y SMAU reparten la caída de Roberto y Juampi.' },
    ] },
    { tipo: 'vigilar', si: BANDO('fingiendo'), id: 'gamba', objeto: 'actor', ronda: [G(22, -30), G(34, -22), G(22, -30)], v: 1, alcance: 11, angulo: 70 },
    { tipo: 'usar', si: BANDO('fingiendo'), en: G(38, -36), radio: 3.2, aPie: true, boton: 'Copiar', objetivo: 'Con el móvil en la mano: aléjate del Gamba y copia los audios',
      eventos: { visto: { de: 'gamba', fallo: 'El Gamba te ve la pantalla. «¡Eh! ¿Tú de qué vas, payaso? ¡Jony, que este está cotilleando!»' } } },
    { tipo: 'quitar', si: BANDO('fingiendo'), vigilante: 'gamba' },
    { tipo: 'efecto', si: BANDO('fingiendo'), hacer: [['historia', { prueba: true }], ['bandera', { clave: 'prueba.origen', valor: 'III-4' }]] },
    { tipo: 'control', id: 'c8', si: BANDO('fingiendo'), en: G(38, -36), rumbo: 135 },
    { tipo: 'usar', si: BANDO('fingiendo'), en: G(0, 0), radio: 4, aPie: true, boton: 'Dos toques', objetivo: 'Adelántate y avisa al Macario: dos toques en la persiana, antes de que lleguen',
      eventos: { tiempo: { segundos: 45, fallo: 'Llegan antes que tu aviso. El bar está abierto y el Macario, dentro.' } } },
    { tipo: 'decir', si: BANDO('fingiendo'), lineas: [
      { quien: null, texto: 'Cuando llegan, el bar está cerrado y la plaza llena de vecinos sentados. Melavo se vuelve sin bar y sin saber quién avisó.' },
      { quien: null, texto: 'El Macario te debe una. La guerra sigue, sin ti.' },
    ] },
    { tipo: 'efecto', si: BANDO('fingiendo'), hacer: [control('D9', 10), ['bandera', { clave: 'macario.debeUna' }], ['bandera', { clave: 'tregua' }]] },

    // Cierre común.
    { etiqueta: 'cierre', tipo: 'quitar', actores: ['macario', 'frammy', 'melavo', 'gamba', 'lobo', 'nabil'] },
    { tipo: 'efecto', si: BANDO('silbido'), hacer: [['bandera', { clave: 'iii4.bando', valor: 'silbido' }]] },
    { tipo: 'efecto', si: BANDO('pelaos'), hacer: [['bandera', { clave: 'iii4.bando', valor: 'pelaos' }]] },
    { tipo: 'efecto', si: BANDO('nadie'), hacer: [['bandera', { clave: 'iii4.bando', valor: 'nadie' }]] },
    { tipo: 'efecto', si: BANDO('fingiendo'), hacer: [['bandera', { clave: 'iii4.bando', valor: 'fingiendo' }]] },
    { tipo: 'viaje', a: ['banco', 2, -2], texto: 'De vuelta al casco.', hacer: [['hora', { minutos: 40 }]] },
  ],
  medallas: [
    { id: 'sinGolpe', texto: 'Apagar la guerra sin un golpe', si: { alguna: [BANDO('nadie'), BANDO('fingiendo')] } },
    { id: 'compas', texto: 'Batalla sin fallar un compás', si: [BANDO('nadie'), { var: 'batallaLimpia' }] },
  ],
  recompensa: {
    texto: ['Según lo elegido: los puntos de venta del vencido, la tregua o la prueba contra Melavo'],
  },
};
