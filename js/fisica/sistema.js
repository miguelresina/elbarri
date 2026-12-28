// Flota: paso fijo, choques entre vehículos, peatones, daño visible, eventos. Único punto de enganche con el juego.
import * as THREE from '../../vendor/three.module.js';
import { superficieDe } from '../vehiculos.js';
import { PASO, avanzar, activo, paredes, entreVehiculos, velocidad, AYUDAS } from './nucleo.js';
import { eventos } from './eventos.js';
import { Entrada } from './entrada.js';
import { CADERA } from '../plano/figura-plana.js';

export { eventos, AYUDAS };
const HUMO = 48;

export function crearFisica(o) {
  const f = new Flota(o);
  if (typeof window !== 'undefined') window.__fisica = f;
  return f;
}

export class Flota {
  constructor({ escena, mapa, vehiculos, vida, npcs, controles }) {
    Object.assign(this, { escena, mapa, vehiculos, vida, npcs });
    this.eventos = eventos;
    this.ayudas = AYUDAS;
    this.sup = superficieDe(mapa);
    this.acum = 0; this.tTele = 0; this.t = 0;
    this.conduciendo = null;
    this.foco = { x: 0, y: 0 };
    this.entrada = controles ? new Entrada(controles, () => this.claxon()) : null;
    this.forzada = null; // entrada fijada por pruebas o guiones: {giro, gas, freno, mano}
    this._humo();
    this._m = new THREE.Object3D();
    this.tCaida = 0;
    for (const v of vehiculos) v.flota = this;
    this.lote = vehiculos[0]?.lote || null;
    eventos.on('vehiculo:dano', ({ vehiculo }) => abollar(vehiculo));
    // Un coche del tráfico que vuelve a salir a la carretera lo hace sin abolladuras.
    if (vida) vida.alReparar = c => restaurar(c);
    if (npcs) {
      // Los NPC se recolocan en su propia actualización: el esquive se aplica justo después.
      const original = npcs.actualizar.bind(npcs);
      npcs.actualizar = (dt, andando) => { original(dt, andando); this._npcs(dt); };
    }
  }

  claxon(v = this.conduciendo) {
    if (!v) return;
    eventos.emitir('vehiculo:claxon', { vehiculo: v });
    const peatones = [...this.vida.peatones, ...(this.npcs?.lista || [])];
    for (const p of peatones) if (Math.hypot(p.x - v.x, p.y - v.y) < 14) apartar(p, v, 1.3, 1.6);
  }

  /** Da de alta un vehículo creado después (misiones, tráfico, guardado). */
  anadir(v) {
    v.flota = this;
    if (!this.vehiculos.includes(v)) this.vehiculos.push(v);
    (this.lote ||= v.lote)?.preparar();
    return v;
  }

  reparar(v) {
    v.dano = 0; v.golpes = 0; v.caido = 0; v.abolladura = null;
    restaurar(v);
    if (!v.entrada) { v.dala = v.vala = 0; v.z = null; v.colocar(); }   // una moto caída se levanta
    eventos.emitir('vehiculo:dano', { vehiculo: v, estado: 0 });
  }

  /** Lo que el guardado conserva de un vehículo además del sitio: {dano, golpes, lado, caido}. */
  dano(v) {
    return { dano: v.dano | 0, golpes: v.golpes || 0, lado: v.abolladura ? [v.abolladura[0], v.abolladura[1]] : null, caido: v.caido || 0 };
  }

  /** Deja un vehículo con el daño y la caída de una partida guardada, sin eventos (ni sonido ni vibración). */
  ponerDano(v, d = {}) {
    v.dano = Math.max(0, Math.min(2, d.dano | 0));
    v.golpes = Math.max(0, +d.golpes || 0);
    v.abolladura = Array.isArray(d.lado) && d.lado.length === 2 && d.lado.every(Number.isFinite) ? [d.lado[0], d.lado[1]] : null;
    v.caido = v.t.dos && (d.caido === 1 || d.caido === -1) ? d.caido : 0;
    restaurar(v);
    abollar(v);
    if (!v.entrada) { v.z = null; v.colocar(); }
  }

  /** Para el sonido y el HUD. */
  estado(v = this.conduciendo) {
    if (!v) return null;
    return { vehiculo: v, tipo: v.tipo, velocidad: v.v, rpm: v.rpm, marcha: v.marcha, gas: !!v.entrada?.gas, derrape: v.derrapa, superficie: v.sup, enElAire: v.aire, dano: v.dano, caido: !!v.caido };
  }

  _cambiar(nuevo) {
    const v = this.conduciendo;
    if (v) {
      this._desmontar();
      v.entrada = null; v.humano = false;
      eventos.emitir('vehiculo:motor', { vehiculo: v, encendido: false });
    }
    this.conduciendo = nuevo;
    if (nuevo) {
      nuevo.entrada = { giro: 0, gas: false, freno: false, mano: false };
      nuevo.humano = true; nuevo.caido = 0; nuevo.dala = 0; nuevo.vala = 0;
      eventos.emitir('vehiculo:motor', { vehiculo: nuevo, encendido: true });
    }
  }

  /**
   * El personaje se ve en el vehículo, inclinándose con él: encima en bici, moto, patinete, monopatín y quad
   * (`jinete`) y al volante, tras los cristales, en los que tienen cabina (`conductor`).
   */
  _montar(v, jugador, dt) {
    const t = v.t, jin = t.jinete, con = t.conductor, f = jugador.figura;
    // Dentro de una cabina solo se ve la figura plana, cortada por la cadera; el muñeco de piezas y los modelos 3D no caben.
    if (!jin && !(con && f?.plana)) return;
    this.jinete = jugador;
    const g = jugador.grupo, m = v.malla;
    g.visible = true;
    g.rotation.order = 'YZX';
    g.rotation.copy(m.rotation);
    jugador.rumbo = v.rumbo;
    if (jin) {
      const [postura, adelante, alto] = jin, sentado = postura === 'sentado';
      g.position.set(adelante, alto, 0).applyEuler(m.rotation).add(m.position);
      // En monopatín se impulsa con una pierna mientras acelera.
      const empuja = v.tipo === 'skate' && v.entrada?.gas && !v.caido;
      const patada = empuja ? Math.sin(this.t * 9) * 0.6 : 0;
      jugador.piernas[0].rotation.z = sentado ? 1.15 : patada;
      jugador.piernas[1].rotation.z = sentado ? 1.15 : 0;
      if (f) {
        // Sentado, la figura plana va de la cadera para arriba; de pie en la tabla, entera, y da zancadas al impulsarse.
        if (sentado) f.poner(f.plana ? 'montado' : 'sentado');
        // En bici, la figura plana enseña las piernas y pedalea según la velocidad (dos vueltas de pedal por cada 5 m).
        if (f.plana) f.pedales = v.tipo === 'bici' ? (f.pedales || 0) + Math.abs(velocidad(v)) * dt * 2.5 : null;
        else if (f.plana && empuja) { f.poner('andar'); f.animar(dt); }
        else f.poner('reposo');
        if (!f.plana) f.animar?.(0);
      }
    } else {
      // La cadera de la figura queda a la altura del asiento: el origen (los pies) baja lo que mide de cadera a suelo.
      const cadera = CADERA * (f.vistas.frente?.alto || f.datos.altura || 1.75);
      g.position.set(con[0], con[2] - cadera, -con[1]).applyEuler(m.rotation).add(m.position);
      f.pedales = null;
      f.poner('montado');
    }
  }

  _desmontar() {
    const jugador = this.jinete;
    if (!jugador) return;
    this.jinete = null;
    jugador.grupo.rotation.set(0, jugador.rumbo, 0);
    for (const p of jugador.piernas) p.rotation.z = 0;
    if (jugador.figura?.plana) jugador.figura.pedales = null;
  }

  /** Un paso de simulación a PASO segundos. */
  _paso() {
    const activos = this.vehiculos.filter(activo);
    this.vehiculos.forEach((v, i) => { v._i = i; v._act = false; });
    for (const v of activos) v._act = true;
    for (const v of activos) avanzar(v, PASO, v.entrada || { giro: 0, gas: false, freno: false, mano: false }, this.mapa, this.sup);
    const tocados = new Set();
    for (const a of activos) {
      for (const b of this.vehiculos) {
        if (a === b || (b._act && b._i < a._i)) continue;
        if (entreVehiculos(a, b)) { tocados.add(a); tocados.add(b); }
      }
      for (const c of this.vida.coches) {
        if (Math.abs(c.x - a.s.x) > 10 || Math.abs(c.y - a.s.y) > 10 || !entreVehiculos(a, c)) continue;
        tocados.add(a);
        if (c.danoNuevo) { c.danoNuevo = false; abollar(c); }
      }
    }
    for (const v of tocados) paredes(v, this.mapa, 0);
    for (const v of activos) if (v.humano && v.entrada) this._desatascar(v);
  }

  /**
   * Salvaguarda: el vehículo que conduce el jugador nunca se queda clavado para siempre. Si lleva 2 s empujando (gas
   * o marcha atrás) sin moverse 40 cm y está solapado con un muro u obstáculo, o lleva 2 s en cada sentido sin
   * moverse, se le saca al sitio despejado más cercano (hasta 12 m), con el mismo rumbo. Avisa con
   * `vehiculo:desatascado` {vehiculo, x, y, de: [x, y]}.
   */
  _desatascar(v) {
    const e = v.entrada, s = v.s, m = this.mapa;
    const a = v.atasco ||= { x: s.x, y: s.y, ad: 0, at: 0 };
    if (v.caido || v.dano > 2 || e.mano || Math.hypot(s.x - a.x, s.y - a.y) > 0.4) { a.x = s.x; a.y = s.y; a.ad = a.at = 0; return; }
    if (e.gas && !e.freno) a.ad += PASO; else if (e.freno && !e.gas) a.at += PASO; else return;
    if (a.ad < 2 && a.at < 2) return;
    const circulos = (x, y, r) => v.offs.every(o => { const px = x + Math.cos(s.th) * o, py = y + Math.sin(s.th) * o; return !m.edificioEn(px, py) && m.libre(px, py, r); });
    const solapado = !circulos(s.x, s.y, v.t.radio * 0.8);
    if (!solapado && (a.ad < 2 || a.at < 2)) return;
    a.ad = a.at = 0;
    for (let d = solapado ? 0.5 : 1.5; d <= 12; d += 0.5) for (let k = 0; k < 16; k++) {
      const x = s.x + Math.cos(k * Math.PI / 8) * d, y = s.y + Math.sin(k * Math.PI / 8) * d;
      if (!circulos(x, y, v.t.radio + 0.3)) continue;
      if (this.vehiculos.some(o => o !== v && Math.hypot(o.s.x - x, o.s.y - y) < o.t.radio + v.t.radio + 1.5)) continue;
      const de = [s.x, s.y];
      s.x = x; s.y = y; v.vx = v.vy = 0; v.w = 0; a.x = x; a.y = y;
      v.ant.x = x; v.ant.y = y;
      eventos.emitir('vehiculo:desatascado', { vehiculo: v, x, y, de });
      return;
    }
  }

  /** Llamar una vez por fotograma, después de vida.actualizar. Devuelve 'caida' si el conductor sale despedido. */
  actualizar(dt, conduce, jugador) {
    if (conduce !== this.conduciendo) this._cambiar(conduce);
    this.lote?.preparar();
    for (const v of this.vehiculos) if (v.sincronizar()) v.colocar();
    if (conduce) conduce.entrada = this.forzada || (this.entrada ? this.entrada.leer() : conduce.entrada);
    this.acum += Math.min(dt, 0.1);
    let pasos = 0;
    while (this.acum >= PASO - 1e-9 && pasos++ < 6) { this._paso(); this.acum -= PASO; }
    const k = Math.max(0, Math.min(1, this.acum / PASO));
    for (const v of this.vehiculos) {
      if (activo(v)) v.publicar(k);
      else if (v.x !== v.s.x || v.y !== v.s.y) { Object.assign(v.ant, v.s); v.publicar(1); }
    }
    if (conduce) { jugador.x = conduce.x; jugador.y = conduce.y; this._montar(conduce, jugador, dt); }
    const foco = this.foco = conduce || jugador;
    for (const v of this.vehiculos) {
      const cerca = Math.hypot(v.x - foco.x, v.y - foco.y) < 450;
      v.malla.visible = cerca;
      if (v.remolque) v.remolque.visible = cerca;
    }
    this.t += dt;
    this._peatones(dt);
    this._humear(dt);
    this.tTele += dt;
    if (conduce && this.tTele >= 0.1) { this.tTele = 0; eventos.emitir('vehiculo:telemetria', this.estado()); }
    // Tras una caída en dos ruedas, la moto resbala un momento y el conductor queda a pie.
    this.tCaida = conduce && conduce.caido ? this.tCaida + dt : 0;
    return this.tCaida > 0.8 ? 'caida' : null;
  }

  /** Tira al suelo a un peatón o NPC con un empujón (ex, ey en m/s): la misma caída que un atropello (js/gente.js). */
  tumbar(p, ex = 0, ey = 0) {
    const e = p._f || (p._f = { ox: 0, oy: 0, tx: 0, ty: 0, t: 0, caido: 0 });
    if (e.caido > 0) return false;
    const b = p._base || p;
    e.caido = CAIDA; e.bx = b.x + e.ox; e.by = b.y + e.oy; e.ex = ex; e.ey = ey; e.t = 0;
    e.haciaAtras = Math.cos(p.rumbo ?? p.f?.grupo.rotation.y ?? 0) * ex + Math.sin(p.rumbo ?? p.f?.grupo.rotation.y ?? 0) * ey < 0;
    return true;
  }

  // ——— Peatones: se apartan; si les pilla deprisa, caen y se levantan. Sin daño gráfico. ———
  _reaccionar(p) {
    for (const v of this.vehiculos) {
      const u = velocidad(v);
      if (Math.abs(u) < 1) continue;
      const dx = p.x + (p._f?.ox || 0) - v.x, dy = p.y + (p._f?.oy || 0) - v.y;
      if (Math.abs(dx) > 20 || Math.abs(dy) > 20) continue;
      const c = Math.cos(v.rumbo), s = Math.sin(v.rumbo);
      const delante = (dx * c + dy * s) * Math.sign(u), lado = -dx * s + dy * c;
      const medio = v.t.largo / 2, ancho = v.t.radio + 0.3;
      if (delante > -medio && delante < medio + 0.3 && Math.abs(lado) < ancho) {
        if (p._f?.caido > 0) continue;
        if (Math.abs(u) > 4) {
          const e = p._f || (p._f = { ox: 0, oy: 0, tx: 0, ty: 0, t: 0, caido: 0 });
          e.caido = CAIDA; e.bx = p.x + e.ox; e.by = p.y + e.oy;
          // Sale despedido hacia donde iba el vehículo y cae de espaldas a él.
          const k = Math.sign(u) * Math.min(5, 1.5 + Math.abs(u) * 0.22);
          e.ex = c * k; e.ey = s * k;
          e.haciaAtras = Math.cos(p.rumbo) * e.ex + Math.sin(p.rumbo) * e.ey < 0;
          eventos.emitir('vehiculo:choque', { vehiculo: v, intensidad: Math.min(1, Math.abs(u) / 18), dv: Math.abs(u), contra: 'peaton', x: e.bx, y: e.by });
          eventos.emitir('vehiculo:peaton', { vehiculo: v, accion: 'cae', x: e.bx, y: e.by });
          v.vx *= 0.93; v.vy *= 0.93;
        } else apartar(p, v, ancho + 0.3, 0.6);
      } else if (delante > 0 && delante < medio + 3 + Math.abs(u) * 0.2 && Math.abs(lado) < ancho + 0.5) {
        apartar(p, v, ancho + 0.8, 0.9);
      }
    }
  }

  _mover(p, dt) {
    const e = p._f;
    if (!e) return false;
    if (e.caido > 0) {
      e.caido -= dt;
      // El empujón se gasta en medio segundo, arrastrándose por el suelo.
      if (e.ex || e.ey) {
        e.bx += e.ex * dt; e.by += e.ey * dt;
        const k = Math.exp(-5 * dt); e.ex *= k; e.ey *= k;
        if (Math.abs(e.ex) + Math.abs(e.ey) < 0.05) e.ex = e.ey = 0;
      }
      if (e.caido <= 0) {
        e.ox = e.bx - p.x; e.oy = e.by - p.y; e.t = 0;
        // Quien le ha pegado decide qué hace al levantarse (huir, plantar cara).
        const f = p.alLevantarse; if (f) { p.alLevantarse = null; try { f(p); } catch (err) { console.warn('gente:', err); } }
        if (!p._f) return false;
      }   // se levanta donde ha caído y vuelve andando a su camino
      return true;
    }
    e.t -= dt;
    // Se aparta como mucho a 4,5 m/s: si el vehículo llega muy deprisa, no le da tiempo.
    const mx = e.t > 0 ? e.tx : 0, my = e.t > 0 ? e.ty : 0;
    const dx = mx - e.ox, dy = my - e.oy, d = Math.hypot(dx, dy), paso = (e.t > 0 ? 4.5 : 1.2) * dt;
    if (d <= paso) { e.ox = mx; e.oy = my; } else { e.ox += dx / d * paso; e.oy += dy / d * paso; }
    if (e.t <= 0 && Math.hypot(e.ox, e.oy) < 0.03) { p._f = null; return false; }
    return true;
  }

  _peatones(dt) {
    const { peatones, torsos, cabezas, piernas } = this.vida, o = this._m, pierna = this._p || (this._p = new THREE.Object3D());
    let cambia = false;
    for (let i = 0; i < peatones.length; i++) {
      const p = peatones[i];
      this._reaccionar(p);
      if (!this._mover(p, dt)) continue;
      cambia = true;
      const e = p._f, caido = e.caido > 0;
      let x = caido ? e.bx : p.x + e.ox, y = caido ? e.by : p.y + e.oy;
      const r = this.mapa.expulsar(x, y, 0.35);
      x = r.x; y = r.y;
      if (caido) { e.bx = x; e.by = y; } else { p.x = x; p.y = y; }
      const pose = postura(e, this.t);
      const suelo = p.z = this.mapa.alturaEn(x, y) + 0.07;
      // El cuerpo gira entero sobre los pies (caída) o se ladea (esquive); las piernas cuelgan de la cadera.
      o.rotation.set(pose.lado, p.rumbo, pose.tumbo, 'YZX');
      o.position.set(x, suelo + pose.alto, -y); o.updateMatrix();
      torsos.setMatrixAt(i, o.matrix); cabezas.setMatrixAt(i, o.matrix);
      for (let k = 0; k < 2; k++) {
        pierna.position.set(0, 0.86, k ? 0.14 : -0.14);
        pierna.rotation.set(0, 0, pose.zancada * (k ? -1 : 1) + pose.encoge);
        pierna.updateMatrix();
        pierna.matrix.premultiply(o.matrix);
        piernas.setMatrixAt(i * 2 + k, pierna.matrix);
      }
      o.rotation.order = 'XYZ';
    }
    if (cambia) torsos.instanceMatrix.needsUpdate = cabezas.instanceMatrix.needsUpdate = piernas.instanceMatrix.needsUpdate = true;
  }

  _npcs(dt) {
    for (const n of this.npcs.lista) {
      const g = n.f.grupo;
      if (!n.pasea) n._base || (n._base = { x: n.x, y: n.y, z: g.position.y });
      this._reaccionar(n);
      if (!this._mover(n, dt)) {
        if (g.rotation.z || g.rotation.x) { g.rotation.z = 0; g.rotation.x = 0; }
        if (n._base && n._movido) { g.position.set(n._base.x, n._base.z, -n._base.y); n.x = n._base.x; n.y = n._base.y; n._movido = false; }
        continue;
      }
      const e = n._f, caido = e.caido > 0, b = n._base || n;
      const x = caido ? e.bx : b.x + e.ox, y = caido ? e.by : b.y + e.oy;
      const r = this.mapa.expulsar(x, y, 0.35);
      if (caido) { e.bx = r.x; e.by = r.y; }
      if (n._base) n._movido = true; else if (!caido) { n.x = r.x; n.y = r.y; }
      const pose = postura(e, this.t);
      g.position.set(r.x, this.mapa.alturaEn(r.x, r.y) + 0.07 + pose.alto, -r.y);
      g.rotation.order = 'YZX';
      g.rotation.z = pose.tumbo; g.rotation.x = pose.lado;
    }
  }

  // ——— Humo de avería ———
  _humo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(HUMO * 3), 3));
    this.humo = new THREE.Points(g, new THREE.PointsMaterial({ color: '#6b6b6b', size: 0.55, transparent: true, opacity: 0.55, depthWrite: false }));
    this.humo.frustumCulled = false;
    this.humo.visible = false;
    this.escena.add(this.humo);
    this.particulas = Array.from({ length: HUMO }, (_, i) => ({ t: i / HUMO, v: null }));
  }

  _humear(dt) {
    const rotos = this.vehiculos.filter(v => v.dano >= 2 && v.malla.visible);
    this.humo.visible = rotos.length > 0;
    if (!rotos.length) return;
    const pos = this.humo.geometry.attributes.position;
    this.particulas.forEach((p, i) => {
      p.t += dt * 0.7;
      if (p.t >= 1 || !p.v) {
        p.t %= 1;
        const v = p.v = rotos[i % rotos.length];
        p.x = v.x + Math.cos(v.rumbo) * v.t.medio * 0.8 + Math.sin(i * 12.9) * 0.2;
        p.y = v.y + Math.sin(v.rumbo) * v.t.medio * 0.8 + Math.cos(i * 7.7) * 0.2;
        p.z = v.malla.position.y + 1;
      }
      pos.setXYZ(i, p.x + p.t * 0.6, p.z + p.t * 1.8, -p.y);
    });
    pos.needsUpdate = true;
  }
}

/** Segundos que pasa en el suelo un peatón atropellado, contando la caída (0,35 s) y lo que tarda en levantarse (0,7 s). */
const CAIDA = 2.6, CAE = 0.35, SE_LEVANTA = 0.7;
const suave = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

/**
 * Postura de un peatón que esquiva o cae: tumbo (giro hacia delante o atrás sobre los pies), lado (se ladea al
 * apartarse), alto (salto del esquive, cuerpo sobre el suelo al caer), zancada y encoge (piernas).
 */
function postura(e, t) {
  if (e.caido > 0) {
    const dentro = CAIDA - e.caido;
    // Cae en un tercio de segundo, se queda en el suelo y al final se incorpora.
    const k = e.caido < SE_LEVANTA ? suave(e.caido / SE_LEVANTA) : suave(dentro / CAE);
    const tumbo = (e.haciaAtras ? 1 : -1) * k * Math.PI / 2;
    // Al caer, un pequeño vuelo; tumbado, el cuerpo descansa sobre su grosor.
    const vuelo = dentro < CAE ? Math.sin(dentro / CAE * Math.PI) * 0.25 : 0;
    return { tumbo, lado: 0, alto: 0.2 * k + vuelo, zancada: (1 - k) * 0.3, encoge: e.caido < SE_LEVANTA ? (1 - k) * k * 2.2 : 0 };
  }
  // Esquive: salto corto hacia el lado al que se aparta, inclinado, con las piernas recogidas.
  const lejos = Math.hypot(e.tx - e.ox, e.ty - e.oy), salta = e.t > 0 ? Math.min(1, lejos / 0.6) : 0;
  const bote = salta * Math.abs(Math.sin(t * 9)) * 0.16;
  return { tumbo: -0.12 * salta, lado: 0, alto: bote, zancada: Math.sin(t * 14) * (0.35 + 0.35 * salta), encoge: 0.5 * salta * Math.abs(Math.sin(t * 9)) };
}

function apartar(p, v, distancia, segundos) {
  const c = Math.cos(v.rumbo), s = Math.sin(v.rumbo);
  const lado = -(p.x - v.x) * s + (p.y - v.y) * c;
  const signo = lado >= 0 ? 1 : -1;
  const falta = Math.max(0, distancia - Math.abs(lado)) + 0.3;
  const e = p._f || (p._f = { ox: 0, oy: 0, tx: 0, ty: 0, t: 0, caido: 0 });
  if (e.caido > 0) return;
  e.tx = -s * signo * falta; e.ty = c * signo * falta;
  e.t = segundos;
}

/** Geometrías de un vehículo de la flota o de un coche del tráfico: la chapa y, si tiene, los cristales. */
const geometrias = v => [v.malla.geometry, v.pieza?.cristal].filter(Boolean);

function restaurar(v) {
  if (!v.original) return;
  geometrias(v).forEach((g, i) => {
    for (const n of ['position', 'color']) {
      g.attributes[n].array.set(v.original[i][n]);
      g.attributes[n].needsUpdate = true;
    }
  });
  if (v.pieza) v.lote?.rehacer(v.pieza);
}

/** Hunde y oscurece el lado golpeado (también los cristales, que se van con la chapa). Estado 1 abollado, 2 averiado. */
function abollar(v) {
  if (!v.dano) return;
  const gs = geometrias(v), dims = v.t || v.dims;
  if (!v.original) v.original = gs.map(g => ({ position: g.attributes.position.array.slice(), color: g.attributes.color.array.slice() }));
  restaurar(v);
  const [lx, ly] = v.abolladura || [1, 0];
  const mx = dims.largo / 2, my = dims.radio;
  const fuerza = v.dano === 2 ? 0.28 : 0.15;
  for (const g of gs) {
    const pos = g.attributes.position, col = g.attributes.color;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const lado = x / mx * lx + (-z) / my * ly;   // z de Three = -lateral
      if (y < 0.3 || lado < 0.35) continue;
      const k = Math.min(1, lado) * fuerza * (0.6 + 0.4 * Math.abs(Math.sin(x * 9.1 + y * 17.3 + z * 5.7)));
      pos.setXYZ(i, x - lx * k, y - k * 0.3, z + ly * k);
      const o = v.dano === 2 ? 0.45 : 0.7;
      col.setXYZ(i, col.getX(i) * o, col.getY(i) * o, col.getZ(i) * o);
    }
    pos.needsUpdate = col.needsUpdate = true;
  }
  if (v.pieza) v.lote?.rehacer(v.pieza);
}
