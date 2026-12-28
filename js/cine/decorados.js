// Piezas de escenografía para lo que el mapa no tiene. Coordenadas propias: x delante,
// y izquierda, z arriba; origen en el suelo. Una pieza = una llamada de dibujo.
import * as THREE from '../../vendor/three.module.js';
import { Malla } from '../geom.js';

const c = (m, x, y, z0, z1, dx, dy, color) => m.caja(x, y, dx, dy, z0, z1, color);
const octo = (x, y, r) => Array.from({ length: 8 }, (_, i) => {
  const a = (i + 0.5) * Math.PI / 4;
  return [x + Math.cos(a) * r, y + Math.sin(a) * r];
});

export const DECORADOS = {
  /** Masía con porche. La fachada mira a +X y queda en x = 0; el porche llega a x = 3,2. */
  masia(m) {
    const muro = '#d9c3a0', viga = '#6b4a30', teja = '#a8553a', piedra = '#9b8d76';
    c(m, -2.6, 0, -1, 4.9, 5.2, 11, muro);
    c(m, -2.6, 0, 4.9, 5.15, 5.8, 11.6, teja);
    c(m, -2.6, 0, 5.15, 5.45, 3.6, 11.6, teja);
    c(m, -2.6, 0, 5.45, 5.7, 1.4, 11.6, '#8f4530');
    // Puerta de arco y ventanas con postigos.
    c(m, 0.02, -0.4, 0, 2.15, 0.06, 1.3, '#4a3020');
    c(m, 0.03, -0.4, 2.15, 2.35, 0.06, 1.0, '#4a3020');
    c(m, 0.06, -0.4, 0, 2.2, 0.02, 0.05, '#2e1d12');
    for (const y of [-3.7, 2.7]) {
      c(m, 0.02, y, 1.05, 2.15, 0.06, 0.9, '#3a3f45');
      for (const d of [-0.65, 0.65]) c(m, 0.05, y + d, 1.0, 2.2, 0.06, 0.34, '#4f6b4a');
      c(m, 0.08, y, 0.95, 1.05, 0.16, 1.1, piedra);
    }
    for (const y of [-3.6, -0.4, 2.8]) { c(m, 0.02, y, 3.4, 4.3, 0.06, 0.7, '#3a3f45'); c(m, 0.05, y, 3.3, 3.4, 0.14, 0.9, piedra); }
    for (let i = 0; i < 26; i++) {
      const y = -5.3 + (i * 2.71) % 10.6, z = (i * 1.37) % 1.1;
      c(m, 0.015, y, z, z + 0.22, 0.04, 0.45, i % 2 ? '#c2ae8c' : '#cdb995');
    }
    // Porche: solera, pilares y tejadillo.
    c(m, 1.65, 0, -1, 0.04, 3.4, 9.6, '#b07a58');
    for (const y of [-4.6, -1.9, 1.9, 4.6]) { c(m, 3.15, y, 0, 2.55, 0.24, 0.24, viga); c(m, 3.15, y, 0, 0.3, 0.36, 0.36, piedra); }
    c(m, 3.15, 0, 2.55, 2.75, 0.22, 9.6, viga);
    c(m, 1.7, 0, 2.75, 2.88, 3.5, 9.9, teja);
    c(m, 1.0, 0, 2.88, 3.0, 2.1, 9.9, '#8f4530');
    // Parra, tinaja y leña.
    for (let i = 0; i < 22; i++) c(m, 3.22 + (i % 3) * 0.03, -4.6 + i * 0.44, 2.55 - (i * 7 % 5) * 0.09, 2.82, 0.1, 0.34, i % 3 ? '#5f8a3c' : '#77a04a');
    m.prisma(octo(0.55, 4.3, 0.28), 0, 0.35, '#a96a45'); m.prisma(octo(0.55, 4.3, 0.38), 0.35, 0.8, '#b5744c'); m.prisma(octo(0.55, 4.3, 0.22), 0.8, 0.98, '#a96a45');
    for (let f = 0; f < 3; f++) for (let k = 0; k < 6 - f; k++) c(m, 0.35, -5 + k * 0.24 + f * 0.12, f * 0.17, f * 0.17 + 0.16, 0.6, 0.21, k % 2 ? '#8b5e38' : '#7a5130');
  },
  /** Mesa de porche con el porrón de vino y un plato. */
  mesa(m) {
    c(m, 0, 0, 0.72, 0.78, 0.8, 1.2, '#7b5636');
    for (const x of [-0.32, 0.32]) for (const y of [-0.5, 0.5]) c(m, x, y, 0, 0.72, 0.08, 0.08, '#5e4028');
    m.prisma(octo(-0.1, 0.35, 0.09), 0.78, 0.92, '#8a2434'); m.prisma(octo(-0.1, 0.35, 0.05), 0.92, 1.04, '#cfe0d8');
    c(m, -0.1, 0.45, 0.93, 0.97, 0.03, 0.16, '#cfe0d8');
    m.prisma(octo(0.1, -0.3, 0.13), 0.78, 0.8, '#e8e2d4');
  },
  /** Silla baja de enea. Respaldo a -X. */
  silla(m) {
    c(m, 0, 0, 0.4, 0.46, 0.42, 0.42, '#c9a15c');
    for (const x of [-0.18, 0.18]) for (const y of [-0.18, 0.18]) c(m, x, y, 0, 0.4, 0.05, 0.05, '#6b4a30');
    for (const y of [-0.18, 0.18]) c(m, -0.2, y, 0.46, 1.0, 0.05, 0.05, '#6b4a30');
    for (const z of [0.66, 0.84]) c(m, -0.2, 0, z, z + 0.08, 0.04, 0.36, '#8a6238');
  },
  /** Cojín de puntaire sobre su caballete, delante de la silla. */
  cojin(m) {
    m.prisma(octo(0, 0, 0.17), 0.56, 0.68, '#7a4a86');
    c(m, 0, 0, 0.68, 0.7, 0.24, 0.16, '#f2ecd9');
    for (let i = 0; i < 7; i++) c(m, -0.16, -0.15 + i * 0.05, 0.53, 0.66, 0.02, 0.018, '#d9b27a');
    for (const y of [-0.12, 0.12]) c(m, 0.02, y, 0, 0.56, 0.05, 0.05, '#6b4a30');
  },
  banco(m) {
    for (const y of [-0.7, 0.7]) c(m, 0, y, 0, 0.44, 0.45, 0.08, '#3a3d42');
    for (const x of [-0.14, 0.02, 0.18]) c(m, x, 0, 0.44, 0.49, 0.13, 1.7, '#8a5f3a');
    for (const z of [0.66, 0.86]) c(m, -0.25, 0, z, z + 0.13, 0.05, 1.7, '#8a5f3a');
    for (const y of [-0.7, 0.7]) c(m, -0.25, y, 0.44, 0.99, 0.05, 0.08, '#3a3d42');
  },
  /** Balcón de forja con la puerta entreabierta (mira a +X). El suelo del balcón queda en z = 0. */
  balcon(m) {
    c(m, -0.06, 0, -0.1, 2.5, 0.14, 1.5, '#cbbb9c');
    c(m, 0, -0.32, 0, 2.3, 0.05, 0.62, '#5d7a66');
    c(m, 0.02, 0.32, 0, 2.3, 0.03, 0.62, '#22262b');
    c(m, 0.45, 0, -0.14, 0, 0.95, 2.1, '#a59a88');
    for (let i = 0; i <= 12; i++) c(m, 0.88, -1 + i * 2 / 12, 0, 0.95, 0.03, 0.03, '#26282c');
    for (const y of [-1.02, 1.02]) for (let i = 0; i < 4; i++) c(m, 0.14 + i * 0.25, y, 0, 0.95, 0.03, 0.03, '#26282c');
    c(m, 0.88, 0, 0.93, 0.98, 0.05, 2.1, '#26282c');
    for (const y of [-1.02, 1.02]) c(m, 0.5, y, 0.93, 0.98, 0.8, 0.05, '#26282c');
    for (const y of [-0.75, 0.7]) { m.prisma(octo(0.7, y, 0.11), 0, 0.22, '#a9623f'); m.prisma(octo(0.7, y, 0.16), 0.22, 0.45, '#4f7d3a'); c(m, 0.7, y, 0.42, 0.52, 0.1, 0.1, '#d6455a'); }
  },
  /** Ventana con persiana a medio bajar, para adosar a una fachada (mira a +X). */
  ventana(m) {
    c(m, -0.06, 0, -0.08, 1.5, 0.14, 1.2, '#cbbb9c');
    c(m, 0.01, 0, 0, 1.4, 0.04, 0.95, '#22262b');
    c(m, 0.03, 0, 0.75, 1.4, 0.04, 0.95, '#5d7a66');
    c(m, 0.05, 0, -0.1, 0, 0.2, 1.3, '#a59a88');
  },
  /** Portal de casa antigua para adosar a una fachada (mira a +X). */
  portal(m) {
    c(m, -0.08, 0, 0, 2.55, 0.14, 1.75, '#cbbb9c');
    c(m, 0, 0, 0, 2.3, 0.04, 1.3, '#5a3a24');
    c(m, 0.03, 0, 0, 2.3, 0.02, 0.05, '#2e1d12');
    c(m, 0.05, -0.18, 1.0, 1.12, 0.05, 0.07, '#c9a45c');
    c(m, 0.12, 0, 0, 0.06, 0.45, 1.7, '#a59a88');
    for (const y of [-1.05, 1.05]) { m.prisma(octo(0.18, y, 0.13), 0, 0.3, '#a9623f'); m.prisma(octo(0.18, y, 0.19), 0.3, 0.55, '#4f7d3a'); c(m, 0.18, y, 0.52, 0.62, 0.12, 0.12, '#c33b4a'); }
  },
  /** Tarima de club con un trono de sillas de bar apiladas (mira a +X). */
  tarima(m) {
    c(m, 0, 0, 0, 0.45, 4.2, 6.4, '#2a2630');
    c(m, 2.1, 0, 0.3, 0.45, 0.08, 6.4, '#c99a22');
    for (const y of [-2.9, 2.9]) { c(m, 1.7, y, 0.45, 1.5, 0.5, 0.5, '#15151a'); c(m, 1.72, y, 0.7, 1.3, 0.48, 0.36, '#3b3b46'); }
    // Trono: tres sillas de bar, una sobre otra, y dos a los lados.
    for (const [y, n] of [[0, 3], [-0.62, 2], [0.62, 2]]) for (let i = 0; i < n; i++) {
      c(m, -1.3, y, 0.45 + i * 0.5, 0.5 + i * 0.5 + 0.42, 0.5, 0.5, i % 2 ? '#8c2f39' : '#6e2530');
      c(m, -1.52, y, 0.87 + i * 0.5, 1.55 + i * 0.5, 0.06, 0.5, '#4a4a55');
    }
  },
  /** Barra de bar con taburetes (mira a +X). */
  barra(m) {
    c(m, 0, 0, 0, 1.05, 0.6, 4.4, '#4a3324');
    c(m, 0.05, 0, 1.05, 1.11, 0.8, 4.6, '#2b1d14');
    for (const y of [-1.5, 0, 1.5]) { m.prisma(octo(0.85, y, 0.06), 0, 0.7, '#55555e'); m.prisma(octo(0.85, y, 0.19), 0.7, 0.78, '#8c2f39'); }
    for (let i = 0; i < 6; i++) m.prisma(octo(-0.1, -1.9 + i * 0.75, 0.05), 1.11, 1.38, i % 2 ? '#3d6b46' : '#7a4a22');
  },
  /** Puerta abierta en su marco, hacia dentro (mira a +X): se ve el hueco negro. */
  puertaAbierta(m) {
    c(m, -0.06, 0, 0, 2.4, 0.12, 1.5, '#3a3530');
    c(m, 0, 0, 0, 2.15, 0.06, 1.0, '#050506');
    c(m, 0.45, -0.52, 0, 2.15, 0.9, 0.05, '#5a3a24');
  },
  /** Escenario de fiesta mayor: tablado con faldón y dos torres de altavoces (mira a +X). */
  tablado(m) {
    c(m, 0, 0, 0, 0.9, 4, 7, '#3a3d42');
    c(m, 2.0, 0, 0, 0.9, 0.05, 7, '#a02b2b');
    for (const y of [-3.9, 3.9]) { c(m, 0.6, y, 0, 2.4, 0.8, 0.8, '#15151a'); c(m, 1.01, y, 0.3, 2.2, 0.02, 0.6, '#33333c'); }
  },
  lamina() {}, pared() {},   // planos: los hace `plano()` con los datos del decorado
};

const material = new THREE.MeshLambertMaterial({ vertexColors: true });
const cargador = new THREE.TextureLoader();

/**
 * Decorado plano. `lamina`: una pieza recortada de las láminas (sprites/cine/decorados/<imagen>.png),
 * de `ancho` metros, de pie sobre el suelo y de cara a +u; `gira: true` la encara a la cámara (un
 * banco, una mesa); `tinte` la oscurece o colorea. `pared`: un plano liso de `ancho` × `altura` y `color`
 * (con `caja: true`, las cuatro paredes de un interior).
 */
function plano(d) {
  const geo = new THREE.PlaneGeometry(1, 1);
  geo.translate(0, 0.5, 0);
  geo.rotateY(Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({ color: d.tinte || d.color || '#ffffff', side: THREE.DoubleSide, fog: d.tipo === 'lamina' });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.userData.lamina = true;
  mesh.scale.set(1, d.altura || d.ancho * 0.6, d.ancho);
  if (d.tipo === 'pared') return mesh;
  mat.transparent = true; mat.alphaTest = 0.1;
  mesh.userData.listo = cargador.loadAsync(`sprites/cine/decorados/${d.imagen}.png`).then(t => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    mat.map = t; mat.needsUpdate = true;
    mesh.scale.y = d.ancho * t.image.height / t.image.width;
  }).catch(() => console.warn(`cine: no se pudo cargar la lámina de decorado «${d.imagen}»`));
  if (d.gira) {
    const p = new THREE.Vector3();
    mesh.onBeforeRender = (r, e, camara) => {
      mesh.getWorldPosition(p);
      mesh.rotation.y = Math.atan2(-(camara.position.z - p.z), camara.position.x - p.x);
      mesh.updateMatrixWorld(true);
    };
  }
  return mesh;
}

export function crearDecorado(tipo, d = {}) {
  // `pared` con `caja: true`: además de la pared del fondo, las otras tres de un interior (a 22 m
  // enfrente y a 13 m a cada lado), para que el contraplano no enseñe el campo.
  if (tipo === 'pared' && d.caja) {
    const g = new THREE.Group();
    for (const [x, z, giro] of [[0, 0, 0], [22, 0, Math.PI], [11, -13, Math.PI / 2], [11, 13, -Math.PI / 2]]) {
      const m = plano({ ...d, tipo });
      m.position.set(x, 0, z); m.rotation.y = giro;
      g.add(m);
    }
    return g;
  }
  if (tipo === 'lamina' || tipo === 'pared') return plano({ ...d, tipo });
  const m = new Malla();
  DECORADOS[tipo](m);
  const mesh = new THREE.Mesh(m.geometria(), material);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
