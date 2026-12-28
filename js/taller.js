// Talleres: se lleva el vehículo abollado o averiado hasta uno, se para dentro del círculo y se toca «Reparar».
// Documentado en SISTEMAS.md («Taller»). Precios y forma de pago son provisionales: los decide el autor.
import * as THREE from '../vendor/three.module.js';
import { Malla } from './geom.js';
import { partida } from './guardado/estado.js';

/** Dónde hay taller: los dos que OpenStreetMap marca en el término y uno en el polígono del Foix. Nombres inventados. */
export const TALLERES = [
  { id: 'raval', nombre: 'Taller', x: -186.7, y: -352.3 },
  { id: 'banyeres', nombre: 'Taller de Banyeres', x: -1665.3, y: 1228.6 },
  { id: 'foix', nombre: 'Taller del polígon', x: 1556, y: 1592 },
];
/** Precio por estado del vehículo: 1 abollado, 2 averiado. Provisional. */
export const PRECIOS = { 1: 30, 2: 80 };
const RADIO = 9, COLOR = '#f39c12';

const emitir = (tipo, detalle) => dispatchEvent(new CustomEvent(tipo, { detail: detalle }));

/** Cartel con su texto pintado en un lienzo (una textura pequeña por taller). */
function cartel(texto) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 96;
  const g = c.getContext('2d');
  g.fillStyle = '#1d3f72'; g.fillRect(0, 0, 256, 96);
  g.strokeStyle = COLOR; g.lineWidth = 8; g.strokeRect(4, 4, 248, 88);
  g.fillStyle = '#fff'; g.font = '800 46px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(texto, 128, 50, 230);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const RODADA = s => !['path', 'footway', 'steps', 'primary', 'primary_link'].includes(s.kind);
/** ¿Cabe un coche andando en línea recta de a a b? */
function pasoLibre(mapa, ax, ay, bx, by) {
  const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 1.5));
  for (let i = 0; i <= n; i++) { const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n; if (mapa.edificioEn(x, y) || !mapa.libre(x, y, 1.3)) return false; }
  return true;
}
/**
 * Dónde se pinta el círculo: el punto de calzada más cercano al taller que esté despejado (sin fachadas dentro) y con
 * la calle abierta 14 m hacia los dos lados, para que se entre y se salga sin rodear un muro. Si no hay ninguno a
 * 90 m, la calzada más cercana sin más.
 */
function sitio(mapa, t) {
  let mejor = null, md = Infinity;
  for (let gx = -90; gx <= 90; gx += 6) for (let gy = -90; gy <= 90; gy += 6) {
    const v = mapa.viaCercana(t.x + gx, t.y + gy, RODADA, 5);
    if (!v) continue;
    const d = Math.hypot(v.x - t.x, v.y - t.y);
    if (d >= md || !mapa.libre(v.x, v.y, 3.5) || mapa.edificioEn(v.x, v.y)) continue;
    const l = Math.hypot(v.s.b[0] - v.s.a[0], v.s.b[1] - v.s.a[1]) || 1, ux = (v.s.b[0] - v.s.a[0]) / l * 14, uy = (v.s.b[1] - v.s.a[1]) / l * 14;
    if (!pasoLibre(mapa, v.x, v.y, v.x + ux, v.y + uy) || !pasoLibre(mapa, v.x, v.y, v.x - ux, v.y - uy)) continue;
    md = d; mejor = [v.x, v.y];
  }
  if (mejor) return mejor;
  const via = mapa.viaCercana(t.x, t.y, RODADA, 300);
  const [x, y] = via ? [via.x, via.y] : [t.x, t.y];
  return mapa.libre(x, y, 2) ? [x, y] : mapa.puntoLibre(x, y, 2);
}

/**
 * Ruta por calles (Dijkstra sobre las vías rodadas del mapa, sin sentidos únicos). Devuelve ruta(a, b) → [{x, y}…]
 * desde a hasta b pasando por los cruces, o null si no hay camino.
 */
export function crearRutas(mapa) {
  const nodos = new Map();
  const nodo = p => { const k = Math.round(p[0] * 2) + ',' + Math.round(p[1] * 2); let n = nodos.get(k); if (!n) nodos.set(k, n = { x: p[0], y: p[1], sal: [] }); return n; };
  for (const r of mapa.datos.roads) {
    if (['path', 'footway', 'steps'].includes(r.kind)) continue;
    for (let i = 1; i < r.pts.length; i++) {
      const a = nodo(r.pts[i - 1]), b = nodo(r.pts[i]), l = Math.hypot(b.x - a.x, b.y - a.y);
      if (a !== b) { a.sal.push({ n: b, l }); b.sal.push({ n: a, l }); }
    }
  }
  const lista = [...nodos.values()];
  /** Extremo de calle más cercano al que se llega en línea recta sin atravesar un edificio (si no, el más cercano). */
  const cerca = (x, y) => {
    const orden = lista.map(n => [Math.hypot(n.x - x, n.y - y), n]).filter(q => q[0] < 150).sort((p, q) => p[0] - q[0]).slice(0, 8);
    for (const [d, n] of orden) { let libre = true; for (let t = 1; t < d && libre; t += 1) libre = !mapa.edificioEn(x + (n.x - x) * t / d, y + (n.y - y) * t / d); if (libre) return n; }
    return orden[0]?.[1] || null;
  };
  return (a, b) => {
    const ini = cerca(a.x, a.y), fin = cerca(b.x, b.y);
    if (!ini || !fin) return null;
    const coste = new Map([[ini, 0]]), previo = new Map(), hechos = new Set(), cola = [[0, ini]];
    while (cola.length) {
      let m = 0; for (let i = 1; i < cola.length; i++) if (cola[i][0] < cola[m][0]) m = i;
      const [c0, u] = cola[m]; cola[m] = cola[cola.length - 1]; cola.pop();
      if (hechos.has(u)) continue;
      hechos.add(u);
      if (u === fin) break;
      for (const s of u.sal) { const c = c0 + s.l; if (c < (coste.get(s.n) ?? Infinity)) { coste.set(s.n, c); previo.set(s.n, u); cola.push([c, s.n]); } }
    }
    if (ini !== fin && !previo.has(fin)) return null;
    const r = [{ x: b.x, y: b.y }];
    for (let u = fin; u; u = previo.get(u)) r.unshift({ x: u.x, y: u.y });
    r.unshift({ x: a.x, y: a.y });
    return r;
  };
}

/**
 * juego: window.__juego (usa mapa, escena, mundo.material, fisica, hud). Devuelve { lugares, cercano, precio, reparar, actualizar }.
 */
export function crearTaller(juego) {
  const { mapa, escena } = juego;
  const lugares = [];
  // El círculo va 6 cm por encima del asfalto: con desplazamiento de profundidad para que no parpadee de lejos.
  const matSuelo = juego.mundo.material.clone();
  matSuelo.polygonOffset = true; matSuelo.polygonOffsetFactor = -2; matSuelo.polygonOffsetUnits = -4;
  const geoCartel = new THREE.PlaneGeometry(2.6, 0.98), matCartel = new THREE.MeshBasicMaterial({ map: cartel('TALLER') });
  for (const t of TALLERES) {
    // En la calzada más cercana al punto, para que se pueda llegar con cualquier vehículo.
    let [x, y] = sitio(mapa, t);
    const l = { ...t, x, y, radio: RADIO };
    // Círculo pintado en el suelo (sigue el relieve) y poste con cartel: una malla de color y un cartel con textura.
    const m = new Malla(), N = 28;
    const h = (px, py) => mapa.alturaEn(px, py) - mapa.alturaEn(x, y) + 0.15;
    for (let i = 0; i < N; i++) {
      const a = i / N * Math.PI * 2, b = (i + 1) / N * Math.PI * 2;
      const p = (ang, r) => { const px = Math.cos(ang) * r, py = Math.sin(ang) * r; return [px, h(x + px, y + py), -py]; };
      if (i % 2 === 0) m.quad(p(a, RADIO - 0.7), p(b, RADIO - 0.7), p(b, RADIO), p(a, RADIO), COLOR);
    }
    // El poste, fuera de la calzada si hay sitio.
    let px = RADIO + 0.6, py = 0;
    for (let a = 0; a < 6.3; a += 0.4) {
      const qx = Math.cos(a) * (RADIO + 0.6), qy = Math.sin(a) * (RADIO + 0.6);
      if (!mapa.enVia?.(x + qx, y + qy) && mapa.libre(x + qx, y + qy, 0.5)) { px = qx; py = qy; break; }
    }
    const base = h(x + px, y + py) - 0.15;
    m.caja(px, py, 0.16, 0.16, base, base + 4.3, '#4a4f55');
    m.caja(px, py, 0.5, 0.5, base, base + 0.25, '#3a3d42');
    const grupo = new THREE.Group();
    grupo.position.set(x, mapa.alturaEn(x, y), -y);
    grupo.add(new THREE.Mesh(m.geometria(), matSuelo));
    // Cartel de dos caras (dos planos espalda con espalda, para que el texto se lea por los dos lados).
    for (const giro of [0, Math.PI]) {
      const panel = new THREE.Mesh(geoCartel, matCartel);
      panel.position.set(px, base + 3.75, -py);
      panel.rotation.y = Math.atan2(py, px) + Math.PI / 2 + giro;   // de canto al círculo: se lee al llegar por la calle
      grupo.add(panel);
    }
    escena.add(grupo);
    l.grupo = grupo;
    lugares.push(l);
  }

  const cercano = (x, y) => {
    let mejor = null, md = Infinity;
    for (const l of lugares) { const d = Math.hypot(l.x - x, l.y - y); if (d < md) { md = d; mejor = l; } }
    return mejor && { taller: mejor, distancia: md };
  };
  const roto = v => !!v && (v.dano > 0 || v.caido);
  const precio = v => PRECIOS[Math.min(2, v?.dano | 0)] || 0;

  // Botón propio, donde va el claxon (que se oculta mientras tanto): sigue habiendo seis botones.
  const boton = Object.assign(document.createElement('div'), { id: 't-reparar', className: 'boton', hidden: true });
  boton.innerHTML = '<b>Reparar</b><small></small>';
  document.body.appendChild(boton);
  const aviso = texto => {
    const a = document.getElementById('m-aviso');
    if (!a) return;
    a.textContent = texto; a.style.opacity = 1;
    clearTimeout(aviso.t); aviso.t = setTimeout(() => (a.style.opacity = 0), 2600);
  };

  /** Repara el vehículo que se conduce si está parado en un taller. Devuelve {hecho, precio, apano} o null. */
  function reparar() {
    const v = juego.conduce, c = v && cercano(v.x, v.y);
    if (!roto(v) || !c || c.distancia > RADIO || Math.abs(v.v) > 1.5) return null;
    const cuesta = precio(v), d = partida.estado?.jugador?.dinero || { limpio: 0, sucio: 0 };
    let r;
    if (d.limpio + d.sucio >= cuesta) {
      // Se paga primero con dinero limpio y el resto con sucio (provisional).
      const limpio = Math.min(d.limpio, cuesta);
      if (cuesta) try { partida.hacer('dinero', { limpio: -limpio, sucio: -(cuesta - limpio) }); } catch { /* sin guardado */ }
      juego.fisica.reparar(v);
      r = { hecho: true, precio: cuesta, apano: false };
      aviso(cuesta ? `Como nuevo: ${cuesta} €` : 'Como nuevo');
      if (cuesta) emitir('juego:dinero');
    } else if (v.dano >= 2) {
      // Sin dinero no se queda tirado: un apaño gratis lo deja andando, aunque abollado.
      juego.fisica.ponerDano(v, { dano: 1, golpes: 7, lado: v.abolladura, caido: 0 });
      juego.fisica.eventos.emitir('vehiculo:dano', { vehiculo: v, estado: 1 });
      r = { hecho: true, precio: 0, apano: true };
      aviso(`No te llega para los ${cuesta} €: te hacen un apaño gratis`);
    } else {
      r = { hecho: false, precio: cuesta, apano: false };
      aviso(`Arreglarlo son ${cuesta} € y no te llega`);
    }
    emitir('taller:reparado', { vehiculo: v, taller: c.taller.id, ...r });
    dispatchEvent(new Event('partida:guardar'));
    return r;
  }
  boton.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); reparar(); });
  addEventListener('keydown', e => { if (e.code === 'KeyT' && !e.repeat) reparar(); });

  let visto = '';
  const api = {
    lugares, cercano, precio, reparar,
    /** Cada fotograma: enseña el botón cuando se puede reparar y los carteles solo de cerca. */
    actualizar(conduce, x, y) {
      const c = cercano(x, y);
      for (const l of lugares) l.grupo.visible = Math.hypot(l.x - x, l.y - y) < 320;
      const puede = roto(conduce) && c && c.distancia <= RADIO && Math.abs(conduce.v) < 1.5;
      const texto = puede ? `${precio(conduce)} €` : '';
      if (texto !== visto) {
        visto = texto;
        boton.hidden = !puede;
        boton.querySelector('small').textContent = texto;
        document.body.classList.toggle('t-en-taller', !!puede);
      }
    },
  };

  // Con el vehículo roto, el minimapa dibuja la ruta por calles hasta el taller más cercano (se rehace cada 1,5 s):
  // el punto y el rótulo se ven a través de los edificios y en línea recta llevaban contra un muro.
  let buscar = null, ruta = null, tRuta = -Infinity;
  api.ruta = () => {
    const v = juego.conduce;
    if (!roto(v)) { ruta = null; tRuta = -Infinity; return null; }
    const ahora = performance.now();
    if (ahora - tRuta > 1500) {
      tRuta = ahora;
      const c = cercano(v.x, v.y);
      try { buscar ??= crearRutas(mapa); ruta = c && c.distancia > RADIO ? buscar({ x: v.x, y: v.y }, c.taller) : null; } catch (e) { console.warn('Taller, ruta:', e.message); ruta = null; }
    } else if (ruta) ruta[0] = { x: v.x, y: v.y };
    return ruta && { puntos: ruta, color: COLOR };
  };
  juego.hud?.rutas?.push(api.ruta);

  // En el minimapa: siempre los que caben; con el vehículo roto, el más cercano se queda en el borde para guiar.
  if (juego.hud) {
    for (const l of lugares) {
      juego.hud.marcas.push({ x: l.x, y: l.y, color: COLOR, guia: () => roto(juego.conduce) && cercano(juego.conduce.x, juego.conduce.y)?.taller === l });
      // El rótulo se ve a través de los edificios: lleva el nombre de la calle por la que se entra.
      const calle = mapa.viaCercana(l.x, l.y, RODADA, 6)?.s.name;
      juego.hud.rotulos.push({ nombre: calle ? `${l.nombre} · ${calle}` : l.nombre, x: l.x, y: l.y, z: 5.2, alcance: 110 });
    }
  }
  return api;
}
