// I-7 · El peaje (misiones/acto-1.md). Primer porte para los de la nave.
// Del guion: «Te lo consigo yo, primo, sin comisión…», «Una vez. Después otra vez. Después ya no contamos.»,
// «Chato, es de momento.» / «Todos mis chóferes son de momento.», «precio de amigo, si eres amigo».
// SIMPLIFICADO: la aguja de sospecha no existe (se explica; la medalla mira la manera); no hay camiones
// ni topo que escriba (es un mensaje); el control es una elección de Labia con la opción de Potra; no se
// cuenta la caja que se cae; saltarse el control es una persecución con el coche patrulla sobre raíles.
// El club no tiene edificio propio: la escena ocurre junto a la rotonda este.
const ENCAJE = { var: 'manera', es: 'encaje' }, RUIDO = { var: 'manera', es: 'ruido' };
const APUNTE = [['apunteNave', { clave: 'i7.apunte', delta: 150 }]];

export default {
  id: 'I-7',
  titulo: 'El peaje',
  inicio: { en: ['club', 0, -22], radio: 12, texto: 'SMAU trae «la solución»: rotonda este, junto al club cerrado',
    espera: { quien: 'smau', en: ['club', 3, -24], rumbo: 180 } },
  actores: { smau: {}, capataz: {}, chofer: { como: 'vecino', nombre: 'El chófer', color: '#5a5f66' }, agente: { como: 'vecino', nombre: 'El agente', color: '#1f2f55' } },
  pasos: [
    // 1. (Control) Ráfaga de largas.
    { tipo: 'control', id: 'c1', en: ['club', 0, -22], rumbo: 0 },
    { tipo: 'actor', id: 'smau', en: ['club', 3, -24], rumbo: 180 },
    { tipo: 'vehiculo', id: 'gruaNave', modelo: 'grua', color: '#6b6e72', en: ['club', 14, -30], rumbo: 180 },
    { tipo: 'actor', id: 'capataz', en: ['club', 6, -26], rumbo: 180 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Ráfaga de largas. El capataz, chaleco y manos negras, baja de la grúa sin rótulos. Tu bici sigue atada detrás.' },
      { quien: 'smau', texto: 'Te lo consigo yo, primo, sin comisión. Bueno, una comisioncita. Pequeña. Mía.' },
      { quien: 'capataz', texto: 'Una vez. Después otra vez. Después ya no contamos.' },
      { quien: 'trejo', texto: 'Chato, es de momento.' },
      { quien: 'capataz', texto: 'Todos mis chóferes son de momento.' },
      { quien: null, texto: 'Apunta la matrícula. Tu nombre. La dirección de la Iaia.' },
    ] },

    // 2. La furgoneta.
    { tipo: 'vehiculo', id: 'furgoneta', modelo: 'furgoneta', color: '#dcdcd6', en: ['club', -8, -30], rumbo: 180, mover: true },
    { tipo: 'subir', vehiculo: 'furgoneta', objetivo: 'Sube a la furgoneta de «recambios»' },
    { tipo: 'ayuda', texto: 'Sospecha al volante: ni rápido, ni pisando huevos, ni frenazos. Ritmo de repartidor.', segundos: 8 },

    // 3. (Control) La Nacional.
    { tipo: 'control', id: 'c3', en: ['club', -8, -30], rumbo: 180, vehiculo: 'furgoneta' },
    { tipo: 'mensaje', de: null, texto: 'control antes d rotonda sur. suerte' },
    { tipo: 'ir', a: ['rotondaSur', 60, 60], radio: 22, enVehiculo: 'furgoneta', objetivo: 'Por la N-340 hacia la rotonda sur' },

    // 4. (Control) El control.
    { tipo: 'control', id: 'c4', en: ['rotondaSur', 60, 60], rumbo: 200, vehiculo: 'furgoneta' },
    { tipo: 'vehiculo', id: 'patrulla', modelo: 'policia', color: '#f2f4f6', en: ['rotondaSur', 44, 48], rumbo: 20, mover: true },
    { tipo: 'actor', id: 'agente', en: ['rotondaSur', 48, 52], rumbo: 20 },
    { tipo: 'elegir', titulo: 'Control', pregunta: 'El agente levanta la mano y mira el albarán.', opciones: [
      { texto: 'Parar y hablar', nota: 'Encaje', vars: { manera: 'encaje' }, ir_a: 'labia' },
      { texto: 'Pisar a fondo y saltárselo', nota: 'Ruido: te siguen por el ensanche', vars: { manera: 'ruido' }, ir_a: 'saltar' },
    ] },
    { etiqueta: 'labia', tipo: 'elegir', titulo: 'Labia', quien: 'agente', pregunta: '«Recambios». ¿De qué, si puede saberse?', opciones: [
      { texto: '«De furgoneta, agente. Por eso van en una.»', ir_a: 'entrega' },
      { texto: 'Potra: que le suene el móvil', nota: 'Gasta Potra', vars: { potra: true }, ir_a: 'entrega' },
      { texto: '«No lo sé, agente. Yo solo conduzco.»', ir_a: 'detenido' },
    ] },
    { etiqueta: 'detenido', tipo: 'fallo', texto: 'El agente abre la puerta de atrás. El capataz «lo apunta».', tras: APUNTE },
    { etiqueta: 'saltar', tipo: 'huir', de: 'patrulla', objeto: 'vehiculo', objetivo: 'Piérdelos por las calles del ensanche', campanas: 2, v: 14, radio: 3.8,
      perder: { distancia: 160, lejos: 35, segundos: 5 }, atrapado: { fallo: 'Te cierran el paso. Carga perdida: el capataz «lo apunta».', tras: APUNTE } },
    { tipo: 'efecto', hacer: [['radioPatio', { distrito: 'D2', delta: 10 }]] },

    // 5. (Control) Entrega.
    { etiqueta: 'entrega', tipo: 'control', id: 'c5', en: ['rotondaSur', 60, 60], rumbo: 200, vehiculo: 'furgoneta' },
    { tipo: 'quitar', actor: 'agente', vehiculo: 'patrulla' },
    { tipo: 'actor', id: 'chofer', en: ['rotondaSur', -40, 30], rumbo: 0 },
    { tipo: 'ir', a: ['rotondaSur', -44, 34], radio: 12, enVehiculo: 'furgoneta', objetivo: 'Entrega en la trasera del muelle, junto a la rotonda sur' },
    { tipo: 'decir', lineas: [{ quien: null, texto: 'El chófer cuenta las cajas dos veces. Están todas.' }] },

    // 6. El pago.
    { tipo: 'actor', id: 'capataz', en: ['rotondaSur', -38, 28], rumbo: 0 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Un tercio en mano. El resto, a la deuda. Tu bici sigue atada a la grúa.' },
      { quien: 'capataz', texto: 'Costo. Precio de amigo, si eres amigo.' },
    ] },
    { tipo: 'efecto', hacer: [['dinero', { sucio: 300 }], ['deudaNave', { delta: -600 }], ['bandera', { clave: 'proveedor.nave' }]] },
    { tipo: 'efecto', si: ENCAJE, hacer: [['investigacion', { delta: 8 }]] },
    { tipo: 'efecto', si: RUIDO, hacer: [['investigacion', { delta: 18 }]] },
    { tipo: 'quitar', vehiculo: 'furgoneta' },
  ],
  medallas: [
    { id: 'verde', texto: 'A ritmo de repartidor: parar y hablar en el control', si: [ENCAJE] },
    { id: 'sinPotra', texto: 'No gastar Potra', si: { no: { var: 'potra' } } },
  ],
  recompensa: {
    hacer: [['bandera', { clave: 'escalon2' }]],
    texto: ['300 € en mano', 'Costo al por mayor: los de la nave como proveedor', 'Deuda: −600 €'],
  },
};
