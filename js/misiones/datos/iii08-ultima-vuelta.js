// III-8 · Última vuelta (misiones/acto-3.md). Persecución final: SMAU huye de paquete con Melavo.
// Del guion: «Oiga, agente, que va uno con cresta, muy peligroso, íntimo mío.», «Yo lo cuento todo. ¿Por
// quién empiezo? ¿Por orden alfabético?», «Deixa la carretera. La carretera és per als que no saben anar-hi.»
// El resto (narración, Melavo al bajarle, los Mossos) es RELLENO A REVISAR POR EL AUTOR.
// SIMPLIFICADO:
// - No hay tejados: la misión empieza abajo, en el aparcamiento. Tampoco «perseguir» como sistema: la scooter
//   de Melavo es un vehículo de misión que va apareciendo en el siguiente punto de paso, y «que no se aleje»
//   es un tiempo límite por tramo (si se agota, se repite desde el último control).
// - Los carteles, el camión atravesado y la Potra no existen: son narración. «No chocar con ningún vehículo»
//   no se puede medir: la medalla es acabar sin repetir ningún tramo.
// - Los Mossos son un coche patrulla sobre raíles (el del motor), con 3 campanas; se puede llamar a Yuri,
//   que cruza el tractor, en vez de perderlos.
// - El segundo chivatazo es texto, según `iii4.bando` y el respeto del Lobo (no viene nadie a perseguir).
// - Encaje («esperarlo en el único paso de la vía») es ir directamente a las vías con un tiempo holgado.
// - «Mezclarse con los del tren» es llegar a un portal en 30 segundos; si no, no falla: te ven (+10).
const RUIDO = { var: 'manera', es: 'ruido' }, ENCAJE = { var: 'manera', es: 'encaje' };
const SALIDA = ['club', -8, -30];
const TRAMO1 = [285, 400], CEMENTERIO = ['cementerio', -20, -20], ESTACION = [-310, 617], MURO = [-290, 560], PORTAL = [-262, 596];
const SE_ESCAPA = { fallo: 'La scooter se pierde al fondo de la recta. SMAU saluda con el micro, de espaldas.' };
const tramo = (a, segundos, objetivo, mas = {}) => ({ tipo: 'ir', a, radio: 26, ruta: false /* sin línea de calles: se sigue a la scooter (directora) */, enVehiculo: 'perseguidor', objetivo, sinVehiculo: 'Vuelve al vehículo: se escapan', eventos: { tiempo: { segundos, ...SE_ESCAPA } }, ...mas });
const scooterEn = (en, rumbo = 90) => ({ tipo: 'vehiculo', id: 'scooterMelavo', modelo: 'scooter', color: '#e8e8ea', en, rumbo, mover: true });

export default {
  id: 'III-8',
  titulo: 'Última vuelta',
  inicio: { en: ['club', 0, -22], radio: 14, encadena: true, texto: 'SMAU ha saltado por el tejado del club: al aparcamiento, junto a la rotonda este' },
  actores: {
    smau: {}, yuri: {}, bigs: {}, nabil: {},
    melavo: { como: 'jony-melavo', nombre: 'Jony Melavo' },
    lobo: { nombre: 'El Lobo' },
    mosso: { como: 'vecino', nombre: 'Un mosso', color: '#1d2d5a' },
  },
  pasos: [
    // 1. (Control) El aparcamiento: elegir vehículo.
    { tipo: 'control', id: 'c1', en: ['club', 0, -22], rumbo: 180 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'SMAU salta por el tejado y cae de paquete en la scooter que Melavo ya tiene en marcha. Él no conduce nunca.' },
    ] },
    scooterEn(['club', 40, -40], 90),
    { tipo: 'esperar', segundos: 0.45 },   // respiro: el toque que cierra el bocadillo no debe caer sobre una opción
    { tipo: 'elegir', titulo: 'El aparcamiento', pregunta: '¿En qué les sigues?', opciones: [
      { texto: 'La moto de campo', nota: 'Ligera; aguanta la tierra', vars: { vehiculo: 'moto' } },
      { texto: 'La berlina de Big S', nota: '«No me la rayes.»', vars: { vehiculo: 'berlina' } },
      { texto: 'La scooter de Nabil', nota: 'Te la deja él', vars: { vehiculo: 'scooter' }, si: { no: { bandera: 'iii4.bando', es: 'pelaos' } } },
    ] },
    { tipo: 'vehiculo', id: 'perseguidor', si: { var: 'vehiculo', es: 'moto' }, modelo: 'moto', color: '#c0392b', en: SALIDA, rumbo: 90 },
    { tipo: 'vehiculo', id: 'perseguidor', si: { var: 'vehiculo', es: 'berlina' }, modelo: 'berlina', color: '#2c3e50', en: SALIDA, rumbo: 90 },
    { tipo: 'vehiculo', id: 'perseguidor', si: { var: 'vehiculo', es: 'scooter' }, modelo: 'scooter', color: '#16a085', en: SALIDA, rumbo: 90 },
    { tipo: 'elegir', titulo: 'Dos maneras', pregunta: 'La scooter enfila la nacional hacia el norte.', opciones: [
      { texto: 'Pegarte a ellos hasta que Melavo pierda los nervios', nota: 'Ruido: por la nacional, con los Mossos encima', vars: { manera: 'ruido' } },
      { texto: 'Dejarle creer que te ha perdido', nota: 'Encaje: por el camino de Lemuria, a esperarle en el único paso de la vía', vars: { manera: 'encaje' } },
    ] },
    { tipo: 'subir', vehiculo: 'perseguidor', objetivo: 'Sube y arranca' },

    // Encaje: directo a las vías.
    { tipo: 'control', id: 'c1b', si: ENCAJE, en: SALIDA, rumbo: 90, vehiculo: 'perseguidor' },
    { tipo: 'quitar', si: ENCAJE, vehiculo: 'scooterMelavo' },
    { tipo: 'decir', si: ENCAJE, bloquea: false, lineas: [{ quien: 'yuri', texto: 'Deixa la carretera. La carretera és per als que no saben anar-hi.', trad: 'Deja la carretera. La carretera es para los que no saben ir.' }] },
    { tipo: 'ir', si: ENCAJE, a: ESTACION, radio: 30, enVehiculo: 'perseguidor', objetivo: 'Por los caminos, hasta el paso de la vía junto a la estación, antes de que lleguen ellos', sinVehiculo: 'Vuelve al vehículo',
      eventos: { tiempo: { segundos: 240, fallo: 'Cuando llegas, la barrera ya ha bajado y subido. Han pasado.' } } },
    { tipo: 'decir', si: ENCAJE, lineas: [{ quien: null, texto: 'La scooter aparece confiada, sin mirar atrás. SMAU va contando por teléfono que te ha perdido.' }] },
    { tipo: 'salto', si: ENCAJE, a: 'estacion' },

    // 2. Nacional hacia el norte.
    { tipo: 'control', id: 'c2', en: SALIDA, rumbo: 90, vehiculo: 'perseguidor' },
    scooterEn(TRAMO1),
    { tipo: 'decir', bloquea: false, lineas: [
      { quien: null, texto: 'SMAU, de paquete, tira carteles del club a la calzada y llama a la nave. Le cuelgan.' },
    ] },
    tramo(TRAMO1, 75, 'Nacional hacia el norte: que no se alejen'),
    { tipo: 'decir', lineas: [{ quien: null, texto: 'Un camión que no sabe nada se atraviesa al esquivarles. La scooter pasa por el arcén.' }] },

    // 3. (Control) Primer chivatazo: los Mossos.
    { tipo: 'control', id: 'c3', en: TRAMO1, rumbo: 90, vehiculo: 'perseguidor' },
    scooterEn(CEMENTERIO),
    { tipo: 'decir', lineas: [
      { quien: 'smau', texto: 'Oiga, agente, que va uno con cresta, muy peligroso, íntimo mío.' },
      { quien: null, texto: 'Patrulla de Mossos, y control en la salida del pueblo.' },
    ] },
    { tipo: 'elegir', titulo: 'Los Mossos', pregunta: 'Luces azules en el retrovisor.', opciones: [
      { texto: 'Perderlos por los caminos', nota: 'Tres campanas' },
      { texto: 'Llamar a Yuri', nota: 'Cruza el tractor en el camino del cementerio', vars: { yuri: true }, ir_a: 'yuri' },
    ] },
    { tipo: 'vehiculo', id: 'mossos', modelo: 'policia', color: '#1d2d5a', en: [300, 330], rumbo: 90, mover: true },
    { tipo: 'huir', de: 'mossos', objeto: 'vehiculo', objetivo: 'Pierde a los Mossos por los caminos del cementerio', campanas: 3, v: 15, radio: 3.8,
      perder: { distancia: 170, lejos: 35, segundos: 5 }, atrapado: { fallo: 'Te cierran el paso. «Salga del vehículo.» SMAU aplaude desde la scooter.' } },
    { tipo: 'quitar', vehiculo: 'mossos' },
    { tipo: 'salto', a: 'cementerio' },
    { etiqueta: 'yuri', tipo: 'decir', lineas: [
      { quien: 'yuri', texto: 'Deixa la carretera. La carretera és per als que no saben anar-hi.', trad: 'Deja la carretera. La carretera es para los que no saben ir.' },
      { quien: null, texto: 'Un tractor viejo sale de una hilera y se queda cruzado en el camino, con mucha calma. Los Mossos frenan detrás.' },
    ] },
    { etiqueta: 'cementerio', ...tramo(CEMENTERIO, 90, 'Por el cementerio: la scooter sigue delante') },

    // 4. (Control) Segundo chivatazo: los pelaos no le cogen.
    { tipo: 'control', id: 'c4', en: CEMENTERIO, rumbo: 180, vehiculo: 'perseguidor' },
    scooterEn(ESTACION, 180),
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'SMAU llama a los pelaos. Ya han visto el vídeo: no le cogen.' },
      { quien: null, texto: 'Llama entonces a los del silbido, que te la tienen guardada: dos scooters salen de la estación y se te ponen a los lados un rato.', si: { bandera: 'iii4.bando', es: 'pelaos' } },
      { quien: null, texto: 'No viene nadie. SMAU se queda hablando solo con el móvil en la oreja.', si: { no: { bandera: 'iii4.bando', es: 'pelaos' } } },
      { quien: null, texto: 'En un desvío, una moto de cross cruzada y un tío sin camiseta blanca: el Lobo les cierra el atajo y no dice nada.', si: { partida: 'respeto.personas.lobo', min: 1 } },
    ] },
    tramo(ESTACION, 130, 'Hacia la estación: no los pierdas antes de las vías', { radio: 30 }),

    // 5. (Control) Traidor contra traidor. A pie.
    { etiqueta: 'estacion', tipo: 'control', id: 'c5', en: ESTACION, rumbo: -90 },
    { tipo: 'quitar', vehiculo: 'scooterMelavo' },
    { tipo: 'actor', id: 'smau', en: [-304, 600], rumbo: -90 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Junto a la estación, Melavo frena, baja a SMAU de un empujón y se larga.' },
      { quien: 'melavo', texto: 'Yo voy con quien gana. Tú ya no.' },
      { quien: null, texto: 'SMAU echa a correr por los patios, el andén y el muro de las vías.' },
    ] },
    { tipo: 'actor', id: 'smau', en: [-304, 600], rumbo: -90, anda: { ruta: [[-298, 582], MURO], v: 4.2 } },
    { tipo: 'ir', a: [-298, 582], radio: 7, aPie: true, objetivo: 'A pie: síguele por el andén', eventos: { tiempo: { segundos: 60, fallo: 'Le pierdes entre los vagones. Sale por el otro lado, riéndose.' } } },
    { tipo: 'ir', a: MURO, radio: 7, aPie: true, objetivo: 'Acorrálale contra el muro de las vías', eventos: { tiempo: { segundos: 60, fallo: 'Le pierdes entre los vagones. Sale por el otro lado, riéndose.' } } },
    { tipo: 'actor', id: 'smau', en: MURO, rumbo: 90 },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'SMAU queda entre la valla y el primer mural de Nome, sentado en un zarzal. Se le ha caído la gorra enorme.' },
    ] },

    // 6. Llegan los Mossos: treinta segundos para perderse.
    { tipo: 'actor', id: 'mosso', en: [-296, 566], rumbo: 200 },
    { tipo: 'decir', lineas: [
      { quien: 'smau', texto: 'Yo lo cuento todo. ¿Por quién empiezo? ¿Por orden alfabético?' },
      { quien: null, texto: 'Antes de que le pongan las esposas ya está cantando. Tú tienes treinta segundos.' },
    ] },
    { tipo: 'ir', a: PORTAL, radio: 6, aPie: true, objetivo: 'Piérdete: a un portal, con los del tren (30 s)', eventos: { tiempo: { segundos: 30, vars: { visto: true } } } },
    { tipo: 'decir', lineas: [
      { quien: null, texto: 'Desde el portal se oye a SMAU dictar nombres. El tuyo, entre los primeros.', si: { no: { var: 'visto' } } },
      { quien: null, texto: 'Un mosso te mira un segundo de más y apunta algo. SMAU sigue dictando nombres. El tuyo, entre los primeros.', si: { var: 'visto' } },
    ] },
    { tipo: 'efecto', hacer: [['investigacion', { delta: 25 }], ['bandera', { clave: 'smau.preso' }], ['coleccionar', { tipo: 'trofeos', id: 'gorra-smau' }]] },
    { tipo: 'efecto', si: { var: 'visto' }, hacer: [['investigacion', { delta: 10 }]] },
    { tipo: 'quitar', actores: ['smau', 'mosso'], vehiculo: 'perseguidor' },
    { tipo: 'mensaje', de: 'bigs', texto: 'Ha cantado. Lo tuyo también. Tú no declares nada. Nada es nada. Y pásate por el estudio.' },
  ],
  medallas: [
    { id: 'sinPerderle', texto: 'No perder nunca de vista a SMAU (sin repetir ningún tramo)', si: { partida: 'misiones.estados.III-8.intentos', max: 1 } },
    { id: 'nadieTeVio', texto: 'Que no te vean junto a las vías', si: { no: { var: 'visto' } } },
  ],
  recompensa: {
    texto: ['SMAU, preso y cantando', 'La gorra de SMAU, para el perchero de la base', 'Llega la citación: El juicio'],
  },
};
