// Núcleo: compila una escena (datos) a una línea de tiempo y la evalúa en cualquier instante.
// No toca el DOM ni el estado del juego: monta sus actores, decorados y vehículos y los retira.
import * as THREE from '../../vendor/three.module.js';
import { modeloVehiculo } from '../modelos.js';
import { crearActor } from './figuras.js';
import { crearDecorado } from './decorados.js';
import { REPARTO } from './reparto.js';
import { neutra, BASE, GESTOS, andar, mezclar } from './poses.js';

export const RAD = Math.PI / 180;
const limita = (v, a, b) => Math.max(a, Math.min(b, v));
export const suave = k => (k = limita(k, 0, 1)) * k * (3 - 2 * k);
const giroCorto = a => Math.atan2(Math.sin(a), Math.cos(a));

/**
 * Cuánto abre la boca (0-1) quien dice `linea` en el instante t. Con audio, sigue su volumen
 * (`linea.env`, 30 muestras por segundo); sin audio, una sílaba por vocal del texto.
 */
export function bocaEn(linea, t) {
  const dt = t - linea.t;
  if (dt < 0 || dt > linea.dur) return 0;
  if (linea.env) return limita((linea.env[Math.floor(dt * 30)] || 0) * 1.6, 0, 1);
  if (dt > linea.dur - 0.3) return 0;
  const silabas = (linea.texto.match(/[aeiouáéíóúàèòïü]+/gi) || []).length || 1;
  const fase = dt / (linea.dur - 0.3) * silabas;
  return 0.15 + 0.85 * Math.abs(Math.sin(Math.PI * fase));
}

/** Duración de lectura de una línea sin audio. */
export const durTexto = texto => limita(1.2 + texto.length * 0.055, 1.8, 6.5);

/**
 * Convierte los bloques en tiempos absolutos. `durVoz(n)` devuelve la duración del audio
 * de la línea n (desde 1) o undefined.
 */
/**
 * Un bloque con `si: { clave: 'valor' }` (o lista de valores) solo entra si la variante elegida
 * coincide. Las líneas se numeran contando todos los bloques, para que el número de cada audio
 * no dependa de la variante.
 */
export function entra(bloque, variantes = {}) {
  return Object.entries(bloque.si || {}).every(([k, v]) => [].concat(v).includes(variantes[k]));
}

export function compilar(escena, durVoz = () => undefined, variantes = {}) {
  const lineas = [], actores = [], planos = [], efectos = [], sonidos = [], bloques = [];
  let inicio = 0, n = 0;
  for (const b of escena.bloques) {
    if (!entra(b, variantes)) { n += (b.lineas || []).length; continue; }
    const propias = [];
    let cursor = b.margen ?? 0.4;
    for (const l of b.lineas || []) {
      n++;
      const voz = durVoz(n);
      const dur = voz !== undefined ? voz + 0.25 : l.dur ?? durTexto(l.texto);
      cursor += l.pausa ?? (propias.length ? 0.25 : 0);
      const linea = { ...l, n, t: inicio + cursor, dur, voz: voz !== undefined };
      propias.push(linea);
      lineas.push(linea);
      cursor += dur;
    }
    const dur = Math.max(b.dur || 0, cursor + (propias.length ? b.cola ?? 0.3 : 0));
    // t: segundos desde el inicio del bloque, 'l0+0.5' (línea 0 del bloque), 'fin-1'.
    const resolver = t => {
      if (t === undefined) return inicio;
      if (typeof t === 'number') return inicio + t;
      const m = /^(l(\d+)|fin)([+-][\d.]+)?$/.exec(t);
      if (!m) throw new Error(`cine: tiempo no válido «${t}» en ${escena.id}`);
      const base = m[1] === 'fin' ? inicio + dur : (propias[+m[2]] || { t: inicio + dur }).t;
      return base + (m[3] ? +m[3] : 0);
    };
    const lugar = b.lugar;
    for (const e of b.actores || []) actores.push({ lugar, ...e, t: resolver(e.t) });
    for (const p of b.planos || []) planos.push({ lugar, ...p, t: resolver(p.t) });
    for (const e of b.efectos || []) efectos.push({ ...e, t: resolver(e.t) });
    for (const s of b.sonido || []) sonidos.push({ ...s, t: resolver(s.t) });
    bloques.push({ t: inicio, dur, nombre: b.nombre || '' });
    inicio += dur;
  }
  const orden = (a, b) => a.t - b.t;
  [actores, planos, efectos, sonidos].forEach(l => l.sort(orden));
  planos.forEach((p, i) => (p.fin = planos[i + 1]?.t ?? inicio));
  return { dur: inicio, lineas, actores, planos, efectos, sonidos, bloques };
}

export class Reproduccion {
  constructor(escena, linea, juego) {
    this.escena = escena;
    this.linea = linea;
    this.juego = juego;
    this.grupo = new THREE.Group();
    this.grupo.name = 'cine';
    this.actores = new Map();
    this.vehiculos = new Map();
    this.decorados = [];
    this.camara = new THREE.PerspectiveCamera(40, 2, 0.15, 2200);
    // Cada «lugar» tiene su origen: `origen` es el principal y `lugares` los demás.
    this.lugares = new Map();
    for (const [nombre, l] of Object.entries({ origen: escena.origen, ...escena.lugares })) this.lugares.set(nombre, this._lugar(l));
  }

  _lugar({ x, y, rumbo = 0, plataforma = 0, suelo, alza = 0 }) {
    const m = this.juego.mapa, a = rumbo * RAD;
    // Suelo de escenario: plano alrededor del origen, para decorados con solera.
    let piso = null;
    if (plataforma) {
      let h = -Infinity;
      for (let dx = -plataforma; dx <= plataforma; dx += 1) for (let dy = -plataforma; dy <= plataforma; dy += 1) h = Math.max(h, m.alturaEn(x + dx, y + dy));
      piso = h + 0.02 + alza;   // `alza`: metros de más, para que las viñas de alrededor no asomen por la era
    }
    return { x, y, a, cos: Math.cos(a), sin: Math.sin(a), plataforma, piso, suelo, h0: piso ?? m.alturaEn(x, y) };
  }

  lugar(nombre) { return this.lugares.get(nombre || 'origen'); }

  /** Coordenadas locales de un lugar (u delante, v izquierda) a mapa. */
  aMapa(u, v, lugar) {
    const l = this.lugar(lugar);
    return [l.x + l.cos * u - l.sin * v, l.y + l.sin * u + l.cos * v];
  }

  suelo(x, y) {
    let h = this.juego.mapa.alturaEn(x, y);
    for (const l of this.lugares.values()) if (l.piso !== null && Math.hypot(x - l.x, y - l.y) < l.plataforma) h = Math.max(h, l.piso);
    return h;
  }

  async montar() {
    const e = this.escena;
    // Solo se montan los actores que hacen algo en esta versión (los finales tienen muchos y cada
    // recortable es una textura grande).
    const usados = new Set(this.linea.actores.map(a => a.id));
    for (const [id, def] of Object.entries(e.actores)) {
      if (!usados.has(id)) continue;
      const fig = await crearActor(def.como || id, def.aspecto, this.juego);
      fig.grupo.visible = false;
      this.grupo.add(fig.grupo);
      this.actores.set(id, { id, fig, x: 0, y: 0, z: 0, rumbo: 0, visible: false, como: def.como || id });
    }
    for (const d of e.decorados || []) {
      const mesh = crearDecorado(d.tipo, d);
      if (mesh.userData.listo) await mesh.userData.listo;
      const [x, y] = this.aMapa(d.en[0], d.en[1], d.lugar);
      mesh.position.set(x, this.suelo(x, y) + (d.alto || 0), -y);
      mesh.rotation.y = this.lugar(d.lugar).a + (d.rumbo || 0) * RAD;
      if (d.id) mesh.name = d.id;
      mesh.userData.oculto = !!d.oculto;
      this.decorados.push(mesh);
      this.grupo.add(mesh);
    }
    // Era de tierra batida bajo cada lugar con plataforma, para que nada flote sobre la pendiente.
    for (const l of this.lugares.values()) {
      if (!l.plataforma) continue;
      const era = new THREE.Mesh(new THREE.CylinderGeometry(l.plataforma, l.plataforma + 2.5, 3, 40), new THREE.MeshLambertMaterial({ color: l.suelo || '#b59c78' }));
      era.position.set(l.x, l.piso - 1.5, -l.y);
      era.receiveShadow = true;
      this.grupo.add(era);
    }
    for (const [id, d] of Object.entries(e.vehiculos || {})) {
      const mesh = new THREE.Mesh(modeloVehiculo(d.tipo, d.color), this.juego.mundo.material);
      mesh.castShadow = true;
      this.grupo.add(mesh);
      this.vehiculos.set(id, { mesh, def: d, x: 0, y: 0, rumbo: 0 });
    }
    this.juego.escena.add(this.grupo);
  }

  desmontar() {
    this.juego.escena.remove(this.grupo);
    this.grupo.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.skeleton?.dispose(); if (o.userData.lamina) { o.material.map?.dispose(); o.material.dispose(); } } });
  }

  // ---------- Estado en el instante t ----------

  /** Tiempo de actores con la cámara lenta aplicada. */
  reloj(t) {
    let r = t;
    for (const e of this.linea.efectos) if (e.tipo === 'lento' && e.t < t) r -= (Math.min(t, e.t + e.dur) - e.t) * (1 - e.factor);
    return r;
  }

  _camino(puntos, k) {
    const tramos = [];
    let total = 0;
    for (let i = 1; i < puntos.length; i++) {
      const l = Math.hypot(puntos[i][0] - puntos[i - 1][0], puntos[i][1] - puntos[i - 1][1]);
      tramos.push(l);
      total += l;
    }
    let d = total * k;
    for (let i = 0; i < tramos.length; i++) {
      if (d <= tramos[i] || i === tramos.length - 1) {
        const f = tramos[i] ? limita(d / tramos[i], 0, 1) : 1, a = puntos[i], b = puntos[i + 1];
        return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, rumbo: Math.atan2(b[1] - a[1], b[0] - a[0]), total };
      }
      d -= tramos[i];
    }
  }

  _largo(puntos) {
    let l = 0;
    for (let i = 1; i < puntos.length; i++) l += Math.hypot(puntos[i][0] - puntos[i - 1][0], puntos[i][1] - puntos[i - 1][1]);
    return l;
  }

  /** Posición en el mapa de un actor, vehículo o punto local en el instante t. */
  _punto(ref, t, lugar, prof = 0) {
    if (Array.isArray(ref)) return this.aMapa(ref[0], ref[1], lugar);
    const s = this.actores.has(ref) ? this.estado(ref, t, prof + 1) : this.estadoVehiculo(ref, t);
    return [s.x, s.y];
  }

  estadoVehiculo(id, t) {
    const d = this.vehiculos.get(id).def;
    let [x, y] = this.aMapa(d.en[0], d.en[1], d.lugar);
    let rumbo = this.lugar(d.lugar).a + (d.rumbo || 0) * RAD, v = 0;
    for (const e of this.linea.actores) {
      if (e.id !== id || e.t > t || e.hacer !== 'andar') continue;
      const pts = [[x, y], ...e.ruta.map(p => this.aMapa(p[0], p[1], e.lugar))];
      const dur = e.dur ?? this._largo(pts) / (e.v || 4);
      const k = (t - e.t) / dur, q = this._camino(pts, suave(k) * 0.3 + limita(k, 0, 1) * 0.7);
      x = q.x; y = q.y; rumbo = q.rumbo; v = k < 1 ? q.total / dur : 0;
    }
    return { x, y, rumbo, v, visible: true };
  }

  estado(id, t, prof = 0) {
    const base = this.lugar();
    const s = { x: base.x, y: base.y, z: null, rumbo: base.a, visible: false, base: 'reposo', antes: null, tBase: -9, dist: 0, v: 0, gesto: null, mochila: null, manos: {}, anda: null };
    let mirar = null, previoMirar = null;
    for (const e of this.linea.actores) {
      if (e.id !== id || e.t > t) continue;
      switch (e.hacer) {
        case 'aparecer': {
          [s.x, s.y] = this.aMapa(e.en[0], e.en[1], e.lugar);
          s.rumbo = this.lugar(e.lugar).a + (e.rumbo || 0) * RAD;
          s.visible = true; s.anda = null; s.subido = null; s.alto = e.alto || 0; mirar = previoMirar = null;
          if (e.pose) { s.base = e.pose; s.antes = null; s.tBase = -9; }
          break;
        }
        case 'ocultar': s.visible = false; break;
        case 'andar': {
          const pts = [[s.x, s.y], ...e.ruta.map(p => this.aMapa(p[0], p[1], e.lugar))];
          const total = this._largo(pts), v = e.dur ? total / e.dur : e.v || 1.3;
          const dur = total / v || 0.01, k = limita((t - e.t) / dur, 0, 1), q = this._camino(pts, k);
          s.x = q.x; s.y = q.y; s.rumbo = q.rumbo + (e.atras ? Math.PI : 0); s.dist = total * k * (e.atras ? -1 : 1);
          s.anda = { v, t0: e.t, t1: e.t + dur };
          mirar = previoMirar = null;
          break;
        }
        case 'mirar': previoMirar = mirar; mirar = e; break;
        case 'ojos': s.ojosAntes = s.ojos; s.ojos = e; break;
        case 'pose': s.antes = s.base; s.base = e.pose; s.tBase = e.t; break;
        case 'gesto': s.gesto = e; break;
        case 'figura': s.figura = e.nombre || null; break;
        case 'mochila': s.mochila = e.puesta !== false; break;
        case 'coger': s.manos[e.mano || 'der'] = e.objeto; break;
        case 'soltar': s.manos[e.mano || 'der'] = null; break;
        case 'subir': s.subido = e; break;
        case 'bajar': s.subido = null; [s.x, s.y] = this.aMapa(e.en[0], e.en[1], e.lugar); break;
      }
    }
    if (s.subido) {
      const v = this.estadoVehiculo(s.subido.a, t), [du, dv, dh] = s.subido.asiento;
      const c = Math.cos(v.rumbo), n = Math.sin(v.rumbo);
      s.x = v.x + c * du - n * dv; s.y = v.y + n * du + c * dv; s.rumbo = v.rumbo;
      s.z = this.suelo(v.x, v.y) + dh; s.anda = null; mirar = null;
    }
    // Girarse hacia lo que se mira, con una transición corta.
    if (mirar && prof < 2) {
      const hacia = (e, base) => {
        if (!e || e.a === null) return base;
        const [x, y] = this._punto(e.a, t, e.lugar, prof);
        return Math.atan2(y - s.y, x - s.x) + (e.desvio || 0) * RAD;
      };
      const desde = hacia(previoMirar, s.rumbo), meta = hacia(mirar, s.rumbo);
      s.rumbo = desde + giroCorto(meta - desde) * suave((t - mirar.t) / (mirar.dur ?? 0.45));
    }
    // Girar solo la cabeza hacia algo (sirve sentado o sin mover el cuerpo).
    if (s.ojos && prof < 2) {
      const giro = e => {
        if (!e || e.a === null) return 0;
        const [x, y] = this._punto(e.a, t, e.lugar, prof);
        return limita(giroCorto(Math.atan2(y - s.y, x - s.x) - s.rumbo), -1.25, 1.25);
      };
      const de = giro(s.ojosAntes), a = giro(s.ojos);
      s.cabezaGiro = de + (a - de) * suave((t - s.ojos.t) / 0.4);
    }
    return s;
  }

  _pose(s, id, t, linea) {
    const fase = id.length * 1.7 + id.charCodeAt(0);
    const conBase = nombre => { const p = neutra(t, fase); (BASE[nombre] || BASE.reposo)(p, t); return p; };
    let p = conBase(s.base);
    if (s.antes !== null && t - s.tBase < 0.5) p = mezclar(conBase(s.antes), p, suave((t - s.tBase) / 0.5));
    if (s.anda && t >= s.anda.t0 && t < s.anda.t1 + 0.25) {
      const q = mezclar(p, p, 0);
      andar(q, s.dist, s.anda.v);
      p = mezclar(p, q, Math.min(suave((t - s.anda.t0) / 0.25), suave((s.anda.t1 + 0.25 - t) / 0.25)));
      p.clip = q.clip;
    }
    const aplicar = (nombre, t0, dur, mano) => {
      const k = Math.min(suave((t - t0) / 0.3), suave((t0 + dur - t) / 0.3));
      if (k <= 0 || !GESTOS[nombre]) return false;
      const q = mezclar(p, p, 0);
      GESTOS[nombre](q, t - t0, dur, fase);
      if (mano === 'izq') q.brazo.reverse();
      p = mezclar(p, q, k);
      return true;
    };
    const g = s.gesto;
    if (s.cabezaGiro) p.cabezaGiro = s.cabezaGiro;
    const conGesto = g && aplicar(g.nombre, g.t, g.dur ?? 1.6, g.mano);
    if (linea) {
      if (!conGesto && !s.anda && !['bolillos', 'cruzado'].includes(s.base) && !linea.quieto) aplicar('hablar', linea.t, linea.dur);
      p.boca = bocaEn(linea, t);
    }
    // Para los actores recortados: qué figura enseñar (la pedida con `figura`, el gesto en curso o la
    // postura de base) y cuánto llevan andado.
    p.figura = s.figura || (conGesto ? g.nombre : s.base);
    p.dist = s.dist;
    return p;
  }

  lineaEn(t) { return this.linea.lineas.find(l => t >= l.t && t < l.t + l.dur) || null; }

  /** Coloca actores, vehículos y cámara para el instante t. Devuelve el plano en curso. */
  evaluar(t, aspecto) {
    const ta = this.reloj(t), linea = this.lineaEn(t);
    for (const [id, v] of this.vehiculos) {
      const s = this.estadoVehiculo(id, ta);
      v.x = s.x; v.y = s.y; v.rumbo = s.rumbo;
      v.mesh.position.set(s.x, this.suelo(s.x, s.y) + 0.09, -s.y);
      v.mesh.rotation.set(0, s.rumbo, 0);
    }
    for (const a of this.actores.values()) {
      const s = this.estado(a.id, ta);
      a.x = s.x; a.y = s.y; a.rumbo = s.rumbo; a.visible = s.visible;
      a.z = s.z ?? this.suelo(s.x, s.y) + 0.07 + (s.alto || 0);
      a.fig.grupo.visible = s.visible;
      if (!s.visible) continue;
      a.fig.grupo.position.set(s.x, a.z, -s.y);
      a.fig.grupo.rotation.y = s.rumbo;
      a.fig.posar(this._pose(s, a.id, ta, linea?.quien === a.id && !linea.fuera ? linea : null), ta);
      a.fig.objeto('der', s.manos.der);
      a.fig.objeto('izq', s.manos.izq);
      if (s.mochila !== null) a.fig.mochila(s.mochila);
    }
    return this._camara(t, aspecto);
  }

  // ---------- Cámara ----------

  /** Altura de los ojos de un actor sobre su base. */
  _ojos(id) {
    return 1.7 * this.actores.get(id).fig.escala + 0.07;
  }

  /** Lo mismo con la figura que enseña en ese momento (sentado, agachado, un niño…): null si no es un recortable. */
  _ojosFigura(id, s) {
    const f = this.actores.get(id)?.fig.figura;
    if (!f) return null;
    const n = s.figura || s.base, v = f.vistas[n] || f.vistas[f.datos.alias?.[n]];
    return v ? v.alto * 0.85 + 0.07 : null;
  }

  /**
   * Punto de cámara en coordenadas three. ref: [u, v, h] local, o
   * {actor, h, adelante, lado} relativo a la posición y orientación del actor.
   */
  _ref(ref, t, lugar) {
    if (Array.isArray(ref)) {
      const [x, y] = this.aMapa(ref[0], ref[1], lugar);
      return new THREE.Vector3(x, this.lugar(lugar).h0 + ref[2], -y);
    }
    const marco = this.lugar(lugar);
    const ta = this.reloj(t);
    const s = this.actores.has(ref.actor) ? this.estado(ref.actor, ta) : this.estadoVehiculo(ref.actor, ta);
    const z = s.z ?? this.suelo(s.x, s.y) + (s.alto || 0);
    const c = Math.cos(s.rumbo), n = Math.sin(s.rumbo), d = ref.adelante || 0, lat = ref.lado || 0;
    const [du, dv] = ref.fijo || [0, 0];
    const x = s.x + c * d - n * lat + marco.cos * du - marco.sin * dv;
    const y = s.y + n * d + c * lat + marco.sin * du + marco.cos * dv;
    return new THREE.Vector3(x, z + (ref.h ?? (this.actores.has(ref.actor) ? (this._ojosFigura(ref.actor, s) ?? this._ojos(ref.actor)) - 0.12 : 1.2)), -y);
  }

  _encuadre(p, t) {
    const focal = p.focal || 35, ta = this.reloj(t);
    const local = (actor, h) => {
      const s = this.estado(actor, ta);
      const ojos = this._ojosFigura(actor, s);
      return { s, v: new THREE.Vector3(s.x, (s.z ?? this.suelo(s.x, s.y) + (s.alto || 0)) + (h ?? (ojos !== null ? ojos - 0.1 : this._ojos(actor) - 0.1 - (s.base === 'sentado' || s.base === 'bolillos' ? 0.38 * this.actores.get(actor).fig.escala : 0))), -s.y) };
    };
    if (p.tipo === 'primer') {
      // Primer plano: la cámara delante del actor, girada `ang` grados.
      const { s, v } = local(p.actor, p.h);
      const a = s.rumbo + (p.ang || 0) * RAD, d = p.dist || 1.7;
      const pos = new THREE.Vector3(v.x + Math.cos(a) * d, v.y + (p.sube ?? 0.05), v.z - Math.sin(a) * d);
      // Que no corte la cabeza: si con esa focal no cabe (contando las barras), se abre el plano.
      // Las figuras recortadas tienen la cabeza grande: necesitan más aire.
      const fig = this.actores.get(p.actor).fig;
      const alto = (p.talla === 'cara' ? 0.3 : 0.44) * fig.escala * (fig.plano ? 1.3 : 1);
      return { pos, mira: v, focal: Math.min(focal, d * 12 * 0.82 / alto) };
    }
    if (p.tipo === 'hombro') {
      // Por encima del hombro de `de`, mirando a `a`. lado: +1 hombro izquierdo, -1 derecho.
      const A = local(p.de).v, B = local(p.a).v;
      const dir = new THREE.Vector3(B.x - A.x, 0, B.z - A.z).normalize();
      const izq = new THREE.Vector3(dir.z, 0, -dir.x);
      const pos = A.clone().addScaledVector(dir, -(p.dist || 0.95)).addScaledVector(izq, (p.lado || 1) * (p.abre || 0.55));
      pos.y += p.sube ?? 0.18;
      const mira = B.clone().lerp(A, p.centro ?? 0.12);
      mira.y = B.y - 0.06;
      return { pos, mira, focal };
    }
    if (p.tipo === 'dos') {
      // Plano de dos: perpendicular a la línea entre ambos.
      const A = local(p.a).v, B = local(p.b).v;
      const medio = A.clone().add(B).multiplyScalar(0.5);
      const dir = new THREE.Vector3(B.x - A.x, 0, B.z - A.z).normalize();
      const izq = new THREE.Vector3(dir.z, 0, -dir.x).multiplyScalar(p.lado || 1);
      const giro = (p.ang || 0) * RAD;
      const lat = izq.multiplyScalar(Math.cos(giro)).addScaledVector(dir, Math.sin(giro));
      const pos = medio.clone().addScaledVector(lat, p.dist || 3.6);
      pos.y += p.sube ?? 0;
      medio.y -= p.baja ?? 0.22;
      return { pos, mira: medio, focal };
    }
    return { pos: this._ref(p.pos, t, p.lugar), mira: this._ref(p.mira, t, p.lugar), focal };
  }

  planoEn(t) {
    const l = this.linea.planos;
    let i = 0;
    while (i + 1 < l.length && l[i + 1].t <= t) i++;
    return i;
  }

  _camara(t, aspecto) {
    const i = this.planoEn(t), p = this.linea.planos[i];
    const dur = Math.max(0.1, p.dur ?? p.fin - p.t);
    let k = limita((t - p.t) / dur, 0, 1);
    k = p.suave === false ? k : p.suave === 'sale' ? 1 - (1 - k) * (1 - k) : suave(k);
    let pos, mira, focal;
    if (p.tipo === 'orbita') {
      const c = this._ref(p.centro, t, p.lugar), l = this.lugar(p.lugar);
      const a = l.a + (p.desde + ((p.hasta ?? p.desde) - p.desde) * k) * RAD;
      const r = p.radio + ((p.radioFin ?? p.radio) - p.radio) * k;
      pos = new THREE.Vector3(c.x + Math.cos(a) * r, l.h0 + p.alto + ((p.altoFin ?? p.alto) - p.alto) * k, c.z - Math.sin(a) * r);
      mira = c;
      focal = p.focal || 35;
    } else {
      ({ pos, mira, focal } = this._encuadre(p, t));
      if (p.hasta) {
        const b = this._encuadre({ ...p, ...p.hasta }, t);
        pos.lerp(b.pos, k); mira.lerp(b.mira, k); focal += (b.focal - focal) * k;
      } else if (p.empuje) {
        // Travelling corto hacia el sujeto.
        pos.lerp(mira, p.empuje * k);
      }
    }
    const cam = this.camara;
    cam.position.copy(pos);
    cam.lookAt(mira);
    // focal en mm (sensor de 24 mm de alto).
    cam.fov = 2 * Math.atan(12 / focal) / RAD;
    cam.aspect = aspecto;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    this.mira = mira;
    this.focal = focal;
    return i;
  }

  /** Avisos para el autor: cámara dentro de un edificio o bajo tierra. */
  avisos() {
    const m = this.juego.mapa, p = this.camara.position, x = p.x, y = -p.z, avisos = [];
    const e = m.edificioEn(x, y);
    if (e && p.y < e.techo + 0.3) avisos.push('cámara dentro de un edificio');
    if (p.y < m.alturaEn(x, y) + 0.25) avisos.push('cámara bajo el suelo');
    return avisos;
  }

  nombreDe(quien) {
    const a = this.actores.get(quien);
    return REPARTO[a?.como || quien] || REPARTO.generico;
  }
}
