// I-10 · Carretillada (misiones/acto-1.md). Festa Major: primer bolo, venta récord y Robocop entre los
// diables. Lleva la cinemática n.º 3 (`i10-carretillada`): el «rescate» de SMAU (canon §1, punto 9).
// Del guion: «Si cremes algú, el proper any portes el cubell. Som-hi!», «El agente no está ardiendo…»,
// «¡que es mía, Robocop!», «Ni media, primo. Por ti, ni media», «Toda la noche preguntándome de quién
// era. Y yo, que mía.», «Hoy ha salido todo bien. Eso es lo peor que te podía pasar.».
// SIMPLIFICADO: el bolo reutiliza el minijuego de batalla (compás + remate); la venta récord son dos
// tratos y un cobro de la cola según la Fama, sin reponer en escondites; la Carretillada son tres
// tramos con tiempo (si se acaba, «te apagas» y se repite), sin pirotecnia ni multitud; no hay tejados.
// La deuda queda fijada en 600 € como dice el guion, cobre lo que cobre la noche.
const ENCAJE = { var: 'manera', es: 'encaje' }, RUIDO = { var: 'manera', es: 'ruido' };
const APAGADO = { tiempo: { segundos: 40, fallo: 'Se te apaga la carretilla. La cap de colla reenciende: otra vez.' } };

export default {
  id: 'I-10',
  titulo: 'Carretillada',
  inicio: { en: ['diables', 0, 0], radio: 10, texto: 'Cuarto domingo de agosto: el Clan te espera en el local de los diables' },
  actores: { kcho: { como: 'chaval', nombre: 'Kcho', color: '#2c2c34' }, brian: {}, smau: {}, robocop: {}, iaia: {}, yuri: {}, bigs: {}, nome: {},
    cap: { como: 'vecina', nombre: 'La cap de colla', color: '#b03a2e' },
    cliente1: { como: 'cliente', figura: 'vecino-mayor', nombre: 'Uno de la plaza', color: '#8e6f3e', icono: true }, cliente2: { como: 'cliente', figura: 'vecina', nombre: 'Una de la cola', color: '#7d3c98', icono: true } },
  pasos: [
    // 1. (Control) Preparación.
    { tipo: 'control', id: 'c1', en: ['diables', 0, 0], rumbo: 0 },
    { tipo: 'dealing', bloquear: true, dar: { producto: 'hierba', cantidad: 12, calidad: 4, origen: 'porron' } },
    { tipo: 'efecto', hacer: [['bandera', { clave: 'hud.genero' }]] },
    { tipo: 'elegir', titulo: 'Preparación', pregunta: 'El género, ¿dónde?', opciones: [
      { texto: 'Repartido: mochila, casa de la Iaia y remolque de Yuri', vars: { reparto: 'tres' } },
      { texto: 'Todo en la mochila', vars: { reparto: 'uno' } },
    ] },
    { tipo: 'elegir', pregunta: '¿A quién le pides un favor esta noche?', opciones: [
      { texto: 'A Yuri: el tractor de carroza', vars: { favor: 'yuri' } },
      { texto: 'A la Iaia: la puerta abierta', vars: { favor: 'iaia' } },
      { texto: 'A Big S: el teléfono a mano', vars: { favor: 'bigs' } },
    ] },
    { tipo: 'elegir', titulo: 'Dos maneras', pregunta: '¿Dónde vendes esta noche?', opciones: [
      { texto: 'En los soportales, al ritmo del clac', nota: 'Encaje', vars: { manera: 'encaje' } },
      { texto: 'Al pie del escenario', nota: 'Ruido', vars: { manera: 'ruido' } },
    ] },

    // 2. (Control) El bolo.
    { tipo: 'control', id: 'c2', en: ['plazaVila', 0, -4], rumbo: 90 },
    { tipo: 'actor', id: 'kcho', en: ['plazaVila', 2, 0], rumbo: -90 },
    { tipo: 'actor', id: 'brian', en: ['plazaVila', -6, -1], rumbo: 0 },
    { tipo: 'ir', a: ['plazaVila', 0, -2], radio: 5, aPie: true, objetivo: 'Sube al escenario de la Plaça de la Vila' },
    { tipo: 'minijuego', juego: 'batalla', resultado: 'bolo', datos: { arbitro: 'Kcho', turnos: [
      { rival: 'Mala Cosecha, «Banco de piedra». Kcho entra con la guitarra:', remates: [
        { texto: 'En un banco de piedra aprendí lo que valía: / lo que no cabe en la libreta no cabe en la poesía.', bueno: true },
        { texto: 'Eh… buenas noches, L\'Arboç.' } ] },
      { rival: 'A dos voces. Kcho te deja el final:', remates: [
        { texto: 'Uno, dos. Uno, dos.' },
        { texto: 'Esta plaza me puso mote y esta noche se lo canto: / el de fuera sigue aquí, y el de aquí ya no es tanto.', bueno: true } ] },
    ] } },
    { tipo: 'efecto', vars: { boloLimpio: true }, si: { var: 'batallaLimpia' } },
    { tipo: 'efecto', hacer: [['fama', { delta: 5 }], ['bandera', { clave: 'hud.fama' }]] },

    // 3. (Control) Venta récord.
    { tipo: 'control', id: 'c3', en: ['plazaVila', 0, -4], rumbo: 90 },
    { tipo: 'actor', id: 'smau', en: ['voltes', 0, 3], rumbo: 0 },
    { tipo: 'actor', id: 'cliente1', en: ['voltes', 4, 3.3], rumbo: 180 },
    { tipo: 'actor', id: 'cliente2', en: ['voltes', 9, 3.3], rumbo: 180 },
    { tipo: 'decir', bloquea: false, lineas: [{ quien: null, texto: 'La cola dobla la esquina. SMAU aparece a «echar una mano»: ordena la fila y canta cuando asoma el municipal. Sin pedir comisión. Raro.' }] },
    { tipo: 'usar', con: 'cliente1', radio: 3, aPie: true, boton: 'Trato', objetivo: 'Venta récord: atiende la cola en Les Voltes (1 de 2)' },
    { tipo: 'minijuego', juego: 'trato', datos: { cliente: 'i10-cliente1', nombre: 'Uno de la plaza', producto: 'hierba', cantidad: 6, punto: 'voltes' } },
    { tipo: 'usar', con: 'cliente2', radio: 3, aPie: true, boton: 'Trato', objetivo: 'Venta récord: atiende la cola en Les Voltes (2 de 2)' },
    { tipo: 'minijuego', juego: 'trato', datos: { cliente: 'i10-cliente2', nombre: 'Una de la cola', producto: 'hierba', cantidad: 6, punto: 'voltes' } },
    { tipo: 'efecto', hacer: [['dinero', { sucio: 400 }]] },
    { tipo: 'decir', lineas: [{ quien: null, texto: 'Y así toda la cola. La mejor noche de tu vida, en billetes de diez.' }] },
    { tipo: 'quitar', actores: ['cliente1', 'cliente2', 'kcho', 'brian'] },

    // 4. (Control) Las 22:15. La Carretillada.
    { tipo: 'control', id: 'c4', en: ['diables', 0, 0], rumbo: 0 },
    { tipo: 'efecto', hacer: [['mundo', { hora: 1335 }]] },
    { tipo: 'actor', id: 'cap', en: ['diables', 3, 1], rumbo: 180 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Las 22:15. Se apagan las luces. Robocop ha localizado la cresta.' },
      { quien: 'cap', texto: 'Si cremes algú, el proper any portes el cubell. Som-hi!', trad: 'Si quemas a alguien, el año que viene llevas el cubo. ¡Vamos!' },
    ] },
    { tipo: 'usar', con: 'cap', radio: 3.2, aPie: true, boton: 'Traje', objetivo: 'Ponte el traje de diable', hacer: [['bandera', { clave: 'disfraz.diable' }]] },
    { tipo: 'ayuda', texto: 'Corre el Carrer Major con la carretilla: que no se te apague.', segundos: 6 },
    { tipo: 'ir', a: [-20, -44], radio: 5, aPie: true, objetivo: 'Carretillada (1 de 3): Carrer Major arriba', eventos: APAGADO },
    { tipo: 'ir', a: [8, -34], radio: 5, aPie: true, objetivo: 'Carretillada (2 de 3): entre el grupo', eventos: APAGADO },
    { tipo: 'ir', a: [30, -26], radio: 5, aPie: true, objetivo: 'Carretillada (3 de 3): hasta el callejón', eventos: APAGADO },
    { tipo: 'decir', bloquea: false, lineas: [{ quien: 'robocop', texto: 'El agente no está ardiendo. Repito: el agente procede a no estar ardiendo.' }] },

    // 5. (Control) Robocop va derecho al callejón. SMAU «salva» a Trejo.
    { tipo: 'control', id: 'c5', en: [30, -26], rumbo: 180 },
    { tipo: 'cine', escena: 'i10-carretillada', n: 3, despues: { en: [26, -22], rumbo: 120 }, si_falta: { lineas: [
      { quien: null, texto: 'Robocop se mete entre los diables sin traje y va derecho a tu callejón, como si alguien le hubiera dicho cuál.' },
      { quien: 'smau', texto: '¡Que es mía, Robocop!' },
      { quien: null, texto: 'SMAU te arranca la mochila del hombro y corre en dirección contraria. Se le ve caer y dejarse esposar sin mirar atrás.' },
    ] } },
    { tipo: 'efecto', hacer: [['cerrarNegocio', {}], ['bandera', { clave: 'i10.smauSalva' }]] },
    { tipo: 'actor', id: 'iaia', en: ['portalIaia', 1.3, 0.2], rumbo: 0 },
    { tipo: 'ir', a: ['portalIaia', 2, 0], radio: 4, aPie: true, objetivo: 'Huye por los portales hasta la casa de la Iaia' },
    { tipo: 'decir', lineas: [{ quien: null, texto: 'La Iaia cierra la puerta y te ofrece una silla. Abajo espera Yuri, con el tractor de carroza.' }] },

    // 6. Lemuria. Fin del acto.
    { tipo: 'viaje', a: ['lemuria', 6, 2], rumbo: 180, texto: 'A paso de fiesta, hasta Lemuria' },
    { tipo: 'quitar', actores: ['iaia', 'smau', 'cap'] },
    { tipo: 'actor', id: 'brian', en: ['lemuria', 5, 5], rumbo: -120 },
    { tipo: 'actor', id: 'kcho', en: ['lemuria', 7, 4], rumbo: 200 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'El Clan cena en la era. Brian no brinda.' },
      { quien: 'brian', texto: 'Hoy ha salido todo bien. Eso es lo peor que te podía pasar.' },
      { quien: null, texto: 'Kcho pregunta de dónde han salido las cuerdas nuevas. Cambias de tema. A lo lejos, una ráfaga de largas y un bakalao que no es de la fiesta.' },
    ] },
    { tipo: 'viaje', a: ['lemuria', 6, 2], rumbo: 180, texto: 'Al amanecer', hacer: [['amanecer', { hora: 420 }]] },
    { tipo: 'actor', id: 'smau', en: ['lemuria', 8, 0], rumbo: 180 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Llega SMAU: sin un papel, sin cordones en las bambas y, según él, sin haber dicho un nombre.' },
      { quien: 'smau', texto: 'Toda la noche preguntándome de quién era. Y yo, que mía.' },
      { quien: 'smau', texto: 'Ni media, primo. Por ti, ni media.' },
      { quien: null, texto: 'Le abrazas el primero. SMAU ve la libreta en la mesa y la hojea un segundo de más.' },
    ] },
    { tipo: 'efecto', si: RUIDO, hacer: [['radioPatio', { distrito: 'D1', delta: 20 }], ['investigacion', { delta: 15 }]] },
    { tipo: 'efecto', si: ENCAJE, hacer: [['radioPatio', { distrito: 'D1', delta: 6 }], ['investigacion', { delta: 8 }], ['respeto', { tipo: 'colles', id: 'coixi', delta: 1 }]] },
    { tipo: 'efecto', hacer: [
      ['respeto', { tipo: 'colles', id: 'foc', delta: 1 }], ['control', { distrito: 'D1', banda: 'clan', delta: 20 }],
      ['historia', { deuda: { nave: 600 }, desalojoDias: 21 }], ['vencimiento', { dias: 7, cantidad: 200 }],
    ] },
    { tipo: 'dealing', bloquear: false },
    { tipo: 'titulo', texto: 'Fin del acto I', sub: 'La esquina', segundos: 5 },
  ],
  medallas: [
    { id: 'bolo', texto: 'Bolo sin fallos', si: { var: 'boloLimpio' } },
    { id: 'discreto', texto: 'Vender en los soportales y desaparecer entre los diables', si: [ENCAJE] },
  ],
  recompensa: {
    hacer: [['historia', { acto: 2 }], ['bandera', { clave: 'traje.diable' }]],
    texto: ['Traje de diable', 'Deuda fijada en 600 €, en plazos de 200', 'Se abre el acto II · quedan 21 días para el desalojo'],
  },
};
