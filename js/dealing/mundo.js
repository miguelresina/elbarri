// El dealing en el mapa: lugares (proveedores, zulos, negocios), clientes en los puntos de venta,
// la patrulla a pie del casco y los controles de carretera. No decide reglas: llama a la API de index.js.
import * as THREE from '../../vendor/three.module.js';
import { modeloTorso, modeloPierna, modeloVehiculo } from '../modelos.js';
import { avanzar, posicion } from '../vida.js';
import { crearAgente, crearCochePatrulla } from '../policia/figura.js';
import { distritoEn } from '../distritos.js';
import { partida } from '../guardado/estado.js';
import * as L from './logica.js';
import { PRODUCTOS, PROVEEDORES, ZULOS, PUNTOS, NEGOCIOS, CONTROLES, CLIENTES, FIGURAS_CLIENTE, MALETEROS, SOSPECHA, BULTO_SE_NOTA } from './datos.js';

const COLOR = { proveedor: '#e8a11c', zulo: '#5fd08a', negocio: '#f4f1e6', punto: '#ff9fd0', control: '#3b6cff', cliente: '#ffe14a', patrulla: '#3b6cff' };
const VERBO = { proveedor: 'Comprar', zulo: 'Zulo', negocio: 'Blanquear', cliente: 'Trato', maletero: 'Maletero' };
const ID_DISTRITO = { 'Nucli Antic': 'D1', "L'Eixample": 'D2', "L'Estació": 'D3', 'La Nacional': 'D4', 'La Gornal': 'D9', 'Banyeres': 'D10', 'Les Vinyes': 'D7' };
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function crearMundo({ juego, api, emitir, avisar }) {
  const { mapa, escena, jugador, vehiculos, vida } = juego;
  const material = juego.mundo.material;
  const e = () => partida.estado;
  const rnd = () => api.azar();

  /** Distrito (D1…D10) de un punto del mapa, con las reglas de js/distritos.js. */
  function distritoDe(x, y) {
    const n = distritoEn(x, y, mapa.contexto(x, y));
    return ID_DISTRITO[n] || (n === 'Els Polígons' ? (x > 0 ? 'D6' : 'D5') : 'D7');
  }

  // ---------- Lugares ----------
  const lugares = [];
  const alta = (tipo, id, d, activo) => {
    const [x, y] = mapa.puntoLibre(d.x, d.y, 0.8);
    lugares.push({ tipo, id, nombre: d.nombre, x, y, color: COLOR[tipo], activo, verbo: VERBO[tipo] });
  };
  for (const [id, d] of Object.entries(PROVEEDORES)) alta('proveedor', id, d, () => L.proveedorAbierto(e(), id));
  for (const [id, d] of Object.entries(ZULOS)) alta('zulo', id, d, () => L.zuloAbierto(e(), id));
  for (const [id, d] of Object.entries(NEGOCIOS)) alta('negocio', id, d, () => L.negocioAbierto(e(), id));
  for (const [id, d] of Object.entries(PUNTOS)) alta('punto', id, d, () => true);
  const lugar = (tipo, id) => lugares.find(l => l.tipo === tipo && l.id === id);

  // Marca en el suelo de cada lugar con el que se puede tratar (los puntos de venta no llevan: se ven por sus clientes).
  const geoMarca = new THREE.CylinderGeometry(1.15, 1.15, 0.1, 20);
  for (const l of lugares) {
    if (l.tipo === 'punto') continue;
    l.malla = new THREE.Mesh(geoMarca, new THREE.MeshBasicMaterial({ color: l.color, transparent: true, opacity: 0.55, depthWrite: false }));
    l.malla.position.set(l.x, mapa.alturaEn(l.x, l.y) + 0.12, -l.y);
    l.malla.visible = false;
    escena.add(l.malla);
  }

  // ---------- Figuras de pie (clientes y patrulla) ----------
  const geos = new Map();
  const geo = (clave, fn) => { if (!geos.has(clave)) geos.set(clave, fn()); return geos.get(clave); };
  function figura(ropa, gorra, pantalon) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(geo('t' + ropa + gorra, () => modeloTorso(ropa, gorra)), material));
    for (const z of [-0.14, 0.14]) {
      const p = new THREE.Mesh(geo('p' + pantalon, () => modeloPierna(pantalon)), material);
      p.position.set(0, 0.86, z);
      g.add(p);
    }
    escena.add(g);
    return g;
  }
  const colocar = (g, x, y, rumbo) => { g.position.set(x, mapa.alturaEn(x, y) + 0.07, -y); g.rotation.y = rumbo; };
  // Los proveedores sin personaje propio (todos menos el Porró) llevan una figura de pie junto a su marca.
  for (const l of lugares) if (l.tipo === 'proveedor' && l.id !== 'porron') {
    l.figura = figura('#4a4038', '#2a2622', '#30343f');
    colocar(l.figura, l.x, l.y, -Math.PI / 2);
    l.figura.visible = false;
  }
  const ROPAS = [['#8d99a6', '#2b2f38', '#3a4252'], ['#c0553f', '#1f2a44', '#2f3b52'], ['#3f7d5a', '#d8d2c0', '#4a4f5c'], ['#d9b44a', '#3a2a20', '#39414f'], ['#6b4f8a', '#22242b', '#2c3140'], ['#e6e1d6', '#7a251f', '#4a4f5c']];

  // ---------- Vehículos y maletero ----------
  const idVeh = v => v.id ?? `v${vehiculos.indexOf(v)}`;
  const maleteroDe = v => (v && MALETEROS[v.tipo] ? { id: 'maletero:' + idVeh(v), capacidad: MALETEROS[v.tipo], nombre: 'Maletero · ' + v.t.nombre, vehiculo: v } : null);
  function vehiculoCerca() {
    if (juego.conduce) return juego.conduce;
    let mejor = null, md = 3.2;
    for (const v of vehiculos) { const d = dist(v, jugador) - v.t.radio; if (d < md) { md = d; mejor = v; } }
    return mejor;
  }
  const maleteroCerca = () => maleteroDe(vehiculoCerca());

  // ---------- Clientes ----------
  const clientes = [];
  const relojes = Object.fromEntries(Object.keys(PUNTOS).map(id => [id, 2]));
  let nGuion = 0;
  /** Pone un cliente. Sin datos elige según la demanda del punto; las misiones pueden fijarlo todo. */
  let nFigura = 0;
  /** Cambia el muñeco de bloques del cliente por el recortable de un vecino; si no carga, se queda el muñeco. */
  function vestirCliente(c, quien) {
    if (!quien || !juego.planos?.crear) return;
    juego.planos.crear(quien).then(f => {
      if (!clientes.includes(c)) return;
      for (const m of c.grupo.children) m.visible = false;
      c.grupo.add(f.grupo); c.plana = f; c.figura = quien;
    }).catch(err => console.info('Dealing: cliente sin recortable, sigue el muñeco.', err.message));
  }
  function pedirCliente({ punto = null, x, y, producto, cantidad, secreta, id, nombre, paciencia, figura: quien, guion = true } = {}) {
    const est = e(), p = PUNTOS[punto], centro = p ? lugar('punto', punto) : { x: x ?? jugador.x, y: y ?? jugador.y };
    if (!producto) {
      const abiertos = Object.keys(PRODUCTOS).filter(k => L.productoAbierto(est, k));
      const llevo = [...new Set(est.dealing.encima.map(l => l.producto))].filter(k => abiertos.includes(k));
      const lista = llevo.length && rnd() < 0.7 ? llevo : abiertos;
      const pesos = lista.map(k => p?.demanda[k] ?? 1);
      let r = rnd() * pesos.reduce((s, v) => s + v, 0);
      producto = lista.find((k, i) => (r -= pesos[i]) <= 0) || lista[0];
    }
    if (!producto) return null;
    cantidad ??= Math.max(1, Math.round((10 + rnd() * 40) / PRODUCTOS[producto].venta));
    if (!id) {
      const libres = Object.keys(CLIENTES).filter(k => !clientes.some(c => c.id === k));
      id = libres.length ? libres[Math.floor(rnd() * libres.length)] : 'cliente' + ++nGuion;
    }
    if (secreta === undefined) {
      const ventas = L.propio(est).cifras.ventas, d = p?.distrito ?? distritoDe(centro.x, centro.y);
      secreta = ventas >= 3 && rnd() < Math.min(0.4, 0.03 + est.investigacion.valor * 0.0025 + (est.radioPatio[d] || 0) * 0.001);
    }
    const a = rnd() * Math.PI * 2, r = x === undefined ? 3 + rnd() * 6 : 0;
    const [cx, cy] = mapa.puntoLibre(centro.x + Math.cos(a) * r, centro.y + Math.sin(a) * r, 0.6);
    const ropa = ROPAS[Math.floor(rnd() * ROPAS.length)];
    const c = {
      id, nombre: nombre || CLIENTES[id]?.nombre || 'Un cliente', punto, x: cx, y: cy, producto, cantidad,
      secreta: !!secreta, pista: !!secreta && rnd() < 0.65, t: paciencia ?? 70 + rnd() * 40, guion, regateo: null,
      grupo: figura(...ropa), rumbo: rnd() * 6.28,
    };
    colocar(c.grupo, cx, cy, c.rumbo);
    clientes.push(c);
    vestirCliente(c, quien ?? CLIENTES[id]?.figura ?? FIGURAS_CLIENTE[nFigura++ % FIGURAS_CLIENTE.length]);
    emitir('cliente', { estado: 'llega', id, punto, producto, cantidad, x: cx, y: cy });
    return c;
  }
  function quitarCliente(c, estado = 'se_va') {
    const i = clientes.indexOf(c);
    if (i < 0) return;
    clientes.splice(i, 1);
    escena.remove(c.grupo);
    c.el?.remove();
    emitir('cliente', { estado, id: c.id, punto: c.punto, producto: c.producto });
  }
  const quitarClientes = () => { for (const c of [...clientes]) quitarCliente(c); };

  function pasoClientes(dt, bloqueado) {
    for (const c of [...clientes]) {
      c.t -= dt;
      const d = dist(c, jugador);
      if (c.t <= 0 || d > 170 || (bloqueado && !c.guion)) { quitarCliente(c); continue; }
      // Mira al jugador cuando lo tiene cerca.
      if (d < 12) { c.rumbo = Math.atan2(jugador.y - c.y, jugador.x - c.x); c.grupo.rotation.y = c.rumbo; }
    }
    if (bloqueado) return;
    for (const id of Object.keys(PUNTOS)) {
      const l = lugar('punto', id);
      if (dist(l, jugador) > 140) { relojes[id] = Math.min(relojes[id], 3); continue; }
      relojes[id] -= dt;
      if (relojes[id] > 0) continue;
      relojes[id] = 9 + rnd() * 10;
      if (clientes.filter(c => c.punto === id).length < 2) pedirCliente({ punto: id, guion: false });
    }
  }

  // ---------- Patrulla a pie por el casco ----------
  const patrulla = { activa: false, x: 0, y: 0, rumbo: 0, v: 1.1, lado: 0.6 };
  if (vida?.nodosPie?.length) {
    let a = vida.nodosPie[0];
    for (const n of vida.nodosPie) if (Math.hypot(n.x + 60, n.y + 130) < Math.hypot(a.x + 60, a.y + 130)) a = n;
    Object.assign(patrulla, { activa: true, a, b: a.sal[0].n, s: 0, x: a.x, y: a.y, fig: crearAgente({ escena, material, planos: juego.planos }), fase: 0 });   // el municipal, de uniforme (js/policia/figura.js)
    patrulla.grupo = patrulla.fig.grupo;
  }
  let sospecha = 0, enfriar = 0, avisado = false;
  /** Bulto que se ve: lo que llevas encima; con un trato abierto, además se te ve la mano. */
  function pasoPatrulla(dt, tratando) {
    if (!patrulla.activa) return;
    if (!avanzar(patrulla, patrulla.v * dt, rnd)) [patrulla.a, patrulla.b, patrulla.s] = [patrulla.b, patrulla.a, 0];
    posicion(patrulla, patrulla.lado);
    colocar(patrulla.grupo, patrulla.x, patrulla.y, patrulla.rumbo);
    patrulla.fig.andar(patrulla.fase += patrulla.v * dt * 3, patrulla.v, dt);
    enfriar = Math.max(0, enfriar - dt);
    const bulto = L.bultoEncima(e()), d = dist(patrulla, jugador);
    const radio = bulto > BULTO_SE_NOTA ? 22 : 16;
    const ve = !juego.conduce && !enfriar && d < radio && (bulto > 0 || tratando);
    if (ve) sospecha += dt * (0.1 + 0.5 * Math.min(1, bulto / 40) + (tratando ? 0.6 : 0)) * Math.max(0.15, 1 - d / radio) * 2;
    else sospecha = Math.max(0, sospecha - dt * 0.15);
    if (sospecha > 0.5 && !avisado) { avisado = true; emitir('sospecha', { nivel: sospecha, origen: 'patrulla', x: patrulla.x, y: patrulla.y }); dispatchEvent(new Event('aviso:cercano')); }
    if (sospecha < 0.2) avisado = false;
    if (sospecha >= 1) { sospecha = 0; enfriar = 25; api.pillar('patrulla'); }
  }

  // ---------- Controles de carretera ----------
  const controles = {};
  const forzados = new Map();
  for (const [id, d] of Object.entries(CONTROLES)) {
    const g = crearCochePatrulla({ material }).grupo;   // coche patrulla con sus distintivos y un agente dentro
    g.position.set(d.x, mapa.alturaEn(d.x, d.y) + 0.05, -d.y);
    g.visible = false;
    escena.add(g);
    controles[id] = { id, ...d, grupo: g, armado: true };
  }
  function controlesActivos() {
    const est = e(), ids = Object.keys(CONTROLES), r = new Set();
    if (est.alarma.campanas >= 3) ids.forEach(i => r.add(i));
    if (est.mundo.hora >= 1320 || est.mundo.hora < 360) r.add(ids[est.mundo.dia % ids.length]);
    for (const [id, si] of forzados) si ? r.add(id) : r.delete(id);
    return r;
  }
  function pasoControles() {
    const activos = controlesActivos(), v = juego.conduce;
    for (const c of Object.values(controles)) {
      const activo = activos.has(c.id);
      c.activo = activo;
      c.grupo.visible = activo && dist(c, jugador) < 600;
      if (!activo) { c.armado = true; continue; }
      const d = v ? dist(c, v) : Infinity;
      if (d > 60) c.armado = true;
      if (!v || d > 32 || !c.armado) continue;
      c.armado = false;
      const est = e(), mal = maleteroDe(v);
      let resultado;
      if (Math.abs(v.v) > 14) {
        resultado = 'saltado';
        partida.hacer('alarma', { campanas: Math.max(est.alarma.campanas, 2) });
        partida.hacer('radioPatio', { distrito: 'D4', delta: 4 });
        avisar('Te saltas el control: suenan las campanas');
      } else if (rnd() < (est.alarma.campanas >= 3 ? 1 : SOSPECHA[v.tipo] + 0.1 * est.alarma.campanas)) {
        v.v = 0;
        const carga = L.bultoEncima(est) + (mal ? L.bulto(L.existencias(est, mal.id)) : 0);
        if (carga > 0) { resultado = 'pillado'; api.pillar('control', { distrito: 'D4', maletero: mal?.id }); }
        else { resultado = 'limpio'; avisar('Control: papeles, maletero… «Circule.»'); }
      } else { resultado = 'pasa'; avisar('Control: te hacen seña de seguir'); }
      emitir('control', { control: c.id, resultado, vehiculo: v.tipo });
    }
  }

  // ---------- Qué hay al lado ----------
  function cercano() {
    if (juego.conduce) return null;
    let mejor = null, md = 3.2;
    for (const c of clientes) { const d = dist(c, jugador); if (d < md) { md = d; mejor = { tipo: 'cliente', id: c.id, verbo: VERBO.cliente, cliente: c, nombre: c.nombre, x: c.x, y: c.y }; } }
    if (mejor) return mejor;
    md = 4.5;
    for (const l of lugares) {
      if (l.tipo === 'punto' || !l.activo()) continue;
      const d = dist(l, jugador);
      if (d < md) { md = d; mejor = l; }
    }
    if (mejor) return mejor;
    const m = maleteroCerca();
    return m ? { tipo: 'maletero', id: m.id, verbo: VERBO.maletero, nombre: m.nombre, maletero: m, x: m.vehiculo.x, y: m.vehiculo.y } : null;
  }

  /** Puntos para el minimapa (hud.js): lugares abiertos, clientes, patrulla y controles. */
  function marcas(x, y, zoom) {
    const r = [], cerca = zoom / 2;
    for (const l of lugares) if (l.tipo !== 'punto' && l.activo() && Math.hypot(l.x - x, l.y - y) < Math.max(cerca, 900)) r.push({ x: l.x, y: l.y, color: l.color });
    for (const c of clientes) if (Math.hypot(c.x - x, c.y - y) < cerca) r.push({ x: c.x, y: c.y, color: COLOR.cliente });
    if (patrulla.activa && Math.hypot(patrulla.x - x, patrulla.y - y) < cerca) r.push({ x: patrulla.x, y: patrulla.y, color: COLOR.patrulla });
    for (const c of Object.values(controles)) if (c.activo && Math.hypot(c.x - x, c.y - y) < Math.max(cerca, 900)) r.push({ x: c.x, y: c.y, color: COLOR.control });
    return r;
  }

  function paso(dt, { tratando = false } = {}) {
    // Con una misión en curso no salen clientes por su cuenta (los que pide la misión con pedirCliente sí se quedan).
    const bloqueado = L.propio(e()).bloqueado || !!e().misiones?.activa;
    pasoClientes(dt, bloqueado);
    pasoPatrulla(dt, tratando);
    pasoControles();
    const t = performance.now() / 1000;
    for (const l of lugares) if (l.malla) {
      l.malla.visible = l.activo() && dist(l, jugador) < 260;
      if (l.figura) l.figura.visible = l.malla.visible;
      if (l.malla.visible) l.malla.material.opacity = 0.42 + 0.18 * Math.sin(t * 3);
    }
  }

  return {
    lugares, lugar, clientes, patrulla, controles, distritoDe, maleteroDe, maleteroCerca, vehiculoCerca, cercano, marcas, paso,
    pedirCliente, quitarCliente, quitarClientes, controlesActivos,
    ponerControl: (id, si = true) => { if (si === null) forzados.delete(id); else forzados.set(id, !!si); },
    get sospecha() { return sospecha; }, set sospecha(v) { sospecha = v; },
    testigos: (radio = 10) => (vida?.peatones || []).filter(p => dist(p, jugador) < radio).length,
    COLOR,
  };
}
