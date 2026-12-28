// I-5 · La Plaza Azul (misiones/acto-1.md). Golpe pequeño: conseguir el equipo «por donde sea».
// Del guion: «Como tu casi abogado, no quiero saber cómo…», «Si pesa, al tractor. Si sona, a la merda.»,
// «Ahora sí. Ahora se te oye todo, hasta las dudas.». El resto, relleno a revisar.
// SIMPLIFICADO: la nave del polígono no existe como edificio propio (los puntos se ajustan al sitio
// libre más próximo); «trocar» son dos repartos a pie, sin carretilla; «entrar» es esquivar el cono del
// vigilante hasta las cajas (Okupa es el botón del ventanuco); el control de vuelta es una pregunta de
// Labia; el compañero elegido solo cambia el texto; la Fama es un número en `jugador.fama`.
const VIA = v => ({ var: 'via', es: v });
const PILLADO = { fallo: 'El vigilante levanta la vista del crucigrama. Retiene las cajas y sales por piernas.' };

export default {
  id: 'I-5',
  titulo: 'La Plaza Azul',
  inicio: { en: ['estudio', 0, -1], radio: 9, texto: 'Big S te espera en el estudio La Plaza Azul (Carrer Jussà)',
    espera: { quien: 'bigs', en: ['estudio', 2.2, 1.4], rumbo: 200 } },
  actores: { bigs: {}, yuri: {}, nome: {}, vigilante: { como: 'vecino', nombre: 'El vigilante', color: '#34495e' }, liquidador: { como: 'vecino', nombre: 'El liquidador', color: '#8a7a5a' } },
  pasos: [
    // 1. (Control) El plan en la servilleta.
    { tipo: 'control', id: 'c1', en: ['estudio', 0, -1], rumbo: 90 },
    { tipo: 'actor', id: 'bigs', en: ['estudio', 2.2, 1.4], rumbo: 200 },
    { tipo: 'hablar', con: 'bigs', objetivo: 'Habla con Big S', lineas: [
      { quien: null, texto: 'Big S, cascos al cuello, dibuja en una servilleta.' },
      { quien: null, texto: 'Una mesa, un micro y dos monitores. En la nave de una sala de fiestas que quebró.' },
      { quien: 'bigs', texto: 'Como tu casi abogado, no quiero saber cómo. Como tu productor, quiero el micro bueno.' },
    ] },
    { tipo: 'elegir', titulo: 'El «sea» lo eliges tú', quien: 'bigs', pregunta: 'Por donde sea. Y no me lo cuentes.', opciones: [
      { texto: 'Comprar', nota: 'Encaje: regatear con el liquidador', vars: { via: 'comprar' } },
      { texto: 'Trocar', nota: 'Dos repartos exprés por el polígono', vars: { via: 'trocar' } },
      { texto: 'Entrar', nota: 'Por el ventanuco, con el vigilante dentro', vars: { via: 'entrar' } },
    ] },
    { tipo: 'elegir', pregunta: '¿A quién te llevas?', opciones: [
      { texto: 'Yuri', nota: 'Pone el tractor', vars: { con: 'yuri' } },
      { texto: 'Nome', nota: 'Pone las ideas raras', vars: { con: 'nome' } },
    ] },

    // 2. Al Polígon del Foix, en el tractor.
    { tipo: 'viaje', a: ['foix', 0, 0], texto: 'En el tractor de Yuri, por la Avinguda del Foix', hacer: [['hora', { minutos: 25 }]] },
    { tipo: 'vehiculo', id: 'tractorYuri', modelo: 'tractor', color: '#b3402e', en: ['foix', -8, 4], rumbo: 0 },
    { tipo: 'decir', lineas: [{ quien: 'yuri', texto: 'Si pesa, al tractor. Si sona, a la merda.', trad: 'Si pesa, al tractor. Si suena, a la mierda.' }] },

    // 3. (Control) Reconocimiento.
    { tipo: 'control', id: 'c3', en: ['foix', 0, 0], rumbo: 0 },
    { tipo: 'actor', id: 'vigilante', en: ['foix', 40, 18], rumbo: 180 },
    { tipo: 'usar', en: ['foix', 26, 6], radio: 4, aPie: true, boton: 'Marcar', objetivo: 'Reconocimiento (1 de 3): la ronda del vigilante' },
    { tipo: 'usar', en: ['foix', 34, 30], radio: 4, aPie: true, boton: 'Marcar', objetivo: 'Reconocimiento (2 de 3): el ventanuco' },
    { tipo: 'usar', en: ['foix', 52, 4], radio: 4, aPie: true, boton: 'Marcar', objetivo: 'Reconocimiento (3 de 3): el portón del muelle' },
    { tipo: 'ayuda', texto: 'Preparación de golpe: lo que marcas antes es lo que sabes después.', segundos: 6 },

    // 4. (Control) Ejecución, según la vía.
    { tipo: 'control', id: 'c4', en: ['foix', 26, 6], rumbo: 0 },
    // Comprar
    { tipo: 'actor', id: 'liquidador', en: ['foix', 50, 8], rumbo: 180, si: VIA('comprar') },
    { tipo: 'hablar', con: 'liquidador', si: VIA('comprar'), objetivo: 'Regatea con el liquidador, en el muelle', lineas: [{ quien: 'liquidador', texto: 'El lote, doscientos. Hoy. Mañana ya es de Hacienda.' }] },
    { tipo: 'elegir', titulo: 'Labia', si: VIA('comprar'), pregunta: '«Doscientos.»', opciones: [
      { texto: '«Por doscientos me llevo también el disgusto. Ciento cuarenta y te tocamos gratis en la reapertura.»', vars: { regateo: true } },
      { texto: '«Venga, doscientos. Te debo sesenta.»', nota: 'Fiado: +60 € de deuda', hacer: [['deudaNave', { delta: 60 }]] },
    ] },
    // Trocar
    { tipo: 'ir', a: ['foix', 90, 40], radio: 6, si: VIA('trocar'), objetivo: 'Trueque (1 de 2): lleva el pedido a la nave de enfrente' },
    { tipo: 'ir', a: ['foix', 50, 8], radio: 6, si: VIA('trocar'), objetivo: 'Trueque (2 de 2): vuelve al muelle con el albarán firmado' },
    // Entrar
    { tipo: 'vigilar', id: 'vigilante', objeto: 'actor', si: VIA('entrar'), ronda: [['foix', 40, 18], ['foix', 56, 18], ['foix', 56, 30]], v: 1, alcance: 14, angulo: 80 },
    { tipo: 'usar', en: ['foix', 34, 30], radio: 3.4, aPie: true, si: VIA('entrar'), boton: 'Okupa', objetivo: 'Abre el ventanuco sin que el vigilante deje el crucigrama', eventos: { visto: { de: 'vigilante', ...PILLADO } } },
    { tipo: 'ir', a: ['foix', 48, 24], radio: 3, aPie: true, si: VIA('entrar'), objetivo: 'Saca las cajas al muelle, fuera de su cono', eventos: { visto: { de: 'vigilante', ...PILLADO } } },
    { tipo: 'efecto', si: VIA('entrar'), hacer: [['investigacion', { delta: 8 }]] },
    { tipo: 'quitar', vigilante: 'vigilante' },

    // 5. (Control) Cargar y volver. Control de la policía local.
    { tipo: 'control', id: 'c5', en: ['foix', 50, 6], rumbo: 180 },
    { tipo: 'usar', en: ['foix', -6, 4], radio: 5, aPie: true, boton: 'Tapar', objetivo: 'Carga las cajas en el tractor y tápalas con sacos de abono' },
    { tipo: 'viaje', a: ['estudio', -30, -40], texto: 'Vuelta al pueblo. En la entrada del casco, un control de la policía local.', hacer: [['hora', { minutos: 25 }]] },
    { tipo: 'elegir', titulo: 'Labia', pregunta: 'El agente: «¿Qué llevan ahí debajo?»', opciones: [
      { texto: '«Abono, agente. Para la viña de mi abuela.»', vars: { control: true } },
      { texto: '«Nada, agente. Aire del Penedès.»', nota: 'Mira los sacos uno a uno: se hace tarde', hacer: [['hora', { minutos: 40 }], ['investigacion', { delta: 2 }]] },
    ] },

    // 6. A mano por las cuestas. Primer «uno, dos».
    { tipo: 'actor', id: 'bigs', en: ['estudio', 2.2, 1.4], rumbo: 200 },
    { tipo: 'ir', a: ['estudio', 0, 0], radio: 5, aPie: true, objetivo: 'Sube el equipo a mano hasta el estudio' },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Big S enchufa. Salta la luz de media calle. Un vecino grita desde el balcón.' },
      { quien: 'bigs', texto: 'Ahora sí. Ahora se te oye todo, hasta las dudas.' },
    ] },
    { tipo: 'efecto', si: VIA('entrar'), hacer: [['radioPatio', { distrito: 'D1', delta: 8 }]] },
    { tipo: 'efecto', si: { no: VIA('entrar') }, hacer: [['radioPatio', { distrito: 'D1', delta: 2 }]] },
    { tipo: 'efecto', hacer: [['respeto', { tipo: 'personas', id: 'bigs', delta: 1 }], ['bandera', { clave: 'hud.fama' }], ['fama', { delta: 1 }]] },
    { tipo: 'ayuda', texto: 'Estudio y Fama: aquí se guardan los temas; la Fama sube con cada uno.', segundos: 7 },
  ],
  extras: [
    { id: 'foco', en: ['foix', 60, 34], radio: 3, boton: 'Coger', ayuda: 'Un foco de escenario, detrás de unos palés: la cuarta pieza.' },
  ],
  medallas: [
    { id: 'sinAlarma', texto: 'Sin que nadie toque una alarma', si: { no: VIA('entrar') } },
    { id: 'cuatro', texto: 'Traer las cuatro piezas (el foco escondido)', si: { var: 'extra:foco' } },
  ],
  recompensa: {
    hacer: [['bandera', { clave: 'estudio.activo' }]],
    texto: ['Estudio La Plaza Azul activo', 'Barra de Fama', 'Piso de reunión'],
  },
};
