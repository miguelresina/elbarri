// P1 · El banco (misiones/prologo.md). Tutorial disfrazado de tarde tonta: andar, correr, botón
// contextual, pintar, Alarma, batalla de rimas y Tinta.
// Del guion vienen las frases de Brian («Eso que escribes…», «Aquí escribiste la primera…», «antes de
// que se me enfríe el café»). El resto del diálogo y las rimas son de relleno, a revisar por el autor.
const CHAVAL = { como: 'chaval', nombre: 'Un chaval' };

export default {
  id: 'P1',
  titulo: 'El banco',
  inicio: { en: ['banco', 0, 0], radio: 8, rumbo: 20, texto: 'Brian está en el banco de la Plaça de la Badalota' },
  actores: {
    brian: {}, perro: { como: 'perro', nombre: 'El perro' },
    chaval1: { ...CHAVAL, color: '#c0392b' }, chaval2: { ...CHAVAL, color: '#2e86c1' }, chaval3: { ...CHAVAL, color: '#f1c40f' },
    vecino: { como: 'vecino', figura: 'vecino-mayor', nombre: 'Un vecino', color: '#7f8c8d' },
  },
  pasos: [
    // Cinemática n.º 1 «El de fuera» (docs/06-cinematicas.md). Si no estuviera escrita, la misión sigue sin ella.
    { tipo: 'cine', escena: 'inicio', n: 1, despues: { en: ['banco', 0, 0], rumbo: 20 } },

    // 1. (Control) La libreta, Brian y el reto.
    { tipo: 'control', id: 'c1', en: ['banco', 0, 0], rumbo: 20 },
    { tipo: 'actor', id: 'brian', en: ['banco', 2.4, 1.8], rumbo: 205 },
    { tipo: 'actor', id: 'perro', en: ['banco', 3.3, 0.7], rumbo: 190 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Banco de piedra. Libreta abierta. Motes, sitios, quién vende a quién.' },
      { quien: 'brian', texto: 'Eso que escribes, o lo cantas o lo quemas.' },
      { quien: 'brian', texto: 'Aquí escribiste la primera. A ver si te acuerdas de cómo se hacía.' },
      { quien: 'brian', texto: 'Al mirador y vuelta. Antes de que se me enfríe el café.' },
    ] },
    { tipo: 'ayuda', texto: 'Pulgar izquierdo para andar. Arrastra en la mitad derecha para mirar.' },

    // 2. Carrera al mirador, con una tapia por medio.
    { tipo: 'prop', id: 'tapia', modelo: 'tapia', en: [49, 28.5], rumbo: -15 },
    { tipo: 'ir', a: [45.5, 29.5], radio: 4, objetivo: 'Corre hacia el mirador', cronoInicia: 'mirador' },
    { tipo: 'ayuda', texto: 'Correr: botón de abajo. El botón amarillo de la derecha es el de la acción del momento.' },
    { tipo: 'ir', a: [47.6, 28.9], radio: 2.2, objetivo: 'Arrímate a la tapia y sáltala', aPie: true },
    { tipo: 'ir', zona: [50.2, 20, 60, 36], marca: [52, 27.6], ruta: false, objetivo: 'Salta la tapia: botón «Saltar»', aPie: true },
    { tipo: 'ir', a: ['mirador', 0, 0], radio: 4, objetivo: 'Sube al Mirador de la Badalota', cronoPara: 'mirador' },

    // 3. (Control) Primera firma del Clan. Un vecino se asoma: Alarma.
    { tipo: 'control', id: 'c2', en: ['mirador', -1, 0], rumbo: 0 },
    { tipo: 'usar', en: ['mirador', 3.3, 1.5], radio: 2.6, boton: 'Pintar', objetivo: 'Deja la primera firma del Clan en el muro del mirador', aPie: true },
    { tipo: 'ayuda', texto: 'Pintar: mantén el dedo y pasa por los puntos, en orden.', segundos: 5 },
    { tipo: 'minijuego', juego: 'pintar', datos: { firma: 'CLAN' }, resultado: 'firma' },
    { tipo: 'efecto', hacer: [['bandera', { clave: 'firma.mirador' }], ['coleccionar', { tipo: 'firmas', id: { id: 'mirador', x: 71.2, y: 22.5 } }]] },
    { tipo: 'actor', id: 'vecino', en: [57.5, 17.5], rumbo: 15 },
    { tipo: 'efecto', hacer: [['alarma', { campanas: 1 }], ['bandera', { clave: 'hud.alarma' }]] },
    { tipo: 'decir', lineas: [{ quien: 'vecino', texto: 'Nen! Que aquest mur el pago jo amb l\'IBI!', trad: '¡Chaval! ¡Que ese muro lo pago yo con el IBI!' }] },
    { tipo: 'ayuda', texto: 'Alarma: cada campana es alguien que te busca. Se apaga cuando dejan de verte.' },

    // 4. De vuelta al banco: los chavales y la batalla.
    { tipo: 'ir', a: ['banco', 0, 0], radio: 6, objetivo: 'Vuelve al banco antes de que baje el vecino' },
    { tipo: 'efecto', hacer: [['alarma', { campanas: 0 }]] },
    { tipo: 'quitar', actor: 'vecino', prop: 'tapia' },
    { tipo: 'control', id: 'c3', en: ['banco', -1, -1], rumbo: 30 },
    { tipo: 'actor', id: 'chaval1', en: ['banco', -3.2, 2.6], rumbo: -30 },
    { tipo: 'actor', id: 'chaval2', en: ['banco', -4.4, 1.2], rumbo: -10 },
    { tipo: 'actor', id: 'chaval3', en: ['banco', -3.6, 4.1], rumbo: -50 },
    { tipo: 'decir', lineas: [
      { quien: 'chaval1', texto: 'Ey, el veneco de la libreta. ¿Qué apuntas, los deberes?' },
      { quien: 'brian', texto: 'Tres turnos. Sin manos y sin madres. Arbitro yo.' },
    ] },
    { tipo: 'ayuda', texto: 'Batalla de rimas: toca al compás y elige el remate.', segundos: 5 },
    { tipo: 'minijuego', juego: 'batalla', resultado: 'batalla', datos: {
      arbitro: 'Brian',
      turnos: [
        { rival: 'Llegó el de Caracas con libreta y con cresta: / aquí mandan los de siempre, tú vienes de siesta.',
          remates: [
            { texto: 'De siesta vengo, sí, y te gano medio dormido: / tú llevas aquí la vida y no has salido del nido.', bueno: true },
            { texto: 'Mi libreta tiene anillas. Y tapa dura.' },
            { texto: 'Tu madre… es muy maja, la verdad.' },
          ] },
        { rival: 'Tu acento es de telenovela, primo, das la risa: / rapeas tan despacio que te adelanta la misa.',
          remates: [
            { texto: 'Eso… eso lo serás tú.' },
            { texto: 'Mi acento cruzó un charco, el tuyo no cruza el puente: / voy despacio pa que llegues, que vas justo de mente.', bueno: true },
            { texto: 'Puedo ir rápido. Mira: tacatacatá.' },
          ] },
        { rival: 'Este banco es del pueblo, de la Giralda pacá: / tú eres el de fuera, y el de fuera se va.',
          remates: [
            { texto: 'Pues me voy. Pero porque quiero.' },
            { texto: 'El banco es del Ajuntament, técnicamente.' },
            { texto: 'En este banco escribí la primera, que lo diga Brian: / el de fuera se queda… y los de aquí ya verán.', bueno: true },
          ] },
      ],
    } },

    // 5. Gana Trejo. Tinta.
    { tipo: 'decir', lineas: [
      { quien: 'brian', texto: 'Tiempo. Se lo lleva el de la cresta.' },
      { quien: 'chaval2', texto: 'Buah. ¿Eso se aprende o se nace? Enseña, va.' },
    ] },
    { tipo: 'efecto', hacer: [['tinta', { valor: 100 }], ['bandera', { clave: 'hud.tinta' }], ['respeto', { tipo: 'personas', id: 'brian', delta: 1 }]] },
    { tipo: 'ayuda', texto: 'Tinta: se llena rimando y pintando. Acaba de llenarse por primera vez.' },
    { tipo: 'mirar', a: ['club', 0, 0], segundos: 3, texto: 'Desde la plaza se ve la Giralda y, abajo, la nacional. Y el club, cerrado.' },
  ],
  medallas: [
    { id: 'mirador40', texto: 'Subir al mirador en menos de 40 s', si: { crono: 'mirador', menor: 40 } },
    { id: 'compas', texto: 'Batalla sin fallar un compás', si: { var: 'batallaLimpia' } },
  ],
  recompensa: {
    hacer: [['bandera', { clave: 'hab.tinta' }], ['bandera', { clave: 'hab.pintar' }]],
    texto: ['Habilidades: Tinta y Pintar', 'Coleccionable: primera firma'],
  },
};
