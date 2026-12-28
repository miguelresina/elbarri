// Terreno con su textura de usos del suelo, y vías, ferrocarril y agua pegados encima.
import * as THREE from '../vendor/three.module.js';
import { drapear, tono, gris } from './geom.js';
import { MallaC } from './carga/malla.js';
import { CAPA } from './texturas.js';
import { ANCHOS } from './mapa.js';
import { azar, caja, Rejilla } from './geo.js';

const COLOR_AREA = {
  vineyard: '#a9875c', forest: '#5d7440', wood: '#5b733f', scrub: '#8d9260', farmland: '#c6ad6e',
  orchard: '#a59a62', garden: '#8ea866', park: '#86a35a', grass: '#8cab60', meadow: '#a0ae68',
  pitch: '#5f9a6c', playground: '#c08a60', pool: '#3fa9dc', water: '#3d8fc4', parking: '#8d8a85',
  industrial: '#aaa49c', commercial: '#b5aca2', residential: '#bfb49d', school: '#c8b88c',
  sports_centre: '#9fae7e', cemetery: '#8a967c', pedestrian: '#bcae95', platform: '#aea89c',
  quarry: '#b5a590', brownfield: '#a4876a', greenfield: '#adaa74', farmyard: '#b49a70', traffic_island: '#7c9a55',
};

/** Dirección del lado más largo de un polígono: orienta las hileras. */
export function orientacion(pts) {
  let ang = 0, mayor = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l > mayor) { mayor = l; ang = Math.atan2(b[1] - a[1], b[0] - a[0]); }
  }
  return ang;
}

/** Textura general del suelo, pintada una vez: usos, hileras de viña y entorno urbano. */
function pintarSuelo(mapa, lado = 2048) {
  const d = mapa.datos, t = mapa.terreno;
  const W = lado, H = lado;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const kx = W / (t.x1 - t.x0), ky = H / (t.y1 - t.y0);
  g.setTransform(kx, 0, 0, -ky, -t.x0 * kx, t.y1 * ky);
  const rnd = azar(77);
  g.fillStyle = '#bfa877'; g.fillRect(t.x0, t.y0, t.x1 - t.x0, t.y1 - t.y0);
  const parcelas = ['#cdb06e', '#a87248', '#8f9450', '#d6c288', '#9d7a50', '#7f8c4a'];
  for (let i = 0; i < 1400; i++) {
    g.save();
    g.translate(t.x0 + rnd() * (t.x1 - t.x0), t.y0 + rnd() * (t.y1 - t.y0));
    g.rotate(0.8 + (rnd() - 0.5) * 0.3);
    g.fillStyle = parcelas[Math.floor(rnd() * parcelas.length)];
    g.globalAlpha = 0.8;
    const an = 40 + rnd() * 110, al = 25 + rnd() * 70;
    g.fillRect(0, 0, an, al);
    if (rnd() < 0.6) { // surcos
      g.fillStyle = rnd() > 0.5 ? '#66773a' : '#7d5a38';
      for (let v = 3; v < al - 3; v += 7) g.fillRect(2, v, an - 4, 2.4);
    }
    g.globalAlpha = 0.8; g.strokeStyle = rnd() > 0.5 ? '#8f8a5c' : '#d2c29a'; g.lineWidth = 2.5; g.strokeRect(0, 0, an, al);
    g.restore();
  }
  const traza = pts => { g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.closePath(); };
  for (const a of d.areas) {
    traza(a.pts);
    g.fillStyle = COLOR_AREA[a.kind] || '#bda982';
    g.fill();
    if (a.kind !== 'vineyard') continue;
    g.save(); g.clip();
    const [x0, y0, x1, y1] = caja(a.pts), R = Math.hypot(x1 - x0, y1 - y0) / 2;
    g.translate((x0 + x1) / 2, (y0 + y1) / 2); g.rotate(orientacion(a.pts));
    g.fillStyle = rnd() > 0.5 ? '#6e7f3f' : '#7c8a45';
    for (let v = -R; v < R; v += 5) g.fillRect(-R, v, 2 * R, 2);
    g.restore();
  }
  // Alrededor de las casas no hay campo, sino suelo urbano.
  g.fillStyle = g.strokeStyle = '#ada290';
  g.lineJoin = 'round';
  for (const p of mapa.edificios) {
    traza(p.pts);
    g.lineWidth = p.estilo === 'nave' ? 9 : 14;
    g.stroke(); g.fill();
  }
  // Las vías también quedan pintadas: de lejos sustituyen a la geometría.
  g.lineCap = 'round';
  for (const v of d.roads) {
    g.beginPath();
    v.pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1]));
    g.strokeStyle = v.kind === 'track' || v.kind === 'path' ? '#a9875c' : '#77756f';
    g.lineWidth = ANCHOS[v.kind] ?? 4;
    g.stroke();
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0, n = 60000 * (W / 2048) ** 2; i < n; i++) {
    g.fillStyle = rnd() > 0.5 ? 'rgba(255,240,200,0.10)' : 'rgba(70,50,25,0.10)';
    g.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 3, 1 + rnd() * 3);
  }
  return c;
}

function grano() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d'), rnd = azar(5);
  g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 7000; i++) {
    const v = Math.floor(80 + rnd() * 100);
    g.fillStyle = `rgb(${v},${v},${v})`;
    g.fillRect(rnd() * 256, rnd() * 256, 1 + rnd() * 3, 1 + rnd() * 3);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

export const BLOQUE = 50; // celdas de rejilla por trozo de terreno (500 m)

/**
 * Terreno por trozos de 500 m y tres niveles (malla de 10, 20 y 40 m), con su textura general.
 * Las mallas se piden por trozo y nivel; la textura se pinta con `pintar()`.
 */
export function crearTerreno(mapa, renderer) {
  const t = mapa.terreno;
  const detalle = grano();
  const material = new THREE.MeshLambertMaterial();
  material.onBeforeCompile = s => {
    s.uniforms.uGrano = { value: detalle };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vMetros;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMetros = position.xz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D uGrano;\nvarying vec2 vMetros;')
      .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= (0.55 + 0.9 * texture(uGrano, vMetros / 7.0).r) * (0.8 + 0.4 * texture(uGrano, vMetros / 61.0).r);');
  };
  const W = t.x1 - t.x0, H = t.y1 - t.y0;

  function geometria(xs, ys) {
    const n = xs.length * ys.length;
    const pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), nor = new Int8Array(n * 3);
    let k = 0, zmin = Infinity, zmax = -Infinity;
    for (let j = 0; j < ys.length; j++)
      for (let i = 0; i < xs.length; i++, k++) {
        const x = xs[i], y = ys[j], z = t.alturaEn(x, y);
        pos[k * 3] = x; pos[k * 3 + 1] = z; pos[k * 3 + 2] = -y;
        if (z < zmin) zmin = z; if (z > zmax) zmax = z;
        uv[k * 2] = Math.max(0, Math.min(1, (x - t.x0) / W)); uv[k * 2 + 1] = Math.max(0, Math.min(1, (y - t.y0) / H));
        const dx = (t.alturaEn(x + 5, y) - t.alturaEn(x - 5, y)) / 10, dy = (t.alturaEn(x, y + 5) - t.alturaEn(x, y - 5)) / 10;
        const l = Math.hypot(dx, 1, dy);
        nor[k * 3] = Math.round(-dx / l * 127); nor[k * 3 + 1] = Math.round(1 / l * 127); nor[k * 3 + 2] = Math.round(dy / l * 127);
      }
    const ind = new Uint16Array((xs.length - 1) * (ys.length - 1) * 6);
    k = 0;
    for (let j = 0; j + 1 < ys.length; j++)
      for (let i = 0; i + 1 < xs.length; i++) {
        const a = j * xs.length + i, b = a + 1, c = a + xs.length, d = c + 1;
        ind[k++] = a; ind[k++] = b; ind[k++] = d; ind[k++] = a; ind[k++] = d; ind[k++] = c; // diagonal a-d, como alturaEn
      }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3, true));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setIndex(new THREE.BufferAttribute(ind, 1));
    const x0 = xs[0], x1 = xs[xs.length - 1], y0 = ys[0], y1 = ys[ys.length - 1];
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3((x0 + x1) / 2, (zmin + zmax) / 2, -(y0 + y1) / 2), Math.hypot(x1 - x0, y1 - y0, zmax - zmin) / 2 + 0.1);
    geo.userData.bytes = pos.byteLength + uv.byteLength + nor.byteLength + ind.byteLength;
    geo.userData.triangulos = ind.length / 3;
    return geo;
  }
  const rango = (a, n) => Array.from({ length: n }, (_, k) => a + k * t.paso);

  let textura = null;
  return {
    material,
    origen: [t.x0, t.y0],
    lado: BLOQUE * t.paso,
    /** ¿Hay terreno en el trozo (i, j)? */
    existe: (i, j) => i >= 0 && j >= 0 && i * BLOQUE < t.nx - 1 && j * BLOQUE < t.ny - 1,
    /** Geometría del trozo (i, j) al nivel 0 (10 m), 1 (20 m) o 2 (40 m). */
    trozo(i, j, nivel) {
      const paso = 1 << nivel;
      const entresaca = l => l.filter((_, k) => k % paso === 0 || k === l.length - 1);
      const xs = entresaca(rango(t.x0 + i * BLOQUE * t.paso, Math.min(BLOQUE + 1, t.nx - i * BLOQUE)));
      const ys = entresaca(rango(t.y0 + j * BLOQUE * t.paso, Math.min(BLOQUE + 1, t.ny - j * BLOQUE)));
      return geometria(xs, ys);
    },
    /** Faldón exterior para que el mundo no acabe en el aire: cuatro geometrías fijas. */
    faldones() {
      const F = 1500;
      const borde = (n, a, paso) => [a - F, ...rango(a, n), a + (n - 1) * paso + F];
      const xs = borde(t.nx, t.x0, t.paso), ys = borde(t.ny, t.y0, t.paso);
      return [[xs, ys.slice(0, 2)], [xs, ys.slice(-2)], [xs.slice(0, 2), ys.slice(1, -1)], [xs.slice(-2), ys.slice(1, -1)]]
        .map(([fx, fy]) => geometria(fx, fy));
    },
    /** Pinta (o repinta) la textura general. lado: 2048 o 1024 px. */
    pintar(lado = 2048) {
      const lienzo = pintarSuelo(mapa, Math.min(lado, renderer.capabilities.maxTextureSize));
      const tex = new THREE.CanvasTexture(lienzo);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      // El lienzo solo hace falta para subirlo (16 MB): se suelta. Si se pierde el contexto, se repinta.
      tex.onUpdate = () => { lienzo.width = lienzo.height = 1; };
      if (textura) textura.dispose();
      material.map = textura = tex;
      material.needsUpdate = true;
    },
  };
}

/** Conserva la parte del polígono con a·x + b·y >= c (igual que en geom.js). */
function semiplano(p, a, b, c) {
  const out = [];
  for (let i = 0; i < p.length; i++) {
    const u = p[i], v = p[(i + 1) % p.length];
    const du = a * u[0] + b * u[1] - c, dv = a * v[0] + b * v[1] - c;
    if (du >= 0) out.push(u);
    if ((du >= 0) !== (dv >= 0)) {
      const t = du / (du - dv);
      out.push([u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t]);
    }
  }
  return out;
}

/**
 * Lo mismo que `drapear` de geom.js (mismo resultado, en el mismo orden), pero como generador que cede
 * el control cada pocas casillas del relieve: un triángulo grande de plaza o aparcamiento cruza cientos.
 */
function* drapearPorPartes(m, terreno, a, b, c, capa, alto, baldosa, col) {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (Math.abs(area) < 1e-5) return;
  if (area < 0) [b, c] = [c, b];
  const { x0, y0, paso } = terreno;
  const i0 = Math.floor((Math.min(a[0], b[0], c[0]) - x0) / paso), i1 = Math.floor((Math.max(a[0], b[0], c[0]) - x0) / paso);
  const j0 = Math.floor((Math.min(a[1], b[1], c[1]) - y0) / paso), j1 = Math.floor((Math.max(a[1], b[1], c[1]) - y0) / paso);
  let n = 0;
  for (let i = i0; i <= i1; i++)
    for (let j = j0; j <= j1; j++) {
      const X = x0 + i * paso, Y = y0 + j * paso;
      let p = semiplano([a, b, c], 1, 0, X);
      if (p.length >= 3) p = semiplano(p, -1, 0, -(X + paso));
      if (p.length >= 3) p = semiplano(p, 0, 1, Y);
      if (p.length >= 3) p = semiplano(p, 0, -1, -(Y + paso));
      if (++n % 12 === 0) yield;
      if (p.length < 3) continue;
      for (const s of [1, -1]) { // los dos triángulos de la casilla, separados por la diagonal
        const q = semiplano(p, s, -s, s * (X - Y));
        if (q.length < 3) continue;
        const v = q.map(e => [e[0], e[1], terreno.alturaEn(e[0], e[1]) + alto]);
        for (let k = 1; k + 1 < v.length; k++) m.plano3(v[0], v[k], v[k + 1], capa, baldosa, col);
      }
    }
}

// Altura sobre el terreno de cada capa (m).
const ALTO = { tierra: 0.035, acera: 0.05, bordillo: 0.07, firme: 0.09, linea: 0.125 };
const GRANDES = ['primary', 'primary_link', 'secondary', 'tertiary', 'tertiary_link'];
const ORDEN = ['path', 'track', 'footway', 'cycleway', 'steps', 'raceway', 'service', 'pedestrian',
  'living_street', 'unclassified', 'residential', 'tertiary_link', 'tertiary', 'secondary', 'primary_link', 'primary'];
export const LADO_SUELO = 250;

/**
 * Vías, plazas, agua y raíles pegados al relieve, por celdas de 250 m. Cada celda se genera
 * cuando hace falta con `construir(i, j)`; el resultado es idéntico al de generarlo todo de una vez.
 */
export function crearCalles(mapa) {
  const t = mapa.terreno, d = mapa.datos;

  const casco = v => v.pts.some(p => Math.hypot(p[0], p[1]) < 250);
  // Cada vía se parte en los tramos de dentro y fuera del casco antiguo (cambia el pavimento).
  const tramos = v => {
    const sal = [];
    for (let i = 1; i < v.pts.length; i++) {
      const a = v.pts[i - 1], b = v.pts[i];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 20));
      for (let k = 0; k < n; k++) {
        const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n];
        const q = [a[0] + (b[0] - a[0]) * (k + 1) / n, a[1] + (b[1] - a[1]) * (k + 1) / n];
        const dentro = Math.hypot((p[0] + q[0]) / 2, (p[1] + q[1]) / 2) < 240;
        const u = sal[sal.length - 1];
        if (u && u.casco === dentro) {
          if (k === 0) u.pts.push(q);
          else u.pts[u.pts.length - 1] = q;
        } else sal.push({ kind: v.kind, casco: dentro, pts: [p, q] });
      }
    }
    return sal;
  };

  // Lista ordenada de trabajos (el orden decide qué queda encima) e índice espacial.
  const trabajos = [], rej = new Rejilla(LADO_SUELO);
  const apuntar = (pts, margen, hacer) => {
    const c = caja(pts), w = { n: trabajos.length, hacer };
    trabajos.push(w);
    rej.meter(w, c[0] - margen, c[1] - margen, c[2] + margen, c[3] + margen);
  };
  const vias = d.roads.slice().sort((a, b) => ORDEN.indexOf(a.kind) - ORDEN.indexOf(b.kind));
  for (const v of vias.flatMap(tramos)) {
    const w = ANCHOS[v.kind] ?? 4, k = v.kind;
    const extra = Math.max(0, ORDEN.indexOf(k)) * 0.0008; // cruces sin parpadeo
    apuntar(v.pts, w / 2 + 2, function* ({ cinta }) {
      if (k === 'path' || k === 'track') yield* cinta(v.pts, w, CAPA.tierra, ALTO.tierra + extra, 4);
      else if ((k === 'footway' || k === 'steps') && !v.casco) yield* cinta(v.pts, w, CAPA.tierra, ALTO.tierra + extra, 4);
      else if (k === 'footway' || k === 'steps' || k === 'cycleway') yield* cinta(v.pts, w, CAPA.losa, ALTO.firme - 0.02 + extra, 2.4);
      else if (GRANDES.includes(k)) {
        yield* cinta(v.pts, w + 1.8, CAPA.liso, ALTO.acera + extra, 1, tono('#b9b09c'));
        yield* cinta(v.pts, w, CAPA.asfalto, ALTO.firme + extra, 5, k.startsWith('primary') ? gris(0.85) : gris(1));
      } else if (k === 'pedestrian') yield* cinta(v.pts, w, CAPA.losa, ALTO.firme + extra, 2.4, tono('#fff0da'));
      else if (v.casco) {
        yield* cinta(v.pts, w + 2.2, CAPA.losa, ALTO.acera + extra, 2);
        yield* cinta(v.pts, w * 0.82, CAPA.adoquin, ALTO.firme + extra, 2);
      } else {
        if (k !== 'service' && k !== 'raceway') {
          yield* cinta(v.pts, w + 2.6, CAPA.losa, ALTO.acera + extra, 2);
          yield* cinta(v.pts, w + 0.4, CAPA.liso, ALTO.bordillo + extra, 1, tono('#d8d2c2'));
        }
        yield* cinta(v.pts, w, CAPA.asfalto, ALTO.firme + extra, 5, gris(1.15));
      }
    });
  }
  for (const v of vias) {
    if (v.kind === 'primary') apuntar(v.pts, 5, function* ({ cinta, discontinua }) {
      yield* discontinua(v.pts, 0.25, CAPA.liso, ALTO.linea, 4, 4, tono('#f2efe4'));
      for (const s of [-4, 4]) yield* cinta(v.pts, 0.18, CAPA.liso, ALTO.linea, 1, tono('#e8e4d8'), s, false);
    });
    else if (v.kind === 'secondary' || v.kind === 'tertiary') apuntar(v.pts, 1, function* ({ discontinua }) {
      yield* discontinua(v.pts, 0.16, CAPA.liso, ALTO.linea, 3, 6, tono('#e8e4d8'));
    });
  }
  // Plazas y aparcamientos.
  for (const a of d.areas) {
    if (!['pedestrian', 'parking', 'platform'].includes(a.kind)) continue;
    const [capa, baldosa, col] = casco(a) ? [CAPA.adoquin, 2.4, gris(1.12)] : a.kind === 'parking' ? [CAPA.asfalto, 5, gris(1.5)] : [CAPA.losa, 2.4, gris(1)];
    let triangulos = null;
    apuntar(a.pts, 0.5, function* ({ triGrande }) {
      triangulos = triangulos || THREE.ShapeUtils.triangulateShape(a.pts.map(q => new THREE.Vector2(q[0], q[1])), []);
      for (const [i, j, k] of triangulos) yield* triGrande(a.pts[i], a.pts[j], a.pts[k], capa, 0.045, baldosa, col);
    });
  }
  for (const w of d.water) apuntar(w.pts, 3, function* ({ cinta }) { yield* cinta(w.pts, w.kind === 'canal' ? 4 : 2.6, CAPA.liso, 0.04, 1, tono('#6f9fb4')); });
  for (const r of d.rails) if (!r.tunnel) apuntar(r.pts, 4, function* ({ cinta, discontinua }) {
    yield* cinta(r.pts, r.highspeed ? 5 : 4.2, CAPA.tierra, 0.06, 2, gris(0.75));
    yield* discontinua(r.pts, 2.6, CAPA.liso, 0.1, 0.35, 0.9, tono('#4a3b2d'));
    yield* cinta(r.pts, 0.14, CAPA.liso, 0.15, 1, tono('#3a3d42'), 0.75, false);
    yield* cinta(r.pts, 0.14, CAPA.liso, 0.15, 1, tono('#3a3d42'), -0.75, false);
  });

  const deCelda = (i, j) => rej.buscar((i + 0.5) * LADO_SUELO, (j + 0.5) * LADO_SUELO, LADO_SUELO * 0.49);

  return {
    lado: LADO_SUELO,
    existe: (i, j) => deCelda(i, j).length > 0,
    /** Generador: devuelve las cuatro MallaC (una por cuadrante) de la celda (i, j); cede el control tras cada vía. */
    *construir(i, j) {
      // Cuatro mallas por celda (cuadrantes de 125 m): el mundo deja de dibujar las que quedan lejos.
      const x0 = i * LADO_SUELO, y0 = j * LADO_SUELO, x1 = x0 + LADO_SUELO, y1 = y0 + LADO_SUELO, mx = x0 + LADO_SUELO / 2, my = y0 + LADO_SUELO / 2;
      const mallas = [0, 1, 2, 3].map(() => new MallaC(2048));
      const destino = { en: (x, y) => mallas[(x >= mx ? 1 : 0) + (y >= my ? 2 : 0)] };
      // Cada triángulo va a la celda de su centro, igual que cuando se generaba todo junto.
      const tri = (a, b, c, capa, alto, baldosa, col) => {
        const cx = (a[0] + b[0] + c[0]) / 3, cy = (a[1] + b[1] + c[1]) / 3;
        if (cx < x0 || cx >= x1 || cy < y0 || cy >= y1) return;
        hechos++;
        drapear(destino, t, a, b, c, capa, alto, baldosa, col);
      };
      // Cede el control cada pocos triángulos recortados (cada uno cuesta unas décimas de milisegundo como mucho).
      let hechos = 0;
      const cede = () => hechos >= 10 && !(hechos = 0);
      function* cinta(pts, w, capa, alto, baldosa = 3, col, desfase = 0, junta = true) {
        const h = w / 2, m = h + Math.abs(desfase) + 0.1;
        for (let n = 1; n < pts.length; n++) {
          const a = pts[n - 1], b = pts[n];
          if (Math.max(a[0], b[0]) < x0 - m || Math.min(a[0], b[0]) > x1 + m || Math.max(a[1], b[1]) < y0 - m || Math.min(a[1], b[1]) > y1 + m) continue;
          const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
          if (l < 0.05) continue;
          const nx = -dy / l, ny = dx / l;
          const p = (q, s) => [q[0] + nx * (desfase + s), q[1] + ny * (desfase + s)];
          if (l > 25) { // tramo largo (raíles, autopista): cruza muchas casillas del relieve
            yield* triGrande(p(a, -h), p(b, -h), p(b, h), capa, alto, baldosa, col);
            yield* triGrande(p(a, -h), p(b, h), p(a, h), capa, alto, baldosa, col);
            continue;
          }
          tri(p(a, -h), p(b, -h), p(b, h), capa, alto, baldosa, col);
          tri(p(a, -h), p(b, h), p(a, h), capa, alto, baldosa, col);
          if (cede()) yield;
        }
        if (!junta) return;
        for (let n = 0; n < pts.length; n++) {
          const q = pts[n], u = pts[n - 1], s = pts[n + 1];
          if (q[0] < x0 - m || q[0] > x1 + m || q[1] < y0 - m || q[1] > y1 + m) continue;
          if (u && s) { // sin giro apreciable no hace falta junta
            const g1 = Math.atan2(q[1] - u[1], q[0] - u[0]), g2 = Math.atan2(s[1] - q[1], s[0] - q[0]);
            if (Math.abs(Math.atan2(Math.sin(g2 - g1), Math.cos(g2 - g1))) < 0.2) continue;
          }
          for (let k = 0; k < 6; k++) {
            const a = k * Math.PI / 3, b = (k + 1) * Math.PI / 3;
            tri(q, [q[0] + Math.cos(a) * h, q[1] + Math.sin(a) * h], [q[0] + Math.cos(b) * h, q[1] + Math.sin(b) * h], capa, alto, baldosa, col);
          }
          if (cede()) yield;
        }
      }
      function* discontinua(pts, w, capa, alto, trazo, hueco, col) {
        let s = 0, vueltas = 0;
        const paso = trazo + hueco, m = w / 2 + 0.1;
        for (let n = 1; n < pts.length; n++) {
          const a = pts[n - 1], b = pts[n];
          const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
          // Tramo entero fuera de la celda: se cuentan sus trazos sin recorrerlos uno a uno.
          if (Math.max(a[0], b[0]) < x0 - m || Math.min(a[0], b[0]) > x1 + m || Math.max(a[1], b[1]) < y0 - m || Math.min(a[1], b[1]) > y1 + m) {
            if (s < l) s += Math.ceil((l - s) / paso) * paso;
            s -= l;
            continue;
          }
          for (; s < l; s += paso) {
            if (++vueltas % 64 === 0) yield;
            const t0 = s / l, t1 = Math.min(1, (s + trazo) / l);
            yield* cinta([[a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0],
              [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1]], w, capa, alto, 1, col, 0, false);
          }
          s -= l;
        }
      }
      function* triGrande(a, b, c, capa, alto, baldosa, col) {
        const cx = (a[0] + b[0] + c[0]) / 3, cy = (a[1] + b[1] + c[1]) / 3;
        if (cx < x0 || cx >= x1 || cy < y0 || cy >= y1) return;
        yield* drapearPorPartes(destino.en(cx, cy), t, a, b, c, capa, alto, baldosa, col);
        yield;
      }
      const util = { tri, cinta, discontinua, triGrande };
      for (const w of deCelda(i, j).sort((a, b) => a.n - b.n)) { yield* w.hacer(util); yield; }
      return mallas;
    },
  };
}
