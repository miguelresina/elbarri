// I-4 · Coche patrulla (misiones/acto-1.md). Vaciar tu propia casa a contrarreloj.
// Del guion: las frases de Robocop y Big S («…o no, en el interior», «¿Y eso de "o no" lo va a poner por
// escrito?»), la de Nome con Ramona, «el papel, por favor, con su copia». El resto, relleno a revisar.
// SIMPLIFICADO: Lemuria no tiene interior: las cinco cosas están alrededor de la casa; la contrarreloj es
// un tiempo por cosa (la que no se recoge a tiempo, la encuentra Robocop: multa e Investigación, y la
// misión sigue); no se decide zulo por zulo; el disfraz es una bandera (no cambia el dibujo) y «no
// corras» no se comprueba; el calabozo es la pantalla de fallo.
const ENCAJE = { var: 'manera', es: 'encaje' }, RUIDO = { var: 'manera', es: 'ruido' };
const cosa = (n, nombre, en) => ({ tipo: 'usar', en, radio: 2.8, aPie: true, boton: 'Recoger', objetivo: `Recoge ${nombre} (${n} de 5) antes de que Big S se quede sin conversación`,
  vars: { ['cosa' + n]: true },
  eventos: { tiempo: { segundos: 45, vars: { encontrado: true }, hacer: [['investigacion', { delta: 4 }], ['cobrar', { max: 50 }]] } } });

export default {
  id: 'I-4',
  titulo: 'Coche patrulla',
  inicio: { en: ['lemuria', 8, 0], radio: 16, rumbo: 180, texto: 'La Iaia ha llamado: vuelve a Lemuria' },
  actores: { nome: {}, bigs: {}, robocop: {}, yuri: {} },
  pasos: [
    // 1. (Control) El aviso.
    { tipo: 'mensaje', de: 'iaia', texto: 'Fill meu: el municipal ha sortit cap a les vinyes amb la llibreta nova. Corre.' },
    { tipo: 'efecto', hacer: [['bandera', { clave: 'movil' }]] },
    { tipo: 'control', id: 'c1', en: ['lemuria', 8, 0], rumbo: 180 },
    { tipo: 'actor', id: 'bigs', en: ['lemuria', 16, -8], rumbo: 0 },
    { tipo: 'actor', id: 'robocop', en: ['lemuria', 18.5, -8], rumbo: 180 },
    { tipo: 'vehiculo', id: 'patrulla', modelo: 'policia', color: '#f2f4f6', en: ['lemuria', 26, -12], rumbo: 150 },
    { tipo: 'actor', id: 'nome', en: ['lemuria', 4, 6], rumbo: -120 },
    { tipo: 'decir', lineas: [
      { quien: 'robocop', texto: 'El agente procede a personarse. El individuo se encuentra, o no, en el interior.' },
      { quien: 'bigs', texto: 'Perfecto. ¿Y eso de «o no» lo va a poner por escrito? Porque yo sí.' },
      { quien: 'nome', texto: 'Quaranta-un, quaranta-dos… no, Ramona, tu eres el quaranta-dos. ¡Ahora tengo que empezar otra vez!' },
    ] },
    { tipo: 'ayuda', texto: 'Contrarreloj: lo que Big S aguante en la puerta. Lo que no recojas a tiempo, lo encuentra Robocop.', segundos: 8 },

    // 2. Cinco cosas.
    cosa(1, 'el género', ['lemuria', -3, 8.6]),
    cosa(2, 'la libreta de cuentas', ['lemuria', 1.2, 3]),
    cosa(3, 'la báscula de juguete', ['lemuria', -9.6, 3]),
    cosa(4, 'el bote firmado', ['lemuria', 4.9, 6.9]),
    cosa(5, 'la pancarta', ['lemuria', 1.2, -4.5]),
    { tipo: 'elegir', titulo: 'Dos maneras', pregunta: 'Lo tienes todo en brazos. ¿Y ahora?', opciones: [
      { texto: 'Esconderlo, dejar la casa limpia y una coca en la mesa', nota: 'Encaje: salir disfrazado', vars: { manera: 'encaje' } },
      { texto: 'Cargarlo todo y salir a la vista', nota: 'Ruido: que te persiga', vars: { manera: 'ruido' }, ir_a: 'reconocido' },
    ] },

    // 3. (Control) Robocop rodea la casa «según protocolo».
    { tipo: 'control', id: 'c3', en: ['lemuria', 2, 9], rumbo: 180 },
    { tipo: 'vigilar', id: 'robocop', objeto: 'actor', ronda: [['lemuria', 18.5, -8], ['lemuria', 4, -10], ['lemuria', -12, -9], ['lemuria', -13, 0]], v: 1.2, alcance: 15, angulo: 80 },
    { tipo: 'elegir', titulo: 'Llamar a Yuri', pregunta: 'Robocop empieza a rodear la casa.', opciones: [
      { texto: 'Que Yuri arranque el tractor al otro lado', nota: 'Distracción: Robocop mira hacia el ruido', vars: { yuri: true } },
      { texto: 'Colarte tú solo' },
    ] },
    { tipo: 'quitar', vigilante: 'robocop', si: { var: 'yuri' } },
    { tipo: 'decir', bloquea: false, si: { var: 'yuri' }, lineas: [{ quien: null, texto: 'Al otro lado arranca un tractor. Robocop se vuelve hacia el ruido.' }] },
    { tipo: 'ir', a: ['lemuria', -11, 9], radio: 3, aPie: true, objetivo: 'Cuélate por detrás de la casa, lejos de las ventanas y de su cono',
      eventos: { visto: { de: 'robocop', vars: { encontrado: true }, hacer: [['investigacion', { delta: 4 }]] } } },

    // 4. (Control) Investigación.
    { tipo: 'control', id: 'c4', en: ['lemuria', -11, 9], rumbo: 0 },
    { tipo: 'quitar', vigilante: 'robocop' },
    { tipo: 'efecto', hacer: [['bandera', { clave: 'hud.investigacion' }]] },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Big S, apoyado en el marco, no se mueve.' },
      { quien: 'bigs', texto: 'El papel, por favor. Con su copia.' },
    ] },
    { tipo: 'ayuda', texto: 'Investigación: cada cosa que Robocop encuentra la llena un tramo.', segundos: 7 },

    // 5. (Control) El último paquete, disfrazado.
    { tipo: 'control', id: 'c5', en: ['lemuria', -11, 9], rumbo: 0 },
    { tipo: 'actor', id: 'robocop', en: ['lemuria', 18.5, -8], rumbo: 180 },
    { tipo: 'usar', en: ['lemuria', -10, 5], radio: 3, aPie: true, boton: 'Disfraz', objetivo: 'Queda un paquete y no hay zulo: ponte el mono y la boina del Porró',
      hacer: [['bandera', { clave: 'disfraz.payes' }], ['objeto', { id: 'paquete', delta: 1 }]] },
    { tipo: 'ayuda', texto: 'Disfraces: sirven mientras no corras.', segundos: 6 },
    { tipo: 'ir', a: ['lemuria', 22, -2], radio: 3, aPie: true, objetivo: 'Cruza por delante de Robocop a paso de jornalero' },

    // 6. La cresta.
    { etiqueta: 'reconocido', tipo: 'actor', id: 'robocop', en: ['lemuria', 18.5, -8], rumbo: 90 },
    { tipo: 'decir', lineas: [{ quien: null, texto: 'Robocop se quita las gafas espejo. Se las vuelve a poner. La cresta.' }] },
    { tipo: 'huir', de: 'robocop', objeto: 'actor', objetivo: 'Corre por los márgenes hasta perderle', v: 5.3, radio: 1.5, perder: { distancia: 60, lejos: 32, segundos: 7 },
      atrapado: { fallo: 'Te coge con el paquete encima. Calabozo corto; Big S te saca.' } },
    { tipo: 'efecto', si: ENCAJE, hacer: [['radioPatio', { distrito: 'D1', delta: -5 }], ['investigacion', { delta: 5 }]] },
    { tipo: 'efecto', si: RUIDO, hacer: [['radioPatio', { distrito: 'D1', delta: 5 }], ['investigacion', { delta: 15 }]] },
    { tipo: 'efecto', hacer: [['respeto', { tipo: 'personas', id: 'bigs', delta: 1 }], ['objeto', { id: 'paquete', delta: -1 }]] },
    { tipo: 'decir', si: ENCAJE, lineas: [{ quien: null, texto: 'En la mesa de Lemuria solo quedaba una coca. Robocop levanta acta de la coca.' }] },
  ],
  medallas: [
    { id: 'nada', texto: 'Robocop no encuentra nada', si: { no: { var: 'encontrado' } } },
    { id: 'disfraz', texto: 'Salir disfrazado', si: [ENCAJE] },
  ],
  recompensa: {
    hacer: [['bandera', { clave: 'multa.mitad' }]],
    texto: ['Barra de Investigación', 'Disfraz de payés', 'Big S rebaja la siguiente multa a la mitad'],
  },
};
