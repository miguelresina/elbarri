// Mobiliario urbano del casco: farolas de forja, bancos, fuente, papeleras, terrazas y coches aparcados.
import * as THREE from '../vendor/three.module.js';
import { tono } from './geom.js';
import { CAPA } from './texturas.js';
import { modeloVehiculo } from './modelos.js';
import { azar, cercanoEnSegmento } from './geo.js';
import { APARCADOS, asentar } from './vehiculos.js';

const HIERRO = '#2f2b28';

/**
 * det(x, y): malla de la celda donde cae el punto (el mundo la guarda y la monta cuando carga la celda).
 * aparcar(x, y, geometria, matriz): añade un coche aparcado al mundo.
 */
export function amueblar(mapa, det, vegetacion, aparcar) {
  const rnd = azar(912);
  const z = (x, y) => mapa.alturaEn(x, y);
  const bloque = (x, y, w, h, z0, z1, hex, ang = 0) => det(x, y).bloque(x, y, w, h, z0, z1, hex, ang);
  const reservado = (x, y, r = 7) => APARCADOS.some(a => Math.hypot(a[2] - x, a[3] - y) < r) || Math.hypot(x - 32, y - 36) < 5;
  const puestos = [];
  const separado = (x, y, d) => puestos.every(p => Math.hypot(p[0] - x, p[1] - y) > d);

  function farolaPie(x, y) {
    const g = z(x, y), m = det(x, y);
    m.bloque(x, y, 0.3, 0.3, g - 0.2, g + 0.45, HIERRO);
    m.bloque(x, y, 0.11, 0.11, g + 0.45, g + 3.5, HIERRO);
    m.bloque(x, y, 0.4, 0.4, g + 3.5, g + 3.9, '#ffe9ac');
    m.cono(x, y, 0.38, g + 3.9, g + 4.3, 4, HIERRO, Math.PI / 4);
    mapa.poste(x, y, 0.18);
  }
  function farolaPared(x, y, nx, ny) {
    const g = z(x, y), a = Math.atan2(ny, nx);
    bloque(x + nx * 0.3, y + ny * 0.3, 0.65, 0.05, g + 3.75, g + 3.82, HIERRO, a);
    bloque(x + nx * 0.6, y + ny * 0.6, 0.28, 0.28, g + 3.35, g + 3.72, '#ffe9ac', a);
    det(x, y).cono(x + nx * 0.6, y + ny * 0.6, 0.26, g + 3.72, g + 3.98, 4, HIERRO, a + Math.PI / 4);
  }
  function banco(x, y, ang) {
    const g = z(x, y), c = Math.cos(ang), s = Math.sin(ang);
    for (const u of [-0.7, 0.7]) bloque(x + c * u, y + s * u, 0.1, 0.5, g - 0.2, g + 0.45, HIERRO, ang);
    bloque(x, y, 1.7, 0.5, g + 0.45, g + 0.53, '#8a6038', ang);
    bloque(x + s * 0.24, y - c * 0.24, 1.7, 0.08, g + 0.65, g + 1.0, '#8a6038', ang);
    mapa.poste(x, y, 0.6);
  }
  function papelera(x, y) {
    const g = z(x, y);
    det(x, y).tambor(x, y, 0.22, g - 0.1, g + 0.85, 7, CAPA.liso, { col: tono('#3f5a46') });
    mapa.poste(x, y, 0.25);
  }
  function fuente(x, y) {
    const g = z(x, y), m = det(x, y);
    m.tambor(x, y, 2.1, g - 0.4, g + 0.55, 8, CAPA.silleria, { modulo: [3, 3] });
    m.tambor(x, y, 1.85, g + 0.55, g + 0.57, 8, CAPA.liso, { col: tono('#6fb0c4') });
    m.tambor(x, y, 0.3, g + 0.5, g + 2.1, 8, CAPA.silleria, {});
    m.tambor(x, y, 0.75, g + 1.45, g + 1.6, 8, CAPA.silleria, {});
    m.cono(x, y, 0.28, g + 2.1, g + 2.55, 6, '#cbbfa4');
    mapa.poste(x, y, 2.15);
  }
  function terraza(x, y, col) {
    const g = z(x, y), m = det(x, y);
    m.bloque(x, y, 0.08, 0.08, g - 0.1, g + 2.3, '#c9c9c9');
    m.tambor(x, y, 0.45, g + 0.72, g + 0.76, 8, CAPA.liso, { col: tono('#d8d8d4') });
    m.cono(x, y, 1.35, g + 2.1, g + 2.6, 8, col);
    for (let k = 0; k < 3; k++) {
      const a = k * 2.1 + rnd(), cx = x + Math.cos(a) * 0.85, cy = y + Math.sin(a) * 0.85;
      m.bloque(cx, cy, 0.4, 0.4, g + 0.42, g + 0.47, '#eceae4', a);
      m.bloque(cx + Math.cos(a) * 0.2, cy + Math.sin(a) * 0.2, 0.06, 0.4, g + 0.47, g + 0.95, '#eceae4', a);
      m.bloque(cx, cy, 0.32, 0.32, g, g + 0.42, '#b9b7b0', a);
    }
    mapa.poste(x, y, 1.0);
  }

  // Plaça de la Badalota: fuente, bancos, plátanos y terraza de un bar inventado.
  const [fx, fy] = mapa.puntoLibre(46, 37, 2.6);
  fuente(fx, fy);
  puestos.push([fx, fy]);
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5 + 0.3, r = i % 2 ? 6 : 11;
    const x = fx + Math.cos(a) * r, y = fy + Math.sin(a) * r;
    if (reservado(x, y, 4) || !mapa.libre(x, y, 1) || mapa.edificioEn(x, y) || !separado(x, y, 3)) continue;
    puestos.push([x, y]);
    if (i % 2) banco(x, y, a + Math.PI / 2);
    else { vegetacion.plantar('platano', x, y); mapa.poste(x, y, 0.35); }
  }
  for (const [x, y] of [[fx + 9, fy - 2], [fx - 2, fy + 9]]) if (mapa.libre(x, y, 0.5)) papelera(x, y);

  // Árboles y bancos a lo largo de las ramblas; terrazas en ellas.
  let terrazas = 0;
  for (const v of mapa.datos.roads) {
    if (!/Rambla|Plaça/.test(v.name || '')) continue;
    for (let i = 1; i < v.pts.length; i++) {
      const a = v.pts[i - 1], b = v.pts[i];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l;
      for (let s = 4; s < l; s += 9) {
        const lado = Math.floor(s / 9) % 2 ? 1 : -1, d = 4.2;
        const x = a[0] + ux * s - uy * d * lado, y = a[1] + uy * s + ux * d * lado;
        if (mapa.enVia(x, y) || mapa.edificioEn(x, y) || !mapa.libre(x, y, 0.8) || !separado(x, y, 5) || reservado(x, y)) continue;
        puestos.push([x, y]);
        if (rnd() < 0.18 && terrazas < 10 && Math.hypot(x, y) < 600) { terraza(x, y, ['#c8452f', '#e8d8b0', '#3f7a6a'][terrazas++ % 3]); }
        else if (rnd() < 0.2) banco(x, y, Math.atan2(uy, ux));
        else { vegetacion.plantar('platano', x, y); mapa.poste(x, y, 0.35); }
      }
    }
  }

  // Calles del casco: farolas y coches aparcados.
  const COLORES = ['#e8e8e6', '#3b4654', '#a8322a', '#8d949c'];
  const coches = COLORES.map(() => []);
  let ncoches = 0;
  const casco = mapa.datos.roads.filter(v => ['pedestrian', 'living_street', 'residential', 'unclassified', 'footway'].includes(v.kind)
    && v.pts.some(p => Math.hypot(p[0], p[1]) < 330));
  const anchoDe = k => ({ pedestrian: 5, living_street: 4.8, residential: 6, unclassified: 5.5, footway: 2 })[k];
  let turno = 0;
  for (const v of casco) {
    let resto = 6;
    for (let i = 1; i < v.pts.length; i++) {
      const a = v.pts[i - 1], b = v.pts[i];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 0.1) continue;
      const ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, w = anchoDe(v.kind);
      let s = resto;
      for (; s < l; s += 9) {
        const lado = turno % 4 < 2 ? 1 : -1;
        const nx = -uy * lado, ny = ux * lado;
        const px = a[0] + ux * s, py = a[1] + uy * s;
        if (Math.hypot(px, py) > 330) continue;
        turno++;
        let pared = 0;
        for (let d = 0.6; d <= w / 2 + 2.5 && !pared; d += 0.2) if (mapa.edificioEn(px + nx * d, py + ny * d)) pared = d;
        if (turno % 2 === 0) {
          if (pared) farolaPared(px + nx * pared, py + ny * pared, -nx, -ny);
          else if (v.kind !== 'footway') {
            const x = px + nx * (w / 2 + 0.7), y = py + ny * (w / 2 + 0.7);
            if (mapa.libre(x, y, 0.4) && !mapa.enViaEstrecha(x, y)) farolaPie(x, y);
          }
        } else if (ncoches < 46 && v.kind !== 'footway' && v.kind !== 'pedestrian' && s > 5 && s < l - 5 && rnd() < 0.55) {
          const d = Math.min(w / 2 - 0.55, pared ? pared - 1.05 : 9);
          if (d < 1.4) continue;
          const x = px + nx * d, y = py + ny * d;
          if (reservado(x, y, 9) || !separado(x, y, 6)) continue;
          if (![-1.2, 1.2].every(k => mapa.libre(x + ux * k, y + uy * k, 0.82))) continue;
          puestos.push([x, y]);
          coches[Math.floor(rnd() * COLORES.length)].push({ x, y, rumbo: Math.atan2(uy, ux) + (lado > 0 ? Math.PI : 0) });
          for (const k of [-1, 1]) mapa.poste(x + ux * k, y + uy * k, 0.86);
          ncoches++;
        }
      }
      resto = s - l;
    }
  }
  const o = new THREE.Object3D();
  o.rotation.order = 'YZX';
  coches.forEach((lista, i) => {
    if (!lista.length) return;
    const modelo = modeloVehiculo('utilitario', COLORES[i]);
    for (const c of lista) {
      asentar(o, mapa, c.x, c.y, c.rumbo, 1.15, 1.5);
      o.updateMatrix();
      aparcar(c.x, c.y, modelo, o.matrix);
    }
    modelo.dispose();
  });
  return { coches: coches.flat() };
}
