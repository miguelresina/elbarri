// Parámetros de cada tipo de vehículo. Unidades: m, s, kg, radianes. Solo datos.
//  max/atras: velocidad punta adelante y atrás (m/s)   acel/freno: m/s²
//  angulo: giro máximo de las ruedas   batalla: distancia entre ejes   vRef: a esa velocidad el volante gira la mitad
//  lateral: agarre lateral (g)   mano: fracción de agarre trasero con freno de mano   resp: rapidez de la guiñada (1/s)
//  todo: 0 = solo asfalto, 1 = le da igual el terreno   pend: cuánto le afecta la cuesta
//  radio: medio ancho de colisión   largo: longitud de colisión   medio: medio largo para asentar y bajar
//  motor: 'explosion', 'electrico' o 'ninguno' (para el sonido)   jinete: el personaje se ve encima, [postura, adelante, altura]
//  masa: la del conjunto; remolque.masa: la parte que es del remolque (lo que pesa cuando le dan de lado)
//  conductor: en los tipos con cabina, dónde va sentado quien conduce: [adelante, a la izquierda, altura de la cadera]
//  caida: golpe (m/s) que tira al conductor (solo dos ruedas)   dureza: golpe que aboya

const base = {
  dos: false, masa: 1000, max: 30, atras: 6, acel: 6, freno: 14, angulo: 0.6, batalla: 2.4, vRef: 14,
  lateral: 1.0, mano: 0.28, resp: 9, todo: 0.15, pend: 1, rodadura: 0.35, radio: 0.9, largo: 3.7, medio: 1.05,
  camara: 9.5, caida: 99, dureza: 4, cabeceo: 1, rpm: [850, 6500], marchas: 5, motor: 'explosion', jinete: null, conductor: null,
};
const tipo = o => ({ ...base, ...o });

export const TIPOS = {
  ciclomotor: tipo({ jinete: ['sentado', -0.3, 0.02], nombre: 'Ciclomotor', familia: 'dosruedas', dos: true, masa: 90, max: 14, atras: 1.5, acel: 4.5, freno: 9, angulo: 0.7, batalla: 1.2, vRef: 9, lateral: 0.95, resp: 14, todo: 0.2, radio: 0.4, largo: 1.6, medio: 0.6, camara: 7.5, caida: 6.5, dureza: 4, rpm: [1500, 8000], marchas: 1 }),
  scooter: tipo({ jinete: ['sentado', -0.36, 0.07], nombre: 'Scooter', familia: 'dosruedas', dos: true, masa: 140, max: 24, atras: 1.5, acel: 6.5, freno: 11, angulo: 0.6, batalla: 1.35, vRef: 10, lateral: 1.0, resp: 12, todo: 0.05, radio: 0.42, largo: 1.8, medio: 0.68, camara: 7.8, caida: 7, rpm: [1400, 8500], marchas: 1 }),
  moto: tipo({ jinete: ['sentado', -0.42, 0.13], nombre: 'Moto de campo', familia: 'dosruedas', dos: true, masa: 120, max: 27, atras: 1.5, acel: 9, freno: 12, angulo: 0.65, batalla: 1.45, vRef: 12, lateral: 1.05, mano: 0.22, resp: 12, todo: 0.85, pend: 0.6, radio: 0.42, largo: 2.0, medio: 0.75, camara: 8, caida: 10, cabeceo: 1.6, rpm: [1600, 10000] }),
  bici: tipo({ jinete: ['sentado', -0.24, 0.15], motor: 'ninguno', nombre: 'Bicicleta', familia: 'dosruedas', dos: true, masa: 80, max: 14, atras: 1, acel: 4.4, freno: 7, angulo: 0.8, batalla: 1.05, vRef: 6, lateral: 0.85, resp: 14, todo: 0.3, pend: 1.1, rodadura: 0.2, radio: 0.35, largo: 1.6, medio: 0.55, camara: 6.8, caida: 5, rpm: [0, 120], marchas: 1 }),
  patinete: tipo({ jinete: ['de_pie', -0.12, 0.17], motor: 'electrico', nombre: 'Patinete', familia: 'dosruedas', dos: true, masa: 85, max: 7, atras: 0.8, acel: 3.2, freno: 6, angulo: 0.8, batalla: 0.85, vRef: 5, lateral: 0.8, resp: 15, todo: 0, pend: 0.8, rodadura: 0.25, radio: 0.33, largo: 1.1, medio: 0.45, camara: 6.2, caida: 4.5, dureza: 3, rpm: [0, 6000], marchas: 1 }),
  skate: tipo({ jinete: ['de_pie', 0, 0.14], motor: 'ninguno', nombre: 'Monopatín', familia: 'dosruedas', dos: true, masa: 75, max: 6.5, atras: 0.5, acel: 2.4, freno: 4.5, angulo: 0.55, batalla: 0.5, vRef: 5, lateral: 0.75, mano: 0.15, resp: 12, todo: 0, pend: 1.0, rodadura: 0.12, radio: 0.33, largo: 0.85, medio: 0.4, camara: 6, caida: 4, dureza: 3, rpm: [0, 0], marchas: 1 }),
  utilitario: tipo({ conductor: [-0.2, 0.36, 0.57], nombre: 'Utilitario', familia: 'turismo', masa: 950, max: 30, acel: 6, freno: 15, angulo: 0.62, batalla: 2.4, vRef: 13, lateral: 1.0, resp: 9, radio: 0.9, largo: 3.8 }),
  berlina: tipo({ conductor: [0.1, 0.4, 0.47], nombre: 'Berlina', familia: 'turismo', masa: 1500, max: 42, acel: 7, freno: 17, angulo: 0.55, batalla: 2.85, vRef: 17, lateral: 1.12, mano: 0.25, resp: 7, todo: 0.08, radio: 0.95, largo: 4.7, medio: 1.35, camara: 10.5 }),
  furgoneta: tipo({ conductor: [1.5, 0.5, 1.02], nombre: 'Furgoneta', familia: 'trabajo', masa: 2200, max: 27, acel: 4.2, freno: 11, angulo: 0.58, batalla: 3.2, vRef: 11, lateral: 0.78, mano: 0.4, resp: 5.5, todo: 0.15, radio: 1.02, largo: 5.0, medio: 1.5, camara: 11.5, dureza: 4.5, rpm: [800, 4800] }),
  pickup: tipo({ conductor: [0.85, 0.42, 0.72], nombre: 'Pick-up', familia: 'trabajo', masa: 2000, max: 33, acel: 5.2, freno: 12, angulo: 0.55, batalla: 3.0, vRef: 13, lateral: 0.9, mano: 0.2, resp: 6.5, todo: 0.7, pend: 0.7, radio: 1.0, largo: 4.9, medio: 1.45, camara: 11, dureza: 5, rpm: [800, 5000] }),
  camion: tipo({ conductor: [2.5, 0.6, 1.62], nombre: 'Camión de bodega', familia: 'trabajo', masa: 7000, max: 22, atras: 4, acel: 2.4, freno: 8, angulo: 0.55, batalla: 4.2, vRef: 9, lateral: 0.65, mano: 0.55, resp: 3.2, todo: 0.2, pend: 1.1, radio: 1.2, largo: 6.6, medio: 2.1, camara: 14, dureza: 6, rpm: [650, 2800], marchas: 6, cabeceo: 0.6 }),
  grua: tipo({ conductor: [2.5, 0.6, 1.62], nombre: 'Grúa', familia: 'trabajo', masa: 8000, max: 20, atras: 4, acel: 2.2, freno: 7.5, angulo: 0.55, batalla: 4.4, vRef: 9, lateral: 0.65, mano: 0.55, resp: 3, todo: 0.2, radio: 1.2, largo: 6.8, medio: 2.2, camara: 14, dureza: 6, rpm: [650, 2800], marchas: 6, cabeceo: 0.6 }),
  tractor: tipo({ conductor: [-0.72, 0, 1.32], nombre: 'Tractor', familia: 'agricola', masa: 3500, max: 10, atras: 3.5, acel: 2.8, freno: 8, angulo: 0.75, batalla: 2.0, vRef: 8, lateral: 0.9, mano: 0.45, resp: 7, todo: 0.95, pend: 0.25, rodadura: 0.5, radio: 1.1, largo: 3.2, medio: 0.9, camara: 11, dureza: 7, rpm: [800, 2400], marchas: 4, cabeceo: 0.8 }),
  tractor_remolque: tipo({ conductor: [-0.72, 0, 1.32], nombre: 'Tractor con remolque', familia: 'agricola', masa: 6500, max: 9, atras: 3, acel: 2.0, freno: 6, angulo: 0.45, batalla: 2.0, vRef: 8, lateral: 0.85, mano: 0.6, resp: 5, todo: 0.92, pend: 0.35, rodadura: 0.55, radio: 1.1, largo: 3.2, medio: 0.9, camara: 13.5, dureza: 7, rpm: [800, 2400], marchas: 4, cabeceo: 0.7, remolque: { enganche: 1.55, lanza: 3.0, largo: 3.8, radio: 1.05, masa: 3000 } }),
  quad: tipo({ jinete: ['sentado', -0.2, 0.05], nombre: 'Quad', familia: 'agricola', masa: 280, max: 22, atras: 4, acel: 7.5, freno: 11, angulo: 0.7, batalla: 1.3, vRef: 10, lateral: 0.95, mano: 0.2, resp: 12, todo: 0.9, pend: 0.5, radio: 0.62, largo: 1.9, medio: 0.7, camara: 8, caida: 12, cabeceo: 1.5, rpm: [1400, 8000] }),
  policia: tipo({ conductor: [0.1, 0.4, 0.47], nombre: 'Coche patrulla', familia: 'servicios', masa: 1500, max: 44, acel: 8, freno: 18, angulo: 0.58, batalla: 2.75, vRef: 18, lateral: 1.18, mano: 0.25, resp: 9, radio: 0.95, largo: 4.5, medio: 1.3, camara: 10.5, dureza: 5 }),
};
