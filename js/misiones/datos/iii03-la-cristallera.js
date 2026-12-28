// III-3 · La Cristallera (misiones/acto-3.md). Golpe grande: la caja del silbido, en un vagón del ramal de la fábrica.
// Del guion: «He visto golpes. Los buenos se cuentan en voz baja. Los otros, en el juzgado.», «Yo no sé nada. Y si me
// lo contáis, os cobro por olvidarlo.», «Anónimo. Con tres faltas en “delincuentes”. Sé quién es.», «Vengo por la
// avería, vato. La que todavía no le han contado.», «Chóferes, ciegos. Una noche.» / «¿Y la deuda?» / «Deuda, igual.
// Viernes.», «Esto paga el pleito. De dónde sale, como casi abogado, prefiero no oírlo dos veces.» y el pie de foto de
// SMAU: «Al abuelo solo voy yo, primo. Tú sabrás.» Lo demás es RELLENO A REVISAR POR EL AUTOR.
// SIMPLIFICADO:
// - La Cristallera no tiene recinto, portería ni vagón: son puntos junto al ramal (-1291, -789). No hay maqueta ni
//   ensayo de ruta. El mono es un botón; «correr levanta sospecha» no se mide.
// - Las rondas son un guarda con cono; entrar por portería es Labia. Tapar a Nome son dos carretillas que se
//   empujan sin entrar en el cono de un chaval del silbido: si te ve, Nome vuelve a contar (quita medalla).
// - Encaje: salir con el turno (llegar a la puerta). Ruido: humo, 3 campanas y persecución a pie hasta el tractor.
// - El dinero no pasa por la cartera: va de la caja a la mesa del capataz y al maletín de Big S. Deja las banderas
//   `nave.noche` (los chóferes no verán nada la noche de III-7), `pleito.pagado` y `guerra.encendida`.
// - Las dos faenas de SMAU (la foto con el Porró y la carta contra Big S) dejan `smau.tabaco` y `smau.carta`.
const RUIDO = { var: 'manera', es: 'ruido' }, ENCAJE = { var: 'manera', es: 'encaje' };
const POR = e => ({ var: 'entrada', es: e });
// Todos los sitios van en la explanada al sureste del ramal, al mismo lado de las naves (que en el mapa son macizas):
// con el origen del canon (-1291, -789) caían a los dos lados y cada objetivo obligaba a rodear 600 m.
const K = (u, v) => [-1220 + u, -850 + v];
const VAGON = K(0, 0), PUERTA = K(-70, 30), VALLA = K(-60, -30);
const SOSPECHA = { fallo: 'Te descubren dentro. Sales por la valla, con el mono roto y sin un euro.' };

export default {
  id: 'III-3',
  titulo: 'La Cristallera',
  inicio: { en: ['lemuria', 8, 4], radio: 10, texto: 'El Clan monta el plan en Lemuria, sobre la maqueta de cartones de huevos',
    espera: { quien: 'brian', en: ['lemuria', 6, 6], rumbo: 200 } },
  actores: { yuri: {}, nome: {}, brian: {}, bigs: {}, capataz: {}, smau: {},
    guarda: { como: 'vecino', nombre: 'El guarda', color: '#34495e' }, chaval: { como: 'silbido-tipo', nombre: 'Uno del silbido' } },
  pasos: [
    // 1. (Control) Plan en la mesa.
    { tipo: 'control', id: 'c1', en: ['lemuria', 8, 4], rumbo: 180 },
    { tipo: 'actor', id: 'brian', en: ['lemuria', 6, 6], rumbo: 200 },
    { tipo: 'actor', id: 'yuri', en: ['lemuria', 5, 3], rumbo: 20 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Para acabar con SMAU hace falta dinero: para comprar a la nave una noche y para pagar a Big S el pleito. Los del silbido guardan su caja en un vagón del ramal de la fábrica.' },
      { quien: null, texto: 'Yuri conduce, Nome cuenta, Brian vigila la puerta paseando al perro, Big S espera al teléfono y Trejo habla. Kcho dice que no y se va a ensayar.' },
      { quien: 'brian', texto: 'He visto golpes. Los buenos se cuentan en voz baja. Los otros, en el juzgado.' },
      { quien: 'bigs', texto: 'Yo no sé nada. Y si me lo contáis, os cobro por olvidarlo.' },
    ] },
    { tipo: 'elegir', titulo: 'El plan', pregunta: '¿Por dónde entráis?', opciones: [
      { texto: 'Por la portería', nota: 'Labia: un parte de avería inventado', vars: { entrada: 'porteria' } },
      { texto: 'Por el ramal', nota: 'Sigilo: entre rondas de vigilancia', vars: { entrada: 'ramal' } },
    ] },
    { tipo: 'elegir', titulo: 'Dos maneras', pregunta: '¿Y para salir?', opciones: [
      { texto: 'Con el cambio de turno', nota: 'Encaje: nadie echa de menos la caja hasta la mañana', vars: { manera: 'encaje' } },
      { texto: 'Humo en la chimenea baja y puerta abajo', nota: 'Ruido: 3 campanas', vars: { manera: 'ruido' } },
    ] },
    { tipo: 'mensaje', de: 'smau', texto: '📷 Foto: SMAU en la sala de visitas, con el Porró. «Al abuelo solo voy yo, primo. Tú sabrás.»' },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Antes de salir llega una foto: SMAU en la sala de visitas, sonriendo, con el Porró. El Porró no sabe quién le vendió.' },
      { quien: 'smau', texto: 'Al abuelo solo voy yo, primo. Tú sabrás.' },
    ] },
    { tipo: 'efecto', hacer: [['bandera', { clave: 'smau.tabaco' }]] },

    // 2. De madrugada, al recinto. El mono.
    { tipo: 'viaje', a: VALLA, texto: 'De madrugada, en el tractor de Yuri, hasta La Cristallera.', hacer: [['hora', { minutos: 45 }]] },
    { tipo: 'quitar', actores: ['brian', 'yuri'] },
    { tipo: 'usar', en: K(-56, -26), radio: 4, aPie: true, boton: 'Ponerse el mono', objetivo: 'Ponte el mono de operario' },

    // 3. (Control) Cruzar las naves.
    { tipo: 'control', id: 'c3', en: VALLA, rumbo: 30 },
    { tipo: 'actor', id: 'guarda', en: K(-40, 10), rumbo: 180 },
    { tipo: 'hablar', si: POR('porteria'), con: 'guarda', objetivo: 'Portería: preséntate al guarda', lineas: [{ quien: 'guarda', texto: '¿Avería? A mí aquí nadie me ha dicho nada.' }] },
    { tipo: 'elegir', si: POR('porteria'), titulo: 'Labia', quien: 'guarda', pregunta: '¿Y a usted quién le manda, a ver?', opciones: [
      { texto: '«Vengo por la avería, vato. La que todavía no le han contado.»', ir_a: 'vagon' },
      { texto: '«Eh… el encargado. El alto. Ese.»', ir_a: 'pillado' },
    ] },
    { tipo: 'vigilar', si: POR('ramal'), id: 'guarda', objeto: 'actor', ronda: [K(-40, 10), K(-20, -14), K(-40, 10)], v: 1.1, alcance: 13, angulo: 75 },
    { tipo: 'ir', si: POR('ramal'), a: K(-36, -20), radio: 4, aPie: true, objetivo: 'Cruza las naves entre rondas (1 de 2)', eventos: { visto: { de: 'guarda', ...SOSPECHA } } },
    { tipo: 'ir', si: POR('ramal'), a: K(-12, -6), radio: 4, aPie: true, objetivo: 'Cruza las naves entre rondas (2 de 2)', eventos: { visto: { de: 'guarda', ...SOSPECHA } } },
    { tipo: 'salto', a: 'vagon' },
    { etiqueta: 'pillado', tipo: 'fallo', texto: SOSPECHA.fallo },

    // 4. (Control) En el vagón, Nome cuenta los fajos.
    { etiqueta: 'vagon', tipo: 'control', id: 'c4', en: K(-10, -4), rumbo: 0 },
    { tipo: 'quitar', vigilante: 'guarda', actor: 'guarda' },
    { tipo: 'actor', id: 'nome', en: VAGON, rumbo: 180 },
    { tipo: 'actor', id: 'chaval', en: K(18, 14), rumbo: 200 },
    { tipo: 'decir', lineas: [{ quien: null, texto: 'En el vagón, Nome cuenta los fajos, uno a uno, en voz baja, como si fueran botes. Dos chavales del silbido rondan el ramal.' }] },
    { etiqueta: 'tapar', tipo: 'vigilar', id: 'chaval', objeto: 'actor', ronda: [K(18, 14), K(10, -12), K(18, 14)], v: 1, alcance: 11, angulo: 70 },
    { tipo: 'usar', en: K(6, 6), radio: 3.2, aPie: true, boton: 'Empujar', objetivo: 'Mueve una carretilla para tapar a Nome (1 de 2), sin que suene nada',
      eventos: { visto: { de: 'chaval', vars: { recontar: true }, ir_a: 'recuento' } } },
    { tipo: 'usar', en: K(4, -8), radio: 3.2, aPie: true, boton: 'Empujar', objetivo: 'Mueve la otra carretilla (2 de 2)',
      eventos: { visto: { de: 'chaval', vars: { recontar: true }, ir_a: 'recuento' } } },
    { tipo: 'salto', a: 'contado' },
    { etiqueta: 'recuento', tipo: 'decir', ir_a: 'tapar', lineas: [{ quien: null, texto: 'El chaval mira hacia el vagón. Nome pierde la cuenta y vuelve al uno.' }] },
    { etiqueta: 'contado', tipo: 'quitar', vigilante: 'chaval', actor: 'chaval' },

    // 5. (Control) Cambio de turno.
    { tipo: 'control', id: 'c5', en: K(-4, 0), rumbo: 180 },
    { tipo: 'ir', si: ENCAJE, a: PUERTA, radio: 6, aPie: true, objetivo: 'Cambio de turno: sal con la gente, sin correr' },
    { tipo: 'actor', si: RUIDO, id: 'guarda', en: K(-20, 10), rumbo: 0 },
    { tipo: 'huir', si: RUIDO, de: 'guarda', objeto: 'actor', objetivo: 'Humo y puerta abajo: huye entre las naves hasta el camino de viña', campanas: 3, v: 5, radio: 1.5,
      perder: { distancia: 55, lejos: 30, segundos: 6 }, atrapado: SOSPECHA },
    { tipo: 'quitar', actores: ['guarda', 'nome'] },

    // 6. (Control) En la nave del Foix: el capataz cuenta dos veces.
    { tipo: 'viaje', a: ['foix', 0, 0], texto: 'Con Yuri, por los caminos, hasta la nave del Foix.', hacer: [['hora', { minutos: 40 }]] },
    { tipo: 'control', id: 'c6', en: ['foix', 0, 0], rumbo: 0 },
    { tipo: 'actor', id: 'capataz', en: ['foix', 6, 2], rumbo: 180 },
    { tipo: 'hablar', con: 'capataz', objetivo: 'Pon el dinero en la mesa del capataz', lineas: [
      { quien: null, texto: 'El capataz lo cuenta dos veces.' },
      { quien: 'capataz', texto: 'Chóferes, ciegos. Una noche.' },
      { quien: 'trejo', texto: '¿Y la deuda?' },
      { quien: 'capataz', texto: 'Deuda, igual. Viernes.' },
    ] },
    { tipo: 'quitar', actor: 'capataz' },
    { tipo: 'viaje', a: ['estudio', 0, -1], texto: 'El resto va al maletín de Big S, en La Plaza Azul.' },
    { tipo: 'actor', id: 'bigs', en: ['estudio', 2.2, 1.4], rumbo: 200 },
    { tipo: 'decir', lineas: [
      { quien: 'bigs', texto: 'Esto paga el pleito. De dónde sale, como casi abogado, prefiero no oírlo dos veces.' },
      { quien: null, texto: 'Luego enseña una carta que ha llegado al colegio: piden que no le dejen jurar porque «se junta con delincuentes».' },
      { quien: 'bigs', texto: 'Anónimo. Con tres faltas en “delincuentes”. Sé quién es.' },
      { quien: null, texto: 'No dice nada más y sigue contando el dinero.' },
    ] },
    { tipo: 'efecto', si: RUIDO, hacer: [['investigacion', { delta: 15 }], ['radioPatio', { distrito: 'D5', delta: 15 }]] },
    { tipo: 'efecto', si: ENCAJE, hacer: [['investigacion', { delta: 5 }]] },
    { tipo: 'efecto', hacer: [['bandera', { clave: 'smau.carta' }], ['bandera', { clave: 'nave.noche' }], ['bandera', { clave: 'pleito.pagado' }], ['bandera', { clave: 'guerra.encendida' }], ['bandera', { clave: 'abierto.D5' }]] },
    { tipo: 'quitar', actor: 'bigs' },
  ],
  medallas: [
    { id: 'sinSospecha', texto: 'Salir sin una sola sospecha', si: [ENCAJE, { partida: 'misiones.estados.III-3.intentos', max: 1 }] },
    { id: 'deUnaVez', texto: 'Nome cuenta la caja de una sola vez', si: { no: { var: 'recontar' } } },
  ],
  recompensa: {
    texto: ['SMAU pierde la protección de la nave por una noche (la deuda sigue)', 'Big S tiene con qué llevar el pleito y la defensa', 'Se abre La Cristallera (D5)'],
  },
};
