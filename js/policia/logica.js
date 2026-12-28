// Reglas de la policía: calor (0-5, las campanas de Alarma de docs/03-jugabilidad.md §6), enfriamiento y detención.
// Sin DOM ni Three.js; se prueba con node. TODAS las cifras son PROVISIONALES (no son decisión del autor).
// El nivel entero es `estado.alarma.campanas` (ya estaba en el esquema); lo propio va en `estado.sistemas.policia`.

export const CFG = {
  max: 5,            // 5 campanas: solo lo ponen las misiones (fijar)
  maxLibre: 4,       // tope en juego libre
  gracia: 4,         // segundos sin verte antes de empezar a enfriarse
  enfriar: 0.05,     // campanas por segundo sin verte (20 s por campana)
  fueraDeArea: 2,    // se enfría el doble fuera del área de búsqueda
  area: 120,         // radio del área de búsqueda alrededor de donde te vieron por última vez (m)
  vision: 40,        // hasta dónde te ve un agente con línea de visión (m)
  oido: 12,          // a esta distancia te nota aunque haya una esquina por medio (m)
  nacer: [30, 40],   // a cuántos metros aparecen los agentes de donde te vieron
  llegada: 30,       // segundos como mucho que el calor espera sin enfriarse a que llegue el primer agente
  atasco: 5,         // segundos sin acercarse antes de buscar otro camino (reaparece por otro lado)
  vAgente: 5.6,      // m/s a pie (el jugador corre a 6,5 y anda a 2,6)
  vCoche: 17,        // m/s del coche patrulla
  agentes: [0, 0, 1, 2, 3, 4],   // agentes a pie por nivel
  cocheDesde: 3,     // nivel desde el que sale el coche patrulla si vas en vehículo
  multa: 20,         // € por campana al detenerte
  horas: 2,          // horas de calabozo de una detención sin género
};

/** Cuánto calor da cada cosa. Las misiones pueden mandar la suya con `subir(delta)` o el evento `policia:delito`. */
export const DELITOS = {
  venta_vista: 0.2,   // por vecino que ve una venta (máximo 3)
  sospecha: 0.4,      // la barra «Te miran» pasa de la mitad
  robo: 0.7, agresion: 0.5, atropello: 1.2,
};

const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
const PROPIO = () => ({ calor: 0, detenciones: 0, multas: 0, pausado: false, ultimo: null });
export function propio(e) { return { ...PROPIO(), ...(e.sistemas?.policia || {}) }; }
const mio = e => (e.sistemas.policia = propio(e));

export const nivel = calor => limitar(Math.floor(calor + 1e-9), 0, CFG.max);
/** Sube (o baja) el calor. En juego libre no pasa de `tope`, pero nunca recorta lo que ya hubiera por encima. */
export function subir(calor, delta, tope = CFG.maxLibre) {
  if (!Number.isFinite(delta)) return calor;
  return delta >= 0 ? Math.max(calor, Math.min(calor + delta, tope + 0.99)) : Math.max(0, calor + delta);
}
/** Calor tras dt segundos. sinVer: segundos seguidos sin que te vea nadie; fuera: fuera del área de búsqueda. */
export function enfriar(calor, dt, { sinVer = 0, fuera = false, llegando = false } = {}) {
  // Mientras los agentes van de camino no se enfría (con un tope de espera): si no, no llegaban nunca.
  if (calor <= 0 || sinVer < CFG.gracia || (llegando && sinVer < CFG.llegada)) return Math.max(0, calor);
  return Math.max(0, calor - dt * CFG.enfriar * (fuera ? CFG.fueraDeArea : 1));
}
export const agentesPara = n => CFG.agentes[limitar(n, 0, CFG.max)];
export function multaDe(e, n) { const d = e.jugador.dinero; return Math.min(d.sucio + d.limpio, CFG.multa * Math.max(1, n)); }

export const ACCIONES = {
  /** {calor}: fija el calor y pone las campanas de Alarma. */
  Nivel(e, { calor }) {
    if (!(calor >= 0)) return false;
    mio(e).calor = Math.round(limitar(calor, 0, CFG.max + 0.99) * 100) / 100;
    e.alarma.campanas = nivel(calor);
  },
  /** {nivel, calabozo, sinMulta}: multa y horas de calabozo. Si el dealing ya multó o mandó al calabozo por el género, no se repiten. */
  Detener(e, { nivel: n = 1, calabozo = false, sinMulta = false }) {
    const m = mio(e), d = e.jugador.dinero, multa = sinMulta ? 0 : multaDe(e, n);
    const deSucio = Math.min(d.sucio, multa);
    d.sucio -= deSucio; d.limpio -= multa - deSucio;
    const horas = calabozo ? 0 : CFG.horas;
    if (horas) { const h = e.mundo.hora + horas * 60; e.mundo.dia += Math.floor(h / 1440); e.mundo.hora = h % 1440; }
    m.calor = 0; e.alarma.campanas = 0;
    m.detenciones++; m.multas += multa;
    m.ultimo = { tipo: 'detencion', nivel: n, multa, horas: calabozo ? 8 : horas };
  },
  /** {valor}: las misiones pueden parar la policía libre. */
  Pausa(e, { valor = true }) { mio(e).pausado = !!valor; },
};
export function registrarAcciones(partida) {
  for (const [nombre, fn] of Object.entries(ACCIONES)) { try { partida.definirAccion('policia' + nombre, fn); } catch { /* ya estaban */ } }
}
