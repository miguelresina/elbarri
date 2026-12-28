// I-2 · Sfie al volante (misiones/acto-1.md). Clase de autoescuela con la policía detrás.
// Del guion: «No miris el retrovisor…», la frase de Robocop de la masa forestal, «¿Y si no hay salida, vato?»,
// «ara tu sol». El resto, relleno a revisar.
// SIMPLIFICADO: los ejercicios son tres puntos de paso (no se comprueba el freno de mano ni la marcha
// atrás); romper la línea de visión tres veces es una persecución que se pierde por distancia o saliendo
// del asfalto; apagar el motor y agacharse no existen; la llamada a Yuri es una elección, no una app;
// los golpes al coche no se miden (la medalla mira solo el tiempo).
export default {
  id: 'I-2',
  titulo: 'Sfie al volante',
  inicio: { en: ['lemuria', 8, 0], radio: 14, rumbo: 180, texto: 'Yuri te espera en Lemuria con un coche prestado',
    espera: { quien: 'yuri', en: ['lemuria', 9, 4], rumbo: 200 } },
  actores: { yuri: {}, robocop: {} },
  pasos: [
    // 1. (Control) Tres ejercicios en la era.
    { tipo: 'control', id: 'c1', en: ['lemuria', 8, 0], rumbo: 0 },
    { tipo: 'actor', id: 'yuri', en: ['lemuria', 9, 4], rumbo: 200 },
    { tipo: 'vehiculo', id: 'utilitario', modelo: 'utilitario', color: '#8a8f6a', en: ['lemuria', 13, 6], rumbo: 0, mover: true },
    { tipo: 'decir', lineas: [
      { quien: 'yuri', texto: 'Condueixes regular, Trejo. Ho sap tothom. Puja.', trad: 'Conduces regular, Trejo. Lo sabe todo el mundo. Sube.' },
      { quien: 'yuri', texto: 'No miris el retrovisor, mira la sortida. El poli ja se mira sol.', trad: 'No mires el retrovisor, mira la salida. El poli ya se mira solo.' },
    ] },
    { tipo: 'subir', vehiculo: 'utilitario', objetivo: 'Sube al utilitario (Yuri va de copiloto, con los pies en el salpicadero)' },
    { tipo: 'quitar', actor: 'yuri' },
    { tipo: 'ayuda', texto: 'Ejercicio 1: freno de mano (botón rojo de la derecha) para cruzar el coche.', segundos: 7 },
    { tipo: 'ir', a: ['lemuria', 34, 14], radio: 6, enVehiculo: 'utilitario', objetivo: 'Ejercicio 1 de 3: freno de mano al final de la era' },
    { tipo: 'ayuda', texto: 'Ejercicio 2: marcha atrás (freno, parado).', segundos: 6 },
    { tipo: 'ir', a: ['lemuria', 24, -16], radio: 6, enVehiculo: 'utilitario', objetivo: 'Ejercicio 2 de 3: marcha atrás entre las pacas' },
    { tipo: 'ir', a: ['lemuria', 12, -6], radio: 6, enVehiculo: 'utilitario', objetivo: 'Ejercicio 3 de 3: giro cerrado' },

    // 2. Atajos.
    { tipo: 'ir', a: ['cementerio', 0, 0], radio: 16, enVehiculo: 'utilitario', objetivo: 'Por el Camí de la Quadra hasta el cementerio: Yuri señala huecos entre viñas' },
    { tipo: 'efecto', hacer: [['coleccionar', { tipo: 'atajos', id: 'cementiri' }], ['bandera', { clave: 'hab.atajos' }]] },
    { tipo: 'ayuda', texto: 'Atajos: cada hueco entre viñas que recorres queda apuntado.', segundos: 6 },

    // 3. (Control) El encargo y Robocop.
    { tipo: 'control', id: 'c2', en: ['cementerio', 0, 0], rumbo: 180, vehiculo: 'utilitario' },
    { tipo: 'ir', a: ['entradaEnsanche', 0, 0], radio: 14, enVehiculo: 'utilitario', objetivo: 'Recoge una caja de abono «y lo otro» en la entrada del ensanche' },
    { tipo: 'efecto', hacer: [['objeto', { id: 'cajaAbono', delta: 1 }]] },

    // 4. (Control) Fuga guiada.
    { tipo: 'control', id: 'c3', en: ['entradaEnsanche', 0, 0], rumbo: 0, vehiculo: 'utilitario' },
    { tipo: 'vehiculo', id: 'patrulla', modelo: 'policia', color: '#f2f4f6', en: ['entradaEnsanche', -90, -45], rumbo: 0, mover: true },
    { tipo: 'decir', bloquea: false, lineas: [{ quien: 'robocop', texto: 'El vehículo procede a internarse en masa forestal de tipo viña. El agente procede a internarse detrás.' }] },
    { tipo: 'ayuda', texto: 'Dos campanas. En el Penedès no se huye corriendo: se huye desapareciendo. Sal del asfalto.', segundos: 8 },
    { tipo: 'huir', de: 'patrulla', objeto: 'vehiculo', objetivo: 'Rompe la línea de visión: piérdelo por los caminos de viña', aparece: ['entradaEnsanche', -90, -45], distancia: 90, retraso: 3.5, campanas: 2,
      v: 13, radio: 3.8, perder: { distancia: 170, lejos: 35, segundos: 5 }, cronoInicia: 'fuga',
      atrapado: { fallo: 'Robocop te bloquea. Multa a «conductor sin identificar»: 30 €.', tras: [['cobrar', { max: 30 }]] } },

    // 5. (Control) «Ara tu sol». Llamar a Yuri.
    { tipo: 'control', id: 'c4', en: ['cementerio', 0, 0], rumbo: 90, vehiculo: 'utilitario' },
    { tipo: 'decir', lineas: [
      { quien: 'trejo', texto: '¿Y si no hay salida, vato?' },
      { quien: 'yuri', texto: 'Sempre n\'hi ha. Ningú tanca bé un corral. Ara tu sol.', trad: 'Siempre la hay. Nadie cierra bien un corral. Ahora tú solo.' },
      { quien: null, texto: 'Yuri se baja con la bolsa de pipas. Queda un patrulla dando vueltas.' },
    ] },
    { tipo: 'efecto', hacer: [['bandera', { clave: 'contacto.yuri' }]] },
    { tipo: 'elegir', titulo: 'Llamar a Yuri', pregunta: 'El último coche viene por la pista ancha.', opciones: [
      { texto: 'Llamar a Yuri', nota: 'Ruido: atraviesa el tractor en el camino', vars: { yuri: true }, ir_a: 'muro' },
      { texto: 'Perderlo tú solo', nota: 'Encaje: por el primer atajo', ir_a: 'solo' },
    ] },
    { etiqueta: 'muro', tipo: 'decir', lineas: [{ quien: null, texto: 'El tractor de Yuri aparece atravesado en el camino. El patrulla frena, pita y no pasa.' }] },
    { tipo: 'salto', a: 'casa' },
    { etiqueta: 'solo', tipo: 'vehiculo', id: 'patrulla', modelo: 'policia', color: '#f2f4f6', en: ['cementerio', -90, -50], rumbo: 0, mover: true },
    { tipo: 'huir', de: 'patrulla', objeto: 'vehiculo', objetivo: 'Pierde al último coche', aparece: ['cementerio', -90, -50], distancia: 90, retraso: 3.5, campanas: 1,
      v: 13, radio: 3.8, perder: { distancia: 170, lejos: 35, segundos: 5 }, cronoPara: 'fuga',
      atrapado: { fallo: 'Robocop te bloquea. Multa a «conductor sin identificar»: 30 €.', tras: [['cobrar', { max: 30 }]] } },

    // 6. Aparcar en Lemuria.
    { etiqueta: 'casa', tipo: 'quitar', vehiculo: 'patrulla' },
    { tipo: 'ir', a: ['lemuria', 12, 5], radio: 9, enVehiculo: 'utilitario', objetivo: 'Aparca en Lemuria' },
    { tipo: 'actor', id: 'yuri', en: ['lemuria', 8, 2], rumbo: 20 },
    { tipo: 'decir', lineas: [{ quien: 'yuri', texto: 'Un sis. Per ser el primer dia, un sis i mig.', trad: 'Un seis. Para ser el primer día, un seis y medio.' }] },
    { tipo: 'efecto', hacer: [['radioPatio', { distrito: 'D2', delta: 5 }], ['respeto', { tipo: 'colles', id: 'pagesia', delta: 1 }], ['investigacion', { delta: 3 }], ['objeto', { id: 'cajaAbono', delta: -1 }]] },
  ],
  medallas: [
    { id: 'noventa', texto: 'Despistar en menos de 90 s', si: [{ crono: 'fuga', menor: 90 }, { no: { var: 'yuri' } }] },
  ],
  recompensa: {
    hacer: [['bandera', { clave: 'utilitario.lemuria' }]],
    texto: ['Contacto «Yuri»: una llamada de auxilio por misión', 'Atajos marcados', 'Utilitario viejo en Lemuria'],
  },
};
