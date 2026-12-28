// Motor de misiones dirigido por datos. Formato de misión y tipos de paso: LEEME.md.
// No toca el DOM ni Three: habla con el juego a través de `mundo` (mundo.js) y de `ui` (interfaz.js),
// y con la partida a través de `partida` (guardado/estado.js). Así se prueba entero con node.
import { punto as puntoDe, rumbo as rumboDe, LUGARES } from './lugares.js';

export const VERSION_DATOS = 1;
const copiar = v => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const leer = (o, ruta) => ruta.split('.').reduce((v, k) => v?.[k], o);

// ---------------------------------------------------------------------------------------------
// Datos propios dentro de la partida (estado.sistemas.misiones), con su versión y sus migraciones.
// MIGRACIONES[n] lleva los datos de la versión n a la n+1. Nunca se borra una entrada.
// ---------------------------------------------------------------------------------------------
export const MIGRACIONES = {
  // 1: d => { …; return d; },
};
export function datosNuevos() { return { v: VERSION_DATOS, control: {}, inicio: {}, enganches: [] }; }
export function migrarDatos(d, { version = VERSION_DATOS, migraciones = MIGRACIONES } = {}) {
  if (!d || typeof d !== 'object' || !Number.isInteger(d.v) || d.v < 1 || d.v > version) return datosNuevos();
  let r = copiar(d);
  while (r.v < version) {
    const paso = migraciones[r.v];
    if (!paso) return datosNuevos();
    const v = r.v + 1;
    r = paso(r);
    r.v = v;
  }
  return { ...datosNuevos(), ...r };
}

// Lo que un punto de control devuelve a como estaba al reintentar o al retomar tras recargar.
// No incluye el estado de las misiones, los ajustes, el reloj ni las cinemáticas vistas.
export const RAMAS_FOTO = ['jugador.salud', 'jugador.dinero', 'jugador.inventario', 'jugador.tinta', 'jugador.propiedades', 'dealing',
  'historia', 'radioPatio', 'alarma', 'investigacion', 'respeto', 'control', 'coleccionables', 'sistemas.dealing'];

/**
 * Lleva a una rama de la foto el cambio que ha hecho en la partida una acción AJENA a la misión (una venta por
 * libre, un blanqueo, un robo): así, volver al punto de control no deshace lo que el jugador ganó por su cuenta.
 * foto, antes y despues son la misma rama en tres momentos; devuelve la rama de la foto con ese cambio aplicado.
 */
export function plegar(foto, antes, despues) {
  if (JSON.stringify(antes) === JSON.stringify(despues)) return foto;
  if (typeof despues === 'number' && typeof antes === 'number') return (typeof foto === 'number' ? foto : 0) + (despues - antes);
  const lotes = l => Array.isArray(l) && l.every(x => x && typeof x === 'object' && 'cantidad' in x && 'producto' in x);
  if (Array.isArray(despues) || Array.isArray(antes)) {
    const a = Array.isArray(antes) ? antes : [], d = Array.isArray(despues) ? despues : [], f = Array.isArray(foto) ? copiar(foto) : [];
    if (lotes(a) && lotes(d) && lotes(f)) {
      // Género: se suma o resta por lote (producto, calidad, origen).
      const k = x => [x.producto, x.calidad ?? 1, x.origen ?? null].join('|');
      const delta = new Map();
      for (const x of d) delta.set(k(x), { x, n: (delta.get(k(x))?.n || 0) + x.cantidad });
      for (const x of a) delta.set(k(x), { x: delta.get(k(x))?.x || x, n: (delta.get(k(x))?.n || 0) - x.cantidad });
      for (const { x, n } of delta.values()) {
        if (!n) continue;
        const i = f.findIndex(y => k(y) === k(x));
        if (i < 0) { if (n > 0) f.push({ ...copiar(x), cantidad: n }); } else { f[i].cantidad += n; if (f[i].cantidad <= 0) f.splice(i, 1); }
      }
      return f;
    }
    // Listas sueltas: entra lo nuevo y sale lo que se quitó.
    const s = x => JSON.stringify(x), enA = new Set(a.map(s)), enD = new Set(d.map(s));
    const r = f.filter(x => !(enA.has(s(x)) && !enD.has(s(x))));
    for (const x of d) if (!enA.has(s(x)) && !r.some(y => s(y) === s(x))) r.push(copiar(x));
    return r;
  }
  if (despues && typeof despues === 'object' && (antes == null || typeof antes === 'object')) {
    const f = foto && typeof foto === 'object' && !Array.isArray(foto) ? { ...foto } : {};
    for (const key of new Set([...Object.keys(antes || {}), ...Object.keys(despues)])) {
      if (!(key in despues)) { delete f[key]; continue; }
      f[key] = plegar(f[key], antes?.[key], despues[key]);
    }
    return f;
  }
  return copiar(despues);
}

/** Acciones que el motor añade a la partida (las de serie están en guardado/estado.js). */
export function definirAcciones(partida) {
  const def = (n, fn) => { try { partida.definirAccion(n, fn); } catch { /* ya definida */ } };
  def('misiones:restaurar', (e, foto) => {
    for (const ruta of RAMAS_FOTO) {
      if (!(ruta in foto)) continue;
      const claves = ruta.split('.'), ultima = claves.pop();
      const rama = claves.reduce((o, k) => o[k], e);
      if (foto[ruta] === undefined) delete rama[ultima]; else rama[ultima] = copiar(foto[ruta]);
    }
  });
  def('tinta', (e, { valor }) => { e.jugador.tinta = Math.max(0, Math.min(100, valor)); });
  def('objeto', (e, { id, delta = 1 }) => {
    const n = (e.jugador.inventario[id] || 0) + delta;
    if (n < 0) return false;
    if (n) e.jugador.inventario[id] = n; else delete e.jugador.inventario[id];
  });
  def('propiedad', (e, { id }) => { if (e.jugador.propiedades.includes(id)) return false; e.jugador.propiedades.push(id); });
  /** Cobro forzoso: se lleva hasta `max` euros, primero del dinero sucio. */
  def('cobrar', (e, { max }) => {
    const d = e.jugador.dinero, s = Math.min(d.sucio, max), l = Math.min(d.limpio, max - s);
    d.sucio -= s; d.limpio -= l;
  });
  def('deudaNave', (e, { delta }) => { e.historia.deuda.nave = Math.max(0, e.historia.deuda.nave + delta); });
  /** Apunte del capataz que solo cuenta la primera vez (no se acumula en los reintentos). */
  def('apunteNave', (e, { clave, delta }) => { if (e.historia.banderas[clave]) return false; e.historia.banderas[clave] = true; e.historia.deuda.nave += delta; });
  def('fama', (e, { delta }) => { e.jugador.fama = Math.max(0, e.jugador.fama + delta); });
  def('tema', (e, { id }) => { if (e.jugador.temas.includes(id)) return false; e.jugador.temas.push(id); });
  /** Tira el género (encima y zulos), despide a los corredores y arranca los cultivos. */
  def('cerrarNegocio', e => {
    e.dealing.encima = [];
    for (const z of Object.values(e.dealing.zulos)) if (z) z.existencias = [];
    e.dealing.corredores = {}; e.dealing.cultivos = {};
    for (const k of Object.keys(e.historia.banderas)) if (k.startsWith('cultivo.')) delete e.historia.banderas[k];
  });
  def('deudaPorron', (e, { delta }) => { e.historia.deuda.porron = Math.max(0, e.historia.deuda.porron + delta); });
  def('vencimiento', (e, { dias, cantidad }) => { e.historia.deuda.proximoVencimiento = { dia: e.mundo.dia + dias, cantidad }; });
  /** Salta el reloj hasta la próxima vez que sean las `hora` (minutos desde medianoche). */
  def('amanecer', (e, { hora = 480 }) => {
    if (e.mundo.hora >= hora) e.mundo.dia++;
    e.mundo.hora = hora;
  });
}

// ---------------------------------------------------------------------------------------------
// Condiciones:  { var: 'visto' }  { var: 'manera', es: 'ruido' }  { crono: 'mirador', menor: 40 }
//               { bandera: 'bici', es: 'trejo' }  { partida: 'jugador.dinero.sucio', min: 100 }
//               { negocio: 'cerrado' } (o 'abierto')
//               { mision: 'P1', es: 'completada' }  { no: cond }  { alguna: [cond…] }  [cond, cond] = todas
// ---------------------------------------------------------------------------------------------
/** Sin género (ni encima ni en zulos), sin corredores y sin cultivos. */
export function negocioCerrado(e) {
  const d = e?.dealing || {};
  const hay = lista => (lista || []).some(l => l.cantidad > 0);
  return !hay(d.encima) && !Object.values(d.zulos || {}).some(z => hay(z?.existencias)) && !Object.keys(d.corredores || {}).length && !Object.keys(d.cultivos || {}).length;
}

export function evaluar(cond, c) {
  if (cond == null) return true;
  if (Array.isArray(cond)) return cond.every(x => evaluar(x, c));
  if (cond.no !== undefined) return !evaluar(cond.no, c);
  if (cond.alguna) return cond.alguna.some(x => evaluar(x, c));
  if ('negocio' in cond) return (cond.negocio === 'cerrado') === negocioCerrado(c.estado);
  let v;
  if ('var' in cond) v = c.vars?.[cond.var];
  else if ('crono' in cond) v = c.cronos?.[cond.crono]?.t;
  else if ('bandera' in cond) v = c.estado?.historia?.banderas?.[cond.bandera];
  else if ('partida' in cond) v = leer(c.estado, cond.partida);
  else if ('mision' in cond) v = c.estado?.misiones?.estados?.[cond.mision]?.estado;
  else throw new Error(`Condición no reconocida: ${JSON.stringify(cond)}`);
  if ('es' in cond) return v === cond.es;
  if ('menor' in cond) return typeof v === 'number' && v < cond.menor;
  if ('mayor' in cond) return typeof v === 'number' && v > cond.mayor;
  if ('min' in cond) return typeof v === 'number' && v >= cond.min;
  if ('max' in cond) return typeof v === 'number' && v <= cond.max;
  return !!v;
}

// ---------------------------------------------------------------------------------------------
// Tipos de paso. Cada uno:  entrar(m, p, e) · paso(m, p, e, dt) · salir(m, p, e)
// entrar y paso devuelven  true (hecho), { ir_a: 'etiqueta' } (hecho y salta) o nada (sigue esperando).
// `montaje: true` = coloca cosas en el mundo; se repite en silencio al volver a un punto de control.
// ---------------------------------------------------------------------------------------------
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function interrupciones(m, p, e) {
  for (const [nombre, d] of Object.entries(p.eventos || {})) {
    // `de` puede ser una lista: con varios vigilantes, vale que te vea cualquiera.
    const alguno = fn => [].concat(d.de).some(id => fn(id));
    const pasa = nombre === 'visto' ? alguno(id => m.mundo.visto(id))
      : nombre === 'atrapado' ? alguno(id => m.mundo.atrapado(id))
      : nombre === 'tiempo' ? e.t >= d.segundos
      : nombre === 'finRonda' ? m.mundo.finRonda(d.de) : false;
    if (!pasa) continue;
    if (d.vars) Object.assign(m.vars, d.vars);
    if (d.hacer) m.hacer(d.hacer);
    if (d.fallo) { m.fallar(d.fallo, d.tras); return undefined; }
    return d.ir_a ? { ir_a: d.ir_a } : true;
  }
  return undefined;
}

/** Ir a un sitio (o a un actor o un vehículo) y, opcionalmente, pulsar el botón contextual. */
const usar = {
  campos: [],
  entrar(m, p, e) {
    e.fase = 'ir'; e.t = 0;
    m.objetivo(p.objetivo);
  },
  paso(m, p, e, dt) {
    if (e.fase === 'dialogo') return e.d.hecho ? usar.fin(m, p) : undefined;
    if (m.ui.bloqueado) return undefined;
    e.t += dt;
    const corte = interrupciones(m, p, e);
    if (corte || m.fallo) return corte;
    const j = m.mundo.jugador();
    // Con `enVehiculo`, mientras no vaya montado el destino es el propio vehículo.
    const sinMontar = p.enVehiculo && j.vehiculo !== p.enVehiculo ? m.mundo.vehiculoPos(p.enVehiculo) : null;
    // Un sitio dado por coordenadas se ajusta una vez al punto libre más próximo (el canon da puntos dentro de edificios).
    if (!e.sitio && !p.con && !p.vehiculo && !p.zona) { const q = m.punto(p.a ?? p.en); e.sitio = m.mundo.libre?.(q) ?? q; }
    const d = sinMontar || (p.con ? m.mundo.actorPos(p.con) : p.vehiculo ? m.mundo.vehiculoPos(p.vehiculo) : p.zona ? (p.marca ? m.punto(p.marca) : null) : e.sitio);
    const radio = sinMontar ? 0 : p.radio ?? (p.boton ? 2.6 : 5);
    if (d) m.destinoEn(d, radio, { boton: sinMontar ? null : p.boton, ruta: p.ruta !== false, aPie: !!p.aPie && !sinMontar });
    else m.destinoEn(null);
    if (sinMontar) { m.objetivo(p.sinVehiculo || 'Vuelve a por el vehículo'); return undefined; }
    if (p.enVehiculo) m.objetivo(p.objetivo);
    let dentro;
    if (p.vehiculo && !p.boton) dentro = j.vehiculo === p.vehiculo;                           // «subir»
    else if (p.zona) dentro = j.x >= p.zona[0] && j.y >= p.zona[1] && j.x <= p.zona[2] && j.y <= p.zona[3];
    else {
      dentro = dist(j, d) <= radio;
      // Ha llegado, pero montado: hay que bajarse.
      if (dentro && p.aPie && j.vehiculo) { dentro = false; if (!e.avisoPie) { e.avisoPie = true; m.ui.ayuda('Bájate del vehículo para seguir.', 5); } }
    }
    if (!dentro) { if (e.boton) { m.ui.boton(null); e.boton = false; } return undefined; }
    if (p.boton) {
      if (!e.boton) { m.ui.boton(p.boton); e.boton = true; }
      if (!m.ui.pulsado()) return undefined;
      m.ui.boton(null); e.boton = false;
    }
    m.destinoEn(null);
    if (p.lineas) { e.fase = 'dialogo'; e.d = m.ui.decir(m.lineas(p.lineas)); return undefined; }
    return usar.fin(m, p);
  },
  fin(m, p) {
    if (p.objeto) m.hacer([['objeto', { id: p.objeto, delta: p.tipo === 'entregar' ? -1 : 1 }]]);
    if (p.quitaProp) m.mundo.quitarProp(p.quitaProp);
    if (p.salta) m.mundo.saltar(p.salta);
    if (p.vars) Object.assign(m.vars, p.vars);
    if (p.hacer) m.hacer(p.hacer);
    return true;
  },
  salir(m, p, e) { if (e.boton) m.ui.boton(null); m.destinoEn(null); m.objetivo(null); },
};

export const TIPOS = {
  control: {
    campos: ['id', 'en'],
    entrar(m, p) { m.repitiendo = false; m.guardarControl(p); return true; },
  },
  cine: {
    campos: ['escena'],
    entrar(m, p, e) {
      // Al volver a un punto de control (recarga o reintento) no se repite una escena ya vista.
      e.h = m.repitiendo && m.mundo.cineVista?.(p.escena) ? { hecho: true, existe: true } : m.mundo.cine({ id: p.escena, n: p.n });
    },
    paso(m, p, e) {
      if (e.d) return e.d.hecho || undefined;
      if (!e.h.hecho) return undefined;
      // Cada escena deja al jugador donde le conviene a ella; `despues` lo pone donde sigue la misión.
      if (p.despues && !e.puesto) { e.puesto = true; const d = m.punto(p.despues.en); m.mundo.ponerJugador(d.x, d.y, rumboDe(p.despues.rumbo || 0, p.despues.en, m.lugares)); }
      if (e.h.existe) return true;
      // La escena aún no está escrita: queda apuntado el enganche y la misión sigue.
      m.enganchePendiente(p);
      if (!p.si_falta?.lineas) return true;
      e.d = m.ui.decir(m.lineas(p.si_falta.lineas));
      return undefined;
    },
  },
  actor: {
    montaje: true, campos: ['id', 'en'],
    entrar(m, p) {
      const base = m.def.actores?.[p.id] || {};
      m.mundo.actor(p.id, { ...base, ...p, en: m.punto(p.en), rumbo: rumboDe(p.rumbo ?? base.rumbo ?? 0, p.en, m.lugares), anda: p.anda && { ...p.anda, ruta: p.anda.ruta.map(q => m.punto(q)) } });
      return true;
    },
  },
  prop: {
    montaje: true, campos: ['id', 'modelo', 'en'],
    entrar(m, p) { m.mundo.prop(p.id, { ...p, en: m.punto(p.en), rumbo: rumboDe(p.rumbo || 0, p.en, m.lugares) }); return true; },
  },
  vehiculo: {
    montaje: true, campos: ['id', 'en'],
    entrar(m, p) { m.mundo.vehiculo(p.id, { ...p, en: m.punto(p.en), rumbo: rumboDe(p.rumbo || 0, p.en, m.lugares) }); return true; },
  },
  vigilar: {
    montaje: true, campos: ['id', 'ronda'],
    entrar(m, p) { m.mundo.vigilante(p.id, { ...p, ronda: p.ronda.map(q => m.punto(q)) }); return true; },
  },
  quitar: {
    montaje: true, campos: [],
    entrar(m, p) {
      for (const id of [].concat(p.actor ?? [], p.actores ?? [])) m.mundo.quitarActor(id);
      for (const id of [].concat(p.prop ?? [])) m.mundo.quitarProp(id);
      for (const id of [].concat(p.vehiculo ?? [])) m.mundo.quitarVehiculo(id);
      for (const id of [].concat(p.vigilante ?? [])) m.mundo.quitarVigilante(id);
      return true;
    },
  },
  decir: {
    campos: ['lineas'],
    entrar(m, p, e) { e.d = m.ui.decir(m.lineas(p.lineas), { bloquea: p.bloquea !== false }); if (p.bloquea === false) return true; },
    paso(m, p, e) { return e.d.hecho || undefined; },
  },
  ayuda: {
    campos: ['texto'],
    entrar(m, p) { m.ui.ayuda(p.texto, p.segundos ?? 7); return true; },
  },
  ir: { ...usar, campos: ['objetivo'] },
  usar: { ...usar, campos: ['objetivo', 'boton'] },
  hablar: { ...usar, campos: ['objetivo', 'con', 'lineas'], entrar(m, p, e) { p.boton ??= 'Hablar'; usar.entrar(m, p, e); } },
  recoger: { ...usar, campos: ['objetivo', 'objeto'], entrar(m, p, e) { p.boton ??= 'Coger'; usar.entrar(m, p, e); } },
  entregar: { ...usar, campos: ['objetivo', 'objeto'], entrar(m, p, e) { p.boton ??= 'Dar'; usar.entrar(m, p, e); } },
  subir: { ...usar, campos: ['objetivo', 'vehiculo'] },
  esperar: {
    campos: [],
    entrar(m, p, e) { e.t = 0; if (p.evento) e.h = m.mundo.escuchar(p.evento); if (p.objetivo) m.objetivo(p.objetivo); },
    paso(m, p, e, dt) {
      if (m.ui.bloqueado) return undefined;
      e.t += dt;
      const corte = interrupciones(m, p, e);
      if (corte || m.fallo) return corte;
      if (p.evento) return e.h.hecho || undefined;
      if (p.finRonda) return m.mundo.finRonda(p.finRonda) || undefined;
      return e.t >= (p.segundos ?? 1) || undefined;
    },
  },
  minijuego: {
    campos: ['juego'],
    entrar(m, p, e) { e.h = m.ui.minijuego(p.juego, { ...(p.datos || {}), vars: m.vars }); },
    paso(m, p, e) {
      if (!e.h.hecho) return undefined;
      if (p.resultado) m.vars[p.resultado] = e.h.resultado;
      if (e.h.vars) Object.assign(m.vars, e.h.vars);
      if (e.h.hacer) m.hacer(e.h.hacer);
      return true;
    },
  },
  elegir: {
    campos: ['pregunta', 'opciones'],
    entrar(m, p, e) {
      e.opciones = p.opciones.filter(o => m.cumple(o.si));
      e.h = m.ui.elegir({ titulo: p.titulo, pregunta: p.pregunta, quien: p.quien ? m.nombre(p.quien) : null }, e.opciones.map(o => ({ texto: o.texto, nota: o.nota })));
    },
    paso(m, p, e) {
      if (!e.h.hecho) return undefined;
      const o = e.opciones[e.h.valor] || e.opciones[0];
      if (o.vars) Object.assign(m.vars, o.vars);
      if (o.hacer) m.hacer(o.hacer);
      return o.ir_a ? { ir_a: o.ir_a } : true;
    },
  },
  efecto: {
    campos: [],
    entrar(m, p) { if (p.vars) Object.assign(m.vars, p.vars); if (p.hacer) m.hacer(p.hacer); return true; },
  },
  salto: { campos: ['a'], entrar(m, p) { return { ir_a: p.a }; } },
  /** Órdenes al sistema de dealing (hoy: bloquear o soltar los clientes espontáneos). */
  dealing: { campos: [], entrar(m, p) { if (p.bloquear !== undefined) m.mundo.dealingBloquear(!!p.bloquear); if (p.dar) m.mundo.dealingDar(p.dar); return true; } },
  huir: {
    campos: ['de', 'objetivo'],
    entrar(m, p, e) {
      e.t = 0;
      m.mundo.perseguidor(p.de, { ...p, aparece: p.aparece && m.punto(p.aparece) });
      m.hacer([['alarma', { campanas: p.campanas ?? 1 }]]);
      m.objetivo(p.objetivo);
      m.destinoEn(null);
    },
    paso(m, p, e, dt) {
      if (m.ui.bloqueado) return undefined;
      e.t += dt;
      if (m.mundo.atrapado(p.de)) {
        if (p.atrapado?.vars) Object.assign(m.vars, p.atrapado.vars);
        if (p.atrapado?.fallo) { m.fallar(p.atrapado.fallo, p.atrapado.tras); return undefined; }
        return p.atrapado?.ir_a ? { ir_a: p.atrapado.ir_a } : true;
      }
      return m.mundo.perdido(p.de) || undefined;
    },
    salir(m, p) { m.mundo.quitarPerseguidor(p.de, p.alPerder); m.hacer([['alarma', { campanas: 0 }]]); m.objetivo(null); },
  },
  /** Pelea a puños con el sistema de combate (js/combate/). Sin él, se da por ganada y se apunta el enganche. */
  pelea: {
    campos: ['rivales', 'objetivo'],
    entrar(m, p, e) {
      m.objetivo(p.objetivo);
      const c = m.def.pasos.slice(0, m.i).reverse().find(q => q.tipo === 'control');
      e.h = m.mundo.pelea({ id: m.def.id, control: c ? m.punto(c.en) : null,
        rivales: p.rivales.map(r => ({ salud: 40, dano: 10, v: 3, ...r, nombre: r.nombre || m.nombre(r.quien), en: m.punto(r.en) })) });
    },
    paso(m, p, e) {
      if (!e.h.hecho) return undefined;
      const r = e.h.resultado || {};
      if (r.sinCombate) m.emitir('mision:enganche', { id: m.def.id, combate: true });
      const rama = r.ganada ? null : r.huida ? (p.huida || p.caido) : (p.caido || { fallo: 'Te tumban. Fuera de combate.' });
      if (!rama) { if (p.vars) Object.assign(m.vars, p.vars); return true; }
      if (rama.vars) Object.assign(m.vars, rama.vars);
      if (rama.fallo) { m.fallar(rama.fallo, rama.tras); return undefined; }
      return rama.ir_a ? { ir_a: rama.ir_a } : true;
    },
    salir(m) { m.mundo.cortarPelea(); m.objetivo(null); },
  },
  viaje: {
    campos: ['a'],
    entrar(m, p, e) { e.h = m.ui.fundido(p.texto || '', p.segundos ?? 2.2); },
    paso(m, p, e) {
      if (e.h.medio && !e.movido) {
        e.movido = true;
        const d = m.punto(p.a);
        if (p.lleva) m.mundo.vehiculo(p.lleva, { en: m.punto(p.llevaA || p.a), rumbo: rumboDe(p.rumbo || 0, p.a, m.lugares), mover: true });
        m.mundo.ponerJugador(d.x, d.y, rumboDe(p.rumbo || 0, p.a, m.lugares));
        if (p.hacer) m.hacer(p.hacer);
      }
      return e.h.hecho || undefined;
    },
  },
  titulo: {
    campos: ['texto'],
    entrar(m, p, e) { e.h = m.ui.titulo(p.texto, p.sub || '', p.segundos ?? 3.5); },
    paso(m, p, e) { return e.h.hecho || undefined; },
  },
  mirar: {
    campos: ['a'],
    entrar(m, p, e) { e.t = 0; const d = m.punto(p.a); m.mundo.mirar(d.x, d.y); if (p.texto) m.ui.ayuda(p.texto, p.segundos ?? 2); },
    paso(m, p, e, dt) { e.t += dt; return e.t >= (p.segundos ?? 2) || undefined; },
  },
  fallo: { campos: ['texto'], entrar(m, p) { m.fallar(p.texto, p.tras); } },
  mensaje: {
    campos: ['texto'],
    entrar(m, p) { m.ui.mensaje({ de: m.nombre(p.de), texto: p.texto }); m.emitir('movil:mensaje', { de: p.de ?? null, texto: p.texto }); return true; },
  },
};

// ---------------------------------------------------------------------------------------------
// Validación de una misión (la usan las pruebas y, al cargar, el propio motor).
// ---------------------------------------------------------------------------------------------
export function validar(def, { lugares = LUGARES, nombres = {} } = {}) {
  const errores = [], mal = t => errores.push(`${def?.id || '?'}: ${t}`);
  if (!def || typeof def !== 'object') return ['la misión no es un objeto'];
  for (const k of ['id', 'titulo']) if (typeof def[k] !== 'string' || !def[k]) mal(`falta «${k}»`);
  if (!Array.isArray(def.pasos) || !def.pasos.length) { mal('no tiene pasos'); return errores; }
  if (!def.inicio?.en) mal('falta inicio.en');
  const etiquetas = new Set(), actores = new Set(Object.keys(def.actores || {}));
  const probar = (p, donde) => { try { puntoDe(p, lugares); } catch (e) { mal(`${donde}: ${e.message}`); } };
  if (def.inicio?.en) probar(def.inicio.en, 'inicio');
  const controles = new Set();
  def.pasos.forEach(p => {
    if (p.etiqueta) { if (etiquetas.has(p.etiqueta)) mal(`etiqueta repetida «${p.etiqueta}»`); etiquetas.add(p.etiqueta); }
    if (p.tipo === 'control') { if (controles.has(p.id)) mal(`punto de control repetido «${p.id}»`); controles.add(p.id); }
  });
  const hablantes = l => { for (const x of l || []) if (x.quien && !actores.has(x.quien) && !nombres[x.quien]) mal(`habla «${x.quien}», que no está en actores ni en NOMBRES`); else if (typeof x.texto !== 'string' || !x.texto) mal('línea sin texto'); };
  def.pasos.forEach((p, i) => {
    const donde = `paso ${i} (${p.tipo}${p.etiqueta ? ' ' + p.etiqueta : ''})`;
    const t = TIPOS[p.tipo];
    if (!t) return mal(`${donde}: tipo desconocido`);
    for (const c of t.campos) if (p[c] === undefined) mal(`${donde}: falta «${c}»`);
    for (const c of ['a', 'en', 'aparece']) if (Array.isArray(p[c]) && p.tipo !== 'salto') probar(p[c], donde);
    for (const q of p.ronda || []) probar(q, donde);
    if (p.tipo === 'pelea') for (const r of p.rivales || []) { if (!r.id || !r.quien || !r.en) mal(`${donde}: rival sin id, quien o en`); else probar(r.en, donde); }
    if (['ir', 'usar', 'recoger', 'entregar'].includes(p.tipo) && !p.a && !p.en && !p.con && !p.zona && !p.vehiculo) mal(`${donde}: no dice adónde (a, en, con, zona o vehiculo)`);
    const saltos = [p.ir_a, p.tipo === 'salto' ? p.a : null, p.atrapado?.ir_a, p.caido?.ir_a, p.huida?.ir_a, ...(p.opciones || []).map(o => o.ir_a), ...Object.values(p.eventos || {}).map(d => d.ir_a)];
    for (const s of saltos) if (s && !etiquetas.has(s)) mal(`${donde}: salta a «${s}», que no existe`);
    if (['actor'].includes(p.tipo) && !actores.has(p.id)) mal(`${donde}: actor «${p.id}» sin declarar en actores`);
    if (p.con && !actores.has(p.con)) mal(`${donde}: habla con «${p.con}», sin declarar`);
    hablantes(p.lineas); hablantes(p.si_falta?.lineas);
    if (p.tipo === 'elegir' && (!Array.isArray(p.opciones) || p.opciones.length < 2)) mal(`${donde}: hacen falta dos opciones o más`);
    try { evaluar(p.si, { vars: {}, cronos: {}, estado: {} }); } catch (e) { mal(`${donde}: ${e.message}`); }
  });
  const ids = new Set();
  for (const x of def.medallas || []) { if (!x.id || !x.texto) mal('medalla sin id o sin texto'); if (ids.has(x.id)) mal(`medalla repetida «${x.id}»`); ids.add(x.id); }
  for (const x of def.fallos || []) if (!x.evento || !x.texto) mal('fallo sin evento o sin texto');
  for (const x of def.extras || []) { if (!x.id || !x.en || !x.boton) mal('extra sin id, en o boton'); else probar(x.en, 'extra ' + x.id); }
  return errores;
}

// ---------------------------------------------------------------------------------------------
// El motor
// ---------------------------------------------------------------------------------------------
export class Motor {
  /**
   * partida: almacén de guardado/estado.js · mundo, ui: adaptadores · registro: registro.js
   * cargar(entrada) → Promise<definición> · emitir(nombre, datos): eventos hacia fuera
   */
  constructor({ partida, mundo, ui, registro, cargar, emitir = () => {}, lugares = LUGARES, nombres = {}, actividades = [] }) {
    Object.assign(this, { partida, mundo, ui, registro, cargar, emitir, lugares, nombres, actividades });
    this.actividad = null; this.botonActividad = null;
    this.datos = datosNuevos();
    this.def = null; this.i = 0; this.e = null;
    this.vars = {}; this.cronos = {}; this.montados = [];
    this.ofertas = []; this.fallo = null; this.cargando = 0; this.pendiente = null;
    this.destino = null; this.textoObjetivo = null; this.libre = {}; this.oyentes = []; this.botonExtra = this.botonSalto = null;
  }

  iniciar() {
    definirAcciones(this.partida);
    this.partida.registrar('misiones', { exportar: () => copiar(this.datos), importar: d => { this.datos = migrarDatos(d); } });
    this.partida.suscribir(({ accion, estado }) => {
      if (accion === 'cargar') this._alCargar(); else { this._plegar(accion, estado); this._pintarEstado(); }
      this.previo = estado;
    });
    this.previo = this.partida.estado;
    this._alCargar();
    return this;
  }

  _alCargar() {
    this._soltar();
    const e = this.partida.estado;
    this.datos = migrarDatos(e.sistemas?.misiones);
    this.mundo.fijos(e);
    const activa = e.misiones.activa;
    this.pendiente = activa && this.registro.porId(activa)?.archivo ? activa : null;
    if (activa && !this.pendiente) this.hacer([['mision', { id: activa, estado: 'disponible' }]]);   // misión que este código ya no tiene
    this._desbloquear();
    this._pintarEstado();
  }

  // ---------- Ayudas para los tipos de paso ----------
  punto(p) { return puntoDe(p, this.lugares); }
  cumple(cond) { return evaluar(cond, { vars: this.vars, cronos: this.cronos, estado: this.partida.estado }); }
  nombre(quien) { return quien == null ? null : this.def?.actores?.[quien]?.nombre || this.nombres[quien] || quien; }
  lineas(l) { return l.filter(x => this.cumple(x.si)).map(x => ({ ...x, nombre: this.nombre(x.quien) })); }
  hacer(lista) {
    this.propia = (this.propia || 0) + 1;     // lo que hace la misión no se pliega en la foto: se deshace al volver al control
    try {
      for (const [accion, datos] of lista) {
        try { this.partida.hacer(accion, datos); } catch (e) { console.error(`Misiones: la acción «${accion}» ha fallado`, e); }
      }
    } finally { this.propia--; }
  }
  /**
   * Con una misión en curso, cualquier acción de la partida que no venga de ella (ventas, compras y blanqueo por
   * libre, robos, el taller…) se lleva también a la foto del punto de control y a la del arranque.
   * `dealingPillado` no: que te cacheen es cosa de la misión, y volver al control lo deshace.
   */
  _plegar(accion, estado) {
    if (!this.def || this.propia || this.mundo.enGuion?.() || !this.previo || accion === 'dealingPillado' || accion === 'mision') return;
    const c = this.datos.control[this.def.id], ini = this.datos.inicio[this.def.id];
    for (const foto of new Set([c?.foto, ini].filter(Boolean))) {
      for (const r of RAMAS_FOTO) {
        const a = leer(this.previo, r), d = leer(estado, r);
        if (a !== d) foto[r] = plegar(foto[r], a, d);
      }
    }
  }
  objetivo(texto) { if (texto !== undefined) this.textoObjetivo = texto; this._pintarObjetivo(); }
  destinoEn(d, radio = 0, o = {}) { this.destino = d ? { x: d.x, y: d.y, radio, ...o } : null; this.mundo.marca(this.destino); }
  crono(nombre, activo) { const c = (this.cronos[nombre] ||= { t: 0, activo: false }); if (activo && !c.activo) c.t = 0; c.activo = activo; }
  enganchePendiente(p) {
    const clave = `cine:${p.n ?? ''}:${p.escena}`;
    if (!this.datos.enganches.includes(clave)) this.datos.enganches.push(clave);
    console.info(`Misiones: la cinemática ${p.n ? 'n.º ' + p.n + ' ' : ''}«${p.escena}» aún no está escrita; ${this.def.id} sigue sin ella.`);
    this.emitir('mision:enganche', { id: this.def.id, cine: p.escena, n: p.n ?? null });
  }

  // ---------- Registro y desbloqueo ----------
  estadoDe(id) { return this.partida.estado.misiones.estados[id]?.estado || 'bloqueada'; }
  _desbloquear() {
    for (const r of this.registro.lista) {
      if (!r.archivo) continue;
      const est = this.estadoDe(r.id);
      if (est === 'bloqueada' && r.requiere.every(q => this.estadoDe(q) === 'completada')) {
        this.hacer([['mision', { id: r.id, estado: 'disponible' }]]);
        this.emitir('mision:disponible', { id: r.id });
      }
      if (['disponible', 'fallida'].includes(this.estadoDe(r.id)) && !this.ofertas.some(d => d.id === r.id)) this._cargar(r).then(def => { if (def && this.estadoDe(r.id) !== 'completada' && !this.ofertas.some(d => d.id === r.id)) this.ofertas.push(def); });
    }
  }
  async _cargar(r) {
    this.cargando++;
    try {
      const def = await this.cargar(r);
      const errores = validar(def, { lugares: this.lugares, nombres: this.nombres });
      if (errores.length) { console.error('Misiones: definición con errores\n' + errores.join('\n')); return null; }
      return def;
    } catch (e) { console.error(`Misiones: no se pudo cargar ${r.id}`, e); return null; }
    finally { this.cargando--; }
  }

  // ---------- Ciclo de una misión ----------
  empezar(def) {
    this._soltar();
    this.ofertas = this.ofertas.filter(d => d.id !== def.id);
    this.def = def; this.i = 0; this.e = null; this.repitiendo = false;
    this.vars = {}; this.cronos = {}; this.montados = [];
    this.hacer([['mision', { id: def.id, estado: 'en_curso' }]]);
    // Punto de control implícito del arranque: si se falla antes del primero, se vuelve aquí.
    this.datos.control[def.id] = { paso: null, vars: {}, cronos: {}, montados: [], foto: this._foto() };
    this.datos.inicio[def.id] = this.datos.control[def.id].foto;   // para deshacerla entera si se abandona
    this._oir();
    this.emitir('mision:inicio', { id: def.id, titulo: def.titulo });
    this.ui.cabecera(def);
    this._pintarEstado();
  }

  guardarControl(p) {
    this.datos.control[this.def.id] = { paso: p.id, vars: copiar(this.vars), cronos: copiar(this.cronos), montados: [...this.montados], foto: this._foto() };
    this.hacer([['mision', { id: this.def.id, control: p.id }]]);
    this.emitir('mision:control', { id: this.def.id, control: p.id });
    this.mundo.guardar();
    // La ranura aparte «Antes de la última decisión» (CANON §1, detalle 18): para poder ver los otros finales.
    if (p.antesDeDecision) this.mundo.guardarDecision?.();
  }
  _foto() { const e = this.partida.estado; return Object.fromEntries(RAMAS_FOTO.map(r => [r, copiar(leer(e, r))])); }

  /** Vuelve al último punto de control de la misión `def` (reintento o partida recargada). */
  _volverAControl(def) {
    this._soltar();
    const c = this.datos.control[def.id] || { paso: null, vars: {}, cronos: {}, montados: [], foto: null };
    this.def = def; this.e = null;
    this.vars = copiar(c.vars); this.cronos = copiar(c.cronos); this.montados = [...c.montados];
    if (c.foto) this.hacer([['misiones:restaurar', c.foto]]);
    const idx = c.paso ? def.pasos.findIndex(p => p.tipo === 'control' && p.id === c.paso) : -1;
    for (const k of this.montados) { const p = def.pasos[k]; if (p && TIPOS[p.tipo]?.montaje) TIPOS[p.tipo].entrar(this, p, {}); }
    const ctrl = idx >= 0 ? def.pasos[idx] : { en: def.inicio.en, rumbo: def.inicio.rumbo };
    let d = this.punto(ctrl.en);
    // Si se vuelve montado, el vehículo se deja sobre la vía más cercana (no en un campo, donde no arranca).
    if (ctrl.vehiculo) d = this.mundo.enVia?.(d) ?? d;
    if (ctrl.vehiculo) this.mundo.vehiculo(ctrl.vehiculo, { en: d, rumbo: rumboDe(ctrl.rumbo || 0, ctrl.en, this.lugares), mover: true });
    this.mundo.ponerJugador(d.x, d.y, rumboDe(ctrl.rumbo || 0, ctrl.en, this.lugares), { vehiculo: ctrl.vehiculo });
    // Los vigilantes vuelven a empezar lejos del jugador y tardan unos segundos en ver: reintentar no es una trampa.
    this.mundo.alejarVigilantes?.();
    this.i = idx + 1;
    this.repitiendo = true;
    this._oir();
    this.ui.cabecera(def);
    this._pintarEstado();
  }

  /** `tras`: acciones que se aplican después de volver al punto de control (lo que el fallo deja para siempre). */
  fallar(texto, tras = null) {
    if (this.fallo || !this.def) return;
    this.falloTras = tras;
    const p = this.def.pasos[this.i];
    if (this.e) TIPOS[p.tipo].salir?.(this, p, this.e);
    this.e = null;
    this.destinoEn(null);
    this.ui.boton(null);
    this.emitir('mision:fallo', { id: this.def.id, texto });
    this.fallo = this.ui.fallo({ titulo: this.def.titulo, texto });
  }

  reintentar() {
    const def = this.def;
    this.fallo = null;
    if (!def) return;
    this.hacer([['mision', { id: def.id, estado: 'en_curso' }]]);   // cuenta el intento
    this._volverAControl(def);
    if (this.falloTras) {
      this.hacer(this.falloTras);
      const c = this.datos.control[def.id];
      if (c) c.foto = this._foto();
      this.falloTras = null;
    }
    this.emitir('mision:reintento', { id: def.id, control: this.datos.control[def.id]?.paso ?? null });
  }

  /** Deja la misión en curso; vuelve a estar disponible desde el principio. */
  abandonar() {
    if (!this.def) return;
    const def = this.def, foto = this.datos.inicio[def.id];
    this._soltar();
    if (foto) this.hacer([['misiones:restaurar', foto]]);
    delete this.datos.control[def.id]; delete this.datos.inicio[def.id];
    this.hacer([['mision', { id: def.id, estado: 'disponible', control: null }]]);
    this.mundo.fijos(this.partida.estado);
    this.ofertas.push(def);
    this._pintarEstado();
  }

  _completar() {
    const def = this.def;
    const medallas = (def.medallas || []).filter(x => this.cumple(x.si));
    if (def.recompensa?.hacer) this.hacer(def.recompensa.hacer);
    for (const x of medallas) this.hacer([['mision', { id: def.id, medalla: x.id }]]);
    this.hacer([['mision', { id: def.id, estado: 'completada' }]]);
    delete this.datos.control[def.id]; delete this.datos.inicio[def.id];
    this._soltar();
    this.mundo.fijos(this.partida.estado);
    this.mundo.guardar();
    this.ui.cumplida({ id: def.id, titulo: def.titulo, medallas: medallas.map(x => x.texto), todas: (def.medallas || []).length, recompensa: def.recompensa?.texto || [] });
    this.emitir('mision:cumplida', { id: def.id, medallas: medallas.map(x => x.id) });
    this.recienHecha = def.id;
    // Última misión de la campaña: rótulo de fin. Solo «Reinar» conserva el negocio (territorio.md): en los otros finales no salen clientes.
    if (!this.registro.siguiente(id => this.estadoDe(id))) {
      const f = this.partida.estado.historia.final;
      this.ui.fin({ final: { triunfar: 'Triunfar', reinar: 'Reinar', 'quemarlo-todo': 'Quemarlo todo' }[f] || null, dedicatoria: this.mundo.dedicatoria?.() || [] });
      if (f && f !== 'reinar') this.mundo.dealingBloquear(true);
      this.emitir('mision:fin-de-historia', { final: f ?? null });
    }
    this._desbloquear();
    this._pintarEstado();
  }

  /** `fallos` de la definición: eventos de otros sistemas que hacen fallar la misión mientras dura. */
  _oir() {
    for (const f of this.def.fallos || []) {
      this.oyentes.push(this.mundo.alEvento(f.evento, datos => {
        if (!this.def || this.fallo || !this.cumple(f.si)) return;
        if (f.desde && this.def.pasos.findIndex(p => p.etiqueta === f.desde || (p.tipo === 'control' && p.id === f.desde)) > this.i) return;
        this.mundo.alFallar?.();
        this.fallar(f.texto, f.tras);
      }));
    }
  }

  /** Quita del mundo y de la pantalla todo lo de la misión en curso. */
  _soltar() {
    for (const dejar of this.oyentes.splice(0)) dejar();
    if (this.def && this.e) { const p = this.def.pasos[this.i]; try { TIPOS[p.tipo].salir?.(this, p, this.e); } catch { /* nada */ } }
    this.def = null; this.e = null; this.fallo = null; this.destino = null; this.textoObjetivo = null; this.libre = {};
    this.mundo.limpiar();
    this.mundo.marca(null);
    this.ui.limpiar();
  }

  // ---------- Bucle ----------
  paso(dt) {
    if (!this.mundo.jugando()) return;
    this.mundo.paso(dt, this.ui.bloqueado);
    this.ui.paso(dt);
    if (this.fallo) { if (this.fallo.hecho) this.reintentar(); return; }
    if (this.pendiente) return this._retomar();
    if (this._actividades()) return;
    if (this.cargando && !this.def) return;
    if (!this.def) return this._libre();
    if (!this.ui.bloqueado) for (const c of Object.values(this.cronos)) if (c.activo) c.t += dt;
    this._extras();
    this._saltos();
    for (let n = 0; n < 60 && this.def && !this.fallo; n++) {
      const p = this.def.pasos[this.i];
      if (!p) { this._completar(); break; }
      let r;
      if (!this.e) {
        if (!this.cumple(p.si)) { this.i++; continue; }
        this.e = {};
        if (TIPOS[p.tipo].montaje) this.montados.push(this.i);
        this.emitir('mision:paso', { id: this.def.id, i: this.i, tipo: p.tipo, paso: p.etiqueta ?? null });
        if (p.cronoInicia) this.crono(p.cronoInicia, true);
        r = TIPOS[p.tipo].entrar(this, p, this.e);
      }
      if (r === undefined && this.e) r = TIPOS[p.tipo].paso?.(this, p, this.e, n === 0 ? dt : 0);
      if (r === undefined || r === false || this.fallo || !this.def) break;
      TIPOS[p.tipo].salir?.(this, p, this.e);
      this.e = null;
      if (p.cronoPara) this.crono(p.cronoPara, false);
      const destino = r.ir_a ?? p.ir_a;
      if (destino) {
        const k = this.def.pasos.findIndex(q => q.etiqueta === destino);
        if (k < 0) throw new Error(`Misiones: ${this.def.id} salta a «${destino}», que no existe`);
        this.i = k;
      } else this.i++;
    }
  }

  /** Interacciones opcionales de la misión (escondites, atajos…): `extras` en la definición. */
  _extras() {
    const x = this.def.extras;
    if (!x || this.ui.bloqueado) return;
    const p = this.def.pasos[this.i], j = this.mundo.jugador();
    if (this.extra?.d) {
      if (!this.extra.d.hecho) return;
      this.extra = null;
    }
    let cerca = null;
    for (const ex of x) {
      if (this.vars['extra:' + ex.id] || (ex.pasos && !ex.pasos.includes(p?.etiqueta)) || !this.cumple(ex.si)) continue;
      const d = this.punto(ex.en);
      if (ex.marca) this.mundo.marcaExtra(ex.id, d);
      if (dist(j, d) <= (ex.radio ?? 2.4) && !j.vehiculo) cerca = ex;
    }
    // Si el paso solo espera (jugador libre) y hay extras senalados, la baliza y la distancia van al más cercano.
    if (p?.tipo === 'esperar') {
      const senalados = x.filter(ex => ex.marca && !this.vars['extra:' + ex.id] && !(ex.pasos && !ex.pasos.includes(p.etiqueta)) && this.cumple(ex.si)).map(ex => this.punto(ex.en));
      const mejor = senalados.sort((a, b) => dist(j, a) - dist(j, b))[0];
      if (mejor) this.destinoEn(mejor, 4, { ruta: true }); else if (this.destino) this.destinoEn(null);
    }
    // El botón del paso manda sobre el de un extra.
    if (this.e?.boton) return;
    if (!cerca) { if (this.botonExtra) { this.ui.boton(null); this.botonExtra = null; } return; }
    if (this.botonExtra !== cerca.id) { this.ui.boton(cerca.boton); this.botonExtra = cerca.id; }
    if (!this.ui.pulsado()) return;
    this.ui.boton(null); this.botonExtra = null;
    this.vars['extra:' + cerca.id] = true;
    this.vars.extras = (this.vars.extras || 0) + 1;
    this.mundo.marcaExtra(cerca.id, null);
    if (cerca.vars) Object.assign(this.vars, cerca.vars);
    if (cerca.hacer) this.hacer(cerca.hacer);
    if (cerca.ayuda) this.ui.ayuda(cerca.ayuda, 6);
    if (cerca.lineas) this.extra = { d: this.ui.decir(this.lineas(cerca.lineas)) };
  }

  /**
   * Actividades libres (datos/actividades.js): sitios con botón, con o sin misión en curso.
   * Devuelve true mientras una está en marcha (su minijuego en pantalla): el resto espera.
   */
  _actividades() {
    const a = this.actividad;
    if (a) {
      if (!a.h.hecho) return true;
      this.actividad = null;
      this.hacer([['bandera', { clave: 'act.' + a.def.id }], ...(a.def.hacer || [])]);
      if (a.def.ayuda) this.ui.ayuda(a.def.ayuda, 7);
      this.mundo.marcaExtra('act:' + a.def.id, null);
      this.emitir('mision:actividad', { id: a.def.id });
      this.mundo.guardar();
      return false;
    }
    if (!this.actividades.length || this.ui.bloqueado) return false;
    const b = this.partida.estado.historia.banderas, j = this.mundo.jugador();
    let cerca = null;
    for (const d of this.actividades) {
      if (b['act.' + d.id] || !this.cumple(d.si)) { continue; }
      const p = (d._sitio ||= this.mundo.libre?.(this.punto(d.en)) ?? this.punto(d.en));
      this.mundo.marcaExtra('act:' + d.id, p);
      if (dist(j, p) <= (d.radio ?? 3) && !j.vehiculo) cerca = d;
    }
    // Los botones de la misión (paso, extra, salto) mandan sobre el de una actividad.
    if (this.e?.boton || this.botonExtra || this.botonSalto) { this.botonActividad = null; return false; }
    if (!cerca) { if (this.botonActividad) { this.ui.boton(null); this.botonActividad = null; } return false; }
    if (this.botonActividad !== cerca.id) { this.ui.boton(cerca.boton); this.botonActividad = cerca.id; }
    if (!this.ui.pulsado()) return false;
    this.ui.boton(null); this.botonActividad = null;
    if (cerca.minijuego) { this.actividad = { def: cerca, h: this.ui.minijuego(cerca.minijuego.juego, { ...(cerca.minijuego.datos || {}), vars: {} }) }; return true; }
    this.actividad = { def: cerca, h: { hecho: true } };
    return true;
  }

  /** Las piezas que se saltan (tapias) ofrecen «Saltar» al arrimarse, siempre que no haya otro botón en uso. */
  _saltos() {
    if (this.ui.bloqueado || this.e?.boton || this.botonExtra || this.botonActividad) { this.botonSalto = null; return; }
    const id = this.mundo.saltable?.() || null;
    if (id && this.botonSalto !== id) { this.ui.boton('Saltar'); this.botonSalto = id; }
    else if (!id && this.botonSalto) { this.ui.boton(null); this.botonSalto = null; }
    if (this.botonSalto && this.ui.pulsado()) { this.mundo.saltar(this.botonSalto); this.ui.boton(null); this.botonSalto = null; }
  }

  /** Sin misión: señala dónde empieza la siguiente y la arranca al llegar. */
  _libre() {
    const def = this.ofertas[0], l = this.libre;
    if (!def) {
      if (l.sin !== true) {
        l.sin = true;
        const sig = this.registro.siguiente(id => this.estadoDe(id));
        this.ui.cabecera(null);
        this.textoObjetivo = sig ? `Continuará: ${sig.id} · ${sig.titulo} (misión por programar)` : 'Historia terminada. El pueblo sigue ahí.';
        this._pintarObjetivo();
        this.mundo.marca(null);
      }
      return;
    }
    if (this.ui.bloqueado) return;
    const ini = def.inicio, d = this.punto(ini.en), j = this.mundo.jugador();
    // Recién terminada la anterior y encadenada: empieza sin moverse del sitio.
    if (ini.encadena && this.recienHecha && this.registro.porId(def.id).requiere.includes(this.recienHecha)) { this.recienHecha = null; return this.empezar(def); }
    if (l.id !== def.id) {
      this.libre = { id: def.id };
      this.ui.cabecera({ id: def.id, titulo: def.titulo, libre: true });
      this.textoObjetivo = ini.texto || `Ve a donde empieza «${def.titulo}»`;
      this._pintarObjetivo();
      if (ini.espera) this.mundo.actor('espera', { como: ini.espera.quien, en: this.punto(ini.espera.en), rumbo: rumboDe(ini.espera.rumbo || 0, ini.espera.en, this.lugares) });
      if (ini.transporte) {
        const t = ini.transporte;
        this.mundo.actor('transporte', { como: t.quien, en: this.punto(t.en), rumbo: rumboDe(t.rumbo || 0, t.en, this.lugares) });
      }
      return;
    }
    // Con el contacto de Yuri (I-2), si la misión empieza a más de 600 m se le puede llamar para que te lleve.
    const lejos = !ini.transporte && !ini.boton && dist(j, d) > 600 && !j.vehiculo && this.cumple({ bandera: 'contacto.yuri' });
    if (lejos && !l.viaje) {
      if (!l.boton) { this.ui.boton('Llamar a Yuri'); l.boton = true; }
      if (this.ui.pulsado()) { this.ui.boton(null); l.boton = false; this.destinoEn(null); l.viaje = this.ui.fundido('«Et porto.» En el tractor de Yuri.', 2.4); return; }
    } else if (!ini.transporte && !ini.boton && l.boton && !l.viaje) { this.ui.boton(null); l.boton = false; }
    const t = ini.transporte;
    if (l.viaje) {
      if (l.viaje.medio && !l.movido) { l.movido = true; this.mundo.ponerJugador(d.x, d.y, rumboDe(ini.rumbo || 0, ini.en, this.lugares)); }
      if (l.viaje.hecho) this.empezar(def);
      return;
    }
    // Con `inicio.boton` la misión no arranca sola al pasar por allí: hay que pulsarlo junto a quien espera.
    if (ini.boton) {
      const q = ini.espera ? this.punto(ini.espera.en) : d, cerca = dist(j, q) <= (ini.radioBoton ?? 3.4) && !j.vehiculo;
      this.destinoEn(q, 2.4, { boton: cerca ? ini.boton : null, ruta: true });
      if (cerca && !l.boton) { this.ui.boton(ini.boton); l.boton = true; }
      if (!cerca && l.boton) { this.ui.boton(null); l.boton = false; }
      if (cerca && this.ui.pulsado()) { this.ui.boton(null); return this.empezar(def); }
      return;
    }
    if (dist(j, d) <= (ini.radio ?? 6)) return this.empezar(def);
    if (t) {
      const dt = this.punto(t.en), cerca = dist(j, dt) <= 3.2 && !j.vehiculo;
      // Cerca de quien te lleva la señal es él; lejos del sitio, también.
      const aEl = dist(j, dt) < dist(j, d);
      this.destinoEn(aEl ? dt : d, aEl ? 2.4 : ini.radio ?? 6, { boton: cerca ? t.boton : null, ruta: true });
      if (cerca && !l.boton) { this.ui.boton(t.boton); l.boton = true; }
      if (!cerca && l.boton) { this.ui.boton(null); l.boton = false; }
      if (cerca && this.ui.pulsado()) { this.ui.boton(null); l.boton = false; this.destinoEn(null); l.viaje = this.ui.fundido(t.texto || '', 2.4); }
      return;
    }
    this.destinoEn(d, ini.radio ?? 6, { ruta: true });
  }

  /** Partida recargada con una misión a medias: vuelve a su último punto de control. */
  _retomar() {
    const id = this.pendiente;
    if (this.retomando) return;
    this.retomando = true;
    this._cargar(this.registro.porId(id)).then(def => {
      this.retomando = false; this.pendiente = null;
      if (!def) return this.hacer([['mision', { id, estado: 'disponible' }]]);
      this.ofertas = this.ofertas.filter(d => d.id !== id);
      this._volverAControl(def);
      const c = this.datos.control[id]?.paso;
      this.ui.ayuda(`Retomas «${def.titulo}» desde ${c ? 'el último punto de control' : 'el principio'}`, 5);
      this.emitir('mision:retomada', { id, control: c ?? null });
    });
  }

  // ---------- Pantalla ----------
  _pintarObjetivo() { this.ui.objetivo(this.textoObjetivo); }
  _pintarEstado() { this.ui.contadores(this.partida.estado); this.mundo.fijos(this.partida.estado); }

  /** Para el HUD, el móvil del juego y las pruebas. */
  estado() {
    const p = this.def?.pasos[this.i];
    return {
      activa: this.def?.id ?? null, titulo: this.def?.titulo ?? null, i: this.def ? this.i : null, tipo: p?.tipo ?? null, paso: p?.etiqueta ?? null,
      objetivo: this.textoObjetivo, destino: this.destino && { ...this.destino }, vars: { ...this.vars },
      // Vehículo que pide el paso en curso, con el id que lleva en el juego («mision:bici»), o null.
      vehiculo: p && (p.vehiculo || p.enVehiculo) && !p.boton ? 'mision:' + (p.vehiculo || p.enVehiculo) : null,
      fallo: !!this.fallo, cargando: !!this.cargando || !!this.pendiente, oferta: this.ofertas[0]?.id ?? null,
      control: this.def ? this.datos.control[this.def.id]?.paso ?? null : null, enganches: [...this.datos.enganches],
    };
  }
}
