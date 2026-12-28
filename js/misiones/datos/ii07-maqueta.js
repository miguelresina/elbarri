// II-7 · Maqueta (misiones/acto-2.md). La primera grabación seria se paga con lo que no se puede declarar.
// Del guion: «Yo grabo voces. De dónde salen los billetes, como casi abogado, prefiero no oírlo dos veces.»,
// «¿Ochenta entradas, Trejo? Si éramos tú, yo y el perro de Brian.», «Es para la música, chato.» /
// «Entonces no la ensucies.» y «ya lo miro yo». TODO lo demás (y las rimas de las tres tomas) es RELLENO A
// REVISAR POR EL AUTOR.
// SIMPLIFICADO:
//  - No hay pantalla de presupuesto: la factura va en un bocadillo.
//  - El viaje del estudio a la estación es un fundido. Observar los relevos son dos botones «Observar».
//  - El solar del silbido no tiene decorado: son dos guardias con cono y un montón de fardos (pieza `botes`).
//    Solo uno lleva cono (el otro es figurante). Apoyo de Nome = un guardia menos y ronda corta; apoyo de
//    Yuri = la furgoneta espera pegada al solar.
//    Hablar con Nabil (si está de guardia) no existe como opción aparte: no hay sistema de guardias por horas.
//  - Ruido: sin petardos ni combate; cargas a la vista y te sigue una scooter verde (persecución).
//  - No hay aguja de sospecha en el trayecto ni tapaderas. La nave cobra en la rotonda este (como en I-7).
//  - «Vender el pico que sobra» no pasa por el dealing: son 300 € sucios en mano (cifra provisional).
//  - Las tres tomas reutilizan el minijuego de batalla; la Tinta no sube la nota.
//  - Blanquear no es un puzle de casillas con tope: es una elección (dentro de los topes, o todo a entradas).
//  - Kcho sale con muñeco de piezas (no tiene láminas). No hay «primer corte en la radio del juego».
const ENCAJE = { var: 'manera', es: 'encaje' }, RUIDO = { var: 'manera', es: 'ruido' };
// El antiguo campo de fútbol (-328, 364) es un edificio entero en el mapa: el solar se juega en el descampado de su esquina suroeste.
const SOLAR = [-384, 340];
const PILLADO = { fallo: 'Un silbido largo. Sales por piernas del solar con las manos vacías.' };

export default {
  id: 'II-7',
  titulo: 'Maqueta',
  inicio: { en: ['estudio', 0, -1], radio: 9, texto: 'Big S y Kcho te esperan en el estudio La Plaza Azul',
    espera: { quien: 'bigs', en: ['estudio', 2.2, 1.4], rumbo: 200 } },
  actores: {
    bigs: {}, yuri: {}, nome: {}, capataz: {},
    kcho: { como: 'chaval', nombre: 'Kcho', color: '#2c2c34' },
    guardia1: { como: 'silbido-tipo', nombre: 'Uno del silbido' }, guardia2: { como: 'silbido-tipo', nombre: 'Uno del silbido' },
  },
  pasos: [
    // 1. (Control) La factura.
    { tipo: 'control', id: 'c1', en: ['estudio', 0, -1], rumbo: 90 },
    { tipo: 'actor', id: 'bigs', en: ['estudio', 2.2, 1.4], rumbo: 200 },
    { tipo: 'actor', id: 'kcho', en: ['estudio', 3.4, -0.2], rumbo: 170 },
    { tipo: 'hablar', con: 'bigs', objetivo: 'Habla con Big S: tiene una factura en la mano', lineas: [
      { quien: null, texto: 'Hay temas, hay base y no hay un euro limpio. Big S enseña la factura: masterizar, copias, sala.' },
      { quien: 'kcho', texto: 'Con bolos, bro. Poco a poco. Limpio.' },
      { quien: 'trejo', texto: 'Ya lo miro yo.' },
      { quien: 'bigs', texto: 'Yo grabo voces. De dónde salen los billetes, como casi abogado, prefiero no oírlo dos veces.' },
      { quien: null, texto: 'Tú sabes dónde acabó parte del porte perdido: en el solar de los del silbido.' },
    ] },

    // 2. (Control) Planear el golpe desde la estación.
    { tipo: 'viaje', a: [-300, 606], texto: 'En patinete hasta la estación', hacer: [['hora', { minutos: 20 }]] },
    { tipo: 'control', id: 'c2', en: [-300, 606], rumbo: -90 },
    { tipo: 'usar', en: [-304, 590], radio: 4, aPie: true, boton: 'Observar', objetivo: 'Desde la estación, observa el relevo del solar (1 de 2)' },
    { tipo: 'usar', en: [-312, 566], radio: 4, aPie: true, boton: 'Observar', objetivo: 'Observa por dónde entran los fardos (2 de 2)' },
    { tipo: 'decir', lineas: [{ quien: null, texto: 'A la hora de la siesta quedan dos de guardia, dando vueltas despacio. Los fardos, al fondo, bajo una lona.' }] },
    { tipo: 'elegir', titulo: 'Apoyo', pregunta: '¿A quién llamas?', opciones: [
      { texto: 'Yuri, con la furgoneta de reparto', nota: 'La furgoneta te espera pegada al solar', vars: { apoyo: 'yuri' } },
      { texto: 'Nome, con una de sus ideas', nota: 'Un silbido grabado que suena donde no es: un guardia menos', vars: { apoyo: 'nome' } },
    ] },
    { tipo: 'elegir', titulo: 'Dos maneras', pregunta: '¿Cómo entras al solar?', opciones: [
      { texto: 'De siesta, sin que falte nada a la vista', nota: 'Encaje: dejas los bultos rellenos de paja de la vendimia', vars: { manera: 'encaje' } },
      { texto: 'De frente, cargar y salir', nota: 'Ruido: guerra abierta con los verdes', vars: { manera: 'ruido' } },
    ] },

    // 3. (Control) El solar, de siesta.
    { tipo: 'viaje', a: [-404, 372], texto: 'Hora de la siesta, junto al antiguo campo de fútbol' },
    { tipo: 'control', id: 'c3', en: [-404, 372], rumbo: -60 },
    { tipo: 'prop', id: 'fardos', modelo: 'botes', en: [SOLAR[0] + 6, SOLAR[1] - 8] },
    { tipo: 'actor', id: 'guardia1', en: [SOLAR[0] - 14, SOLAR[1] + 10], rumbo: 0 },
    { tipo: 'actor', id: 'guardia2', en: [SOLAR[0] + 16, SOLAR[1] + 12], rumbo: 180 },
    { tipo: 'actor', id: 'yuri', en: [-407, 375], rumbo: -60, si: { var: 'apoyo', es: 'yuri' } },
    { tipo: 'actor', id: 'nome', en: [-407, 375], rumbo: -60, si: { var: 'apoyo', es: 'nome' } },
    { tipo: 'vehiculo', id: 'reparto', modelo: 'furgoneta', color: '#e8e2d0', en: [-400, 358], rumbo: -90, si: { var: 'apoyo', es: 'yuri' } },
    { tipo: 'vehiculo', id: 'reparto', modelo: 'furgoneta', color: '#e8e2d0', en: [-414, 392], rumbo: -90, si: { var: 'apoyo', es: 'nome' } },
    // Un solo cono (el motor admite un «visto» por paso): con Nome, el guardia que queda hace una ronda corta, lejos de los fardos.
    { tipo: 'vigilar', id: 'guardia1', objeto: 'actor', si: [ENCAJE, { var: 'apoyo', es: 'yuri' }], ronda: [[SOLAR[0] - 14, SOLAR[1] + 10], [SOLAR[0] - 14, SOLAR[1] - 14], [SOLAR[0] - 6, SOLAR[1] - 16]], v: 1.1, alcance: 13, angulo: 75 },
    { tipo: 'vigilar', id: 'guardia1', objeto: 'actor', si: [ENCAJE, { var: 'apoyo', es: 'nome' }], ronda: [[SOLAR[0] - 14, SOLAR[1] + 10], [SOLAR[0] - 14, SOLAR[1] - 2]], v: 0.9, alcance: 11, angulo: 70 },
    { tipo: 'decir', bloquea: false, si: [ENCAJE, { var: 'apoyo', es: 'nome' }], lineas: [{ quien: null, texto: 'Al otro lado de la vía suena un silbido que no es de nadie. Uno de los guardias se va a mirar.' }] },
    { tipo: 'quitar', actor: 'guardia2', si: [ENCAJE, { var: 'apoyo', es: 'nome' }] },
    { tipo: 'usar', si: ENCAJE, en: [SOLAR[0] + 6, SOLAR[1] - 8], radio: 3, aPie: true, boton: 'Cambiar por paja', objetivo: 'Cuélate hasta los fardos sin entrar en los conos de los guardias',
      vars: { sinSilbido: true },
      eventos: { visto: { de: 'guardia1', ...PILLADO } } },
    { tipo: 'usar', si: RUIDO, en: [SOLAR[0] + 6, SOLAR[1] - 8], radio: 3, aPie: true, boton: 'Cargar', objetivo: 'Entra de frente y carga los fardos' },
    { tipo: 'efecto', hacer: [['objeto', { id: 'fardos', delta: 1 }]] },
    { tipo: 'quitar', prop: 'fardos', vigilante: ['guardia1', 'guardia2'] },

    // 4. Salir con la carga.
    { tipo: 'subir', vehiculo: 'reparto', objetivo: 'Sal con la carga: sube a la furgoneta de reparto' },
    { tipo: 'vehiculo', id: 'scooterVerde', modelo: 'scooter', color: '#2e8b4a', en: [SOLAR[0] - 10, SOLAR[1] + 22], rumbo: 0, si: RUIDO },
    { tipo: 'huir', si: RUIDO, de: 'scooterVerde', objeto: 'vehiculo', objetivo: 'Scooters verdes detrás: piérdelos', campanas: 1, v: 12, radio: 3.2,
      perder: { distancia: 150, lejos: 40, segundos: 6 }, atrapado: { fallo: 'Te cierran el paso y descargan la furgoneta delante de ti.' } },
    { tipo: 'quitar', vehiculo: 'scooterVerde', actor: ['guardia1', 'guardia2', 'yuri', 'nome'] },
    { tipo: 'vehiculo', id: 'gruaNave', modelo: 'grua', color: '#6b6e72', en: ['club', 14, -30], rumbo: 180 },
    { tipo: 'actor', id: 'capataz', en: ['club', 6, -26], rumbo: 180 },
    { tipo: 'ir', a: ['club', 0, -22], radio: 14, enVehiculo: 'reparto', objetivo: 'Devuelve a la nave lo que era suyo: el capataz espera en la rotonda este' },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'El capataz cuenta los fardos sin tocarlos. Tacha tres plazos de un papel doblado.' },
      { quien: 'capataz', texto: 'Esto, mío. Lo otro no veo.' },
      { quien: null, texto: 'El pico que sobra lo colocas esa misma tarde.' },
    ] },
    { tipo: 'efecto', hacer: [['objeto', { id: 'fardos', delta: -1 }], ['deudaNave', { delta: -600 }], ['dinero', { sucio: 300 }]] },
    { tipo: 'quitar', actor: 'capataz', vehiculo: ['gruaNave', 'reparto'] },

    // 5. (Control) Grabar el tema: tres tomas.
    { tipo: 'viaje', a: ['estudio', 0, -1], rumbo: 90, texto: 'De vuelta al estudio La Plaza Azul', hacer: [['hora', { minutos: 40 }]] },
    { tipo: 'control', id: 'c5', en: ['estudio', 0, -1], rumbo: 90 },
    { tipo: 'actor', id: 'bigs', en: ['estudio', 2.2, 1.4], rumbo: 200 },
    { tipo: 'actor', id: 'kcho', en: ['estudio', 3.4, -0.2], rumbo: 170 },
    { tipo: 'decir', lineas: [{ quien: 'bigs', texto: 'Luz roja. Tres tomas. Y no me mires a mí: mira al micro.' }] },
    { tipo: 'minijuego', juego: 'batalla', resultado: 'tomas', datos: { arbitro: 'Big S', turnos: [
      { rival: 'Primera toma. Kcho marca la entrada:', remates: [
        { texto: 'De Caracas al Penedès con la cresta por bandera: / lo que no cabe en el banco lo canto en la carretera.', bueno: true },
        { texto: 'Uno, dos, probando.' } ] },
      { rival: 'Segunda toma. Kcho hace coros:', remates: [
        { texto: 'Yeah, yeah. Eso.' },
        { texto: 'Mala Cosecha, dicen, y mira lo que brota: / cartones de huevos y un bombo que rebota.', bueno: true } ] },
      { rival: 'Tercera toma. La buena:', remates: [
        { texto: 'Si preguntan quién lo paga, que pregunten bajito: / aquí se graba de noche y se firma con un grito.', bueno: true },
        { texto: 'Y… ya. Corta.' } ] },
    ] } },
    { tipo: 'efecto', vars: { tomasLimpias: true }, si: { var: 'batallaLimpia' } },
    { tipo: 'decir', lineas: [{ quien: null, texto: 'Kcho hace los coros y sonríe por primera vez en semanas.' }] },

    // 6. (Control) Blanquear.
    { tipo: 'control', id: 'c6', en: ['estudio', 0, -1], rumbo: 90 },
    { tipo: 'ayuda', texto: 'Blanqueo: cada casilla del estudio tiene un tope diario. Lo que se pase, enciende la Investigación.', segundos: 8 },
    { tipo: 'elegir', titulo: 'Blanquear', pregunta: 'Tienes 300 € que no se pueden declarar y cuatro casillas: horas de sala, clases, camisetas y entradas.', opciones: [
      { texto: 'Repartir 200 € sin pasar ningún tope', nota: 'El resto se queda sucio', vars: { blanqueo: 'topes' }, hacer: [['blanquear', { cantidad: 200 }]] },
      { texto: 'Meterlo todo: ochenta entradas de un concierto', nota: 'Se pasa del tope: Investigación', vars: { blanqueo: 'todo' }, hacer: [['blanquear', { cantidad: 300 }], ['investigacion', { delta: 10 }]] },
    ] },

    // 7. Kcho ve la hoja.
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Kcho ve la hoja de caja encima de la mesa.' },
      { quien: 'kcho', texto: '¿Ochenta entradas, Trejo? Si éramos tú, yo y el perro de Brian.', si: { var: 'blanqueo', es: 'todo' } },
      { quien: 'kcho', texto: '¿Cuarenta horas de sala, Trejo? Si hemos grabado una tarde.', si: { var: 'blanqueo', es: 'topes' } },
      { quien: 'trejo', texto: 'Es para la música, chato.' },
      { quien: 'kcho', texto: 'Entonces no la ensucies.' },
      { quien: null, texto: 'Cierra la funda de la guitarra. Grabará lo suyo; de lo otro no quiere ni un céntimo.' },
    ] },
    { tipo: 'efecto', si: RUIDO, hacer: [['radioPatio', { distrito: 'D3', delta: 12 }], ['control', { distrito: 'D3', banda: 'silbido', delta: -10 }]] },
    { tipo: 'efecto', si: ENCAJE, hacer: [['control', { distrito: 'D3', banda: 'silbido', delta: -3 }]] },
    { tipo: 'efecto', hacer: [
      ['radioPatio', { distrito: 'D1', delta: 3 }], ['investigacion', { delta: 5 }], ['fama', { delta: 1 }],
      ['respeto', { tipo: 'personas', id: 'bigs', delta: 1 }], ['respeto', { tipo: 'personas', id: 'kcho', delta: -1 }], ['tema', { id: 'maqueta' }],
    ] },
  ],
  medallas: [
    { id: 'sinSilbido', texto: 'Golpe sin que suene un silbido', si: { var: 'sinSilbido' } },
    { id: 'tomas', texto: 'Las tres tomas clavadas', si: { var: 'tomasLimpias' } },
    { id: 'topes', texto: 'Blanquear sin pasar ningún tope', si: { var: 'blanqueo', es: 'topes' } },
  ],
  recompensa: {
    hacer: [['bandera', { clave: 'blanqueo' }], ['bandera', { clave: 'maqueta' }]],
    texto: ['Blanqueo: el estudio como primera tapadera', 'Maqueta grabada', 'Deuda: −600 €'],
  },
};
