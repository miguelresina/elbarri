// Peatones por el casco y coches que circulan por las carreteras (N-340, C-434 y demás vías entre pueblos), siempre
// alrededor del jugador. IA mínima.
import * as THREE from '../vendor/three.module.js';
import { modeloVehiculo, modeloTorso, modeloPierna } from './modelos.js';
import { azar } from './geo.js';
import { asentar } from './vehiculos.js';
import { loteDe } from './fisica/lote.js';

const clave = p => p[0] + ',' + p[1];

/** Vías por las que circula el tráfico. */
const CARRETERAS = ['primary', 'primary_link', 'secondary', 'secondary_link', 'tertiary', 'tertiary_link', 'unclassified'];
/** Los coches aparecen entre CERCA y LEJOS metros del jugador y se recolocan al pasar de FUERA. */
const CERCA = 200, LEJOS = 460, FUERA = 560;
/** Tramo de vía por el que va un coche (de su nodo a al b). */
const viaDe = c => c.a.sal.find(s => s.n === c.b)?.v || null;
/** Separación del eje hacia la derecha: carril ancho en la nacional, más pegado en las demás. */
const carril = c => (viaDe(c)?.kind?.startsWith('primary') ? 2.1 : 1.6);

/** Grafo de nodos a partir de polilíneas. */
function grafo(vias) {
  const nodos = new Map();
  const nodo = p => {
    let n = nodos.get(clave(p));
    if (!n) nodos.set(clave(p), n = { x: p[0], y: p[1], sal: [] });
    return n;
  };
  for (const v of vias)
    for (let i = 1; i < v.pts.length; i++) {
      const a = nodo(v.pts[i - 1]), b = nodo(v.pts[i]);
      if (a === b) continue;
      a.sal.push({ n: b, v });
      if (!v.oneway) b.sal.push({ n: a, v });
    }
  return [...nodos.values()];
}

function siguiente(actual, previo, rnd) {
  let ops = actual.sal.filter(s => s.n !== previo);
  if (!ops.length) ops = actual.sal;
  if (!ops.length) return null;
  if (!previo) return ops[0].n;
  // Preferencia por seguir recto y por las carreteras principales.
  const a = Math.atan2(actual.y - previo.y, actual.x - previo.x);
  const peso = s => Math.cos(Math.atan2(s.n.y - actual.y, s.n.x - actual.x) - a) + (s.v.ref === 'N-340' ? 0.6 : s.v.kind?.startsWith('primary') ? 0.3 : 0) + rnd() * 0.5;
  let mejor = ops[0], p = -Infinity;
  for (const s of ops) { const q = peso(s); if (q > p) { p = q; mejor = s; } }
  return mejor.n;
}

/** Avanza un viajero por el grafo. Devuelve false si llega a un fondo de saco sin salida. */
export function avanzar(e, dist, rnd) {
  for (let i = 0; i < 6 && dist > 0; i++) {
    const dx = e.b.x - e.a.x, dy = e.b.y - e.a.y, l = Math.hypot(dx, dy) || 0.01;
    if (e.s + dist < l) { e.s += dist; return true; }
    dist -= l - e.s;
    const n = siguiente(e.b, e.a, rnd);
    if (!n) return false;
    e.a = e.b; e.b = n; e.s = 0;
  }
  return true;
}

export function posicion(e, lado) {
  const dx = e.b.x - e.a.x, dy = e.b.y - e.a.y, l = Math.hypot(dx, dy) || 0.01;
  e.x = e.a.x + dx / l * e.s + dy / l * lado;
  e.y = e.a.y + dy / l * e.s - dx / l * lado;
  const r = Math.atan2(dy, dx);
  let dif = Math.atan2(Math.sin(r - e.rumbo), Math.cos(r - e.rumbo));
  e.rumbo += dif * 0.2;
}

export class Vida {
  constructor(escena, material, mapa, nPeatones = 24, nCoches = 14) {
    const rnd = this.rnd = azar(2026);
    this.mapa = mapa;
    const roads = mapa.datos.roads;

    const casco = roads.filter(v => ['pedestrian', 'living_street', 'residential', 'footway'].includes(v.kind)
      && v.pts.some(p => Math.hypot(p[0], p[1]) < 320)).map(v => ({ pts: v.pts, oneway: false }));
    this.nodosPie = grafo(casco).filter(n => n.sal.length && Math.hypot(n.x, n.y) < 300);
    this.peatones = [];
    for (let i = 0; i < nPeatones; i++) {
      const a = this.nodosPie[Math.floor(rnd() * this.nodosPie.length)];
      this.peatones.push({ a, b: a.sal[0].n, s: 0, v: 0.9 + rnd() * 0.6, lado: (rnd() - 0.5) * 2.4, rumbo: 0, fase: rnd() * 6, x: a.x, y: a.y });
    }
    this.torsos = new THREE.InstancedMesh(modeloTorso('#ffffff', '#555555', 'ropa'), material, nPeatones);
    this.cabezas = new THREE.InstancedMesh(modeloTorso('#ffffff', '#555555', 'cabeza'), material, nPeatones);
    this.piernas = new THREE.InstancedMesh(modeloPierna('#4a4f5c'), material, nPeatones * 2);
    const c = new THREE.Color();
    for (let i = 0; i < nPeatones; i++)
      this.torsos.setColorAt(i, c.setHSL(rnd(), 0.35 + rnd() * 0.3, 0.6 + rnd() * 0.2));
    for (const m of [this.torsos, this.cabezas, this.piernas]) { m.frustumCulled = false; escena.add(m); }

    // Carreteras con tráfico: la nacional y las que unen pueblos y barrios. Las calles del casco no (son estrechas
    // y van llenas de gente a pie).
    this.nodosCoche = grafo(roads.filter(v => CARRETERAS.includes(v.kind)));
    this.inicios = this.nodosCoche.filter(n => n.sal.length);
    this.coches = [];
    const colores = ['#d5d8dc', '#34495e', '#c0392b', '#f4f6f7', '#7f8c8d', '#1f618d'];
    for (let i = 0; i < nCoches; i++) {
      const coche = { rumbo: 0, v: 12 + rnd() * 6, vel: 0, x: 0, y: 0, r: 1.6, dano: 0, golpes: 0, suelto: null, dims: { largo: 3.8, radio: 0.9 } };
      // Como los de la flota: la malla lleva la posición y el lote de vehículos la dibuja.
      const { chapa, cristal } = modeloVehiculo('utilitario', colores[i % colores.length], true);
      coche.malla = new THREE.Mesh(chapa, material);
      coche.lote = loteDe(escena, material);
      coche.pieza = coche.lote.anadir(coche.malla, chapa, cristal);
      this.reaparecer(coche, 0, 32, 36);   // alrededor de la salida del jugador
      this.coches.push(coche);
    }
    loteDe(escena, material).preparar();
    this._m = new THREE.Object3D();
  }

  /**
   * Coche golpeado: deja su carril y resbala por su cuenta (lo suelta fisica/nucleo.js al chocar con él).
   * Se frena, rebota contra los muros y, pasado un rato, vuelve a salir por otro punto de la carretera.
   */
  _suelto(c, dt, jx, jy) {
    const s = c.suelto;
    s.t += dt;
    const v = Math.hypot(s.vx, s.vy);
    if (v > 0.05) {
      const k = Math.max(0, v - 6.5 * dt) / v;   // ruedas cruzadas sobre el asfalto
      s.vx *= k; s.vy *= k;
    } else s.vx = s.vy = 0;
    c.x += s.vx * dt; c.y += s.vy * dt;
    c.rumbo += s.w * dt;
    s.w *= Math.exp(-2.2 * dt);
    // Dos círculos, como los que usa el choque: no se mete en edificios ni en farolas.
    for (const d of [1.1, -1.1]) {
      const px = c.x + Math.cos(c.rumbo) * d, py = c.y + Math.sin(c.rumbo) * d;
      const r = this.mapa.expulsar(px, py, 0.95);
      if (!r.toca) continue;
      const dx = r.x - px, dy = r.y - py, l = Math.hypot(dx, dy);
      if (l < 1e-5) continue;
      c.x += dx; c.y += dy;
      const vn = (s.vx * dx + s.vy * dy) / l;
      if (vn < 0) { s.vx -= vn * dx / l * 1.2; s.vy -= vn * dy / l * 1.2; s.w *= 0.5; }
    }
    c.vel = 0;
    const lejos = Math.hypot(c.x - jx, c.y - jy);
    if ((s.t > 12 && lejos > 70) || s.t > 40 || lejos > 1300) {
      c.suelto = null; c.dano = 0; c.golpes = 0; c.abolladura = null;
      this.alReparar?.(c);
      this.reaparecer(c, 800, jx, jy);
    }
  }

  /**
   * Pone el coche en una carretera cerca del jugador (jx, jy) pero fuera de su vista inmediata: entre CERCA y LEJOS
   * metros, sin caer encima de otro coche y, dos de cada tres veces, de cara al jugador para que le pase por delante.
   * Así siempre hay varios circulando a su alrededor, esté donde esté. (`radio` se conserva por compatibilidad.)
   */
  reaparecer(coche, radio = 0, jx = 0, jy = 0) {
    const en = (min, max) => this.inicios.filter(n => { const d = Math.hypot(n.x - jx, n.y - jy); return d >= min && d <= max; });
    let cand = en(CERCA, LEJOS);
    if (!cand.length) cand = en(120, 900);
    if (!cand.length) cand = this.inicios;
    let a = null;
    for (let i = 0; i < 8; i++) {
      a = cand[Math.floor(this.rnd() * cand.length)];
      if (!this.coches.some(o => o !== coche && Math.hypot(o.x - a.x, o.y - a.y) < 30)) break;
    }
    let sal = a.sal[Math.floor(this.rnd() * a.sal.length)];
    if (this.rnd() < 0.67) for (const s of a.sal) if (Math.hypot(s.n.x - jx, s.n.y - jy) < Math.hypot(sal.n.x - jx, sal.n.y - jy)) sal = s;
    coche.a = a; coche.b = sal.n; coche.s = 0; coche.vel = coche.v * 0.8;
    coche.rumbo = Math.atan2(sal.n.y - a.y, sal.n.x - a.x);
    coche.desvio = 0; coche.rodeo = 0; coche.espera = 0; coche.enCola = 0; coche.quieto = 0;
    posicion(coche, carril(coche));
  }

  /** frente: objetos ({x,y}) ante los que los coches frenan. */
  actualizar(dt, jx, jy, frente) {
    const o = this._m;
    for (let i = 0; i < this.peatones.length; i++) {
      const p = this.peatones[i];
      // Huida (js/gente.js): corre un rato y vuelve a su paso. En el suelo no avanza por su calle.
      if (p.huye > 0 && (p.huye -= dt) <= 0) { p.v = p.v0 ?? p.v; p.huye = 0; }
      // Atracado: se queda quieto un momento y luego hace lo que toque (huir).
      if (p.quieto > 0 && (p.quieto -= dt) <= 0) { p.quieto = 0; const f = p.alSoltar; if (f) { p.alSoltar = null; f(p); } }
      const tumbado = (p._f && p._f.caido > 0) || p.quieto > 0;
      if (!tumbado && !avanzar(p, p.v * dt, this.rnd)) [p.a, p.b, p.s] = [p.b, p.a, 0];
      posicion(p, p.lado);
      const r = this.mapa.expulsar(p.x, p.y, 0.4);
      p.x = r.x; p.y = r.y;
      p.fase += p.v * dt * 3;
      const suelo = p.z = this.mapa.alturaEn(p.x, p.y) + 0.07;
      o.rotation.set(0, p.rumbo, 0); o.position.set(p.x, suelo, -p.y); o.updateMatrix();
      this.torsos.setMatrixAt(i, o.matrix);
      this.cabezas.setMatrixAt(i, o.matrix);
      for (let k = 0; k < 2; k++) {
        const z = k ? 0.14 : -0.14;
        o.rotation.set(0, p.rumbo, Math.sin(p.fase) * (k ? -0.45 : 0.45), 'YZX');
        o.position.set(p.x + Math.sin(p.rumbo) * z, suelo + 0.86, -p.y + Math.cos(p.rumbo) * z);
        o.updateMatrix();
        this.piernas.setMatrixAt(i * 2 + k, o.matrix);
      }
      o.rotation.order = 'XYZ';
    }
    this.torsos.instanceMatrix.needsUpdate = this.cabezas.instanceMatrix.needsUpdate = this.piernas.instanceMatrix.needsUpdate = true;

    let nc = -1;
    for (const c of this.coches) {
      nc++;
      if (c.suelto) {
        this._suelto(c, dt, jx, jy);
        asentar(c.malla, this.mapa, c.x, c.y, c.rumbo, 1.35, 1.5);
        c.malla.visible = Math.hypot(c.x - jx, c.y - jy) < 900;
        continue;
      }
      const cx = Math.cos(c.rumbo), cy = Math.sin(c.rumbo);
      let parar = false, alLado = false, izq = 0;
      for (const f of frente) {
        const dx = f.x - c.x, dy = f.y - c.y;
        const delante = dx * cx + dy * cy, aIzq = dy * cx - dx * cy;   // metros a la izquierda del coche
        // Corta el paso lo que está delante y en su franja (más estrecha cuando ya lo tiene al lado: en una rotonda
        // el morro gira hacia lo aparcado en el borde y con 2 m de franja no lo soltaba nunca).
        if (delante > 0 && delante < 9 && Math.abs(aIzq) < (delante < 3.5 ? 1.3 : 2)) { parar = true; izq = aIzq; }
        if (delante > -7 && delante < 13 && Math.abs(aIzq) < 5.5) alLado = true;
      }
      // Algo parado delante (un vehículo aparcado, alguien de pie): espera 2,5 s y lo rodea por el lado que le deja
      // más sitio; vuelve a su carril cuando lo deja atrás. Sin esto se quedaba ahí para siempre.
      c.espera = parar ? (c.espera || 0) + dt : 0;
      // No invade el otro carril si viene otro coche de frente a menos de 30 m: sigue esperando.
      const viene = c.espera > 2.5 && this.coches.some(f => { if (f === c || f.suelto || Math.cos(f.rumbo - c.rumbo) > -0.5) return false; const dx = f.x - c.x, dy = f.y - c.y, del = dx * cx + dy * cy; return del > -4 && del < 30 && Math.abs(dy * cx - dx * cy) < 6; });
      if (c.espera > 2.5 && !viene) c.rodeo = Math.max(-4, Math.min(5, (c.desvio || 0) + (izq > 0 ? -1 : 1) * (2.8 - Math.abs(izq))));
      else if (!alLado) c.rodeo = 0;
      c.desvio = (c.desvio || 0) + Math.max(-2.5 * dt, Math.min(2.5 * dt, (c.rodeo || 0) - (c.desvio || 0)));
      // Otro coche del tráfico: hace cola detrás del que va en su mismo sentido. Al que cruza por delante (rotondas,
      // cruces) le cede el paso solo si va antes en la lista: con ese orden fijo nunca se esperan el uno al otro.
      for (let q = 0; q < this.coches.length; q++) {
        const f = this.coches[q];
        if (f === c || f.suelto) continue;
        const dx = f.x - c.x, dy = f.y - c.y;
        const delante = dx * cx + dy * cy, lateral = Math.abs(dx * cy - dy * cx);
        // (franja de 3 m: el de delante puede estar desplazado rodeando algo; si no, el de atrás se le montaba encima)
        if (Math.cos(f.rumbo - c.rumbo) >= 0.5) { if (delante > 0 && delante < 9 && lateral < 3) { parar = true; c.enCola = (c.enCola || 0) + dt; break; } }
        else if (q < nc && f.vel > 0.5 && delante > 0 && delante < 7 && lateral < 2.5) { parar = true; break; }
      }
      if (!parar) c.enCola = 0;
      c.vel = parar ? Math.max(0, c.vel - 25 * dt) : Math.min(c.v, c.vel + 5 * dt);
      // Nunca se quedan parados para siempre ni se apilan: tras 8 s quieto (ante algo que no consigue rodear, o en
      // cola detrás de otro que tampoco avanza), el coche se va a otro tramo. Si el jugador lo tiene a menos de 45 m
      // aguanta hasta 20 s, para que no desaparezca delante de él a la primera.
      c.quieto = c.vel < 0.3 ? (c.quieto || 0) + dt : 0;
      if (c.quieto > (Math.hypot(c.x - jx, c.y - jy) < 45 ? 20 : 8)) { this.reaparecer(c, 0, jx, jy); c.quieto = 0; }
      // Velocidad según la vía: en la nacional corre; en las demás, menos.
      const tope = c.v * (c.b && c.a && viaDe(c)?.kind?.startsWith('primary') ? 1 : 0.7);
      if (c.vel > tope) c.vel = Math.max(tope, c.vel - 6 * dt);
      if (!avanzar(c, c.vel * dt, this.rnd) || Math.hypot(c.x - jx, c.y - jy) > FUERA) this.reaparecer(c, 0, jx, jy);
      posicion(c, carril(c) - (c.desvio || 0));
      asentar(c.malla, this.mapa, c.x, c.y, c.rumbo, 1.35, 1.5);
      c.malla.visible = Math.hypot(c.x - jx, c.y - jy) < 900;
    }
  }
}
