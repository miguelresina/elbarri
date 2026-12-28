// II-5 · El cebo (misiones/acto-2.md). Ir derecho a la trampa sabiendo, a medias, que lo es.
// Del guion: «Recado fácil. Niño puede.» … «Carrer Major, portal con geranios. Bonita calle.», «ahora, que miren
// al chaval», «Se observa en el sospechoso una actitud de no tener actitud.», «Me han vendido, hermano. Al peso.»,
// «los de la nave, un ladrillo», la grúa frente al portal y la Iaia regando los geranios. El resto (preguntas y
// respuestas del control, los tres favores, las narraciones) es RELLENO a revisar por el autor.
// SIMPLIFICADO: el bar de carretera no tiene sitio en el canon ni edificio: la escena ocurre junto a la rotonda
// sur; la Potra no existe como barra: los tres favores son «extras» marcados en el minimapa camino del portal y
// cada uno da un gasto (una salida de Potra en cada pregunta del control, o un perseguidor más torpe); el control
// son tres elecciones de Labia y, si fallas una, el registro (otra elección: adónde miras); los Mossos son un
// agente a pie y el coche patrulla sobre raíles; el calabozo es la pantalla de fallo, sin salto de día; no se
// detecta si chocas (esa medalla no está) ni si el coche «sobrevive»; el paquete se abre donde acabes.
const ENCAJE = { var: 'manera', es: 'encaje' }, RUIDO = { var: 'manera', es: 'ruido' };
const BAR = ['rotondaSur', 60, 60], COCHE = ['rotondaSur', 68, 66], PORTAL = ['portalIaia', 0, 0], CTRL = ['club', -40, -28];
const DETENIDO = 'Calabozo. Big S te saca por la mañana, con el papel y su copia.';
const potra = n => ({ var: 'extras', min: n });

export default {
  id: 'II-5',
  titulo: 'El cebo',
  inicio: { en: BAR, radio: 14, texto: '«Un recado fácil, te quito un plazo»: el capataz, en el bar de carretera',
    espera: { quien: 'capataz', en: ['rotondaSur', 63, 62], rumbo: 180 } },
  actores: {
    capataz: {}, iaia: {}, robocop: {},
    mosso: { como: 'vecino', nombre: 'El mosso', color: '#1f2f55' },
    panadero: { como: 'vecino', nombre: 'El panadero', color: '#d9d2c0' },
  },
  pasos: [
    // 1. (Control) El paquete y la hora.
    { tipo: 'control', id: 'c1', en: BAR, rumbo: 0 },
    { tipo: 'actor', id: 'capataz', en: ['rotondaSur', 63, 62], rumbo: 180 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'El capataz deja en la mesa un paquete y una hora exacta. Demasiada puntualidad para gente sin horarios.' },
      { quien: 'capataz', texto: 'Recado fácil. Niño puede.' },
      { quien: null, texto: 'Pausa. Remueve el café que no se va a tomar.' },
      { quien: 'capataz', texto: 'Carrer Major, portal con geranios. Bonita calle.' },
      { quien: null, texto: 'La dirección de la Iaia, apuntada el día del primer porte. No puedes decir que no.' },
    ] },
    { tipo: 'efecto', hacer: [['objeto', { id: 'paquete', delta: 1 }]] },
    { tipo: 'vehiculo', id: 'utilitarioCebo', modelo: 'utilitario', color: '#8a8f6a', en: COCHE, rumbo: 20 },
    { tipo: 'subir', vehiculo: 'utilitarioCebo', objetivo: 'Sube al utilitario viejo' },

    // 2. (Control) Cargar la Potra por el camino.
    { tipo: 'control', id: 'c2', en: COCHE, rumbo: 20, vehiculo: 'utilitarioCebo' },
    { tipo: 'quitar', actor: 'capataz' },
    { tipo: 'vehiculo', id: 'furgoPan', modelo: 'furgoneta', color: '#e9e2cf', en: ['farmacia', -6, -6], rumbo: 20 },
    { tipo: 'actor', id: 'panadero', en: ['farmacia', -3, -8], rumbo: 180 },
    { tipo: 'vehiculo', id: 'tractorMal', modelo: 'tractor', color: '#3f7f4a', en: ['banco', -10, -8], rumbo: 70 },
    { tipo: 'vehiculo', id: 'gruaNave', modelo: 'grua', color: '#6b6e72', en: ['portalIaia', 10, 0], rumbo: 90 },
    { tipo: 'actor', id: 'iaia', en: ['portalIaia', 1.5, 0], rumbo: 0 },
    { tipo: 'ayuda', texto: 'Potra: tres favores marcados de camino. Cada uno, una salida de chiripa.', segundos: 9 },
    { etiqueta: 'camino', tipo: 'ir', a: PORTAL, radio: 12, objetivo: 'Pasa por la calle de la Iaia. De camino, haz los favores marcados' },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'La grúa sin rótulos está parada frente al portal de la Iaia, con el motor en marcha. No baja nadie.' },
      { quien: null, texto: 'Ella riega los geranios sin mirarla.' },
    ] },
    { tipo: 'elegir', titulo: 'El paquete', pregunta: 'Vas a pasar por la rotonda este. ¿Dónde lo llevas?', opciones: [
      { texto: 'En la guantera', vars: { escondite: 'la guantera' } },
      { texto: 'Bajo el asiento', vars: { escondite: 'el asiento' } },
      { texto: 'En el hueco de la rueda de repuesto', vars: { escondite: 'el maletero' } },
    ] },

    // 3. A la rotonda este.
    { tipo: 'ir', a: ['club', -70, -40], radio: 20, enVehiculo: 'utilitarioCebo', objetivo: 'Enfila la rotonda este, la del club cerrado', sinVehiculo: 'Vuelve al utilitario' },
    { tipo: 'mensaje', de: 'capataz', texto: 'ahora, que miren al chaval' },
    { tipo: 'decir', bloquea: false, lineas: [{ quien: null, texto: 'El mensaje del capataz llega tarde y sin querer. No era para ti.' }] },

    // 4. (Control) El control.
    { tipo: 'control', id: 'c4', en: ['club', -70, -40], rumbo: 20, vehiculo: 'utilitarioCebo' },
    { tipo: 'quitar', vehiculo: ['furgoPan', 'tractorMal'], actores: ['panadero', 'iaia'] },
    { tipo: 'vehiculo', id: 'patrulla', modelo: 'policia', color: '#f2f4f6', en: ['club', -30, -34], rumbo: 200, mover: true },
    { tipo: 'actor', id: 'mosso', en: CTRL, rumbo: 200 },
    { tipo: 'actor', id: 'robocop', en: ['club', -38, -24], rumbo: 200 },
    { tipo: 'ir', a: ['club', -48, -31], radio: 10, enVehiculo: 'utilitarioCebo', objetivo: 'Acércate al control de la rotonda este', sinVehiculo: 'Vuelve al utilitario' },
    { tipo: 'elegir', titulo: 'Control', pregunta: 'El mosso levanta la mano. Tres campanas.', opciones: [
      { texto: 'Parar y hablar', nota: 'Encaje', vars: { manera: 'encaje' } },
      { texto: 'No parar', nota: 'Ruido: te siguen hasta les Vinyes; coche fichado', vars: { manera: 'ruido' }, ir_a: 'huida' },
    ] },
    { tipo: 'elegir', titulo: 'Labia · 1 de 3', quien: 'mosso', pregunta: 'Bona nit. ¿De dónde viene y adónde va?', opciones: [
      { texto: '«Del bar de la carretera a casa de la iaia. Hay fideus para cenar y se enfrían.»' },
      { texto: 'Potra: una moto pasa el control sin casco', nota: 'Gasta un tramo de Potra', si: potra(1), vars: { potraGastada: true } },
      { texto: '«Por ahí, agente. A dar una vuelta.»', vars: { registro: true } },
    ] },
    { tipo: 'elegir', titulo: 'Labia · 2 de 3', quien: 'mosso', pregunta: '¿El coche es suyo?', opciones: [
      { texto: '«De momento.»', vars: { registro: true } },
      { texto: 'Potra: se le cae la carpeta y vuelan los papeles', nota: 'Gasta un tramo de Potra', si: potra(2), vars: { potraGastada: true } },
      { texto: '«De mi colega Yuri, el del tractor. Papeles en la visera, y el seguro pagado, que ya es raro.»' },
    ] },
    { tipo: 'decir', lineas: [
      { quien: 'robocop', texto: 'Se observa en el sospechoso una actitud de no tener actitud.' },
      { quien: 'mosso', texto: 'Tu, calla. Que aquí estás de prestado.' },
    ] },
    { tipo: 'elegir', titulo: 'Labia · 3 de 3', quien: 'mosso', pregunta: '¿Lleva algo que deba saber?', opciones: [
      { texto: '«Una rueda de repuesto pinchada y la vergüenza de llevarla así.»' },
      { texto: '«¿Algo como qué?»', vars: { registro: true } },
      { texto: 'Potra: la barrera se traba y hay que ir a mirarla', nota: 'Gasta un tramo de Potra', si: potra(3), vars: { potraGastada: true } },
    ] },
    { tipo: 'salto', si: { no: { var: 'registro' } }, a: 'circule' },

    // 5. (Control) El registro.
    { tipo: 'control', id: 'c5', en: ['club', -48, -31], rumbo: 20, vehiculo: 'utilitarioCebo' },
    { tipo: 'decir', lineas: [{ quien: null, texto: 'Abren las cuatro puertas y el maletero. El paquete te quema desde donde está.' }] },
    { tipo: 'elegir', titulo: 'El registro', pregunta: 'Uno mira el coche. El otro te mira a ti. Aguanta el pulso: ¿adónde miras?', opciones: [
      { texto: 'Al mosso, a los ojos', ir_a: 'circule' },
      { texto: 'De reojo, al escondite', ir_a: 'detenido' },
      { texto: 'A Robocop, que se ha puesto a medir la cresta', ir_a: 'circule' },
    ] },
    { etiqueta: 'detenido', tipo: 'fallo', texto: DETENIDO },

    // 5 bis. Ruido: no parar.
    { etiqueta: 'huida', tipo: 'efecto', hacer: [['bandera', { clave: 'utilitario.fichado' }]], vars: { potraGastada: true } },
    { tipo: 'decir', si: potra(1), bloquea: false, lineas: [{ quien: null, texto: 'Potra: al coche patrulla se le cala el motor en la primera curva.' }] },
    { tipo: 'huir', si: potra(1), de: 'patrulla', objeto: 'vehiculo', objetivo: 'Sáltate los conos y huye por los caminos hacia les Vinyes', campanas: 3, v: 10, radio: 3.8,
      perder: { distancia: 140, lejos: 35, segundos: 5 }, atrapado: { fallo: DETENIDO } },
    { tipo: 'huir', si: { no: potra(1) }, de: 'patrulla', objeto: 'vehiculo', objetivo: 'Sáltate los conos y huye por los caminos hacia les Vinyes', campanas: 3, v: 15, radio: 3.8,
      perder: { distancia: 170, lejos: 35, segundos: 5 }, atrapado: { fallo: DETENIDO } },
    { tipo: 'salto', a: 'ladrillo' },

    { etiqueta: 'circule', tipo: 'decir', lineas: [
      { quien: 'robocop', texto: 'El agente considera procedente insistir en…' },
      { quien: 'mosso', texto: 'Que callis. Circule, joven.' },
    ] },

    // 6. El ladrillo.
    { etiqueta: 'ladrillo', tipo: 'control', id: 'c6', en: ['club', -48, -31], rumbo: 20, vehiculo: 'utilitarioCebo' },
    { tipo: 'quitar', actores: ['mosso', 'robocop'], vehiculo: ['patrulla', 'gruaNave'] },
    { tipo: 'usar', vehiculo: 'utilitarioCebo', boton: 'Abrir el paquete', radio: 8, objetivo: 'Ya a salvo, abre el paquete' },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Recortes de periódico y un ladrillo. El camión bueno ha pasado por otro lado mientras te miraban a ti.' },
      { quien: 'trejo', texto: 'Me han vendido, hermano. Al peso.' },
      { quien: null, texto: 'Te lo guardas en la libreta: «los de la nave, un ladrillo». Al volver, la grúa ya no está en la calle de la Iaia.' },
    ] },
    { tipo: 'efecto', hacer: [['objeto', { id: 'paquete', delta: -1 }], ['deudaNave', { delta: -200 }], ['bandera', { clave: 'libreta.ladrillo' }]] },
    { tipo: 'efecto', si: ENCAJE, hacer: [['radioPatio', { distrito: 'D4', delta: 4 }], ['investigacion', { delta: 5 }], ['respeto', { tipo: 'personas', id: 'bigs', delta: 1 }]] },
    { tipo: 'efecto', si: RUIDO, hacer: [['radioPatio', { distrito: 'D4', delta: 15 }], ['investigacion', { delta: 15 }]] },
  ],
  extras: [
    { id: 'panadero', en: ['farmacia', -4, -10], radio: 5, boton: 'Empujar', marca: true, pasos: ['camino'],
      lineas: [{ quien: 'panadero', texto: 'Gràcies, noi. Aquesta furgoneta només arrenca si li fas pena.', trad: 'Gracias, chaval. Esta furgoneta solo arranca si le das pena.' }], ayuda: 'Potra: un tramo.' },
    { id: 'cartera', en: ['voltes', 6, 3], radio: 5, boton: 'Devolver la cartera', marca: true, pasos: ['camino'],
      lineas: [{ quien: null, texto: 'Una cartera en el suelo, de una señora de Les Voltes. Se la subes al primero sin que falte un euro.' }], ayuda: 'Potra: otro tramo.' },
    { id: 'tractor', en: ['banco', -8, -11], radio: 5, boton: 'Apartar el tractor', marca: true, pasos: ['camino'],
      lineas: [{ quien: null, texto: 'Un tractor cruzado en la calle, con las llaves puestas. Lo arrimas a la pared y pasa el autobús.' }], ayuda: 'Potra: otro tramo.' },
  ],
  medallas: [
    { id: 'soloLabia', texto: 'Salir solo con Labia', si: [ENCAJE, { no: { var: 'potraGastada' } }, { no: { var: 'registro' } }] },
    { id: 'tresTramos', texto: 'Cargar los tres tramos de Potra antes del control', si: potra(3) },
  ],
  recompensa: {
    hacer: [['bandera', { clave: 'potra.fondo' }]],
    texto: ['Potra a fondo: tercer tramo y gasto al volante', 'Deuda: −200 €', 'Un ladrillo'],
  },
};
