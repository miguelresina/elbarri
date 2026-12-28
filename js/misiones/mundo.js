// Lo que el motor de misiones pide al juego 3D: personajes, piezas, vehículos, vigilantes con cono
// de visión, perseguidores, la baliza del objetivo, la ruta del minimapa y las cinemáticas.
// El motor (motor.js) solo conoce esta interfaz; las pruebas de node usan otra de mentira.
import * as THREE from '../../vendor/three.module.js';
import { Vehiculo } from '../vehiculos.js';
import { crearProp, crearMuneco, crearPerro, crearBaliza, puntoCliente, MODELOS } from './props.js';
import { FIJOS, punto as puntoDe, rumbo as rumboDe } from './lugares.js';
import { evaluar } from './motor.js';
import { dealing, guion } from './dealing.js';
import { partida } from '../guardado/estado.js';

const $ = id => document.getElementById(id);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const DURO = new Set(['asfalto', 'adoquin']);

/** Grafo de las vías del mapa, con los cruces sin nodo común enlazados (a menos de 10 m). */
function crearGrafo(mapa) {
  const nodos = new Map();
  const nodo = p => { const k = p[0] + ',' + p[1]; let n = nodos.get(k); if (!n) nodos.set(k, n = { x: p[0], y: p[1], sal: [] }); return n; };
  const unir = (a, b) => { const l = Math.hypot(a.x - b.x, a.y - b.y); a.sal.push({ n: b, l }); b.sal.push({ n: a, l }); };
  for (const v of mapa.datos.roads) for (let i = 1; i < v.pts.length; i++) { const a = nodo(v.pts[i - 1]), b = nodo(v.pts[i]); if (a !== b) unir(a, b); }
  const R = 10, rej = new Map(), kc = (x, y) => Math.floor(x / R) + ':' + Math.floor(y / R);
  const lista = [...nodos.values()];
  for (const n of lista) { const k = kc(n.x, n.y); if (!rej.has(k)) rej.set(k, []); rej.get(k).push(n); }
  const vecinos = (x, y) => { const r = []; for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) r.push(...(rej.get(kc(x + dx * R, y + dy * R)) || [])); return r; };
  for (const n of lista) for (const o of vecinos(n.x, n.y)) {
    if (o === n || o.x < n.x || (o.x === n.x && o.y <= n.y)) continue;
    if (Math.hypot(o.x - n.x, o.y - n.y) < R && !n.sal.some(s => s.n === o)) unir(n, o);
  }
  const cerca = (x, y) => {
    let m = null, d = Infinity;
    for (let radio = 1; radio <= 40 && !m; radio *= 3) {
      for (let dx = -radio; dx <= radio; dx++) for (let dy = -radio; dy <= radio; dy++) for (const n of rej.get(kc(x + dx * R, y + dy * R)) || []) { const q = Math.hypot(n.x - x, n.y - y); if (q < d) { d = q; m = n; } }
    }
    return m;
  };
  /** Camino más corto por las vías entre dos puntos: lista de { x, y }, o null si no lo hay. */
  return function ruta(a, b, evitar = null) {
    // `evitar`: puntos (la ronda de un vigilante) cerca de los cuales pasar cuesta seis veces más: la ruta los rodea si puede.
    const caro = new Map(), peso = n => { if (!evitar?.length) return 1; let c = caro.get(n); if (c === undefined) { c = evitar.some(p => Math.hypot(p.x - n.x, p.y - n.y) < 32) ? 6 : 1; caro.set(n, c); } return c; };
    const ini = cerca(a.x, a.y), fin = cerca(b.x, b.y);
    if (!ini || !fin) return null;
    // Dijkstra con montículo binario (con lista simple, una ruta larga costaba decenas de milisegundos).
    const coste = new Map([[ini, 0]]), previo = new Map(), cerrados = new Set(), cola = [[0, ini]];
    const subir = k => { while (k > 0) { const p = (k - 1) >> 1; if (cola[p][0] <= cola[k][0]) break; [cola[p], cola[k]] = [cola[k], cola[p]]; k = p; } };
    const bajar = k => { for (;;) { const a = 2 * k + 1, b = a + 1; let m = k; if (a < cola.length && cola[a][0] < cola[m][0]) m = a; if (b < cola.length && cola[b][0] < cola[m][0]) m = b; if (m === k) break; [cola[m], cola[k]] = [cola[k], cola[m]]; k = m; } };
    while (cola.length) {
      const [c0, u] = cola[0], ult = cola.pop();
      if (cola.length) { cola[0] = ult; bajar(0); }
      if (cerrados.has(u) || c0 > (coste.get(u) ?? Infinity)) continue;
      cerrados.add(u);
      if (u === fin) break;
      for (const s of u.sal) { const c = c0 + s.l * peso(s.n); if (c < (coste.get(s.n) ?? Infinity)) { coste.set(s.n, c); previo.set(s.n, u); cola.push([c, s.n]); subir(cola.length - 1); } }
    }
    if (ini !== fin && !previo.has(fin)) return null;
    const r = [{ x: b.x, y: b.y }];
    for (let u = fin; u; u = previo.get(u)) r.unshift({ x: u.x, y: u.y });
    r.unshift({ x: a.x, y: a.y });
    return r;
  };
}

/** Recorre una polilínea: posición y rumbo a la distancia s. */
function enCamino(pts, s) {
  for (let i = 1; i < pts.length; i++) {
    const l = dist(pts[i - 1], pts[i]);
    if (s <= l || i === pts.length - 1) {
      const k = l ? Math.min(1, s / l) : 0;
      return { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * k, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * k, rumbo: Math.atan2(pts[i].y - pts[i - 1].y, pts[i].x - pts[i - 1].x) };
    }
    s -= l;
  }
  return { ...pts[0], rumbo: 0 };
}
const largo = pts => pts.reduce((t, p, i) => t + (i ? dist(pts[i - 1], p) : 0), 0);
const giro = (de, a, max) => { const d = Math.atan2(Math.sin(a - de), Math.cos(a - de)); return de + Math.max(-max, Math.min(max, d)); };

export function crearMundo(juego) {
  const { mapa, escena, jugador } = juego;
  const actores = new Map(), props = new Map(), vehiculos = new Map(), vigilantes = new Map(), perseguidores = new Map(), extras = new Map();
  const baliza = crearBaliza();
  escena.add(baliza);
  const ajenos = new WeakSet();   // vehículos que conduce el guion (patrullas, scooters que persiguen): el jugador no se sube
  let marca = null, rutaMini = null, tRuta = 0, salto = null, oculto = false, frenando = false, t = 0;
  // Dedicatoria de la pantalla de FIN: una o dos líneas de prototipo/dedicatoria.txt (las que empiezan por # no cuentan).
  let dedicatoria = [];
  fetch('dedicatoria.txt', { cache: 'no-store' }).then(r => (r.ok ? r.text() : '')).then(t => { dedicatoria = t.split(/\r?\n/).map(x => x.trim()).filter(x => x && !x.startsWith('#')).slice(0, 2).map(x => x.slice(0, 120)); }).catch(() => {});
  let grafo = null;
  const ruta = (a, b, evitar) => (grafo ||= crearGrafo(mapa))(a, b, evitar);
  const sup = (x, y) => window.__fisica?.sup?.(x, y) ?? 'asfalto';
  const alto = (x, y) => mapa.alturaEn(x, y);

  const posJugador = () => { const c = juego.conduce; return c ? { x: c.x, y: c.y } : { x: jugador.x, y: jugador.y }; };
  const idDe = v => (v ? (v.id?.startsWith('mision:') ? v.id.slice(7) : v.tipo) : null);

  // ---------- Personajes ----------
  function figuraDe(def) {
    const como = def.como;
    if (como === 'perro') return Promise.resolve(crearPerro());
    const generico = () => crearMuneco(juego.mundo.material, def);
    // Kcho aún no tiene láminas: muñeco, sin pedir un recortable que no existe.
    // `figura` pide un recortable concreto para un anónimo (los seis vecinos: vecina-mayor, vecino-mayor, vecina, obrero, chica, chico).
    if ((!def.figura && ['chaval', 'vecino', 'vecina', 'cliente', 'kcho'].includes(como)) || !juego.planos) return Promise.resolve(generico());
    return juego.planos.crear(def.figura || como).then(f => { if (def.icono) f.grupo.add(puntoCliente()); return f; }).catch(() => generico());
  }
  function colocarActor(a) {
    a.grupo.position.set(a.x, alto(a.x, a.y) + 0.05, -a.y);
    a.grupo.rotation.y = a.rumbo;
  }
  function actor(id, def) {
    quitarActor(id);
    const a = { id, x: def.en.x, y: def.en.y, rumbo: def.rumbo || 0, grupo: new THREE.Group(), f: null, anda: null, pose: def.pose || 'reposo' };
    [a.x, a.y] = mapa.puntoLibre(a.x, a.y, 0.4);
    a.grupo.visible = !oculto;
    escena.add(a.grupo);
    colocarActor(a);
    actores.set(id, a);
    figuraDe({ ...def, como: def.como || id }).then(f => {
      if (actores.get(id) !== a) return;
      a.f = f; a.grupo.add(f.grupo); f.poner(a.pose);
    });
    if (def.anda) a.anda = { pts: [{ x: a.x, y: a.y }, ...def.anda.ruta], s: 0, v: def.anda.v || 1.4 };
    return a;
  }
  function quitarActor(id) {
    const a = actores.get(id);
    if (!a) return;
    escena.remove(a.grupo);
    actores.delete(id);
    quitarVigilante(id); perseguidores.delete(id);
  }

  // ---------- Piezas ----------
  function prop(id, def, fijo = false) {
    quitarProp(id);
    const malla = crearProp(def.modelo, def.variante);
    const p = { id, x: def.en.x, y: def.en.y, rumbo: def.rumbo || 0, malla, fijo, choca: MODELOS[def.modelo]?.choca || null, salta: !!MODELOS[def.modelo]?.salta };
    malla.position.set(p.x, alto(p.x, p.y) + (def.alto || 0), -p.y);
    malla.rotation.y = p.rumbo;
    malla.visible = !oculto;
    escena.add(malla);
    props.set(id, p);
    // Lo fijo y grande (las masías) frena también al vehículo del jugador: ver «sólidos» en paso().
    if (fijo && def.modelo === 'masia' && p.choca) p.solido = true;
    return p;
  }
  function quitarProp(id) {
    const p = props.get(id);
    if (!p) return;
    escena.remove(p.malla);
    props.delete(id);
  }
  /** Punto en coordenadas de una pieza (x delante, y a la izquierda). */
  const aLocal = (p, x, y) => { const c = Math.cos(p.rumbo), s = Math.sin(p.rumbo), dx = x - p.x, dy = y - p.y; return [c * dx + s * dy, -s * dx + c * dy]; };
  const aMapa = (p, u, v) => { const c = Math.cos(p.rumbo), s = Math.sin(p.rumbo); return [p.x + c * u - s * v, p.y + s * u + c * v]; };

  // ---------- Vehículos ----------
  function vehiculo(id, def, fijo = false) {
    let e = vehiculos.get(id);
    if (!e) {
      if (!def.modelo) return null;
      const v = new Vehiculo(escena, juego.mundo.material, mapa, def.modelo, def.color || '#888888', def.en.x, def.en.y, def.rumbo || 0);
      v.id = 'mision:' + id;
      if (window.__fisica?.anadir) window.__fisica.anadir(v); else juego.vehiculos.push(v);
      if (!juego.vehiculos.includes(v)) juego.vehiculos.push(v);
      e = { v, fijo };
      vehiculos.set(id, e);
      moverVehiculo(v, def.en.x, def.en.y, def.rumbo || 0);
      v.malla.visible = !oculto;
    } else if (def.mover) {
      if (juego.conduce === e.v) juego.accion();
      moverVehiculo(e.v, def.en.x, def.en.y, def.rumbo || 0);
    }
    if (fijo) e.fijo = true;
    return e.v;
  }
  function moverVehiculo(v, x, y, rumbo) {
    v.x = x; v.y = y; v.rumbo = rumbo; v.v = 0;
    v.colocar();
  }
  function quitarVehiculo(id) {
    const e = vehiculos.get(id);
    if (!e) return;
    if (juego.conduce === e.v) juego.accion();
    const i = juego.vehiculos.indexOf(e.v);
    if (i >= 0) juego.vehiculos.splice(i, 1);
    escena.remove(e.v.malla);
    if (e.v.remolque) escena.remove(e.v.remolque);
    vehiculos.delete(id);
    quitarVigilante(id); perseguidores.delete(id);
  }

  /** Posición y forma de mover al que vigila o persigue: un actor o un vehículo de la misión. */
  function cuerpo(id, objeto) {
    if (objeto === 'vehiculo') {
      const v = vehiculos.get(id)?.v;
      return v && { get x() { return v.x; }, get y() { return v.y; }, get rumbo() { return v.rumbo; }, mover(x, y, r) { moverVehiculo(v, x, y, r); } };
    }
    const a = actores.get(id);
    return a && { get x() { return a.x; }, get y() { return a.y; }, get rumbo() { return a.rumbo; }, mover(x, y, r, vel) { a.x = x; a.y = y; a.rumbo = r; a.f?.segunVelocidad(vel); colocarActor(a); } };
  }
  const aLaVista = (a, b) => {
    const d = dist(a, b), n = Math.ceil(d / 2.5);
    for (let i = 1; i < n; i++) if (mapa.edificioEn(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n)) return false;
    return true;
  };

  // ---------- Vigilantes: ronda y cono de visión ----------
  function vigilante(id, def) {
    const objeto = def.objeto || 'actor';
    let pts = def.ronda.map(p => ({ x: p.x, y: p.y }));
    if (objeto === 'vehiculo') {
      // En coche, por las calles: se une cada punto con el siguiente por el camino más corto.
      const todo = [];
      for (let i = 1; i < pts.length; i++) { const tramo = ruta(pts[i - 1], pts[i]) || [pts[i - 1], pts[i]]; todo.push(...(i > 1 ? tramo.slice(1) : tramo)); }
      pts = todo;
    }
    if (objeto === 'vehiculo' && vehiculos.get(id)) { const v = vehiculos.get(id).v; ajenos.add(v); v.sinSubir = true; }
    vigilantes.set(id, { id, objeto, pts, largo: largo(pts), s: 0, dir: 1, v: def.v || 2, alcance: def.alcance || 25, angulo: (def.angulo || 70) * Math.PI / 180,
      unaVez: !!def.unaVez, visto: false, fin: false, tVisto: 0, ciego: 0 });
  }
  function quitarVigilante(id) { vigilantes.delete(id); }

  // ---------- Perseguidores ----------
  function perseguidor(id, def) {
    const objeto = def.objeto || 'actor', c = cuerpo(id, objeto), j = posJugador();
    quitarVigilante(id);
    if (objeto === 'vehiculo' && vehiculos.get(id)) { const v = vehiculos.get(id).v; ajenos.add(v); v.sinSubir = true; }
    if (c && def.aparece && dist(c, j) > 90) {
      // Sale por donde diga la misión; si eso queda muy lejos, a 75 m del jugador en esa dirección.
      let p = def.aparece;
      const d = dist(p, j);
      const lejos = def.distancia || 75;
      if (d > lejos + 10) { const [x, y] = mapa.puntoLibre(j.x + (p.x - j.x) / d * lejos, j.y + (p.y - j.y) / d * lejos, 1.5); p = { x, y }; }
      c.mover(p.x, p.y, Math.atan2(j.y - p.y, j.x - p.x), 0);
    }
    perseguidores.set(id, { id, objeto, v: def.v || 5, vel: 0, radio: def.radio || 2, perder: { distancia: 110, lejos: 45, segundos: 6, ...(def.perder || {}) },
      rastro: [], atrapado: false, perdido: false, tLejos: 0, coche: objeto === 'vehiculo', retraso: def.retraso ?? 1.5 });   // siempre un respiro al empezar
  }

  // ---------- Lo que está siempre (masías, la bici de Trejo, la firma) ----------
  let firmaFijos = '';
  function fijos(estado) {
    const c = { vars: {}, cronos: {}, estado };
    const pos = estado.vehiculos?.posiciones || {};
    const firma = FIJOS.props.map(f => +evaluar(f.si, c)).join('') + '|' + FIJOS.vehiculos.map(f => +evaluar(f.si, c)).join('');
    if (firma === firmaFijos) return;
    firmaFijos = firma;
    for (const f of FIJOS.props) {
      const debe = evaluar(f.si, c), hay = props.get(f.id);
      if (debe && !hay) { const d = puntoDe(f.en); prop(f.id, { ...f, en: d, rumbo: rumboDe(f.rumbo || 0, f.en) }, true); }
      else if (!debe && hay?.fijo) quitarProp(f.id);
    }
    for (const f of FIJOS.vehiculos) {
      const debe = evaluar(f.si, c), hay = vehiculos.get(f.id);
      if (debe && !hay) {
        const g = pos['mision:' + f.id], d = g && Number.isFinite(g.x) && g.tipo === f.modelo ? g : puntoDe(f.en);
        vehiculo(f.id, { ...f, en: { x: d.x, y: d.y }, rumbo: g ? g.rumbo : rumboDe(f.rumbo || 0, f.en) }, true);
      } else if (debe && hay) hay.fijo = true;
      else if (!debe && hay?.fijo) quitarVehiculo(f.id);
    }
  }

  // ---------- Cada fotograma ----------
  function paso(dt, bloqueado) {
    t += dt;
    // Si «Subir» ha cogido un vehículo del guion (el coche patrulla), el jugador se baja en el acto.
    if (juego.conduce && ajenos.has(juego.conduce)) juego.accion();
    const j = posJugador();
    // Con un bocadillo o un minijuego en pantalla, el personaje se queda quieto.
    if (bloqueado) {
      juego.controles.teclas?.clear();
      if (juego.conduce && window.__fisica) { window.__fisica.forzada = { giro: 0, gas: 0, freno: 1, mano: 1 }; frenando = true; }
    } else if (frenando) { if (window.__fisica) window.__fisica.forzada = null; frenando = false; }

    for (const a of actores.values()) {
      if (a.anda && !bloqueado) {
        a.anda.s = Math.min(largo(a.anda.pts), a.anda.s + a.anda.v * dt);
        const p = enCamino(a.anda.pts, a.anda.s);
        a.x = p.x; a.y = p.y; a.rumbo = p.rumbo;
        a.f?.segunVelocidad(a.anda.s >= largo(a.anda.pts) ? 0 : a.anda.v);
        if (a.anda.s >= largo(a.anda.pts)) a.anda = null;
        colocarActor(a);
      }
      a.f?.animar(dt);
      for (const h of a.f?.grupo.children || []) if (h.userData.gira) h.rotation.y = t * 2;
    }

    if (!bloqueado) {
      for (const v of vigilantes.values()) {
        const c = cuerpo(v.id, v.objeto);
        if (!c || v.fin) continue;
        v.s += v.v * dt * v.dir;
        if (v.s >= v.largo) { if (v.unaVez) { v.fin = true; v.s = v.largo; } else { v.dir = -1; v.s = v.largo; } }
        if (v.s <= 0) { v.dir = 1; v.s = 0; }
        const p = enCamino(v.pts, v.s), rumbo = v.dir > 0 ? p.rumbo : p.rumbo + Math.PI;
        c.mover(p.x, p.y, giro(c.rumbo, rumbo, dt * 3), v.v);
        const d = dist(c, j), a = Math.atan2(j.y - c.y, j.x - c.x), dif = Math.abs(Math.atan2(Math.sin(a - c.rumbo), Math.cos(a - c.rumbo)));
        v.ciego = Math.max(0, v.ciego - dt);
        const dentro = !v.ciego && d < v.alcance && dif < v.angulo / 2 && aLaVista(c, j);
        v.tVisto = dentro ? v.tVisto + dt : 0;
        if (v.tVisto > 0.35) v.visto = true;
      }
      for (const q of perseguidores.values()) {
        const c = cuerpo(q.id, q.objeto);
        if (!c || q.atrapado || q.perdido) continue;
        if (q.retraso > 0) { q.retraso -= dt; continue; }   // ventaja de salida
        const d = dist(c, j);
        const ult = q.rastro[q.rastro.length - 1];
        if (!ult || dist(ult, j) > 3) q.rastro.push({ x: j.x, y: j.y });
        while (q.rastro.length > 1 && dist(c, q.rastro[0]) < 3) q.rastro.shift();
        // De cerca y a la vista va derecho a por ti; si no, sigue tu rastro (no se atasca en las esquinas).
        const meta = d < 22 && aLaVista(c, j) ? j : q.rastro[0] || j;
        const s = sup(c.x, c.y), tope = q.v * (!q.coche || DURO.has(s) ? 1 : s === 'tierra' ? 0.5 : 0.3);
        q.vel += (tope - q.vel) * Math.min(1, dt * 1.5);
        const rumbo = giro(c.rumbo, Math.atan2(meta.y - c.y, meta.x - c.x), dt * (q.coche ? 2.4 : 6));
        let nx = c.x + Math.cos(rumbo) * q.vel * dt, ny = c.y + Math.sin(rumbo) * q.vel * dt;
        if (!q.coche) { const r = mapa.expulsar(nx, ny, 0.4); if (!mapa.edificioEn(r.x, r.y)) { nx = r.x; ny = r.y; } }
        c.mover(nx, ny, rumbo, q.vel);
        if (dist(c, j) < q.radio) q.atrapado = true;
        const fuera = !DURO.has(sup(j.x, j.y)) || !q.coche;
        q.tLejos = d > q.perder.lejos && fuera ? q.tLejos + dt : 0;
        if (d > q.perder.distancia || q.tLejos >= q.perder.segundos) q.perdido = true;
      }
    }

    // Salto de una tapia: medio segundo de arco.
    if (salto) {
      salto.t += dt / 0.45;
      const k = Math.min(1, salto.t);
      jugador.x = salto.de[0] + (salto.a[0] - salto.de[0]) * k; jugador.y = salto.de[1] + (salto.a[1] - salto.de[1]) * k;
      jugador.vel = 0;
      jugador.colocar();
      jugador.grupo.position.y += Math.sin(k * Math.PI) * 1.05;
      if (k >= 1) salto = null;
    } else if (!juego.conduce) {
      // Las piezas con `choca` frenan al jugador a pie.
      for (const p of props.values()) {
        if (!p.choca) continue;
        const [u, v] = aLocal(p, jugador.x, jugador.y), [cx, cy, w, h] = p.choca, r = 0.45;
        const du = Math.abs(u - cx) - w / 2 - r, dv = Math.abs(v - cy) - h / 2 - r;
        if (du >= 0 || dv >= 0) continue;
        const nu = du > dv ? cx + Math.sign(u - cx || 1) * (w / 2 + r) : u, nv = du > dv ? v : cy + Math.sign(v - cy || 1) * (h / 2 + r);
        [jugador.x, jugador.y] = aMapa(p, nu, nv);
        jugador.colocar();
      }
    }

    // Sólidos (las masías): el vehículo que conduce el jugador no las atraviesa. Se le saca por el lado más cercano,
    // sin obstáculo fijo en la física: con círculos de colisión el vehículo se quedaba clavado contra la fachada.
    const cv = juego.conduce;
    if (cv) for (const p of props.values()) {
      if (!p.solido || Math.hypot(cv.x - p.x, cv.y - p.y) > 40) continue;
      const [u, v] = aLocal(p, cv.x, cv.y), [cx, cy, w, h] = p.choca, r = (cv.t?.radio || 1) + 0.6;
      const du = Math.abs(u - cx) - w / 2 - r, dv = Math.abs(v - cy) - h / 2 - r;
      if (du >= 0 || dv >= 0) continue;
      const nu = du > dv ? cx + Math.sign(u - cx || 1) * (w / 2 + r + 0.05) : u, nv = du > dv ? v : cy + Math.sign(v - cy || 1) * (h / 2 + r + 0.05);
      const [x, y] = aMapa(p, nu, nv);
      // Solo se corrige la posición; el rumbo se respeta para poder salir marcha atrás o girando.
      cv.x = x; cv.y = y; cv.v *= 0.3; cv.colocar();
    }

    // Baliza y ruta del minimapa.
    if (marca) {
      baliza.position.set(marca.x, alto(marca.x, marca.y), -marca.y);
      const r = Math.max(1.2, Math.min(marca.radio || 2, 6));
      baliza.scale.set(r, 1, r);
      baliza.children[0].material.opacity = 0.2 + 0.08 * Math.sin(t * 3);
      tRuta -= dt;
      if (marca.ruta && tRuta <= 0) { tRuta = 2.5; rutaMini = dist(j, marca) > 40 ? ruta(j, marca, [...vigilantes.values()].filter(v => !v.fin).flatMap(v => v.pts.filter((_, i) => i % 3 === 0))) : null; }
    }
  }

  function ocultar(si) {
    oculto = si;
    for (const a of actores.values()) a.grupo.visible = !si;
    for (const p of props.values()) p.malla.visible = !si;
    baliza.visible = !si && !!marca;
  }
  addEventListener('cine:inicio', () => ocultar(true));
  addEventListener('cine:fin', () => ocultar(false));

  return {
    jugando: () => !!$('inicio')?.hidden && !juego.cine?.activa,
    jugador() { const c = juego.conduce, p = posJugador(); return { x: p.x, y: p.y, vehiculo: idDe(c), tipo: c?.tipo ?? null }; },
    ponerJugador(x, y, rumbo = 0, { vehiculo: idV } = {}) {
      if (juego.conduce) juego.accion();
      salto = null;
      const v = idV && vehiculos.get(idV)?.v;
      [x, y] = v ? [v.x, v.y] : mapa.puntoLibre(x, y, 0.55);
      jugador.x = x; jugador.y = y; jugador.rumbo = rumbo; jugador.vel = 0;
      jugador.figura?.poner(jugador.quieto, 0);
      jugador.colocar();
      Object.assign(juego.camara, { yaw: rumbo, pitch: 0.3, reposo: 10, g: undefined, pitchReal: undefined });
      juego.mundo.actualizar(x, y);
      window.__carga?.prepararZona?.(x, y)?.catch?.(() => {});
      if (v) { juego.accion(); juego.camara.yaw = v.rumbo; }
    },
    libre(p) { const [x, y] = mapa.puntoLibre(p.x, p.y, 0.6); return { x, y }; },
    mirar(x, y) { const p = posJugador(); juego.camara.yaw = Math.atan2(y - p.y, x - p.x); juego.camara.reposo = 0; },
    saltar(idProp) {
      const p = props.get(idProp);
      if (!p || juego.conduce) return;
      const [u, v] = aLocal(p, jugador.x, jugador.y), lado = u >= 0 ? -1 : 1;
      salto = { t: 0, de: [jugador.x, jugador.y], a: aMapa(p, lado * 1.7, v) };
    },
    /** Id de la pieza saltable que el jugador tiene delante (a pie), o null. */
    saltable() {
      if (juego.conduce || salto) return null;
      for (const p of props.values()) {
        if (!p.salta) continue;
        const [u, v] = aLocal(p, jugador.x, jugador.y), [cx, cy, w, h] = p.choca;
        if (Math.abs(u - cx) < w / 2 + 2.6 && Math.abs(v - cy) < h / 2 - 0.2) return p.id;
      }
      return null;
    },
    actor, quitarActor,
    actorPos(id) { const a = actores.get(id); return a ? { x: a.x, y: a.y } : null; },
    prop, quitarProp,
    vehiculo, quitarVehiculo,
    vehiculoPos(id) { const v = vehiculos.get(id)?.v; return v ? { x: v.x, y: v.y } : null; },
    vigilante, quitarVigilante,
    /** Tras volver a un punto de control: cada vigilante salta al punto de su ronda más lejano del jugador, alejándose, y no ve durante 4 s. */
    alejarVigilantes() {
      const j = posJugador();
      for (const v of vigilantes.values()) {
        const c = cuerpo(v.id, v.objeto);
        if (!c || v.fin) continue;
        let mejor = 0, md = -1;
        for (let s = 0; s <= v.largo; s += Math.max(2, v.largo / 24)) { const p = enCamino(v.pts, s), d = dist(p, j); if (d > md) { md = d; mejor = s; } }
        v.s = mejor; v.visto = false; v.tVisto = 0; v.ciego = 4;
        // Sigue en el sentido que le aleja.
        const a = enCamino(v.pts, Math.min(v.largo, mejor + 2)), b = enCamino(v.pts, Math.max(0, mejor - 2));
        v.dir = dist(a, j) >= dist(b, j) ? 1 : -1;
        const p = enCamino(v.pts, mejor);
        c.mover(p.x, p.y, v.dir > 0 ? p.rumbo : p.rumbo + Math.PI, 0);
      }
    },
    /** Punto de la vía (calzada) más cercana, para dejar un vehículo donde pueda arrancar. */
    enVia(p) { const v = mapa.viaCercana(p.x, p.y, s => !['path', 'footway', 'steps'].includes(s.kind), 60); return v ? { x: v.x, y: v.y } : p; },
    visto: id => !!vigilantes.get(id)?.visto,
    finRonda: id => !vigilantes.has(id) || !!vigilantes.get(id).fin,
    perseguidor,
    quitarPerseguidor(id) { perseguidores.delete(id); const a = actores.get(id); a?.f?.segunVelocidad(0); },
    atrapado: id => !!perseguidores.get(id)?.atrapado,
    perdido: id => !!perseguidores.get(id)?.perdido,
    marca(d) { marca = d; baliza.visible = !!d && !oculto; if (!d) rutaMini = null; else tRuta = 0; },
    marcaExtra(id, d) { if (d) extras.set(id, d); else extras.delete(id); },
    /** Quita lo que la misión en curso había puesto. Lo fijo (lugares.js) se queda. */
    limpiar() {
      for (const id of [...actores.keys()]) quitarActor(id);
      for (const [id, p] of [...props]) if (!p.fijo) quitarProp(id);
      for (const [id, e] of [...vehiculos]) if (!e.fijo) quitarVehiculo(id);
      vigilantes.clear(); perseguidores.clear(); extras.clear();
      salto = null;
      if (frenando && window.__fisica) { window.__fisica.forzada = null; frenando = false; }
    },
    fijos,
    paso,
    cine({ id, n }) {
      const h = { hecho: false, existe: false };
      const lista = juego.cine?.lista?.() || [];
      const fila = lista.find(x => x.id === id) || lista.find(x => n != null && x.n === n);
      if (!fila?.lista) { h.hecho = true; return h; }
      const r = juego.cine.reproducir(fila.id);
      if (!r) { h.hecho = true; return h; }
      h.existe = true;
      Promise.resolve(r).then(x => { if (!x) h.existe = false; h.hecho = true; }, e => { console.error('Misiones: la cinemática ha fallado', e); h.existe = false; h.hecho = true; });
      return h;
    },
    /** Escucha un evento de window mientras dure la misión; devuelve la función para dejar de oír. */
    alEvento(evento, fn) { const o = e => fn(e.detail); addEventListener(evento, o); return () => removeEventListener(evento, o); },
    alFallar() { dealing().cerrarHojas(); for (const ms of [0, 250, 700]) setTimeout(() => dealing().cerrarHojas(), ms); },   // la hoja de «te han pillado» se abre después del evento
    /** Pelea con js/combate/ (window.__combate). Devuelve { hecho, resultado: { ganada, caido, huida, cancelada, sinCombate } }. */
    pelea({ id, control, rivales }) {
      const h = { hecho: false, resultado: null }, c = window.__combate;
      if (!c?.pelea) { h.hecho = true; h.resultado = { ganada: true, sinCombate: true }; return h; }
      if (juego.conduce) juego.accion();   // montado no se puede pegar: la pelea empieza a pie
      Promise.resolve(c.pelea(rivales.map(r => ({ ...r, x: r.en.x, y: r.en.y })), { id, control: control ? [control.x, control.y] : undefined, alCaer: 'mision' }))
        .then(r => { h.resultado = r || { cancelada: true }; h.hecho = true; }, e => { console.error('Misiones: la pelea ha fallado', e); h.resultado = { ganada: true, sinCombate: true }; h.hecho = true; });
      return h;
    },
    cortarPelea() { try { if (window.__combate?.activa) window.__combate.terminar(); } catch { /* nada */ } },
    enGuion: () => guion.n > 0,
    cineVista: id => !!juego.cine?.vistas?.().includes(id),
    dealingBloquear(si) { dealing().bloquear(si); },
    dealingDar(lote) { dealing().dar(partida, lote); },
    escuchar(evento) { const h = { hecho: false, datos: null }; addEventListener(evento, e => { h.hecho = true; h.datos = e.detail; }, { once: true }); return h; },
    dedicatoria: () => dedicatoria,
    guardarDecision() { try { juego.guardado?.gestor?.guardarAntesDeDecision?.(); } catch (e) { console.warn('Misiones: no se pudo crear la ranura previa a la decisión', e); } },
    guardar() { if (juego.guardado?.guardarYa) juego.guardado.guardarYa(); else dispatchEvent(new CustomEvent('partida:guardar')); },
    ruta,
    /** Lo llama el minimapa (hud.js) dentro de su recorte circular. px por metro = k; centro en n/2. */
    pintarMini(g, { x, y, k, n }) {
      const X = px => n / 2 + (px - x) * k, Y = py => n / 2 - (py - y) * k;
      if (rutaMini && marca) {
        g.beginPath();
        rutaMini.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p.x), Y(p.y)));
        g.lineWidth = Math.max(3, n * 0.022); g.lineJoin = g.lineCap = 'round';
        g.strokeStyle = '#ffd34dcc'; g.stroke();
      }
      for (const v of vigilantes.values()) {
        const c = cuerpo(v.id, v.objeto);
        if (!c || v.fin) continue;
        g.beginPath(); g.moveTo(X(c.x), Y(c.y));
        g.arc(X(c.x), Y(c.y), v.alcance * k, -c.rumbo - v.angulo / 2, -c.rumbo + v.angulo / 2);
        g.closePath(); g.fillStyle = v.visto ? '#ff3b30aa' : '#ff3b3055'; g.fill();
        g.beginPath(); g.arc(X(c.x), Y(c.y), n * 0.028, 0, Math.PI * 2); g.fillStyle = '#1f4fd0'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#fff'; g.stroke();
      }
      for (const q of perseguidores.values()) {
        const c = cuerpo(q.id, q.objeto);
        if (!c) continue;
        g.beginPath(); g.arc(X(c.x), Y(c.y), n * 0.034, 0, Math.PI * 2); g.fillStyle = t % 0.5 < 0.25 ? '#ff3b30' : '#1f4fd0'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#fff'; g.stroke();
      }
      const senal = (p, r, color) => {
        let u = (p.x - x) * k, v = -(p.y - y) * k;
        const d = Math.hypot(u, v), max = n / 2 - r - 2;
        if (d > max) { u *= max / d; v *= max / d; }
        g.beginPath(); g.arc(n / 2 + u, n / 2 + v, r, 0, Math.PI * 2); g.fillStyle = color; g.fill(); g.lineWidth = 2; g.strokeStyle = '#1b1203'; g.stroke();
      };
      for (const d of extras.values()) senal(d, n * 0.03, '#7fe0ff');
      if (marca) senal(marca, n * 0.045, '#ffd34d');
    },
    /** Para las pruebas. */
    depurar: () => ({ actores: [...actores.keys()], props: [...props.keys()], vehiculos: [...vehiculos.keys()], vigilantes: [...vigilantes.values()].map(v => ({ id: v.id, visto: v.visto, fin: v.fin })),
      perseguidores: [...perseguidores.values()].map(q => ({ id: q.id, atrapado: q.atrapado, perdido: q.perdido })), marca, oculto }),
  };
}
