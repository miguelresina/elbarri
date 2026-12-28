// I-1 · Lecciones de payés (misiones/acto-1.md). Plantar, esconder y mover con el tractor viejo.
// Del guion: «amb aquesta cresta no surts al camp», «Planta poc i amaga molt…», «Doncs ven pedres»,
// «No està malament. Per ser de fora…». El resto, relleno a revisar.
// SIMPLIFICADO: las cepas rotas no se cuentan (la medalla mira el tiempo de la maniobra); agacharse y
// tirar la piedra no existen (basta no entrar en el cono del vecino); el cruce con la policía es un
// coche parado; cultivo y zulos son banderas (`cultivo.*`, `zulo.*`), no usan aún el módulo de dealing.
const ENCAJE = { var: 'manera', es: 'encaje' }, RUIDO = { var: 'manera', es: 'ruido' };

export default {
  id: 'I-1',
  titulo: 'Lecciones de payés',
  inicio: {
    en: ['porron', 9, 0], radio: 10, rumbo: 180, texto: 'El Porró te espera en su masía: Yuri te sube desde el banco de la plaza',
    transporte: { quien: 'yuri', en: ['banco', 5, 4], rumbo: 200, boton: 'Subir', texto: 'En el tractor de Yuri, hacia la masía del Porró' },
  },
  actores: { porron: {}, vecino: { como: 'vecino', figura: 'vecino-mayor', nombre: 'El vecino', color: '#6b7f4a' } },
  pasos: [
    // 1. (Control) La boina y el primer bancal.
    { tipo: 'control', id: 'c1', en: ['porron', 8, 0], rumbo: 180 },
    { tipo: 'actor', id: 'porron', en: ['porron', 2.6, 0.5], rumbo: 0 },
    { tipo: 'hablar', con: 'porron', objetivo: 'Habla con el Porró, en el porche', lineas: [
      { quien: null, texto: 'El Porró te mira de arriba abajo y te alarga la boina de repuesto.' },
      { quien: 'porron', texto: 'Amb aquesta cresta no surts al camp.', trad: 'Con esa cresta no sales al campo.' },
      { quien: 'trejo', texto: 'Chato, yo vine a vender, no a hacer de labriego.' },
      { quien: 'porron', texto: 'Doncs ven pedres.', trad: 'Pues vende piedras.' },
      { quien: 'porron', texto: 'Planta poc i amaga molt. Els que fan al revés ja no són aquí.', trad: 'Planta poco y esconde mucho. Los que hacen al revés ya no están aquí.' },
    ] },
    { tipo: 'efecto', hacer: [['bandera', { clave: 'ropa.boina' }]] },
    { tipo: 'usar', en: ['porron', 30, 22], radio: 3, aPie: true, boton: 'Plantar', objetivo: 'Primer bancal, entre las viñas: planta' },
    { tipo: 'usar', en: ['porron', 30, 22], radio: 3, aPie: true, boton: 'Tapar', objetivo: 'Tapa el plantón' },
    { tipo: 'usar', en: ['porron', 30, 22], radio: 3, aPie: true, boton: 'Regar', objetivo: 'Riega' },
    { tipo: 'efecto', hacer: [['bandera', { clave: 'cultivo.bancal1', valor: 'plantado' }], ['bandera', { clave: 'hab.cultivo' }]] },
    { tipo: 'ayuda', texto: 'Cultivo: la parcela madura sola con el tiempo de juego.', segundos: 7 },

    // 2. (Control) El tractor viejo con remolque, entre hileras.
    { tipo: 'control', id: 'c2', en: ['porron', 12, -4], rumbo: -90 },
    { tipo: 'vehiculo', id: 'tractorViejo', modelo: 'tractor_remolque', color: '#7a5a2e', en: ['porron', 16, -10], rumbo: 180, mover: true },
    { tipo: 'subir', vehiculo: 'tractorViejo', objetivo: 'Sube al tractor viejo, con el remolque' },
    { tipo: 'ayuda', texto: 'Manejo agrícola: lento, ancho e imparable. Sin prisa entre las hileras.', segundos: 7 },
    { tipo: 'ir', a: ['porron', -22, -26], radio: 7, enVehiculo: 'tractorViejo', objetivo: 'Lleva el tractor hasta el pajar, detrás de la masía', cronoInicia: 'maniobra', cronoPara: 'maniobra' },

    // 3. El lote seco y los escondites.
    { tipo: 'usar', en: ['porron', -22, -22], radio: 4, aPie: true, boton: 'Cargar', objetivo: 'Bájate y coge el lote seco del pajar' },
    { tipo: 'elegir', titulo: 'Zulos', quien: 'porron', pregunta: 'I ara, on ho amagues? Pensa.', opciones: [
      { texto: 'Mitad al doble fondo del remolque, mitad a la barraca', nota: 'Repartido: si cae uno, queda el otro', vars: { reparto: 'dos' } },
      { texto: 'En tres: remolque, barraca y la pila del pozo', nota: 'Encaje: el tercero casi nadie lo conoce', vars: { reparto: 'tres' } },
      { texto: 'Todo al remolque', nota: 'Rápido; todo en un sitio', vars: { reparto: 'uno' } },
    ] },
    { tipo: 'efecto', hacer: [['bandera', { clave: 'zulo.remolque' }], ['bandera', { clave: 'hab.zulos' }]] },
    { tipo: 'salto', a: 'vuelta', si: { var: 'reparto', es: 'uno' } },

    // 4. (Control) La barraca, junto a la linde del vecino.
    { tipo: 'control', id: 'c3', en: ['porron', -22, -22], rumbo: 45 },
    { tipo: 'elegir', titulo: 'Dos maneras', pregunta: 'La barraca está junto a la linde del vecino, que anda «mirando los almendros».', opciones: [
      { texto: 'Rodear a pie por el margen', nota: 'Encaje: que no te vea', vars: { manera: 'encaje' } },
      { texto: 'Atajar por en medio de su finca', nota: 'Ruido: más rápido; se entera', vars: { manera: 'ruido' } },
    ] },
    { tipo: 'actor', id: 'vecino', en: ['porron', 52, -48], rumbo: 90 },
    { tipo: 'vigilar', id: 'vecino', objeto: 'actor', ronda: [['porron', 52, -48], ['porron', 52, -30], ['porron', 64, -30]], v: 1.1, alcance: 16, angulo: 80, si: ENCAJE },
    { tipo: 'ayuda', texto: 'El cono del vecino sale en el minimapa: espera a que se gire.', segundos: 7, si: ENCAJE },
    { tipo: 'ir', a: ['porron', 40, -58], radio: 3, aPie: true, objetivo: 'Llega a la barraca de piedra seca sin que el vecino te vea', si: ENCAJE,
      eventos: { visto: { de: 'vecino', fallo: 'El vecino te ve entrar en la barraca. El Porró se cisca en todo.' } } },
    { tipo: 'ir', a: ['porron', 40, -58], radio: 3, aPie: true, objetivo: 'Cruza la finca del vecino hasta la barraca', si: RUIDO },
    { tipo: 'decir', si: RUIDO, lineas: [{ quien: 'vecino', texto: 'Ei! Que això és meu! Ja ho explicaré al mercat, ja!', trad: '¡Eh! ¡Que esto es mío! ¡Ya lo contaré en el mercado!' }] },
    { tipo: 'efecto', si: RUIDO, hacer: [['radioPatio', { distrito: 'D1', delta: 3 }]] },
    { tipo: 'usar', en: ['porron', 40, -58], radio: 3.4, aPie: true, boton: 'Esconder', objetivo: 'Esconde tu parte en la barraca', hacer: [['bandera', { clave: 'zulo.barraca' }]] },
    { tipo: 'quitar', actor: 'vecino', vigilante: 'vecino' },
    { tipo: 'usar', si: { var: 'reparto', es: 'tres' }, en: ['porron', -12, 14], radio: 3.4, aPie: true, boton: 'Esconder', objetivo: 'El tercero: bajo la pila del pozo', hacer: [['bandera', { clave: 'zulo.pozo' }]] },

    // 5. (Control) Vuelta con el remolque. La policía local, de paso.
    { etiqueta: 'vuelta', tipo: 'control', id: 'c4', en: ['porron', -22, -26], rumbo: 0, vehiculo: 'tractorViejo' },
    { tipo: 'vehiculo', id: 'patrulla', modelo: 'policia', color: '#f2f4f6', en: ['porron', 34, -12], rumbo: 200 },
    { tipo: 'ayuda', texto: 'Sospecha por vehículo: un tractor con remolque no se mira dos veces. A paso de payés, sin frenar ni mirar.', segundos: 8 },
    { tipo: 'ir', a: ['porron', 16, -8], radio: 7, enVehiculo: 'tractorViejo', objetivo: 'Vuelve a la masía con el remolque: pasa junto al coche de la policía local' },
    { tipo: 'quitar', vehiculo: 'patrulla' },

    // 6. Examen.
    { tipo: 'hablar', con: 'porron', objetivo: 'El Porró pregunta dónde está cada cosa', lineas: [
      { quien: 'porron', texto: 'A veure. On és cada cosa?', trad: 'A ver. ¿Dónde está cada cosa?' },
      { quien: null, si: { var: 'reparto', es: 'uno' }, texto: 'Todo en el remolque. El Porró lo «registra» delante de ti: diez segundos y lo has perdido todo.' },
      { quien: null, si: { no: { var: 'reparto', es: 'uno' } }, texto: 'Se lo cantas de memoria. Gruñido. Del bueno.' },
      { quien: 'porron', texto: 'No està malament. Per ser de fora.', trad: 'No está mal. Para ser de fuera.' },
      { quien: 'porron', texto: 'Per ser d\'aquí tampoc.', trad: 'Para ser de aquí, tampoco.' },
    ] },
    { tipo: 'efecto', hacer: [['respeto', { tipo: 'colles', id: 'pagesia', delta: 1 }], ['deudaNave', { delta: -100 }]] },
  ],
  medallas: [
    { id: 'maniobra', texto: 'Maniobra limpia con el tractor (cepas sin contar: en menos de 75 s)', si: { crono: 'maniobra', menor: 75 } },
    { id: 'vecino', texto: 'Que el vecino no llegue a sospechar', si: [ENCAJE] },
  ],
  recompensa: {
    hacer: [['bandera', { clave: 'tapadera.tractorViejo' }]],
    texto: ['Cultivo propio: una parcela', 'Zulos', 'El tractor viejo como tapadera'],
  },
};
