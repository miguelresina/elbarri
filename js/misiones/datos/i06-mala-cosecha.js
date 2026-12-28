// I-6 · Mala Cosecha (misiones/acto-1.md). Nace el grupo; Kcho deja claro que él no vende.
// No es cinemática (canon §1, punto 24). Del guion: «Yo no vendo, ni guardo, ni cobro de eso.», «La
// música no huele a nada…», la frase de Brian, la de SMAU desde la calle y «quina mala collita».
// SIMPLIFICADO: colocar las hueveras es un botón (sin puzle); el tema de tres carriles y la batalla
// contra Kcho reutilizan el minijuego de batalla (compás + remate), sin gasto de Tinta ni dos tipos
// de remate medidos; la toma no baja de dificultad. Kcho no tiene láminas: sale con muñeco de piezas.
const ENCAJE = { var: 'manera', es: 'encaje' }, RUIDO = { var: 'manera', es: 'ruido' };

export default {
  id: 'I-6',
  titulo: 'Mala Cosecha',
  inicio: { en: ['estudio', 0, -1], radio: 9, texto: 'Kcho y Brian te esperan en el estudio La Plaza Azul' },
  actores: { kcho: { como: 'chaval', nombre: 'Kcho', color: '#2c2c34' }, brian: {}, perro: { como: 'perro', nombre: 'El perro' }, bigs: {}, smau: {}, porron: {} },
  pasos: [
    // 1. (Control) Hueveras del mercado.
    { tipo: 'control', id: 'c1', en: ['estudio', 0, -1], rumbo: 90 },
    { tipo: 'actor', id: 'kcho', en: ['estudio', 3, 2], rumbo: 200 },
    { tipo: 'actor', id: 'brian', en: ['estudio', 4.4, 0.4], rumbo: 170 },
    { tipo: 'actor', id: 'perro', en: ['estudio', 5.2, -0.4], rumbo: 170 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Hay micro. Hay base. Falta grupo. Y las paredes suenan a lata.' },
      { quien: 'kcho', texto: 'La música no huele a nada. Como le empiece a oler, me voy.' },
      { quien: 'brian', texto: 'Yo también empecé «solo para pagar una cosa». Aún estoy buscando qué cosa era.' },
    ] },
    { tipo: 'recoger', objeto: 'hueveras', en: ['banco', 6, -4], radio: 4, aPie: true, boton: 'Comprar', objetivo: 'Es martes de mercado: compra hueveras en los puestos de la Plaça de la Badalota (10 €)', hacer: [['cobrar', { max: 10 }]] },

    // 2. Colocarlas.
    { tipo: 'entregar', objeto: 'hueveras', en: ['estudio', 1, 1], radio: 4, aPie: true, boton: 'Colocar', objetivo: 'Sube las hueveras al estudio y colócalas' },
    { tipo: 'decir', lineas: [{ quien: null, texto: 'Kcho, con las gafas oscuras puestas en interior, afina.' }] },

    // 3. (Control) SMAU, desde la calle.
    { tipo: 'control', id: 'c3', en: ['estudio', 0, -1], rumbo: 90 },
    { tipo: 'actor', id: 'smau', en: ['estudio', -6, -5], rumbo: 40 },
    { tipo: 'decir', lineas: [
      { quien: 'smau', texto: '¡Primo! Tengo un colega que conoce a uno que ha visto un estudio en Barcelona!' },
      { quien: null, texto: 'SMAU ofrece pagar el grupo «moviendo unas cositas en los bolos».' },
      { quien: 'kcho', texto: 'Yo no vendo, ni guardo, ni cobro de eso.' },
      { quien: null, texto: 'Kcho ni se asoma. No sabe que tú ya lo haces.' },
    ] },
    { tipo: 'elegir', pregunta: 'Todos te miran.', opciones: [
      { texto: 'Callar', vars: { respuesta: 'callar' } },
      { texto: 'Hacer un chiste', vars: { respuesta: 'chiste' } },
    ] },
    { tipo: 'decir', lineas: [{ quien: null, texto: 'Empujas el fajo al fondo del bolsillo.' }] },
    { tipo: 'quitar', actor: 'smau' },

    // 4. (Control) Tema uno.
    { tipo: 'control', id: 'c4', en: ['estudio', 0, -1], rumbo: 90 },
    { tipo: 'elegir', titulo: 'Dos maneras', pregunta: '¿Cómo se graba?', opciones: [
      { texto: 'Todo cerrado, hueveras hasta en el techo', nota: 'Encaje: toma limpia, menos Fama', vars: { manera: 'encaje' } },
      { texto: 'Altavoces a tope y la ventana abierta', nota: 'Ruido: más Fama, medio casco despierto', vars: { manera: 'ruido' } },
    ] },
    { tipo: 'minijuego', juego: 'batalla', resultado: 'tema', datos: { arbitro: 'Kcho', turnos: [
      { rival: 'Kcho marca el cambio. Primera estrofa de «Banco de piedra»:', remates: [
        { texto: 'En un banco de piedra aprendí lo que valía: / lo que no cabe en la libreta no cabe en la poesía.', bueno: true },
        { texto: 'Banco, banco, banco. Piedra.' } ] },
      { rival: 'Cambio. Segunda estrofa:', remates: [
        { texto: 'Lalalá… es que esta parte aún no la tengo.' },
        { texto: 'Llegué con una maleta y un acento que no es de aquí: / el pueblo me puso mote y yo al pueblo se lo escribí.', bueno: true } ] },
    ] } },
    { tipo: 'efecto', vars: { temaLimpio: true }, si: { var: 'batallaLimpia' } },

    // 5. (Control) Batalla amistosa contra Kcho.
    { tipo: 'control', id: 'c5', en: ['estudio', 0, -1], rumbo: 90 },
    { tipo: 'decir', lineas: [{ quien: 'brian', texto: 'A ver quién abre los conciertos. Amistosa. Arbitro yo.' }] },
    { tipo: 'minijuego', juego: 'batalla', resultado: 'batallaKcho', datos: { arbitro: 'Brian', turnos: [
      { rival: 'Tú rimas con la calle y yo rimo con la escuela: / lo tuyo huele a esquina, lo mío a la abuela.', remates: [
        { texto: 'Ingenio: Mi esquina tiene abuela y tu escuela tiene esquina: / los dos salimos del mismo banco, la rima es vecina.', bueno: true },
        { texto: 'Touché. O como se diga.' } ] },
      { rival: 'Yo afino la guitarra, tú afinas la excusa: / el día que te pillen, a ver quién te excusa.', remates: [
        { texto: 'Paso palabra.' },
        { texto: 'Pegada: Tú afinas con el oído y yo afino con el hambre: / abre tú, que yo cierro, que el final es del que aguante.', bueno: true } ] },
    ] } },

    // 6. El nombre.
    { tipo: 'actor', id: 'porron', en: ['estudio', -3, -3], rumbo: 40 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'El Porró, que pasaba a cobrar, ve las hueveras.' },
      { quien: 'porron', texto: 'Quina mala collita.', trad: 'Qué mala cosecha.' },
      { quien: null, texto: 'Se queda Mala Cosecha. En la pizarra, quién hace qué en el Clan.' },
      { quien: null, texto: 'Por la ventana asoma SMAU, micro dorado en mano, con «una discográfica». Nadie le abre.' },
    ] },
    { tipo: 'efecto', si: RUIDO, hacer: [['radioPatio', { distrito: 'D1', delta: 6 }], ['investigacion', { delta: 2 }], ['fama', { delta: 3 }]] },
    { tipo: 'efecto', si: ENCAJE, hacer: [['radioPatio', { distrito: 'D1', delta: -3 }], ['fama', { delta: 1 }]] },
    { tipo: 'efecto', hacer: [['respeto', { tipo: 'personas', id: 'kcho', delta: 1 }], ['respeto', { tipo: 'personas', id: 'brian', delta: 1 }], ['control', { distrito: 'D1', banda: 'clan', delta: 5 }], ['tema', { id: 'banco-de-piedra' }]] },
  ],
  medallas: [
    { id: 'tema', texto: 'Tema sin un compás fallado', si: { var: 'temaLimpio' } },
    { id: 'batalla', texto: 'Ganar la batalla sin fallar un compás', si: { var: 'batallaLimpia' } },
  ],
  recompensa: {
    hacer: [['bandera', { clave: 'grupo', valor: 'Mala Cosecha' }], ['bandera', { clave: 'bolos' }]],
    texto: ['Mala Cosecha', 'Primer tema: «Banco de piedra»', 'Bolos pequeños'],
  },
};
