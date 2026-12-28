// P2 · El favor (misiones/prologo.md). Llevar algo que no sabes qué es: bici, Robocop con su cono de
// visión, persecución corta que se pierde por los caminos de viña, y el zulo de Lemuria.
// Del guion: las frases de SMAU y de Robocop. La escena del paso 1 es la cinemática n.º 2.
export default {
  id: 'P2',
  titulo: 'El favor',
  inicio: {
    // Con botón: la parada del mercado (blanqueo) está a tres metros; pasar por allí no debe arrancar la misión.
    en: ['voltes', 0, 0], radio: 9, boton: 'Hablar', texto: 'SMAU te busca en Les Voltes, junto al Ajuntament: habla con él',
    espera: { quien: 'smau', en: ['voltes', 1.3, 2.35], rumbo: 180 },
  },
  actores: { smau: {}, robocop: {} },
  pasos: [
    // 1. (Control) SMAU y sus tres caretas: cinemática n.º 2. El paquete va a la mochila.
    { tipo: 'control', id: 'c1', en: ['voltes', -1, 2.4], rumbo: 0 },
    { tipo: 'cine', escena: 'c02-el-favor', n: 2, si_falta: { lineas: [
      { quien: 'smau', texto: 'Primo, hermano, a ti te lo pido porque eres el único legal de este pueblo.' },
      { quien: 'smau', texto: 'Guárdame esto un par de días. En Lemuria. Ni lo abras.' },
    ] } },
    { tipo: 'efecto', hacer: [['objeto', { id: 'paquete', delta: 1 }]] },
    { tipo: 'ayuda', texto: 'Llevas el paquete de SMAU en la mochila.' },

    // 2. La bici de la Rambla Gener.
    { tipo: 'vehiculo', id: 'bici', modelo: 'bici', color: '#27ae60', en: ['rambla', 0, 2], rumbo: 90, mover: true },
    { tipo: 'subir', vehiculo: 'bici', objetivo: 'Coge la bici en la Rambla Gener' },
    { tipo: 'ayuda', texto: 'En bici: gira con el pulgar izquierdo; gas abajo y freno a la izquierda del rombo.' },

    // 3. Robocop ronda el ensanche.
    { tipo: 'vehiculo', id: 'patrulla', modelo: 'policia', color: '#f2f4f6', en: [-112, 29], rumbo: 90 },
    { tipo: 'vigilar', id: 'patrulla', objeto: 'vehiculo', ronda: [[-150, -56], [-106, -31], [-112, 29], [-118, 90]], v: 5, alcance: 34, angulo: 70 },   // solo el ensanche: no tapa la única salida norte del pueblo
    { tipo: 'ayuda', texto: 'Robocop ronda el ensanche: su cono sale en el minimapa. La línea amarilla lo rodea; si te sales de ella, mira el cono.', segundos: 8 },
    { tipo: 'ir', zona: [-3000, 255, 3000, 4000], marca: ['lemuria', 9, -9], enVehiculo: 'bici', sinVehiculo: 'Vuelve a por la bici',
      objetivo: 'Sal del pueblo hacia Lemuria sin cruzarte con Robocop', cronoInicia: 'viaje',
      eventos: { visto: { de: 'patrulla', vars: { visto: true } } } },

    // 4. (Control) Te ve, o llegas a la salida del pueblo: persecución corta.
    { tipo: 'control', id: 'c2', en: ['salida', 0, 0], rumbo: 0, vehiculo: 'bici' },
    { tipo: 'decir', bloquea: false, lineas: [{ quien: 'robocop', texto: 'El individuo de la cresta. Proceda a detenerse.' }] },
    { tipo: 'efecto', hacer: [['bandera', { clave: 'hud.alarma' }]] },
    { tipo: 'ayuda', texto: 'Una campana: te persiguen. Sal a los caminos de viña: el coche patrulla no corre por la tierra.', segundos: 8 },
    { tipo: 'huir', de: 'patrulla', objeto: 'vehiculo', objetivo: 'Pierde a Robocop por los caminos de viña', aparece: [-70, 190],
      v: 9, radio: 3.6, perder: { distancia: 120, lejos: 28, segundos: 5 }, atrapado: { ir_a: 'parado' } },
    { tipo: 'salto', a: 'libre' },
    // Alternativa hablada: Labia (una vez por intento).
    { etiqueta: 'parado', tipo: 'elegir', titulo: 'Labia', quien: 'robocop', pregunta: 'Documentación. Se le requiere destino y motivo de la prisa.', opciones: [
      { texto: 'A casa de mi abuela, agente. Usted la conoce: si llego tarde, la multa me la pone ella.', vars: { labia: true }, ir_a: 'suelto' },
      { texto: 'No llevo nada.', ir_a: 'registro' },
      { texto: 'A donde no haya municipales, chato.', ir_a: 'registro' },
    ] },
    { etiqueta: 'registro', tipo: 'fallo', texto: 'Robocop te registra de arriba abajo. No encuentra el paquete por un pelo.' },
    { etiqueta: 'suelto', tipo: 'decir', lineas: [{ quien: 'robocop', texto: 'Circule. Se le informa de que le tengo muy visto.' }] },
    { tipo: 'ayuda', texto: 'Labia: hablar para salir del paso. No siempre cuela.' },
    { etiqueta: 'libre', tipo: 'efecto', hacer: [['radioPatio', { distrito: 'D1', delta: 5 }], ['investigacion', { delta: 2 }], ['bandera', { clave: 'hud.investigacion' }]] },
    { tipo: 'quitar', vigilante: 'patrulla' },
    { tipo: 'ayuda', texto: 'Investigación: lo que la policía va sabiendo de ti. De momento, casi nada.' },

    // 5. Lemuria y el zulo.
    { tipo: 'ir', a: ['lemuria', 9, -9], radio: 12, objetivo: 'Llega a Lemuria, la masía okupada del Camí de la Quadra', cronoPara: 'viaje' },
    { tipo: 'usar', en: ['lemuria', -3, 8.6], radio: 2.8, aPie: true, boton: 'Guardar', objetivo: 'Guarda el paquete en el zulo, a un lado de la masía',
      hacer: [['objeto', { id: 'paquete', delta: -1 }], ['bandera', { clave: 'zulo.lemuria', valor: 'paquete' }]] },
    { tipo: 'decir', lineas: [{ quien: null, texto: 'Trampilla. Cinta marrón, bien apretada. «Un par de días», dijo.' }] },
  ],
  medallas: [
    { id: 'sinSerVisto', texto: 'Sin ser visto', si: { no: { var: 'visto' } } },
    { id: 'tresMinutos', texto: 'En menos de 3 min', si: { crono: 'viaje', menor: 180 } },
  ],
  recompensa: {
    hacer: [['bandera', { clave: 'bici', valor: 'trejo' }], ['bandera', { clave: 'smau.debe', valor: 20 }], ['bandera', { clave: 'lemuria.abierta' }]],
    texto: ['La bici', '20 € que SMAU «ya te dará»', 'Se abre el camino a Lemuria'],
  },
};
