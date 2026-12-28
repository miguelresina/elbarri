// Vibración (docs/03-jugabilidad.md §15): patrones con prioridad, intensidad y grupos.
// Android: navigator.vibrate. Con mando conectado vibra el mando. iPhone en Safari no puede:
// no hace nada. Aplicación empaquetada: definir window.__vibradorNativo = { vibrar(pulsos), parar() }.

export const GRUPOS = { combate: 'Combate', conduccion: 'Conducción', avisos: 'Avisos del mundo', ritmo: 'Ritmo', interfaz: 'Interfaz' };
export const NIVELES = { apagada: 0, suave: 0.6, normal: 1, fuerte: 1.5 };

/** pulsos: [vibra ms, pausa ms, vibra ms, …]; a: fuerza 0-1; p: prioridad. */
const P = (grupo, p, a, pulsos, continuo = false) => ({ grupo, p, a, pulsos, continuo });
const rafaga = (ms) => { const r = []; for (let t = 0; t < ms;) { const v = 15 + Math.random() * 35, s = 20 + Math.random() * 90; r.push(Math.round(v), Math.round(s)); t += v + s; } return r; };
export const PATRONES = {
  disparoPropio: () => P('combate', 80, 1, [45]),
  disparoAjeno: () => P('combate', 60, 0.5, [25]),
  impacto: () => P('combate', 90, 1, [60, 50, 60]),
  petardo: () => P('combate', 55, 0.6, rafaga(400)),
  traca: () => P('combate', 65, 0.65, rafaga(2800)),
  choque: () => P('conduccion', 85, 1, [90]),
  terreno: () => P('conduccion', 5, 0.15, [12, 48, 12, 48, 12], true),
  derrape: () => P('conduccion', 20, 0.35, [70, 25, 70], true),
  latido: () => P('avisos', 30, 0.35, [30, 110, 22]),
  alarma: (n = 1) => P('avisos', 75, 0.6, Array.from({ length: Math.max(1, n) }, () => [55, 130]).flat()),
  visto: () => P('avisos', 45, 0.3, [22, 100, 22]),
  peligro: () => P('avisos', 50, 0.3, [40, 180, 40, 180, 40]),
  movil: () => P('avisos', 55, 0.6, [220, 120, 220]),
  confirmacion: () => P('interfaz', 40, 0.35, [30]),
  tiempo: () => P('ritmo', 70, 0.55, [30]),
  acierto: () => P('ritmo', 72, 0.5, [20, 40, 20]),
  fallo: () => P('ritmo', 72, 0.7, [140]),
  cruce: () => P('ritmo', 35, 0.3, [14]),
  bolillos: () => P('ritmo', 35, 0.3, Array.from({ length: 8 }, () => [14, 180]).flat()),
  espray: () => P('interfaz', 10, 0.15, [8, 22, 8, 22, 8, 22, 8], true),
};

const dur = x => x.reduce((s, v) => s + v, 0);

/** Decide qué suena en el vibrador. Solo hay un vibrador: lo nuevo corta lo anterior. */
export class Cola {
  constructor(salida, ahora = () => performance.now()) {
    this.salida = salida; this.ahora = ahora;
    this.actual = null; this.espera = null;
    this.cfg = { activa: true, nivel: 'normal', grupos: Object.fromEntries(Object.keys(GRUPOS).map(g => [g, true])), soloAvisos: false, ritmoReforzado: false, mantenerConPocaBateria: false };
    this.pocaBateria = false;
  }
  /** escala 0-1: fuerza de este caso concreto (distancia, velocidad del golpe…). */
  pedir(nombre, escala = 1, arg) {
    const c = this.cfg, pat = PATRONES[nombre]?.(arg);
    if (!pat || !c.activa || !NIVELES[c.nivel] || !c.grupos[pat.grupo] || escala <= 0.04) return false;
    if (this.pocaBateria && !c.mantenerConPocaBateria) return false;
    if (c.soloAvisos && pat.continuo) return false;
    const fuerza = NIVELES[c.nivel] * (c.ritmoReforzado && pat.grupo === 'ritmo' ? 1.6 : 1);
    // El teléfono no regula amplitud: la fuerza se traduce en duración.
    const k = fuerza * (0.4 + 0.6 * Math.min(1, escala)) * (0.6 + 0.4 * pat.a);
    const pulsos = pat.pulsos.map((v, i) => (i % 2 ? v : Math.max(8, Math.round(v * k))));
    const p = { nombre, p: pat.p, continuo: pat.continuo, pulsos, a: Math.min(1, pat.a * fuerza * escala) };
    const t = this.ahora();
    if (!this.actual || t >= this.actual.fin || p.p >= this.actual.p) { this._tocar(p); return true; }
    if (p.continuo) return false;
    if (!this.espera || p.p >= this.espera.p) this.espera = { ...p, caduca: t + 500 };
    return true;
  }
  _tocar(p) {
    this.actual = { ...p, fin: this.ahora() + dur(p.pulsos) };
    this.salida.vibrar(p.pulsos, p.a);
  }
  tick() {
    const t = this.ahora();
    if (this.actual && t < this.actual.fin) return;
    this.actual = null;
    const e = this.espera;
    this.espera = null;
    if (e && t <= e.caduca) this._tocar(e);
  }
  /** Corta un patrón continuo (o todo). */
  parar(nombre) {
    if (nombre && this.actual?.nombre !== nombre) return;
    this.actual = this.espera = null;
    this.salida.parar();
  }
}

// ── A partir de aquí, solo en el navegador ──
const CLAVE = 'carretillada.vibracion';

function crearSalida() {
  let relojes = [];
  const mandos = () => [...(navigator.getGamepads?.() || [])].filter(g => g?.vibrationActuator);
  const limpiar = () => { relojes.forEach(clearTimeout); relojes = []; };
  return {
    get medio() { return window.__vibradorNativo ? 'aplicacion' : mandos().length ? 'mando' : typeof navigator.vibrate === 'function' ? 'telefono' : 'ninguno'; },
    vibrar(pulsos, a) {
      limpiar();
      try {
        if (window.__vibradorNativo) return window.__vibradorNativo.vibrar(pulsos, a);
        const m = mandos();
        if (!m.length) return navigator.vibrate?.(pulsos);
        let t = 0;
        pulsos.forEach((ms, i) => {
          if (!(i % 2)) relojes.push(setTimeout(() => m.forEach(g => g.vibrationActuator.playEffect('dual-rumble', { duration: ms, strongMagnitude: a, weakMagnitude: Math.min(1, a + 0.2) }).catch(() => {})), t));
          t += ms;
        });
      } catch {} // sin permiso o sin soporte: el juego sigue igual
    },
    parar() {
      limpiar();
      try {
        window.__vibradorNativo?.parar();
        navigator.vibrate?.(0);
        mandos().forEach(g => g.vibrationActuator.reset?.());
      } catch {}
    },
  };
}

function engancharJuego() {
  const salida = crearSalida(), cola = new Cola(salida);
  let partida = null, salud = 100, campanas, enCine = false, espray = false, tLatido = 0, tCont = 0;

  const guardar = () => {
    try { localStorage.setItem(CLAVE, JSON.stringify(cola.cfg)); } catch {}
    if (partida && partida.estado.ajustes.vibracion !== cola.cfg.activa) partida.hacer('ajuste', { vibracion: cola.cfg.activa });
  };
  const importar = d => {
    if (!d || typeof d !== 'object') return;
    for (const k of ['activa', 'soloAvisos', 'ritmoReforzado', 'mantenerConPocaBateria']) if (typeof d[k] === 'boolean') cola.cfg[k] = d[k];
    if (d.nivel in NIVELES) cola.cfg.nivel = d.nivel;
    for (const g in GRUPOS) if (typeof d.grupos?.[g] === 'boolean') cola.cfg.grupos[g] = d.grupos[g];
  };
  try { importar(JSON.parse(localStorage.getItem(CLAVE))); } catch {}

  const on = (n, f) => addEventListener(n, e => f(e.detail || {}));
  const jugador = () => { const j = window.__juego; return j && (j.conduce || j.jugador); };
  /** 1 pegado al jugador, 0 a partir de `alcance` metros. Sin posición, 1. */
  const cerca = (d, alcance) => { const y = jugador(); return d.x == null || !y ? 1 : Math.max(0, 1 - Math.hypot(d.x - y.x, d.y - y.y) / alcance); };
  const mio = d => !d.vehiculo || d.vehiculo === window.__juego?.conduce;

  on('vehiculo:choque', d => { if (mio(d)) cola.pedir('choque', d.intensidad ?? 0.5); });
  on('vehiculo:aterrizaje', d => { if (mio(d) && d.intensidad > 0.15) cola.pedir('choque', d.intensidad * 0.6); });
  on('vehiculo:caida', d => { if (mio(d)) cola.pedir('impacto'); });
  on('combate:disparo', d => d.propio ? cola.pedir('disparoPropio') : cola.pedir('disparoAjeno', cerca(d, 80)));
  on('combate:impacto', d => cola.pedir('impacto', d.intensidad ?? 1));
  on('accion:petardo', d => cola.pedir('petardo', cerca(d, 30)));
  on('accion:traca', d => cola.pedir('traca', cerca(d, 40)));
  on('accion:bolillos', () => cola.pedir('bolillos'));
  on('accion:espray', d => {
    if (d.activo === undefined) return cola.pedir('espray');
    espray = d.activo;
    if (!espray) cola.parar('espray');
  });
  on('ritmo:tiempo', d => { if (d.fuerte !== false) cola.pedir('tiempo'); });
  on('ritmo:cruce', () => cola.pedir('cruce'));
  on('ritmo:acierto', () => cola.pedir('acierto'));
  on('ritmo:fallo', () => cola.pedir('fallo'));
  on('alarma:cambio', d => alarma(d.nivel));
  on('radiopatio:visto', () => cola.pedir('visto'));
  on('aviso:cercano', () => cola.pedir('peligro'));
  on('movil:mensaje', () => cola.pedir('movil'));
  on('juego:trato', () => cola.pedir('confirmacion'));
  on('mision:cumplida', () => cola.pedir('confirmacion'));
  on('jugador:salud', d => { salud = d.salud; });
  on('cine:inicio', () => { enCine = true; cola.parar(); });
  on('cine:fin', () => { enCine = false; cola.parar(); });
  on('cine:vibracion', d => cola.pedir(d.patron || 'impacto', d.fuerza ?? 1));
  on('cine:sonido', d => {
    if (d.accion === 'parar') return;
    const c = String(d.clave || '');
    const n = c === 'traca' ? 'traca' : c.startsWith('petardo') ? 'petardo' : c.startsWith('choque') ? 'choque' : null;
    if (n) cola.pedir(n, d.volumen ?? 1);
  });

  function alarma(n) {
    if (campanas !== undefined && n > campanas) cola.pedir('alarma', 1, n - campanas);
    campanas = n;
  }

  import('./guardado/estado.js').then(({ partida: p }) => {
    partida = p;
    p.registrar('vibracion', { exportar: () => cola.cfg, importar });
    const leer = () => { cola.cfg.activa = p.estado.ajustes.vibracion !== false; };
    leer();
    p.suscribir(({ accion, datos }) => {
      if (accion === 'ajuste' || accion === 'cargar') leer();
      if (accion === 'cargar') campanas = undefined; // sin toques al cargar
      if (accion === 'mision' && datos.estado === 'completada') cola.pedir('confirmacion');
      if (accion === 'radioPatio' && datos.delta > 0) cola.pedir('visto');
    });
  }).catch(e => console.warn('Vibración sin partida:', e.message));

  navigator.getBattery?.().then(b => {
    const mirar = () => { cola.pocaBateria = !b.charging && b.level <= 0.2; };
    b.addEventListener('levelchange', mirar); b.addEventListener('chargingchange', mirar); mirar();
  }).catch(() => {});

  document.addEventListener('visibilitychange', () => { if (document.hidden) cola.parar(); });

  // Lo continuo y lo que se deduce del estado del juego.
  let antes = performance.now();
  (function bucle(ahora) {
    requestAnimationFrame(bucle);
    const dt = Math.min(0.1, Math.max(0, ((ahora || antes) - antes) / 1000));
    antes = ahora || antes;
    cola.tick();
    const j = window.__juego;
    if (!j || document.hidden || enCine || document.getElementById('inicio')?.hidden === false) return;
    if ((tCont -= dt) > 0) return;
    tCont = 0.1;
    if (partida) { alarma(partida.estado.alarma.campanas); salud = partida.estado.jugador.salud; }
    if (salud > 0 && salud < 35 && (tLatido -= 0.1) <= 0) {
      tLatido = 0.5 + salud / 35; // más rápido cuanto peor
      cola.pedir('latido');
    }
    const v = j.conduce;
    if (espray) cola.pedir('espray');
    else if (v && v.derrapa > 0.25) cola.pedir('derrape', v.derrapa);
    else if (v && v.sup && v.sup !== 'asfalto' && Math.abs(v.v) > 3) cola.pedir('terreno', Math.min(1, Math.abs(v.v) / 15));
    else { cola.parar('derrape'); cola.parar('terreno'); }
  })();

  return {
    cola,
    get soporte() { return salida.medio; },
    pedir: (n, escala, arg) => cola.pedir(n, escala, arg),
    exportar: () => JSON.parse(JSON.stringify(cola.cfg)),
    importar: d => { importar(d); guardar(); },
    /** Dibuja los ajustes dentro de `padre`. Devuelve una función que los refresca. */
    pintar(padre) {
      const el = (tag, props, donde) => donde.appendChild(Object.assign(document.createElement(tag), props));
      const c = cola.cfg;
      el('b', { textContent: 'Vibración' }, padre);
      const aviso = el('div', {}, padre);
      const casillas = [];
      const casilla = (texto, leer, poner) => {
        const l = el('label', {}, padre), i = el('input', { type: 'checkbox' }, l);
        el('em', { textContent: texto }, l);
        i.addEventListener('change', () => { poner(i.checked); guardar(); if (!c.activa) cola.parar(); });
        casillas.push(() => (i.checked = leer()));
      };
      casilla('Activada', () => c.activa, v => (c.activa = v));
      const sel = el('select', {}, el('label', { textContent: 'Intensidad ' }, padre));
      for (const n in NIVELES) el('option', { value: n, textContent: n }, sel);
      sel.addEventListener('change', () => { c.nivel = sel.value; guardar(); cola.pedir('confirmacion'); });
      for (const g in GRUPOS) casilla(GRUPOS[g], () => c.grupos[g], v => (c.grupos[g] = v));
      casilla('Solo avisos', () => c.soloAvisos, v => (c.soloAvisos = v));
      casilla('Ritmo reforzado', () => c.ritmoReforzado, v => (c.ritmoReforzado = v));
      casilla('Mantener con poca batería', () => c.mantenerConPocaBateria, v => (c.mantenerConPocaBateria = v));
      return () => {
        sel.value = c.nivel;
        casillas.forEach(f => f());
        aviso.textContent = salida.medio === 'ninguno' ? 'Este navegador no permite vibrar.' : '';
      };
    },
  };
}

export const vibracion = typeof window === 'undefined' ? null : engancharJuego();
if (vibracion) window.__vibracion = vibracion;
