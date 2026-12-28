// Lote de dibujo de los vehículos: todos los de la flota, sus remolques y los coches del tráfico se
// dibujan juntos, en dos llamadas (la chapa y los cristales transparentes) en vez de una por vehículo.
//
// Cada pieza conserva su Object3D (posición, giro y `visible`), que ya no está en la escena: quien lo
// movía lo sigue moviendo igual y el lote copia su matriz justo antes de dibujar. Usa THREE.BatchedMesh,
// que agrupa con la extensión WEBGL_multi_draw; donde el navegador no la tenga, Three dibuja las piezas
// una a una, como antes (ni mejor ni peor).
import * as THREE from '../../vendor/three.module.js';

const lotes = new WeakMap();
/** El lote de una escena (uno solo). `material` es el de color por vértice de vehículos y figuras. */
export function loteDe(escena, material) {
  let l = lotes.get(escena);
  if (!l) lotes.set(escena, l = new Lote(escena, material));
  return l;
}

const vertices = g => g ? g.attributes.position.count : 0;

export class Lote {
  constructor(escena, material) {
    this.escena = escena;
    this.matChapa = material.clone();
    // Cristales: color por vértice, medio transparentes y sin escribir profundidad. Se dibujan después de
    // los personajes planos (renderOrder), que sí la escriben: así el conductor se ve detrás del cristal.
    this.matCristal = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.42, depthWrite: false });
    this.piezas = [];
    this.chapa = this.cristal = null;
    this.sucio = false;
    this.fotograma = -1;
  }

  /** Da de alta una pieza. objeto: Object3D que lleva posición, giro y visible; cristal puede ser null. */
  anadir(objeto, chapa, cristal = null) {
    const p = { objeto, chapa, cristal, idChapa: -1, idCristal: -1, m: new Float32Array(16), visible: null };
    this.piezas.push(p);
    if (!this.chapa || !this._meter(p)) this.sucio = true;
    return p;
  }

  quitar(p) {
    const i = this.piezas.indexOf(p);
    if (i < 0) return;
    this.piezas.splice(i, 1);
    this.sucio = true;
  }

  /** Tras cambiar los vértices de una pieza (abolladura, reparación). */
  rehacer(p) {
    if (this.sucio || !this.chapa || p.idChapa < 0) return;
    this.chapa.setGeometryAt(p.idChapa, p.chapa);
    if (p.cristal && p.idCristal >= 0) this.cristal.setGeometryAt(p.idCristal, p.cristal);
  }

  _meter(p) {
    try {
      if (this.usados + vertices(p.chapa) > this.cabeChapa || this.chapa._geometryCount >= this.cabePiezas) return false;
      if (p.cristal && (!this.cristal || this.usadosCristal + vertices(p.cristal) > this.cabeCristal)) return false;
      p.idChapa = this.chapa.addGeometry(p.chapa);
      this.usados += vertices(p.chapa);
      if (p.cristal) { p.idCristal = this.cristal.addGeometry(p.cristal); this.usadosCristal += vertices(p.cristal); }
      p.visible = null; p.m.fill(NaN);
      return true;
    } catch (e) { console.warn('Lote de vehículos:', e.message); return false; }
  }

  /** Construye (o reconstruye con más sitio) los dos lotes. Llamar fuera del dibujo: al arrancar y al añadir vehículos. */
  preparar() {
    if (!this.sucio && this.chapa) return;
    this.sucio = false;
    for (const l of [this.chapa, this.cristal]) if (l) { this.escena.remove(l); l.dispose(); }
    const total = campo => this.piezas.reduce((n, p) => n + vertices(p[campo]), 0);
    // Holgura para los vehículos que lleguen después (misiones, tráfico): un 30 % y ocho piezas más.
    this.cabePiezas = this.piezas.length + 8;
    this.cabeChapa = Math.ceil(total('chapa') * 1.3) + 3000;
    this.cabeCristal = Math.ceil(total('cristal') * 1.3) + 600;
    this.usados = this.usadosCristal = 0;
    const lote = this;
    const crear = (cabe, material, orden) => {
      const l = new THREE.BatchedMesh(this.cabePiezas, cabe, cabe * 2, material);
      l.frustumCulled = false;          // cada pieza se recorta por separado (perObjectFrustumCulled)
      l.renderOrder = orden;
      const base = THREE.BatchedMesh.prototype.onBeforeRender;
      l.onBeforeRender = function (r, ...resto) { lote.sincronizar(r.info.render.frame); base.call(this, r, ...resto); };
      this.escena.add(l);
      return l;
    };
    this.chapa = crear(this.cabeChapa, this.matChapa, 0);
    this.chapa.castShadow = true;
    this.cristal = crear(this.cabeCristal, this.matCristal, 2);
    for (const p of this.piezas) { p.idChapa = p.idCristal = -1; this._meter(p); }
    this.fotograma = -1;
  }

  /** Copia matrices y visibilidad de cada pieza a los lotes; una vez por fotograma, justo antes de dibujar. */
  sincronizar(fotograma) {
    if (fotograma === this.fotograma) return;
    this.fotograma = fotograma;
    for (const p of this.piezas) {
      if (p.idChapa < 0) continue;
      const o = p.objeto, visible = o.visible;
      if (visible !== p.visible) {
        p.visible = visible;
        this.chapa.setVisibleAt(p.idChapa, visible);
        if (p.idCristal >= 0) this.cristal.setVisibleAt(p.idCristal, visible);
      }
      if (!visible) continue;
      o.updateMatrix();
      const e = o.matrix.elements, m = p.m;
      let igual = true;
      for (let i = 0; i < 16; i++) if (m[i] !== e[i]) { igual = false; break; }
      if (igual) continue;
      m.set(e);
      this.chapa.setMatrixAt(p.idChapa, o.matrix);
      if (p.idCristal >= 0) this.cristal.setMatrixAt(p.idCristal, o.matrix);
    }
  }

  /** Para el contador y las pruebas. */
  estado() {
    return { piezas: this.piezas.length, enLote: this.piezas.filter(p => p.idChapa >= 0).length, vertices: this.usados, verticesCristal: this.usadosCristal };
  }
}
