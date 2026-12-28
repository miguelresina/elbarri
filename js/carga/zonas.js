// Carga y descarga del mundo por celdas, repartida entre fotogramas.
//
// Cada «capa» (edificios completos, planos, calles, árboles, terreno…) tiene su tamaño de celda,
// su radio de carga y un generador que construye la geometría de una celda cediendo el control
// cada poco. El planificador ejecuta esos generadores unos milisegundos por fotograma, empezando
// por lo más cercano. Lo que queda fuera del radio más la histéresis se descarga y se libera.
import * as THREE from '../../vendor/three.module.js';

const ahora = () => performance.now();

export class Zonas {
  /** presupuesto(): milisegundos por fotograma para construir; techoMB(): tope de memoria de geometría. */
  constructor(escena, { presupuesto = () => 4, techoMB = () => 150 } = {}) {
    this.escena = escena; this.presupuesto = presupuesto; this.techoMB = techoMB;
    this.capas = []; this.porNombre = new Map();
    this.cola = []; this.actual = null;
    this.bytes = 0; this.mallas = 0; this.subido = 0;
    this.x = 1e9; this.y = 1e9; this.t = 0; this.vx = 0; this.vy = 0; this.px = null; this.py = null; this.pt = 0;
    this.peorTrozo = 0; this.peorCapa = ''; this.fallos = 0; this.sobreTecho = false; this.descargas = 0; this.cargas = 0;
  }

  /**
   * Añade una capa. Campos:
   *  nombre, lado (m), origen [x, y] (por defecto 0,0)
   *  radio(): metros hasta donde debe estar cargada; Infinity = toda, siempre
   *  histeresis(): metros de más antes de descargar (por defecto, la mayor de 80 m o el 30 % del radio)
   *  existe(i, j): ¿hay algo que construir en esa celda?
   *  celdas(): lista de [i, j] con contenido (obligatoria si el radio es Infinity)
   *  *construir(i, j): generador que devuelve una lista de { geometria, material, sombra, recibe, etiqueta, corte } (o vacía); corte(): distancia propia de esa malla
   *  visible(reg, dmin, dmax): si la celda cargada debe dibujarse (dmin y dmax: distancia al punto más cercano y más lejano de la celda)
   *  alCambiar(i, j, cargada): aviso tras cargar o descargar
   *  corte(): distancia a partir de la cual no se dibuja cada malla de la celda (según su propia esfera)
   *  cerca(reg): distancia por debajo de la cual tampoco se dibuja una malla (otro nivel la cubre entera)
   *  esencial: false si puede faltar al empezar a jugar (se carga después)
   *  orden: desempate de prioridad (menor, antes)
   */
  capa(def) {
    const c = { origen: [0, 0], orden: 0, existe: () => true, visible: () => true, alCambiar: null, corte: null, cerca: null, esencial: true, ...def, reg: new Map() };
    this.capas.push(c); this.porNombre.set(c.nombre, c);
    return c;
  }

  clave(i, j) { return i + ',' + j; }
  cargada(nombre, i, j) { const r = this.porNombre.get(nombre).reg.get(this.clave(i, j)); return !!r && r.estado === 'lista'; }
  registro(nombre, i, j) { return this.porNombre.get(nombre).reg.get(this.clave(i, j)); }

  _dist(c, i, j, x, y) {
    const x0 = c.origen[0] + i * c.lado, y0 = c.origen[1] + j * c.lado;
    const dx = Math.max(x0 - x, 0, x - x0 - c.lado), dy = Math.max(y0 - y, 0, y - y0 - c.lado);
    const fx = Math.max(x - x0, x0 + c.lado - x), fy = Math.max(y - y0, y0 + c.lado - y);
    return [Math.hypot(dx, dy), Math.hypot(fx, fy)];
  }

  /** Decide si se dibuja cada malla de una celda cargada. */
  _ver(c, r, x, y) {
    const [dmin, dmax] = this._dist(c, r.i, r.j, x, y);
    const v = c.visible(r, dmin, dmax), corte = v && c.corte ? c.corte() : Infinity, cerca = v && c.cerca ? c.cerca(r) : 0;
    for (const m of r.mallas) {
      if (!v || (corte === Infinity && !cerca && !m.userData.corte)) { m.visible = v; continue; }
      const e = m.geometry.boundingSphere, d = Math.hypot(e.center.x - x, -e.center.z - y), b = m.geometry.boundingBox;
      // Distancia al punto más cercano de la malla: con su caja si la tiene (más ajustada que la esfera).
      const cercano = b ? Math.hypot(Math.max(b.min.x - x, 0, x - b.max.x), Math.max(b.min.z + y, 0, -y - b.max.z)) : d - e.radius;
      m.visible = cercano < (m.userData.corte ? m.userData.corte() : corte) && d + e.radius >= cerca;
    }
    return dmin;
  }

  /** Revisa qué cargar, descargar y mostrar para la posición dada. */
  planificar(x, y) {
    this.x = x; this.y = y; this.t = ahora();
    // Punto adelantado según la velocidad: lo que se va a necesitar en segundo y medio.
    const ax = x + Math.max(-70, Math.min(70, this.vx * 1.5)), ay = y + Math.max(-70, Math.min(70, this.vy * 1.5));
    for (const c of this.capas) {
      const R = c.radio(), fuera = R + (c.histeresis ? c.histeresis() : Math.max(80, R * 0.3));
      for (const [k, r] of c.reg) {
        const dmin = r.d = this._dist(c, r.i, r.j, x, y)[0];
        if (dmin > fuera && this._dist(c, r.i, r.j, ax, ay)[0] > R) { this._descargar(c, k, r); continue; }
        if (r.estado === 'lista') this._ver(c, r, x, y);
      }
      if (R === Infinity) {
        for (const [i, j] of c.celdas()) this._pedir(c, i, j, this._dist(c, i, j, x, y)[0]);
        continue;
      }
      for (const [px, py] of [[x, y], [ax, ay]]) {
        const i0 = Math.floor((px - R - c.origen[0]) / c.lado), i1 = Math.floor((px + R - c.origen[0]) / c.lado);
        const j0 = Math.floor((py - R - c.origen[1]) / c.lado), j1 = Math.floor((py + R - c.origen[1]) / c.lado);
        for (let i = i0; i <= i1; i++)
          for (let j = j0; j <= j1; j++) {
            const d = this._dist(c, i, j, px, py)[0];
            if (d <= R && c.existe(i, j)) this._pedir(c, i, j, this._dist(c, i, j, x, y)[0]);
          }
        if (ax === x && ay === y) break;
      }
    }
    for (const t of this.cola) t.prioridad = t.reg.d + t.capa.orden;
    this.cola.sort((a, b) => b.prioridad - a.prioridad); // el último es el más urgente
    this._techo();
  }

  _pedir(c, i, j, d) {
    const k = this.clave(i, j);
    let r = c.reg.get(k);
    if (r) { r.d = d; return; }
    r = { i, j, d, estado: 'cola', mallas: [], bytes: 0 };
    c.reg.set(k, r);
    this.cola.push({ capa: c, reg: r, clave: k, prioridad: d + c.orden });
  }

  _descargar(c, k, r) {
    c.reg.delete(k);
    if (r.estado !== 'lista') { r.estado = 'anulada'; return; }
    for (const m of r.mallas) { this.escena.remove(m); m.geometry.dispose(); }
    this.bytes -= r.bytes; this.mallas -= r.mallas.length; this.descargas++;
    r.estado = 'anulada';
    if (c.alCambiar) c.alCambiar(r.i, r.j, false);
  }

  /** Si se pasa del techo de memoria, suelta lo que ya está fuera de su radio, empezando por lo más lejano. */
  _techo() {
    const techo = this.techoMB() * 1048576;
    this.sobreTecho = this.bytes > techo;
    if (!this.sobreTecho) return;
    const sobran = [];
    for (const c of this.capas) {
      const R = c.radio();
      if (R === Infinity) continue;
      for (const [k, r] of c.reg) if (r.estado === 'lista' && r.d > R) sobran.push([c, k, r]);
    }
    sobran.sort((a, b) => b[2].d - a[2].d);
    for (const [c, k, r] of sobran) {
      if (this.bytes <= techo) break;
      this._descargar(c, k, r);
    }
    this.sobreTecho = this.bytes > techo;
  }

  _montar(t, piezas) {
    const r = t.reg;
    for (const p of piezas || []) {
      if (!p || !p.geometria) continue;
      const m = new THREE.Mesh(p.geometria, p.material);
      m.castShadow = !!p.sombra; m.receiveShadow = !!p.recibe;
      m.matrixAutoUpdate = false;
      if (p.etiqueta !== undefined) m.userData.etiqueta = p.etiqueta;
      if (p.corte) m.userData.corte = p.corte;
      this.escena.add(m);
      r.mallas.push(m);
      r.bytes += p.geometria.userData.bytes || 0;
    }
    r.estado = 'lista';
    this.bytes += r.bytes; this.mallas += r.mallas.length; this.cargas++;
    this._ver(t.capa, r, this.x, this.y);
    this.subido += r.bytes;
    if (t.capa.alCambiar) t.capa.alCambiar(r.i, r.j, true);
  }

  /** Trabaja hasta `ms` milisegundos. Devuelve true si queda trabajo. */
  avanzar(ms = this.presupuesto(), topeSubida = 400000) {
    const t0 = ahora();
    let previo = t0;
    this.subido = 0; // bytes de geometría nuevos en esta llamada: la GPU los recibe en el siguiente dibujo
    for (;;) {
      if (!this.actual) {
        let t = null;
        while (this.cola.length && !t) { t = this.cola.pop(); if (t.reg.estado !== 'cola') t = null; }
        if (!t) break;
        this.actual = { t, it: t.capa.construir(t.reg.i, t.reg.j) };
      }
      const { t, it } = this.actual;
      if (t.reg.estado !== 'cola') { this.actual = null; continue; }
      let r;
      try { r = it.next(); } catch (e) {
        // Una celda que falla no detiene la carga: se anota, se deja sin esa capa y se sigue.
        console.error(`Zonas: no se pudo construir ${t.capa.nombre} ${t.clave}:`, e);
        t.reg.estado = 'fallida'; this.fallos++; this.actual = null;
        continue;
      }
      if (r.done) { this._montar(t, r.value); this.actual = null; }
      const a = ahora();
      if (a - previo > this.peorTrozo) { this.peorTrozo = a - previo; this.peorCapa = t.capa.nombre + (r.done ? ' (montar)' : ''); }
      previo = a;
      if (a - t0 >= ms || this.subido > topeSubida) break;
    }
    return !!this.actual || this.cola.length > 0;
  }

  /** Llamar cada fotograma con la posición del jugador. */
  actualizar(x, y) {
    const a = ahora();
    if (this.px !== null && a > this.pt) {
      const dt = (a - this.pt) / 1000, vx = (x - this.px) / dt, vy = (y - this.py) / dt;
      // Un salto (teletransporte) no es velocidad.
      if (Math.hypot(vx, vy) < 80) { this.vx += (vx - this.vx) * 0.2; this.vy += (vy - this.vy) * 0.2; } else this.vx = this.vy = 0;
    }
    this.px = x; this.py = y; this.pt = a;
    if (Math.hypot(x - this.x, y - this.y) > 5 || a - this.t > 300) this.planificar(x, y);
    this.avanzar();
  }

  get pendientes() { return this.cola.length + (this.actual ? 1 : 0); }

  /** Tareas pendientes imprescindibles: las de las capas que se cargan enteras y las de a menos de `radio` metros. */
  pendientesCerca(radio) {
    const cuenta = t => t.reg.estado === 'cola' && t.capa.esencial && (t.reg.d <= radio || t.capa.radio() === Infinity);
    let n = this.actual && cuenta(this.actual.t) ? 1 : 0;
    for (const t of this.cola) if (cuenta(t)) n++;
    return n;
  }

  /** Vuelve a decidir si se dibuja una celda (cuando cambia el nivel vecino). */
  revisar(nombre, i, j) {
    const c = this.porNombre.get(nombre), r = c.reg.get(this.clave(i, j));
    if (!r || r.estado !== 'lista') return;
    this._ver(c, r, this.x, this.y);
  }

  /** Descarga todas las celdas de una capa (se vuelven a pedir en la siguiente planificación). */
  invalidar(nombre) {
    const c = this.porNombre.get(nombre);
    for (const [k, r] of [...c.reg]) this._descargar(c, k, r);
    this.t = 0;
  }

  /** Descarga todo: tras perder el contexto gráfico. */
  vaciar() {
    for (const c of this.capas) this.invalidar(c.nombre);
    this.cola.length = 0; this.actual = null;
  }

  estado() {
    const capas = {};
    let triangulos = 0;
    for (const c of this.capas) {
      let n = 0;
      for (const r of c.reg.values()) if (r.estado === 'lista') { n++; for (const m of r.mallas) triangulos += m.geometry.userData.triangulos || 0; }
      capas[c.nombre] = n;
    }
    return { capas, pendientes: this.pendientes, mallas: this.mallas, MB: +(this.bytes / 1048576).toFixed(1), techoMB: this.techoMB(), sobreTecho: this.bytes > this.techoMB() * 1048576,
      triangulosCargados: triangulos, cargas: this.cargas, descargas: this.descargas, fallos: this.fallos, peorTrozoMs: +this.peorTrozo.toFixed(2), peorCapa: this.peorCapa };
  }
}
