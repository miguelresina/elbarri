// Actores de las cinemáticas: maniquí articulado genérico (para quien aún no tiene modelo
// propio) o un .glb con esqueleto. La pose es función del tiempo de la escena, así se puede
// avanzar, retroceder y saltar con el mismo resultado.
import * as THREE from '../../vendor/three.module.js';
import { Malla } from '../geom.js';
import { GLTFLoader } from '../../vendor/loaders/GLTFLoader.js';
import { Figura } from '../npc.js';
import { REPARTO } from './reparto.js';
import { crearFiguraPlana } from '../plano/figura-plana.js';

const octo = (x, rx, ry, y = 0) => Array.from({ length: 8 }, (_, i) => {
  const a = (i + 0.5) * Math.PI / 4;
  return [x + Math.cos(a) * rx, y + Math.sin(a) * ry];
});

const material = new THREE.MeshLambertMaterial({ vertexColors: true });

/**
 * Hueso con su trozo de cuerpo, en coordenadas (delante, izquierda, arriba) respecto al pivote.
 * Con `partes`, el trozo se funde después en la malla única del actor (una sola llamada de
 * dibujo); sin `partes` queda como malla suelta (mochila y objetos, que se muestran y ocultan).
 */
function piezaBase(dibujar, padre, x = 0, y = 0, z = 0, partes = null) {
  const g = new THREE.Bone();
  g.position.set(x, z, -y);
  if (dibujar) {
    const m = new Malla();
    dibujar(m);
    if (partes) partes.push({ hueso: g, geo: m.geometria() });
    else {
      const mesh = new THREE.Mesh(m.geometria(), material);
      mesh.castShadow = true;
      mesh.frustumCulled = false;
      g.add(mesh);
    }
  } else if (partes) partes.push({ hueso: g, geo: null });
  padre.add(g);
  return g;
}

/** Funde los trozos en una SkinnedMesh rígida: cada vértice sigue a un solo hueso. */
function fundir(raiz, partes) {
  raiz.updateMatrixWorld(true);
  const huesos = partes.map(p => p.hueso);
  const datos = { position: [], normal: [], color: [], skinIndex: [], skinWeight: [] };
  partes.forEach((p, i) => {
    if (!p.geo) return;
    const g = p.geo.index ? p.geo.toNonIndexed() : p.geo;
    g.applyMatrix4(p.hueso.matrixWorld);
    for (const k of ['position', 'normal', 'color']) datos[k].push(...g.attributes[k].array);
    for (let v = 0; v < g.attributes.position.count; v++) { datos.skinIndex.push(i, 0, 0, 0); datos.skinWeight.push(1, 0, 0, 0); }
    g.dispose();
  });
  const geo = new THREE.BufferGeometry();
  for (const k of ['position', 'normal', 'color']) geo.setAttribute(k, new THREE.Float32BufferAttribute(datos[k], 3));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(datos.skinIndex, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(datos.skinWeight, 4));
  const malla = new THREE.SkinnedMesh(geo, material);
  malla.castShadow = true;
  malla.frustumCulled = false;
  raiz.add(malla);
  malla.bind(new THREE.Skeleton(huesos));
  return malla;
}

const caja = (m, x, y, z, dx, dy, dz, color) => m.caja(x, y, dx, dy, z - dz / 2, z + dz / 2, color);

/** Objetos que un actor puede llevar en la mano o encima. Origen en el puño. */
export const OBJETOS = {
  paquete: m => { caja(m, 0.04, 0, -0.04, 0.26, 0.19, 0.13, '#a9804f'); caja(m, 0.04, 0, -0.04, 0.265, 0.04, 0.135, '#d9c9a0'); caja(m, 0.04, 0, -0.04, 0.04, 0.195, 0.135, '#d9c9a0'); },
  micro: m => { m.prisma(octo(0, 0.02, 0.02), -0.06, 0.12, '#c99a22'); m.prisma(octo(0, 0.045, 0.045), 0.12, 0.2, '#ffd75a'); },
  bolsa: m => { m.prisma(octo(0, 0.09, 0.08), -0.16, -0.03, '#6f8f4e'); m.prisma(octo(0, 0.04, 0.035), -0.03, 0.02, '#5a7740'); },
  billetes: m => { caja(m, 0.02, 0, 0.02, 0.012, 0.13, 0.07, '#8fbf8a'); caja(m, 0.025, 0.01, 0.035, 0.012, 0.13, 0.07, '#c9b37a'); },
  movil: m => { caja(m, 0.02, 0, 0.02, 0.02, 0.07, 0.14, '#1b1c20'); caja(m, 0.032, 0, 0.02, 0.005, 0.055, 0.11, '#7fd0ff'); },
  libreta: m => { caja(m, 0.03, 0, 0, 0.03, 0.14, 0.19, '#2c2c31'); },
  bolillos: m => { for (const y of [-0.03, 0.03]) m.prisma(octo(0.02, 0.012, 0.012, y), -0.12, 0.02, '#d9b27a'); },
};

function maniqui(def) {
  // A escala 1 el maniquí mide 1,75 m con los ojos a 1,56 m.
  const e = (def.escala || 1) * 0.92, ancho = def.ancho || 1;
  const raiz = new THREE.Group();
  const partes = [];
  const escalado = piezaBase(null, raiz, 0, 0, 0, partes);
  escalado.scale.setScalar(e);
  // Todo lo que sigue se funde en una sola malla, salvo la mochila y los objetos de las manos.
  const pieza = (dibujar, padre, x, y, z, suelta) => piezaBase(dibujar, padre, x, y, z, suelta ? null : partes);
  const piel = def.piel || '#d4a17a', ropa = def.ropa, pant = def.pantalon, zapa = def.zapatos || '#e8e6e0';
  const cadera = pieza(m => m.prisma(octo(0, 0.12 * ancho, 0.17 * ancho), -0.1, 0.06, pant), escalado, 0, 0, 0.92);
  const torso = pieza(m => {
    m.prisma(octo(0, 0.125 * ancho, 0.18 * ancho), 0.02, 0.24, ropa);
    m.prisma(octo(0.005, 0.14 * ancho, 0.23), 0.24, 0.52, ropa);
    m.prisma(octo(0, 0.11, 0.17), 0.52, 0.57, ropa);
    if (def.barriga) m.prisma(octo(0.07, 0.15, 0.19), 0.03, 0.3, ropa);
    const frente = def.barriga ? 0.222 : 0.142 * ancho;
    if (def.rayas) {
      for (const y of [-0.13, -0.07, -0.01, 0.05, 0.11]) caja(m, 0.141 * ancho, y, 0.35, 0.004, 0.012, 0.3, def.rayas);
      caja(m, 0.146 * ancho, 0, 0.44, 0.006, 0.22, 0.055, def.letras || '#1d3c8f');
      for (const y of [-0.233, 0.233]) caja(m, 0, y, 0.48, 0.12, 0.006, 0.09, def.letras || '#1d3c8f');
    }
    if (def.cuadros) {
      for (const z of [0.1, 0.22, 0.34, 0.46]) caja(m, z < 0.24 ? frente : 0.142 * ancho, 0, z, 0.004, 0.3, 0.018, def.cuadros);
      for (const y of [-0.1, 0, 0.1]) caja(m, 0.143 * ancho, y, 0.37, 0.004, 0.018, 0.28, def.cuadros);
    }
    if (def.cremallera) caja(m, 0.143 * ancho, 0, 0.28, 0.006, 0.018, 0.48, def.cremallera);
    if (def.delantal) caja(m, 0.138 * ancho, 0, 0.14, 0.006, 0.22, 0.26, def.delantal);
  }, cadera, 0, 0, 0.02);
  const mochila = pieza(m => {
    caja(m, -0.21, 0, 0.3, 0.16, 0.3, 0.34, '#3d5a3a');
    caja(m, -0.3, 0, 0.24, 0.05, 0.22, 0.16, '#31482f');
    for (const y of [-0.12, 0.12]) caja(m, 0.147 * ancho, y, 0.36, 0.01, 0.045, 0.34, '#31482f');
  }, torso, 0, 0, 0, true);
  mochila.visible = !!def.mochila;

  const cuello = pieza(null, torso, 0, 0, 0.57);
  cuello.rotation.order = 'YZX';   // primero girar, luego agachar: sin ladeos raros
  const cabeza = pieza(m => {
    m.prisma(octo(0, 0.062, 0.062), -0.03, 0.06, piel);
    m.prisma(octo(0.012, 0.118, 0.108), 0.04, 0.29, piel);
    for (const y of [-0.04, 0.04]) {
      caja(m, 0.128, y, 0.19, 0.006, 0.04, 0.022, '#f4f1ea');
      caja(m, 0.132, y * 0.9, 0.19, 0.004, 0.018, 0.022, '#2a1c14');
      caja(m, 0.13, y * 1.05, 0.222, 0.008, 0.052, 0.012, def.cejas || def.pelo);
    }
    caja(m, 0.132, 0, 0.15, 0.022, 0.026, 0.055, piel);
    for (const y of [-0.108, 0.108]) caja(m, 0, y, 0.17, 0.04, 0.012, 0.06, piel);
    if (def.perilla) { caja(m, 0.118, 0, 0.055, 0.02, 0.05, 0.035, def.pelo); caja(m, 0.125, 0, 0.118, 0.008, 0.066, 0.01, def.pelo); }
    if (def.gafas) for (const y of [-0.042, 0.042]) {
      for (const z of [0.17, 0.212]) caja(m, 0.142, y, z, 0.006, 0.062, 0.007, '#3a3a40');
      for (const dy of [-0.031, 0.031]) caja(m, 0.142, y + dy, 0.191, 0.006, 0.007, 0.046, '#3a3a40');
    }
    const pelo = def.pelo;
    if (def.peinado === 'cresta') {
      m.prisma(octo(-0.02, 0.11, 0.111), 0.2, 0.3, def.rapado || '#4a362a');
      for (const [x, h] of [[0.075, 0.1], [0.02, 0.15], [-0.04, 0.14], [-0.095, 0.09]]) caja(m, x, 0, 0.29 + h / 2, 0.062, 0.06, h, pelo);
    } else if (def.peinado === 'mono') {
      m.prisma(octo(-0.015, 0.128, 0.12), 0.21, 0.32, pelo);
      m.prisma(octo(-0.09, 0.05, 0.1), 0.08, 0.24, pelo);
      m.prisma(octo(-0.12, 0.065, 0.065), 0.24, 0.35, pelo);
    } else if (def.peinado === 'boina') {
      m.prisma(octo(-0.04, 0.095, 0.116), 0.08, 0.24, pelo);
      m.prisma(octo(0.015, 0.15, 0.142), 0.255, 0.305, def.gorro);
      m.prisma(octo(-0.02, 0.1, 0.1), 0.305, 0.335, def.gorro);
      caja(m, -0.02, 0, 0.345, 0.02, 0.02, 0.025, def.gorro);
    } else if (def.peinado === 'gorra') {
      m.prisma(octo(-0.035, 0.1, 0.116), 0.09, 0.24, pelo);
      m.prisma(octo(0, 0.146, 0.14), 0.235, 0.37, def.gorro);
      caja(m, 0.17, 0, 0.25, 0.13, 0.18, 0.02, def.visera || def.gorro);
      caja(m, 0.145, 0, 0.31, 0.01, 0.1, 0.07, def.visera || def.gorro);
    } else {
      m.prisma(octo(-0.02, 0.118, 0.12), 0.21, 0.32, pelo);
      m.prisma(octo(-0.06, 0.08, 0.112), 0.08, 0.22, pelo);
    }
  }, cuello);
  const boca = pieza(m => caja(m, 0, 0, 0, 0.008, 0.052, 0.014, '#6d2b25'), cabeza, 0.131, 0, 0.095);
  if (def.palillo) pieza(m => caja(m, 0.05, 0, 0, 0.1, 0.008, 0.008, '#e6cf9a'), cabeza, 0.13, -0.02, 0.092);

  const hombro = 0.235 * ancho + 0.02;
  const brazos = [1, -1].map(lado => {
    const alto = pieza(m => m.prisma(octo(0, 0.058, 0.055), -0.3, 0.02, def.mangas || ropa), torso, 0, lado * hombro, 0.48);
    const bajo = pieza(m => {
      m.prisma(octo(0, 0.048, 0.046), -0.2, 0.01, def.mangas || ropa);
      m.prisma(octo(0, 0.036, 0.034), -0.27, -0.2, piel);
      m.prisma(octo(0.005, 0.042, 0.036), -0.35, -0.27, piel);
    }, alto, 0, 0, -0.29);
    const mano = pieza(null, bajo, 0.02, 0, -0.32);
    return { alto, bajo, mano };
  });
  const piernas = [1, -1].map(lado => {
    const muslo = pieza(m => {
      m.prisma(octo(0, 0.085 * Math.min(ancho, 1.2), 0.085), -0.44, 0.02, pant);
      if (def.franja) caja(m, 0, lado * 0.088, -0.2, 0.05, 0.006, 0.44, def.franja);
    }, cadera, 0, lado * 0.1 * ancho, -0.02);
    const pierna = pieza(m => {
      m.prisma(octo(0, 0.068, 0.068), -0.39, 0.01, def.falda ? '#3a3238' : pant);
      if (def.franja) caja(m, 0, lado * 0.071, -0.19, 0.045, 0.006, 0.38, def.franja);
      caja(m, 0.045, 0, -0.43, 0.25, 0.13, 0.09, zapa);
      caja(m, 0.045, 0, -0.475, 0.26, 0.135, 0.022, '#4a4a4a');
    }, muslo, 0, 0, -0.43);
    return { muslo, pierna };
  });
  // La falda cuelga de la cadera y acompaña a los muslos cuando se sienta.
  const falda = def.falda ? pieza(m => m.prisma(octo(0, 0.155, 0.2), -0.47, 0.02, def.falda), cadera) : null;

  const manos = {};
  const objeto = (mano, nombre) => {
    const i = mano === 'izq' ? 0 : 1;
    if (manos[mano]) manos[mano].visible = false;
    delete manos[mano];
    if (!nombre || !OBJETOS[nombre]) return;
    const clave = mano + nombre;
    manos[clave] ||= pieza(OBJETOS[nombre], brazos[i].mano, 0, 0, 0, true);
    manos[clave].visible = true;
    manos[mano] = manos[clave];
  };

  /** p: ángulos de la pose (ver poses.js). Los brazos y piernas van [izquierdo, derecho]. */
  const posar = p => {
    cadera.position.y = 0.92 + p.alto;
    cadera.position.x = p.atras || 0;
    torso.rotation.set(p.ladeo || 0, p.giro || 0, -p.inclina);
    cuello.rotation.set(0, p.cabezaGiro, -p.cabezaBaja);
    for (let i = 0; i < 2; i++) {
      const lado = i ? -1 : 1, b = p.brazo[i];
      brazos[i].alto.rotation.set(lado * b[1], lado * (b[3] || 0), b[0]);
      brazos[i].bajo.rotation.set(0, 0, b[2]);
      piernas[i].muslo.rotation.set(lado * (p.abre || 0), 0, p.pierna[i][0]);
      piernas[i].pierna.rotation.z = -p.pierna[i][1];
    }
    if (falda) falda.rotation.z = (p.pierna[0][0] + p.pierna[1][0]) / 2 * 0.92;
    boca.scale.y = 1 + (p.boca || 0) * 2.4;
  };

  fundir(raiz, partes);
  return { grupo: raiz, posar, objeto, mochila: v => (mochila.visible = v), escala: e, generico: true };
}

const glbs = new Map();
async function cargarGlb(url) {
  if (!glbs.has(url)) glbs.set(url, new GLTFLoader().loadAsync(url).then(g => {
    g.scene.traverse(o => {
      if (!o.isMesh) return;
      const map = o.material.map;
      o.material = new THREE.MeshLambertMaterial({ map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.14 });
      o.castShadow = true;
      o.frustumCulled = false;
    });
    return g;
  }));
  return glbs.get(url);
}

/** Crea el actor `id` del reparto. Si su modelo no carga, cae al maniquí genérico. */
/** Actor recortado de su lámina (js/plano/): la pose llega como nombre de figura, no como ángulos. */
let brillo = 1;
/** Luz de las figuras recortadas (1 = la del día; de noche, menos). Lo pone cine.js con el efecto `luz`. */
export function brilloFiguras(k) { brillo = k; }

function actorPlano(f) {
  // El recortable se tiñe solo con el color del sol; de noche hay que apagarlo además.
  // Movimiento de recortable (decisión del autor: nada dibujado dentro de la boca; quien habla se mueve):
  // respira siempre, al hablar se balancea, se estira y bota al ritmo de la voz, y al cambiar de
  // figura da un pequeño estirón.
  const encarar = f._encarar.bind(f), semilla = f.quien.length * 1.3 + f.quien.charCodeAt(f.quien.length - 1) * 0.7;
  let t = 0, voz = 0, vista = null, tCambio = -9;
  f._encarar = camara => {
    encarar(camara);
    if (brillo !== 1) f.material.color.multiplyScalar(brillo);
    if (f.vista !== vista) { if (vista) tCambio = t; vista = f.vista; }
    const m = f.malla, salto = Math.max(0, 1 - Math.abs(t - tCambio) / 0.22);
    const respira = Math.sin(t * 1.7 + semilla) * 0.006;
    m.scale.y *= 1 + respira + voz * 0.045 + salto * 0.07;
    m.scale.x *= 1 - voz * 0.02 - salto * 0.05;
    m.position.y += voz * 0.035;
    m.rotation.z += Math.sin(t * 6.3 + semilla) * 0.035 * Math.min(1, voz * 2.5) + Math.sin(t * 0.9 + semilla) * 0.006;
    m.updateMatrixWorld(true);
  };
  return {
    grupo: f.grupo, generico: false, plano: true, figura: f, objeto() {}, mochila() {},
    // Para que la cámara apunte a los ojos: en estas láminas quedan al 87 % de la altura.
    escala: f.datos.altura * 0.87 / 1.7,
    posar(p, ta = 0) {
      f.clip = p.clip;
      f.forzada = p.figura && p.figura !== 'reposo' ? p.figura : null;
      f.habla = 0;            // sin óvalo de boca: el movimiento lo hace el envoltorio de arriba
      t = ta;
      voz += ((p.boca || 0) - voz) * 0.5;
      f.fase = (p.dist || 0) * 4.2;
    },
  };
}

/**
 * Crea el actor `id` del reparto: recortable de su lámina si lo tiene (`plano`), si no un .glb
 * (`glb`) y, si tampoco, el maniquí genérico.
 */
export async function crearActor(id, sobre = {}, juego = null) {
  const def = { ...(REPARTO[id] || REPARTO.generico), ...sobre };
  if (def.plano) {
    // Primero el atlas de cinemáticas (sprites/cine/<quien>: giro más las poses de las láminas extra,
    // lo genera herramientas/laminas_cine.py); si no existe, el del juego (sprites/<quien>).
    // Con `soloJuego` (personajes genéricos, sin poses de cinemática) se pide solo el del juego, sin el 404 del primero.
    for (const atlas of def.soloJuego ? [def.plano] : [`cine/${def.plano}`, def.plano]) {
      try { return actorPlano(await crearFiguraPlana(atlas, juego?.ambiente)); } catch { /* el siguiente */ }
    }
    console.warn(`cine: sin recortable para ${id}; uso el maniquí`);
  }
  if (def.glb) {
    try {
      const g = await cargarGlb(def.glb);
      const f = new Figura(g.scene, g.animations);
      let ultimo = 0, clip = null;
      return {
        grupo: f.grupo, generico: false, escala: 1, objeto() {}, mochila() {},
        // Con .glb solo hay clips: reposo, andar, correr, sentado, trabajar.
        posar(p, t) {
          const nombre = f.acciones[p.clip] ? p.clip : 'reposo';
          if (nombre !== clip || t < ultimo || t - ultimo > 0.5) {
            f.mezclador.stopAllAction();
            f.clip = null;
            f.poner(nombre, 0);
            clip = nombre;
          }
          f.mezclador.setTime(t);
          ultimo = t;
        },
      };
    } catch (e) { console.warn(`cine: sin modelo para ${id} (${e.message}); uso genérico`); }
  }
  return maniqui(def);
}
