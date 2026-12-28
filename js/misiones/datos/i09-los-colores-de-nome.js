// I-9 · Los colores de Nome (misiones/acto-1.md). El mural del Clan en el muro de las vías.
// Del guion: «Si trepitjo la ratlla, el mural surt tort…», «Ramona, avui et toca el fons…», la frase de
// Robocop de paisano. Canon: 42 botes; el bocadillo, a las cinco. El resto, relleno a revisar.
// SIMPLIFICADO: Nome no camina detrás ni pierde la cuenta: los tablones son tres puntos que se colocan
// fuera del cono del guardia; el mural son tres paños (dos botones y un trazo); «esperar a los trenes»
// es una espera corta por paño; el humo y la megafonía son texto. El muro es un decorado que aparece
// al acabar (no hay muro en el mapa).
const ENCAJE = { var: 'manera', es: 'encaje' }, RUIDO = { var: 'manera', es: 'ruido' };
const VISTO = { visto: { de: 'guardia', fallo: 'La linterna del guardia te encuentra. Vuelta al último paño; lo pintado se queda.' } };

export default {
  id: 'I-9',
  titulo: 'Los colores de Nome',
  inicio: { en: ['lemuria', 6, 4], radio: 14, texto: 'Nome quiere el mural esta noche: está en Lemuria, contando botes',
    espera: { quien: 'nome', en: ['lemuria', 4, 6], rumbo: -120 } },
  actores: { nome: {}, yuri: {}, robocop: {}, guardia: { como: 'vecino', nombre: 'El guardia', color: '#2f3b52' } },
  pasos: [
    // 1. (Control) Cuarenta y dos botes. Falta Ramona.
    { tipo: 'control', id: 'c1', en: ['lemuria', 6, 4], rumbo: 90 },
    { tipo: 'actor', id: 'nome', en: ['lemuria', 4, 6], rumbo: -120 },
    { tipo: 'prop', id: 'botes', modelo: 'botes', en: ['lemuria', 4.9, 6.9] },
    { tipo: 'vehiculo', id: 'tractorYuri', modelo: 'tractor_remolque', color: '#b3402e', en: ['lemuria', 18, -10], rumbo: 60 },
    { tipo: 'hablar', con: 'nome', objetivo: 'Cuenta los botes con Nome', lineas: [
      { quien: 'nome', texto: 'Quaranta… quaranta-un. En falta un. Falta la Ramona, el vermell.', trad: 'Cuarenta… cuarenta y uno. Falta uno. Falta Ramona, el rojo.' },
      { quien: 'nome', texto: 'És al remolc del Yuri. Jo, a les cinc, berenar. Després anem.', trad: 'Está en el remolque de Yuri. Yo, a las cinco, a merendar. Después vamos.' },
    ] },
    { tipo: 'recoger', objeto: 'ramona', en: ['lemuria', 15, -12], radio: 4, aPie: true, boton: 'Coger', objetivo: 'Ramona, el bote rojo, está en el remolque de Yuri', hacer: [['cobrar', { max: 30 }]] },
    { tipo: 'decir', lineas: [{ quien: 'nome', texto: 'Ramona, avui et toca el fons. No em facis quedar malament.', trad: 'Ramona, hoy te toca el fondo. No me hagas quedar mal.' }] },

    // 2. De noche, a la estación.
    { tipo: 'viaje', a: ['muroVias', 14, -13], rumbo: 110, texto: 'De noche. «Et porto», dice Yuri.', hacer: [['mundo', { hora: 1380 }]] },

    // 3. (Control) Colarse sin pisar rayas.
    { tipo: 'control', id: 'c3', en: ['muroVias', 14, -13], rumbo: 110 },
    { tipo: 'actor', id: 'nome', en: ['muroVias', 12, -15], rumbo: 90 },
    // La ronda pasa a 26 m del muro: quien pinta pegado a él queda fuera del cono; el riesgo está al cruzar con los tablones.
    { tipo: 'actor', id: 'guardia', en: ['muroVias', -26, -28], rumbo: 0 },
    { tipo: 'vigilar', id: 'guardia', objeto: 'actor', ronda: [['muroVias', -26, -28], ['muroVias', 26, -28]], v: 1.1, alcance: 12, angulo: 70 },
    { tipo: 'decir', lineas: [{ quien: 'nome', texto: 'Si trepitjo la ratlla, el mural surt tort. No és superstició, és geometria.', trad: 'Si piso la raya, el mural sale torcido. No es superstición, es geometría.' }] },
    { tipo: 'ayuda', texto: 'Nome no pisa rayas ni juntas: ábrele camino con tablones, fuera de la linterna del guardia.', segundos: 8 },
    { tipo: 'usar', en: ['muroVias', 6, -16], radio: 3, aPie: true, boton: 'Tablón', objetivo: 'Coloca tablones para Nome (1 de 3)', eventos: VISTO },
    { tipo: 'usar', en: ['muroVias', 3, -11], radio: 3, aPie: true, boton: 'Tablón', objetivo: 'Coloca tablones para Nome (2 de 3)', eventos: VISTO },
    { tipo: 'usar', en: ['muroVias', 0, -5], radio: 3, aPie: true, boton: 'Tablón', objetivo: 'Coloca tablones para Nome (3 de 3)', eventos: VISTO },
    { tipo: 'actor', id: 'nome', en: ['muroVias', 2, -3], rumbo: 90 },

    // 4. (Control) El mural, en tres paños.
    { tipo: 'control', id: 'c4', en: ['muroVias', 0, -4], rumbo: 90 },
    { tipo: 'elegir', titulo: 'Dos maneras', pregunta: '¿Cómo lo pintáis?', opciones: [
      { texto: 'Esperando a los trenes, que tapan el espray', nota: 'Encaje', vars: { manera: 'encaje' } },
      { texto: 'Los tres paños seguidos', nota: 'Ruido', vars: { manera: 'ruido' } },
    ] },
    { tipo: 'esperar', segundos: 5, si: ENCAJE, objetivo: 'Espera al tren…', eventos: VISTO },
    { tipo: 'usar', en: ['muroVias', -4, -2.5], radio: 3, aPie: true, boton: 'Trazar', objetivo: 'Mural, paño 1 de 3: trazar', eventos: VISTO },
    { tipo: 'control', id: 'c4b', en: ['muroVias', -4, -4], rumbo: 90 },
    { tipo: 'esperar', segundos: 5, si: ENCAJE, objetivo: 'Espera al tren…', eventos: VISTO },
    { tipo: 'usar', en: ['muroVias', 0, -2.5], radio: 3, aPie: true, boton: 'Rellenar', objetivo: 'Mural, paño 2 de 3: rellenar', eventos: VISTO },
    { tipo: 'control', id: 'c4c', en: ['muroVias', 0, -4], rumbo: 90 },
    { tipo: 'usar', en: ['muroVias', 4, -2.5], radio: 3, aPie: true, boton: 'Firmar', objetivo: 'Mural, paño 3 de 3: firmar', eventos: VISTO },
    { tipo: 'quitar', vigilante: 'guardia', actor: 'guardia' },
    { tipo: 'minijuego', juego: 'pintar', resultado: 'mural', datos: { titulo: 'El mural del Clan', firma: 'CLAN' } },
    { tipo: 'efecto', hacer: [['bandera', { clave: 'mural.vias' }], ['coleccionar', { tipo: 'pintadas', id: { id: 'mural-vias', x: -290, y: 560 } }], ['objeto', { id: 'ramona', delta: -1 }]] },

    // 5. (Control) Robocop, de paisano.
    { tipo: 'control', id: 'c5', en: ['muroVias', 0, -6], rumbo: -90 },
    { tipo: 'actor', id: 'robocop', en: ['muroVias', 20, -20], rumbo: 150 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Luces. Robocop, de paisano mal disimulado: gafas espejo en plena noche.' },
      { quien: 'robocop', texto: 'El agente, hallándose de paisano, ordena en calidad de ciudadano de uniforme.' },
    ] },
    { tipo: 'elegir', titulo: 'Llamar a Nome', pregunta: 'Nome tiene una idea.', opciones: [
      { texto: 'Botes de humo y la megafonía de la estación', nota: 'Distracción rara: te da ventaja', vars: { humo: true } },
      { texto: 'Correr sin más' },
    ] },
    { tipo: 'efecto', hacer: [['bandera', { clave: 'contacto.nome' }]] },
    { tipo: 'decir', bloquea: false, si: { var: 'humo' }, lineas: [{ quien: null, texto: 'Humo de colores en el andén. Por megafonía, Nome anuncia un tren que no existe.' }] },

    // 6. Huida.
    { tipo: 'huir', de: 'robocop', objeto: 'actor', objetivo: 'Sal por el paso sobre la vía, sin pisar la raya amarilla', v: 4.6, radio: 1.5, perder: { distancia: 50, lejos: 26, segundos: 6 },
      atrapado: { fallo: 'Robocop os alcanza en el andén. A Nome no se le deja atrás: otra vez.' } },
    { tipo: 'decir', lineas: [{ quien: null, texto: 'Desde el paso sobre la vía, el mural se ve entero. La estación ya no es solo de los que silban.' }] },
    { tipo: 'efecto', si: RUIDO, hacer: [['radioPatio', { distrito: 'D3', delta: 10 }], ['investigacion', { delta: 6 }]] },
    { tipo: 'efecto', si: ENCAJE, hacer: [['radioPatio', { distrito: 'D3', delta: 4 }], ['investigacion', { delta: 2 }]] },
    { tipo: 'efecto', hacer: [['radioPatio', { distrito: 'D1', delta: 2 }], ['respeto', { tipo: 'personas', id: 'nome', delta: 1 }], ['control', { distrito: 'D3', banda: 'clan', delta: 15 }], ['control', { distrito: 'D3', banda: 'silbido', delta: -15 }]] },
    { tipo: 'mensaje', de: 'nabil', si: { bandera: 'i8.pacto', es: 'pactado' }, texto: 'eso no estaba hablado' },
  ],
  medallas: [
    { id: 'sinVer', texto: 'Mural sin ser visto', si: [ENCAJE] },
    { id: 'cuenta', texto: 'Que Nome no pierda la cuenta (sin la idea del humo)', si: { no: { var: 'humo' } } },
  ],
  recompensa: {
    hacer: [['bandera', { clave: 'hud.control' }]],
    texto: ['Mural permanente', 'Contacto «Nome»: una distracción rara por misión', 'Control de distrito en el mapa'],
  },
};
