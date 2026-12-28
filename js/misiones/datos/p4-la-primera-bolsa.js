// P4 · La primera bolsa (misiones/prologo.md). Vender donde todo el mundo te conoce: las normas del
// Porró, sospecha por vehículo, tres ventas, Radio Patio y el primer cobro del capataz.
// No es cinemática (canon §1, punto 24). Del guion: las cuatro normas, «Jo planto…», la frase de la
// Iaia y «Bonita. Yo cuido.». Cifras (precios, lo fiado, plazo) provisionales.
// DEALING: los pasos `minijuego` `genero` y `trato` son las pantallas de guion de ../trato.js; el género y
// el dinero pasan por el módulo de dealing (../dealing.js). Si su patrulla te cachea con la bolsa
// encima (`dealing:pillado`), la misión falla y se reintenta desde el control 3, como pide el guion.
const RUIDO = { var: 'manera', es: 'ruido' }, ENCAJE = { var: 'manera', es: 'encaje' };
const CLIENTE = { como: 'cliente', icono: true };

export default {
  id: 'P4',
  titulo: 'La primera bolsa',
  inicio: {
    en: ['porron', 9, 0], radio: 10, rumbo: 180,
    texto: 'Yuri te lleva a ver a su patrón: habla con él en Lemuria o sube a la masía del Porró',
    transporte: { quien: 'yuri', en: ['lemuria', 7, -6], rumbo: 120, boton: 'Subir', texto: 'En el tractor de Yuri, camino de la masía del Porró' },
  },
  actores: {
    porron: {}, yuri: {}, iaia: {}, capataz: {}, robocop: {},
    cliente1: { ...CLIENTE, figura: 'chico', nombre: 'Un conocido', color: '#8e6f3e' },
    cliente2: { ...CLIENTE, figura: 'chica', nombre: 'Una clienta', color: '#7d3c98' },
    cliente3: { ...CLIENTE, figura: 'obrero', nombre: 'Uno del bar', color: '#1f618d' },
    vecina1: { como: 'vecina', figura: 'vecina-mayor', nombre: 'Una vecina', color: '#a04060' }, vecina2: { como: 'vecina', figura: 'vecina', nombre: 'Otra vecina', color: '#4a7a6a' },
  },
  pasos: [
    // 1. (Control) Las normas del oficio. Pantalla de género.
    { tipo: 'control', id: 'c1', en: ['porron', 8, 0], rumbo: 180 },
    { tipo: 'actor', id: 'porron', en: ['porron', 2.6, 0.5], rumbo: 0 },
    { tipo: 'actor', id: 'yuri', en: ['porron', 7.5, -3.2], rumbo: 150 },
    { tipo: 'vehiculo', id: 'tractorYuri', modelo: 'tractor', color: '#b3402e', en: ['porron', 15.5, -7], rumbo: 172 },
    { tipo: 'hablar', con: 'porron', objetivo: 'Habla con el Porró, en el porche', lineas: [
      { quien: 'yuri', texto: 'Patró, aquest és el Trejo. És de fiar.', trad: 'Patrón, este es Trejo. Es de fiar.' },
      { quien: null, texto: 'El Porró, palillo en boca, te mira de arriba abajo y gruñe.' },
      { quien: 'porron', texto: 'Mm. Quatre normes.', trad: 'Mm. Cuatro normas.' },
      { quien: 'porron', texto: 'No portis més del que puguis perdre.', trad: 'No lleves más de lo que puedas perder.' },
      { quien: 'porron', texto: 'No venguis a qui no coneguis.', trad: 'No vendas a quien no conozcas.' },
      { quien: 'porron', texto: 'No fiïs. I no presumeixis.', trad: 'No fíes. Y no presumas.' },
      { quien: 'porron', texto: 'Jo planto. Tu vens. I si et pillen, no em coneixes de res.', trad: 'Yo planto. Tú vendes. Y si te pillan, no me conoces de nada.' },
    ] },
    { tipo: 'minijuego', juego: 'genero', datos: { de: 'El Porró', fiado: 90, lote: { producto: 'hierba', cantidad: 18, calidad: 4, origen: 'porron' } } },
    { tipo: 'efecto', hacer: [['bandera', { clave: 'hud.genero' }]] },
    { tipo: 'dealing', bloquear: true },   // sin clientes espontáneos mientras dure el encargo

    // 2. Bajar al pueblo: tractor (tapadera) o bici (más rápido, más sospechoso).
    { tipo: 'elegir', quien: 'yuri', pregunta: '¿Et baixo amb el tractor? Entre remolques nadie mira dos veces. O coge la bici: més ràpid, més cantós.', opciones: [
      { texto: 'En el tractor de Yuri', nota: 'Tapadera: despacio y sin miradas', vars: { vehiculo: 'tractor' }, ir_a: 'tractor' },
      { texto: 'En bici', nota: 'Más rápido, más sospechoso', vars: { vehiculo: 'bici' }, ir_a: 'enBici' },
    ] },
    { etiqueta: 'tractor', tipo: 'viaje', a: ['banco', -3, -2], rumbo: 20, lleva: 'bici', llevaA: ['banco', -6, 3], texto: 'El tractor baja al pueblo sin prisa. Nadie mira dos veces.' },
    { tipo: 'ayuda', texto: 'Sospecha por vehículo: el tractor es tapadera; la bici corre más y canta más.', segundos: 7 },
    { tipo: 'salto', a: 'plaza' },
    { etiqueta: 'enBici', tipo: 'vehiculo', id: 'bici', modelo: 'bici', color: '#27ae60', en: ['porron', 10, 4], rumbo: 180, mover: true },
    { tipo: 'ayuda', texto: 'Sospecha por vehículo: la bici corre más que el tractor, y canta más con la bolsa encima.', segundos: 7 },
    { tipo: 'efecto', hacer: [['investigacion', { delta: 1 }]] },
    { tipo: 'ir', a: ['banco', 0, 0], radio: 9, objetivo: 'Baja al pueblo con la bolsa: al banco de la Plaça de la Badalota' },

    // 3. (Control) Tres clientes. Trato en dos toques; una regatea, otro pide fiado.
    { etiqueta: 'plaza', tipo: 'control', id: 'c3', en: ['banco', -3, -2], rumbo: 20 },
    { tipo: 'actor', id: 'iaia', en: ['portalIaia', 1.3, 0.2], rumbo: 0, pose: 'sentado' },
    { tipo: 'elegir', titulo: 'Dos maneras', pregunta: '¿Dónde vendes?', opciones: [
      { texto: 'Aquí, en el banco, a plena luz', nota: 'Ruido: rápido, y lo ve media plaza', vars: { manera: 'ruido' } },
      { texto: 'De uno en uno, en Les Voltes', nota: 'Encaje: más paseo y casi nadie mira', vars: { manera: 'encaje' } },
    ] },
    { tipo: 'actor', id: 'cliente1', en: ['banco', 2.6, 2.4], rumbo: 200, si: RUIDO },
    { tipo: 'actor', id: 'cliente2', en: ['banco', -5.5, 4.5], rumbo: -20, si: RUIDO },
    { tipo: 'actor', id: 'cliente3', en: ['banco', 6, -4], rumbo: 120, si: RUIDO },
    { tipo: 'actor', id: 'cliente1', en: ['voltes', 3, 3.3], rumbo: 180, si: ENCAJE },
    { tipo: 'actor', id: 'cliente2', en: ['voltes', -4, 3.2], rumbo: 0, si: ENCAJE },
    { tipo: 'actor', id: 'cliente3', en: ['voltes', 8, 3.4], rumbo: 180, si: ENCAJE },
    { tipo: 'ayuda', texto: 'Clientes: llevan un punto discreto sobre la cabeza. Trato en dos toques: precio y cantidad.', segundos: 8 },
    { tipo: 'usar', con: 'cliente1', radio: 3, aPie: true, boton: 'Trato', objetivo: 'Vende la primera bolsita' },
    { tipo: 'minijuego', juego: 'trato', datos: { cliente: 'p4-cliente1', nombre: 'Un conocido', producto: 'hierba', cantidad: 6 , puntoVar: 'manera', puntos: { ruido: 'plaza', encaje: 'voltes' } } },
    { tipo: 'fallo', si: { var: 'sinGenero' }, texto: 'Sin género no hay venta. El Porró te fía otra bolsa. Y la apunta.', tras: [['deudaPorron', { delta: 90 }]] },

    // Fallo del guion: Robocop aparece y llevas la bolsa encima (solo a plena luz).
    { tipo: 'actor', id: 'robocop', en: [74, 46], rumbo: 180, si: RUIDO },
    { tipo: 'vigilar', id: 'robocop', objeto: 'actor', ronda: [[74, 46], [44, 44], [14, 47], [-24, 72]], v: 1.7, alcance: 20, angulo: 70, unaVez: true, si: RUIDO },
    { tipo: 'decir', bloquea: false, si: RUIDO, lineas: [{ quien: null, texto: 'Robocop dobla la esquina. Y tú, con la bolsa encima.' }] },
    { tipo: 'esperar', finRonda: 'robocop', si: RUIDO, objetivo: 'Que Robocop no te vea con la bolsa: fuera de su cono hasta que pase',
      eventos: { visto: { de: 'robocop', ir_a: 'pillado' } } },
    { tipo: 'salto', a: 'sigue' },
    { etiqueta: 'pillado', tipo: 'elegir', quien: 'robocop', pregunta: 'El individuo de la cresta. Proceda a mostrar el contenido de la mochila.', opciones: [
      { texto: 'Correr', nota: 'Si te alcanza, se acabó', ir_a: 'huida' },
      { texto: 'Tirar la bolsa', nota: 'Pierdes el género y le debes otra al Porró', ir_a: 'tirada' },
    ] },
    { etiqueta: 'tirada', tipo: 'fallo', texto: 'La bolsa, al contenedor antes de que llegue. Robocop no encuentra nada, pero el género se ha perdido: al Porró le debes otra bolsa.',
      tras: [['deudaPorron', { delta: 90 }]] },
    { etiqueta: 'huida', tipo: 'huir', de: 'robocop', objeto: 'actor', objetivo: 'Corre: pierde a Robocop por los callejones', v: 5.2, radio: 1.5,
      perder: { distancia: 55, lejos: 30, segundos: 8 }, atrapado: { fallo: 'Robocop te alcanza con la bolsa encima. Adiós al género: al Porró le debes otra bolsa.', tras: [['deudaPorron', { delta: 90 }]] } },
    { etiqueta: 'sigue', tipo: 'quitar', actor: 'robocop', vigilante: 'robocop' },

    { tipo: 'usar', con: 'cliente2', radio: 3, aPie: true, boton: 'Trato', objetivo: 'Vende la segunda: esta regatea' },
    { tipo: 'minijuego', juego: 'trato', datos: { cliente: 'p4-cliente2', nombre: 'Una clienta', producto: 'hierba', cantidad: 6, regatea: true , puntoVar: 'manera', puntos: { ruido: 'plaza', encaje: 'voltes' } } },
    { tipo: 'fallo', si: { var: 'sinGenero' }, texto: 'Sin género no hay venta. El Porró te fía otra bolsa. Y la apunta.', tras: [['deudaPorron', { delta: 90 }]] },
    { tipo: 'usar', con: 'cliente3', radio: 3, aPie: true, boton: 'Trato', objetivo: 'Vende la tercera: este viene sin un duro' },
    { tipo: 'minijuego', juego: 'trato', datos: { cliente: 'p4-cliente3', nombre: 'Uno del bar', producto: 'hierba', cantidad: 6, fiado: true , puntoVar: 'manera', puntos: { ruido: 'plaza', encaje: 'voltes' } } },
    { tipo: 'fallo', si: { var: 'sinGenero' }, texto: 'Sin género no hay venta. El Porró te fía otra bolsa. Y la apunta.', tras: [['deudaPorron', { delta: 90 }]] },
    { tipo: 'quitar', actores: ['cliente1', 'cliente2', 'cliente3'] },

    // 4. La Iaia y Radio Patio.
    { tipo: 'actor', id: 'vecina1', en: ['portalIaia', 3.5, 5.5], rumbo: -110 },
    { tipo: 'actor', id: 'vecina2', en: ['portalIaia', 4.6, 4.8], rumbo: 70 },
    { tipo: 'efecto', si: RUIDO, hacer: [['radioPatio', { distrito: 'D1', delta: 10 }]] },
    { tipo: 'efecto', si: ENCAJE, hacer: [['radioPatio', { distrito: 'D1', delta: 2 }]] },
    { tipo: 'efecto', hacer: [['bandera', { clave: 'hud.radioPatio' }]] },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'En el portal de enfrente, el clac de los bolillos se para. La Iaia te ha visto.' },
      { quien: null, texto: 'Dos vecinas cuchichean sin quitarte ojo.' },
    ] },
    { tipo: 'ayuda', texto: 'Radio Patio: lo que el barrio dice de ti. Sube cuando te ven; baja con favores a las vecinas.', segundos: 8 },
    { tipo: 'hablar', con: 'iaia', radio: 3.2, objetivo: 'Habla con la Iaia, en el portal de enfrente', lineas: [
      { quien: 'iaia', texto: 'Ai, fill meu… jo no he vist res. Però la del segon, sí.', trad: 'Ay, hijo mío… yo no he visto nada. Pero la del segundo, sí.' },
    ] },
    { tipo: 'elegir', quien: 'iaia', pregunta: 'Si em portes el fil de la merceria, ja hi parlo jo, amb elles. (Si me traes el hilo de la mercería, ya hablo yo con ellas.)', opciones: [
      { texto: 'Hecho, iaia. Yo te lo traigo.', nota: 'Baja Radio Patio; le debes un recado', vars: { recado: true },
        hacer: [['radioPatio', { distrito: 'D1', delta: -5 }], ['bandera', { clave: 'recado.iaia', valor: 'pendiente' }]] },
      { texto: 'Hoy no puedo, iaia.' },
    ] },

    // 5. El capataz cobra el primer plazo y se lleva la bici. Título del juego.
    { tipo: 'ir', a: ['banco', 0, 0], radio: 6, objetivo: 'Vuelve al banco con el primer dinero en la mano' },
    { tipo: 'quitar', actores: ['vecina1', 'vecina2'] },
    { tipo: 'vehiculo', id: 'gruaNave', modelo: 'grua', color: '#6b6e72', en: ['banco', 9, -7], rumbo: 170 },
    { tipo: 'actor', id: 'capataz', en: ['banco', 4, -3.4], rumbo: 150 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Dos largas. La grúa sin rótulos para junto al banco.' },
      { quien: 'capataz', texto: 'Primer plazo. Cien.' },
      { quien: null, texto: 'El capataz cuenta los billetes sin mirarte.' },
      { quien: 'capataz', texto: 'Queda mil novecientos. Cien más. Viernes.' },
      { quien: null, texto: '«Por intereses», sube tu bici a la grúa.' },
      { quien: 'capataz', texto: 'Bonita. Yo cuido.' },
    ] },
    { tipo: 'efecto', hacer: [
      ['cobrar', { max: 100 }], ['historia', { deuda: { nave: 1900 } }], ['vencimiento', { dias: 7, cantidad: 100 }],
      ['bandera', { clave: 'bici', valor: 'capataz' }], ['respeto', { tipo: 'personas', id: 'porron', delta: 1 }],
    ] },
    { tipo: 'quitar', vehiculo: ['gruaNave'], actor: 'capataz' },
    { tipo: 'dealing', bloquear: false },
    { tipo: 'titulo', texto: "L'ARBRONX", sub: 'Fin del prólogo', segundos: 5 },
  ],
  fallos: [
    { evento: 'dealing:pillado', desde: 'c3', texto: 'Te cachean con la bolsa encima. Adiós al género: al Porró le debes otra bolsa.', tras: [['deudaPorron', { delta: 90 }]] },
  ],
  medallas: [
    { id: 'sinRadio', texto: 'Vender las tres sin que suba Radio Patio', si: [ENCAJE, { var: 'recado' }] },
    { id: 'noFiar', texto: 'No fiar', si: { no: { var: 'fio' } } },
    { id: 'tractor', texto: 'Llegar en el tractor', si: { var: 'vehiculo', es: 'tractor' } },
  ],
  recompensa: {
    hacer: [['historia', { acto: 1 }], ['bandera', { clave: 'dealing' }], ['bandera', { clave: 'proveedor.porron' }], ['bandera', { clave: 'refugio.iaia' }]],
    texto: ['Sistema de venta completo', 'La masía del Porró como proveedor', 'La casa de la Iaia como refugio'],
  },
};
