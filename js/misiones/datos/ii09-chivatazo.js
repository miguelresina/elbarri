// II-9 · Chivatazo (misiones/acto-2.md). Llegar tarde y tener que fingir que no conoces a nadie.
// La cinemática n.º 5 (`ii9-chivatazo`) resume la detención, la barraca y el amanecer: se lanza al final, como
// cierre, después de la respuesta a Yuri (que en el juego elige el jugador; la escena usa la tercera).
// Del guion: «Vine pels camins. Per la carretera no.», «Vosté qui és? Jo aquest xaval no l'he vist en ma
// vida.», «Maestro…», «El vaig veure, Trejo. El de la gorra. Parlava amb un cotxe sense llums.», las tres
// respuestas a Yuri, «I la llibreta? Qui l'ha tocat, la llibreta?», «Tu mateix. Jo t'ho he dit.», «¿Quién
// habrá sido, primo?» y «Si yo te contara quién habla en este pueblo, primo. Pero yo no hablo de nadie.».
// TODO lo demás es RELLENO A REVISAR POR EL AUTOR.
// SIMPLIFICADO:
//  - No es de noche de verdad (la hora se pone a las 23:00; la luz depende del juego). Sin helicóptero ni foco:
//    el «foco» es el cono de un mosso; si te ve, 4 campanas y hay que perderle antes de volver a intentarlo.
//  - «La ruta aprendida en I-2» no se comprueba; «llamar a Yuri» es un fundido que te deja en el margen.
//  - Sin balsa, sin perros y sin estufa con modelo: quemar las cuentas y sacar el tractor son botones.
//    «Solo da tiempo a una cosa y media» no existe: se hace una cosa (la que se elige).
//  - El botón «No le conozco» es una elección de dos opciones; salir a por él no cambia nada (el Porró suelta
//    el freno del tractor y lo deja cruzado), como en el guion.
//  - Cambiar de ropa no existe; en la barraca se espera quieto unos segundos. La barraca no tiene modelo.
//  - Los mossos salen con muñeco de piezas. Hay tres coches patrulla, no seis.
//  - La boina es un objeto del inventario (`boina`). El dato de la plantación grande es la bandera
//    `plantacion.grande` (sin marcador). El Porró preso: banderas `porron.preso` y `proveedor.porron` a falso.
//    El tractor precintado hasta III-1: bandera `tractor.precintado` (solo con encaje).
const ENCAJE = { var: 'manera', es: 'encaje' }, RUIDO = { var: 'manera', es: 'ruido' };
const MARGEN = ['porron', 75, 30], ESCONDITE = ['porron', -15, 1], BARRACA = ['porron', -90, -70];
const DETENIDO = { fallo: 'Te detienen entre las cepas. Big S te saca de madrugada; la masía ya está precintada.' };

export default {
  id: 'II-9',
  titulo: 'Chivatazo',
  inicio: { en: ['rambla', 0, 0], radio: 14, texto: 'Te suena el móvil en la Rambla Gener. Es el Porró, que no llama nunca' },
  actores: {
    porron: {}, yuri: {}, smau: {},
    mosso1: { como: 'vecino', nombre: 'Un mosso', color: '#1f2f55' }, mosso2: { como: 'vecino', nombre: 'Un mosso', color: '#1f2f55' },
  },
  pasos: [
    // 1. (Control) La llamada.
    { tipo: 'efecto', hacer: [['amanecer', { hora: 1380 }]] },
    { tipo: 'control', id: 'c1', en: ['rambla', 0, 0], rumbo: 90 },
    { tipo: 'mensaje', de: 'porron', texto: 'Llamada del Porró: «Vine pels camins. Per la carretera no.»' },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'El Porró llama, cosa que no hace nunca. Hay un coche parado en el camino desde hace una hora.' },
      { quien: 'porron', texto: 'Vine pels camins. Per la carretera no.', trad: 'Ven por los caminos. Por la carretera no.' },
    ] },
    { tipo: 'elegir', pregunta: '¿En qué subes?', opciones: [
      { texto: 'La moto de campo', nota: 'Rápida por tierra', vars: { montura: 'moto' } },
      { texto: 'El utilitario viejo', nota: 'Pasa por un vecino cualquiera', vars: { montura: 'utilitario' } },
    ] },
    { tipo: 'vehiculo', id: 'montura', modelo: 'moto', color: '#b3402e', en: ['rambla', 4, 2], rumbo: 90, si: { var: 'montura', es: 'moto' } },
    { tipo: 'vehiculo', id: 'montura', modelo: 'utilitario', color: '#8a8f6a', en: ['rambla', 4, 2], rumbo: 90, si: { var: 'montura', es: 'utilitario' } },
    { tipo: 'subir', vehiculo: 'montura', objetivo: 'Sube y sal del pueblo por el Camí de l\'Arboç al Papiol' },
    { tipo: 'ir', a: ['salida', 0, 0], radio: 16, enVehiculo: 'montura', objetivo: 'Por los caminos, no por la carretera: hasta la salida del pueblo' },

    // 2. (Control) La salida a la nacional está cortada.
    { tipo: 'control', id: 'c2', en: ['salida', 0, 0], rumbo: 85, vehiculo: 'montura' },
    { tipo: 'elegir', titulo: 'El Clan', pregunta: 'La salida a la nacional está cortada: luces azules. Hay que rodear por viñas y vado.', opciones: [
      { texto: 'Rodear tú solo por las viñas', vars: { atajo: 'solo' } },
      { texto: 'Llamar a Yuri: que te marque el atajo', nota: 'El Clan', vars: { atajo: 'yuri' }, ir_a: 'atajoYuri' },
    ] },
    { tipo: 'ir', a: MARGEN, radio: 16, enVehiculo: 'montura', objetivo: 'Rodea por las viñas hasta el margen de piedra seca, frente a la masía del Porró', ir_a: 'margen' },
    { etiqueta: 'atajoYuri', tipo: 'viaje', a: MARGEN, rumbo: 180, lleva: 'montura', llevaA: ['porron', 80, 34], texto: '«Pel gual i després tot recte.» Por el atajo de Yuri' },

    // 3. (Control) Desde el margen, las luces azules. Ya están dentro.
    { etiqueta: 'margen', tipo: 'control', id: 'c3', en: MARGEN, rumbo: 180 },
    { tipo: 'vehiculo', id: 'patrulla1', modelo: 'policia', color: '#f2f4f6', en: ['porron', 16, -6], rumbo: 170 },
    { tipo: 'vehiculo', id: 'patrulla2', modelo: 'policia', color: '#f2f4f6', en: ['porron', 18, 5], rumbo: 200 },
    { tipo: 'vehiculo', id: 'patrulla3', modelo: 'policia', color: '#f2f4f6', en: ['porron', 26, -1], rumbo: 180 },
    { tipo: 'vehiculo', id: 'tractorPorron', modelo: 'tractor', color: '#b3402e', en: ['porron', -17, -6], rumbo: 90 },
    { tipo: 'actor', id: 'porron', en: ['porron', 2.6, 0.5], rumbo: 0 },
    { tipo: 'actor', id: 'mosso2', en: ['porron', 4, -1.5], rumbo: 120 },
    { tipo: 'actor', id: 'mosso1', en: ['porron', 24, -16], rumbo: 90 },
    { tipo: 'mirar', a: ['porron', 10, 0], segundos: 2.5, texto: 'Cuando llegas, los coches son seis. Ya están dentro.' },
    { tipo: 'ayuda', texto: 'Agachado entre las hileras. Si el foco te toca, 4 campanas.', segundos: 7 },
    { etiqueta: 'foco', tipo: 'vigilar', id: 'mosso1', objeto: 'actor', ronda: [['porron', 24, -16], ['porron', 24, 16], ['porron', 10, 22]], v: 1.3, alcance: 19, angulo: 80 },
    { tipo: 'ir', a: ESCONDITE, radio: 3.5, aPie: true, objetivo: 'Acércate entre las hileras hasta detrás de la masía, lejos del foco que barre',
      eventos: { visto: { de: 'mosso1', vars: { foco: true }, ir_a: 'enfocado' } }, ir_a: 'cobertizo' },
    { etiqueta: 'enfocado', tipo: 'huir', de: 'mosso1', objeto: 'actor', objetivo: 'El foco te ha tocado: piérdete entre las cepas', campanas: 4, v: 4.8, radio: 1.5,
      perder: { distancia: 55, lejos: 28, segundos: 6 }, atrapado: DETENIDO, ir_a: 'foco' },

    // 4. (Control) El Porró grita a los perros: el cobertizo de atrás.
    { etiqueta: 'cobertizo', tipo: 'control', id: 'c4', en: ESCONDITE, rumbo: 0 },
    { tipo: 'quitar', vigilante: 'mosso1' },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'El Porró, desde el porche, mira hacia las viñas sin mirar y grita a los perros.' },
      { quien: 'porron', texto: 'Collons de gossos! Al cobert! Al de darrere, he dit!', trad: '¡Cojones de perros! ¡Al cobertizo! ¡Al de atrás, he dicho!' },
      { quien: null, texto: 'No se lo grita a los perros. En el cobertizo, el tractor y las libretas de cuentas: a todo no llegas.' },
    ] },
    { tipo: 'elegir', titulo: 'Dos maneras', pregunta: '¿Qué salvas?', opciones: [
      { texto: 'Quemar las libretas de cuentas en la estufa', nota: 'Encaje: sin ruido; el tractor quedará precintado', vars: { manera: 'encaje' } },
      { texto: 'Carretillas al otro lado de la finca y sacar el tractor', nota: 'Ruido: se salva el tractor; sube todo', vars: { manera: 'ruido' } },
    ] },
    { tipo: 'usar', si: ENCAJE, en: ['porron', -16, 6], radio: 3, aPie: true, boton: 'Quemar', objetivo: 'Quema las libretas de cuentas en la estufa del cobertizo' },
    { tipo: 'usar', si: RUIDO, en: ['porron', -46, 30], radio: 3.5, aPie: true, boton: 'Encender', objetivo: 'Planta las carretillas al otro lado de la finca para atraer a la patrulla' },
    { tipo: 'decir', si: RUIDO, bloquea: false, lineas: [{ quien: null, texto: 'Silban las carretillas. Medio dispositivo corre hacia el ruido.' }] },
    { tipo: 'usar', si: RUIDO, en: ['porron', -17, -3], radio: 3.5, aPie: true, boton: 'Soltar el freno', objetivo: 'Vuelve al cobertizo y saca el tractor, sin arrancarlo, por el camino de abajo' },
    { tipo: 'vehiculo', si: RUIDO, id: 'tractorPorron', en: ['porron', -50, -42], rumbo: 200, mover: true },

    // 5. (Control) Le sacan esposado.
    { tipo: 'control', id: 'c5', en: ESCONDITE, rumbo: 0 },
    { tipo: 'actor', id: 'porron', en: ['porron', -9, 9], rumbo: 180 },
    { tipo: 'actor', id: 'mosso2', en: ['porron', -8, 10.2], rumbo: 180 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Le sacan esposado y pasa junto a tu escondite. Un mosso señala la sombra donde estás.' },
      { quien: 'porron', texto: 'Vosté qui és? Jo aquest xaval no l\'he vist en ma vida.', trad: '¿Usted quién es? Yo a este chaval no lo he visto en mi vida.' },
      { quien: 'trejo', texto: 'Maestro…' },
    ] },
    { tipo: 'elegir', pregunta: 'El mosso te mira a ti.', opciones: [
      { texto: '«No le conozco.»', vars: { negado: true } },
      { texto: 'No decir nada y salir a por él', vars: { negado: false } },
    ] },
    { tipo: 'decir', si: { no: { var: 'negado' } }, lineas: [{ quien: null, texto: 'El Porró, al pasar, suelta de una patada el freno del tractor y lo deja cruzado en el camino. No llegas.' }] },
    { tipo: 'decir', si: { var: 'negado' }, lineas: [{ quien: null, texto: 'El Porró no vuelve la cabeza. Era lo que te había dicho el primer día.' }] },

    // 6. (Control) Huida hasta una barraca de viña.
    { tipo: 'control', id: 'c6', en: ESCONDITE, rumbo: 180 },
    { tipo: 'quitar', actor: ['porron', 'mosso2'] },
    { tipo: 'actor', id: 'mosso1', en: ['porron', 6, 12], rumbo: 180 },
    { tipo: 'huir', de: 'mosso1', objeto: 'actor', objetivo: 'Helicóptero y foco: rompe la línea de visión bajo los almendros', campanas: 3, v: 4.8, radio: 1.5,
      perder: { distancia: 55, lejos: 28, segundos: 6 }, atrapado: DETENIDO },
    { tipo: 'ir', a: BARRACA, radio: 4, aPie: true, objetivo: 'Llega a la barraca de viña' },
    { tipo: 'esperar', segundos: 6, objetivo: 'Espera quieto. Que pase el foco' },

    // 7. (Control) En la barraca, antes de que claree. Yuri.
    { tipo: 'control', id: 'c7', en: BARRACA, rumbo: 0 },
    { tipo: 'quitar', actor: 'mosso1' },
    { tipo: 'actor', id: 'yuri', en: ['porron', -87, -71.5], rumbo: 150 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Antes de que claree, Yuri llega por el camino de abajo, sin luces, y lo suelta sin sentarse.' },
      { quien: 'yuri', texto: 'El vaig veure, Trejo. El de la gorra. Parlava amb un cotxe sense llums.', trad: 'Lo vi, Trejo. El de la gorra. Hablaba con un coche sin luces.' },
    ] },
    { tipo: 'elegir', quien: 'yuri', pregunta: 'El de la gorra. SMAU.', opciones: [
      { texto: '«Sé que no te lo inventas. Pero de noche hay mil gorras.»', vars: { yuri: 1 }, hacer: [['respeto', { tipo: 'personas', id: 'yuri', delta: 1 }], ['historia', { respuestaYuri: 'mil_gorras' }]] },
      { texto: '«Te habrás confundido, vato. Duerme un poco.»', vars: { yuri: 0 }, hacer: [['historia', { respuestaYuri: 'confundido' }]] },
      { texto: '«Es SMAU. Durmió en el calabozo por mí. No me vengas con esa.»', vars: { yuri: -1 }, hacer: [['respeto', { tipo: 'personas', id: 'yuri', delta: -1 }], ['historia', { respuestaYuri: 'no_creido' }]] },
    ] },
    { tipo: 'decir', lineas: [
      { quien: 'yuri', texto: 'I la llibreta? Qui l\'ha tocat, la llibreta?', trad: '¿Y la libreta? ¿Quién la ha tocado, la libreta?' },
      { quien: null, texto: 'Tampoco le crees: SMAU durmió en el calabozo por ti en la Festa Major y te acaba de recuperar la libreta.' },
      { quien: 'yuri', texto: 'Tu mateix. Jo t\'ho he dit.', trad: 'Tú mismo. Yo te lo he dicho.' },
    ] },
    { tipo: 'quitar', actor: 'yuri', vehiculo: ['patrulla1', 'patrulla2', 'patrulla3', 'montura'] },

    // 8. Amanece: precinto, perros atados, la boina en el suelo.
    { tipo: 'efecto', hacer: [['amanecer', { hora: 420 }]] },
    { tipo: 'cine', escena: 'ii9-chivatazo', n: 5, despues: { en: ['porron', 9, 0], rumbo: 180 }, si_falta: { lineas: [
      { quien: null, texto: 'Amanece. Vuelves a la masía: precinto, perros atados, la boina en el suelo. SMAU llega con un abrazo y un café.' },
      { quien: 'smau', texto: '¿Quién habrá sido, primo?' },
      { quien: 'smau', texto: 'Si yo te contara quién habla en este pueblo, primo. Pero yo no hablo de nadie.' },
      { quien: null, texto: 'El micro dorado, al cinto, estrena funda. Coges el café. Yuri mira el vaso, mira la funda y se va sin despedirse.' },
    ] } },
    { tipo: 'recoger', objeto: 'boina', en: ['porron', 5, 1.5], radio: 3, aPie: true, boton: 'Coger', objetivo: 'La boina del Porró está en el suelo, delante del porche' },
    { tipo: 'efecto', si: ENCAJE, hacer: [['investigacion', { delta: 8 }], ['bandera', { clave: 'tractor.precintado' }]] },
    { tipo: 'efecto', si: RUIDO, hacer: [['investigacion', { delta: 20 }], ['respeto', { tipo: 'colles', id: 'pagesia', delta: -1 }]] },
    { tipo: 'efecto', hacer: [
      ['radioPatio', { distrito: 'D7', delta: 15 }], ['radioPatio', { distrito: 'D1', delta: 5 }], ['control', { distrito: 'D7', banda: 'clan', delta: -10 }],
      ['bandera', { clave: 'porron.preso' }], ['bandera', { clave: 'proveedor.porron', valor: false }], ['bandera', { clave: 'plantacion.grande' }],
    ] },
  ],
  medallas: [
    { id: 'sinAlarma', texto: 'No pulsar nada de más: sin Alarma', si: [{ no: { var: 'foco' } }, ENCAJE] },
    { id: 'cuentas', texto: 'Destruir las cuentas', si: [ENCAJE] },
    { id: 'sinFoco', texto: 'Llegar a la barraca sin que el foco te toque', si: { no: { var: 'foco' } } },
  ],
  recompensa: {
    texto: ['La boina del Porró', 'La plantación grande: no está en el mapa, hay que recordarla', 'El Porró, preso: ya no es tu proveedor'],
  },
};
