// Piezas que las misiones ponen en el mundo: decorado sencillo de cajas, muñecos para los personajes
// sin recortable y la baliza del objetivo. Coordenadas de cada modelo: x delante, y a la izquierda,
// z arriba, origen en el suelo (las mismas de los decorados de las cinemáticas).
// `choca`: rectángulo [cx, cy, ancho en x, largo en y] que frena al jugador a pie (solo a él).
import * as THREE from '../../vendor/three.module.js';
import { Malla } from '../geom.js';
import { modeloTorso, modeloPierna } from '../modelos.js';

const c = (m, x, y, z0, z1, dx, dy, color) => m.caja(x, y, dx, dy, z0, z1, color);
const octo = (x, y, r) => Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) * Math.PI / 4; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });

export const MODELOS = {
  /** Masía: la fachada mira a +x y queda en x = 0; el cuerpo va de x = -8 a 0. Variantes: 'porche', 'okupa'. */
  masia: {
    choca: [-4, 0, 8, 12],
    hacer(m, variante) {
      const muro = variante === 'okupa' ? '#cdb690' : '#d9c3a0', teja = '#a8553a', piedra = '#9b8d76', viga = '#6b4a30';
      c(m, -4, 0, -2, 5, 8, 12, muro);
      c(m, -4, 0, 5, 5.3, 8.8, 12.8, teja); c(m, -4, 0, 5.3, 5.65, 6, 12.8, teja); c(m, -4, 0, 5.65, 5.95, 3, 12.8, '#8f4530');
      c(m, 0.03, -0.4, 0, 2.2, 0.08, 1.4, '#4a3020');
      for (const y of [-3.8, 3]) { c(m, 0.03, y, 1.05, 2.15, 0.08, 0.95, '#3a3f45'); c(m, 0.07, y, 0.93, 1.05, 0.18, 1.15, piedra); }
      for (const y of [-3.7, -0.4, 3]) { c(m, 0.03, y, 3.4, 4.3, 0.08, 0.75, '#3a3f45'); c(m, 0.07, y, 3.28, 3.4, 0.16, 0.95, piedra); }
      c(m, -4, 0, -2, 0.5, 8.1, 12.1, piedra);
      if (variante === 'porche') {
        c(m, 1.65, 0, -2, 0.04, 3.4, 9.6, '#b07a58');
        for (const y of [-4.6, -1.9, 1.9, 4.6]) c(m, 3.15, y, 0, 2.55, 0.24, 0.24, viga);
        c(m, 3.15, 0, 2.55, 2.75, 0.22, 9.6, viga); c(m, 1.7, 0, 2.75, 2.9, 3.5, 9.9, teja);
        m.prisma(octo(0.6, 4.3, 0.34), 0, 0.8, '#b5744c');
      } else if (variante === 'okupa') {
        // Manchas de pintura, una sábana en la ventana y trastos en la era.
        for (const [y, z, col] of [[-5.2, 1.1, '#e84393'], [-2.6, 0.9, '#27ae60'], [1.6, 1.3, '#f1c40f'], [4.9, 1.0, '#2e86c1'], [5.3, 2.4, '#e67e22']]) c(m, 0.03, y, z, z + 0.9, 0.06, 0.9, col);
        c(m, 0.06, 3, 2.3, 3.4, 0.05, 1.3, '#ece6d6');
        c(m, 2.4, 4.2, 0, 0.45, 0.9, 1.6, '#7a5130'); c(m, 2.4, -4.6, 0, 0.75, 1.1, 1.1, '#5e6a72');
      }
    },
  },
  /** Tapia baja: se salta. El largo va en y. */
  tapia: {
    choca: [0, 0, 0.5, 9.4], salta: true,
    hacer(m) {
      c(m, 0, 0, -0.6, 1.0, 0.45, 9.4, '#b9a98b'); c(m, 0, 0, 1.0, 1.08, 0.6, 9.5, '#8f8166');
      for (let i = 0; i < 9; i++) c(m, 0.24, -4.2 + i * 1.05, 0.15 + (i % 3) * 0.24, 0.33 + (i % 3) * 0.24, 0.03, 0.5, '#a6967a');
    },
  },
  /** Muro del mirador: se pinta por la cara de -x. */
  muro: {
    choca: [0, 0, 0.4, 6.2],
    hacer(m) {
      c(m, 0, 0, -1, 2.3, 0.4, 6.2, '#cfc3ab'); c(m, 0, 0, 2.3, 2.42, 0.56, 6.4, '#9b8d76');
      for (const y of [-3.1, 3.1]) c(m, 0, y, -1, 2.6, 0.6, 0.5, '#b3a58a');
    },
  },
  trampilla: {
    hacer(m) {
      c(m, 0, 0, 0.02, 0.1, 1.3, 1.3, '#6b4a30'); c(m, 0, 0, 0.1, 0.13, 1.1, 1.1, '#7b5636');
      for (const y of [-0.3, 0.3]) c(m, 0, y, 0.13, 0.15, 1.1, 0.05, '#4d3622');
      c(m, 0.4, 0, 0.13, 0.19, 0.1, 0.22, '#2b2b2b');
    },
  },
  papel: { hacer(m) { c(m, 0, 0, 1.35, 1.78, 0.02, 0.32, '#f4f1e4'); c(m, 0.012, 0, 1.72, 1.76, 0.02, 0.2, '#8a1f1f'); } },
  botes: {
    hacer(m) {
      const col = ['#e84393', '#27ae60', '#f1c40f', '#2e86c1', '#e67e22', '#8e44ad', '#ecf0f1', '#c0392b'];
      col.forEach((k, i) => { const x = (i % 4) * 0.16 - 0.24, y = Math.floor(i / 4) * 0.17 - 0.08; m.prisma(octo(x, y, 0.06), 0, 0.2, k); m.prisma(octo(x, y, 0.03), 0.2, 0.25, '#d8d8d8'); });
    },
  },
  /** Perro mediano, mirando a +x. */
  perro: {
    hacer(m) {
      c(m, 0, 0, 0.28, 0.52, 0.62, 0.24, '#8a6238'); c(m, 0.36, 0, 0.42, 0.66, 0.24, 0.2, '#8a6238'); c(m, 0.5, 0, 0.44, 0.54, 0.14, 0.12, '#6b4a2a');
      for (const y of [-0.08, 0.08]) c(m, 0.36, y, 0.66, 0.74, 0.06, 0.05, '#5e4026');
      for (const x of [-0.22, 0.22]) for (const y of [-0.08, 0.08]) c(m, x, y, 0, 0.28, 0.07, 0.07, '#7a5530');
      c(m, -0.36, 0, 0.46, 0.52, 0.18, 0.05, '#7a5530');
    },
  },
};

const material = new THREE.MeshLambertMaterial({ vertexColors: true });

export function crearProp(modelo, variante) {
  if (modelo === 'firma') return firma(variante || 'CLAN');
  const def = MODELOS[modelo];
  if (!def) throw new Error(`Misiones: no hay modelo «${modelo}»`);
  const m = new Malla();
  def.hacer(m, variante);
  const malla = new THREE.Mesh(m.geometria(), material);
  malla.castShadow = true;
  return malla;
}

/** La firma pintada: un plano con el trazo, mirando a +x. */
function firma(texto) {
  const lienzo = document.createElement('canvas');
  lienzo.width = 256; lienzo.height = 128;
  const g = lienzo.getContext('2d');
  g.lineJoin = g.lineCap = 'round';
  g.font = 'italic 900 78px "Arial Black", Impact, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.translate(128, 64); g.rotate(-0.09);
  g.lineWidth = 12; g.strokeStyle = '#141414'; g.strokeText(texto, 0, 0);
  g.fillStyle = '#e84393'; g.fillText(texto, 0, 0);
  g.lineWidth = 5; g.strokeStyle = '#ffd34d'; g.beginPath(); g.moveTo(-112, 44); g.quadraticCurveTo(0, 62, 114, 36); g.stroke();
  const tex = new THREE.CanvasTexture(lienzo);
  tex.colorSpace = THREE.SRGBColorSpace;
  const plano = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  plano.rotation.y = Math.PI / 2;    // la cara pasa de +z a +x
  plano.position.y = 1.25;
  const grupo = new THREE.Group();
  grupo.add(plano);
  return grupo;
}

/** Muñeco de piezas para quien no tiene recortable. Misma interfaz mínima que las figuras: grupo, poner, animar. */
export function crearMuneco(materialMundo, { color = '#7f8c8d', gorra = '#3a3a3a', pantalon = '#3b4252', icono = false } = {}) {
  const grupo = new THREE.Group();
  const cuerpo = new THREE.Mesh(modeloTorso(color, gorra), materialMundo);
  cuerpo.castShadow = true;
  grupo.add(cuerpo);
  const piernas = [-0.14, 0.14].map(z => { const p = new THREE.Mesh(modeloPierna(pantalon), materialMundo); p.position.set(0, 0.86, z); grupo.add(p); return p; });
  if (icono) grupo.add(puntoCliente());
  let clip = 'reposo', fase = 0;
  return {
    grupo,
    poner(n) { clip = n; },
    segunVelocidad(v) { clip = v < 0.15 ? 'reposo' : 'andar'; },
    animar(dt) {
      fase += dt * (clip === 'andar' ? 8 : clip === 'correr' ? 12 : 0);
      const a = clip === 'reposo' || clip === 'sentado' ? 0 : Math.sin(fase) * 0.55;
      piernas[0].rotation.z = a; piernas[1].rotation.z = -a;
    },
  };
}

/** El «icono discreto» de los clientes: un punto sobre la cabeza. */
export function puntoCliente() {
  const p = new THREE.Mesh(new THREE.OctahedronGeometry(0.11), new THREE.MeshBasicMaterial({ color: '#b7e36a' }));
  p.position.y = 2.15;
  p.userData.gira = true;
  return p;
}

export function crearPerro() {
  const malla = crearProp('perro');
  const grupo = new THREE.Group();
  grupo.add(malla);
  return { grupo, poner() {}, segunVelocidad() {}, animar() {} };
}

/** Baliza del objetivo: columna de luz y aro en el suelo. */
export function crearBaliza(color = '#ffd34d') {
  const grupo = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide });
  const columna = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 34, 20, 1, true), mat);
  columna.position.y = 17;
  const aro = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 28), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide }));
  aro.rotation.x = -Math.PI / 2; aro.position.y = 0.12;
  grupo.add(columna, aro);
  grupo.renderOrder = 5;
  grupo.visible = false;
  return grupo;
}
