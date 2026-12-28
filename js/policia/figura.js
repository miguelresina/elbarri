// Cómo se ve la policía: el agente de uniforme y el coche patrulla con su conductor.
// Hecho por código (color y forma) con las mismas piezas que el resto de figuras de bloque. PROVISIONAL:
// cuando exista la lámina del agente uniformado (sprites/<nombre>/atlas.json, de la conversación de cinemáticas),
// basta poner su nombre en SPRITE_AGENTE o llamar a `__policia.vestir('<nombre>')`: la figura cambia sola al
// recortable y, si no carga, se queda el muñeco de bloques. `?agente=<nombre>` lo prueba sin tocar nada.
import * as THREE from '../../vendor/three.module.js';
import { Malla } from '../geom.js';
import { modeloVehiculo } from '../modelos.js';

/** Atlas de los agentes uniformados en sprites/ (se reparten por turnos). null = sin lámina: muñeco de bloques. */
export const SPRITE_AGENTE = ['agente', 'agente-mujer'];
let turno = 0;
/** De un nombre o una lista de nombres, el que le toca al siguiente agente. */
export const elegirSprite = s => (Array.isArray(s) ? (s.length ? s[turno++ % s.length] : null) : s || null);

// Uniforme de policía local: azul marino, banda reflectante amarilla, gorra de plato con cinta blanca.
export const UNIFORME = { marino: '#14234a', marino2: '#0e1a38', reflectante: '#d9e625', blanco: '#f1f3f5', negro: '#15161a', piel: '#d4a17a', luz: '#3b6cff' };

const octo = (x, rx, ry) => Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) * Math.PI / 4; return [x + Math.cos(a) * rx, Math.sin(a) * ry]; });
const cache = new Map();
const una = (clave, fn) => { if (!cache.has(clave)) cache.set(clave, fn()); return cache.get(clave); };

/** Torso, brazos, cabeza y gorra del agente (sin piernas), con el origen en el suelo y mirando a +X. */
export function modeloAgente() {
  const U = UNIFORME, m = new Malla();
  // Cuerpo: guerrera marino con cinturón negro y dos bandas reflectantes (pecho y cintura) que se ven desde lejos.
  m.prisma(octo(0, 0.17, 0.24), 0.84, 0.9, U.negro);
  m.prisma(octo(0, 0.175, 0.245), 0.9, 0.96, U.reflectante);
  m.prisma(octo(0, 0.17, 0.24), 0.96, 1.02, U.marino);
  m.prisma(octo(0.01, 0.18, 0.28), 1.02, 1.2, U.marino);
  m.prisma(octo(0.01, 0.186, 0.287), 1.2, 1.3, U.reflectante);
  m.prisma(octo(0.01, 0.18, 0.28), 1.3, 1.42, U.marino);
  m.prisma(octo(0, 0.14, 0.22), 1.42, 1.49, U.marino2);
  // Rótulo blanco en la espalda y placa en el pecho.
  m.caja(-0.185, 0, 0.02, 0.34, 1.31, 1.4, U.blanco);
  m.caja(0.19, 0.1, 0.02, 0.07, 1.32, 1.4, U.blanco);
  // Brazos con brazalete reflectante y manos.
  for (const y of [-0.32, 0.32]) {
    m.prisma(octo(0, 0.085, 0.08).map(([px, py]) => [px, py + y]), 0.95, 1.22, U.marino);
    m.prisma(octo(0, 0.09, 0.085).map(([px, py]) => [px, py + y]), 1.22, 1.29, U.reflectante);
    m.prisma(octo(0, 0.085, 0.08).map(([px, py]) => [px, py + y]), 1.29, 1.4, U.marino);
    m.caja(0.01, y, 0.1, 0.09, 0.84, 0.95, U.piel);
  }
  // Funda en la cadera derecha y emisora en el hombro.
  m.caja(0.02, -0.27, 0.12, 0.07, 0.72, 0.9, U.negro);
  m.caja(0.1, 0.2, 0.06, 0.06, 1.38, 1.47, U.negro);
  // Cabeza y gorra de plato: copa marino ancha, cinta blanca y visera negra hacia delante.
  m.prisma(octo(0, 0.07, 0.07), 1.46, 1.54, U.piel);
  m.prisma(octo(0.01, 0.135, 0.125), 1.52, 1.76, U.piel);
  for (const y of [-0.05, 0.05]) m.caja(0.14, y, 0.02, 0.035, 1.66, 1.69, '#2a1c14');
  m.prisma(octo(-0.04, 0.12, 0.135), 1.56, 1.74, '#2e1f16');
  m.prisma(octo(0, 0.15, 0.145), 1.74, 1.79, U.blanco);
  m.prisma(octo(0, 0.185, 0.18), 1.79, 1.87, U.marino);
  m.caja(0.2, 0, 0.14, 0.2, 1.74, 1.765, U.negro);
  m.caja(0.155, 0, 0.02, 0.06, 1.79, 1.85, U.reflectante);   // escudo de la gorra
  return m.geometria();
}

/** Pierna del uniforme (pivote en la cadera): pantalón marino con vivo reflectante y bota negra. */
export function modeloPiernaAgente() {
  const U = UNIFORME, m = new Malla();
  m.prisma(octo(0, 0.1, 0.1), -0.42, 0.02, U.marino);
  m.prisma(octo(0, 0.082, 0.082), -0.7, -0.42, U.marino);
  m.prisma(octo(0, 0.088, 0.088), -0.5, -0.45, U.reflectante);
  m.prisma(octo(0, 0.09, 0.09), -0.79, -0.7, U.negro);
  m.caja(0.05, 0, 0.3, 0.17, -0.86, -0.77, U.negro);
  return m.geometria();
}

/**
 * Agente de pie. Devuelve { grupo, andar(fase, v, dt), vestir(nombre), plana }.
 * `material`: el de color por vértice de las figuras; `planos`: juego.planos (recortables), si existe.
 */
export function crearAgente({ escena, material, planos = null, sprite = SPRITE_AGENTE }) {
  const grupo = new THREE.Group(), bloques = new THREE.Group();
  bloques.add(new THREE.Mesh(una('agente', modeloAgente), material));
  const piernas = [-0.14, 0.14].map(z => {
    const p = new THREE.Mesh(una('pierna', modeloPiernaAgente), material);
    p.position.set(0, 0.86, z);
    bloques.add(p);
    return p;
  });
  grupo.add(bloques);
  escena?.add(grupo);
  const fig = {
    grupo, bloques, plana: null,
    /** fase: radianes del paso (muñeco de bloques); v: m/s y dt: segundos (recortable). */
    andar(fase, v = 0, dt = 0) {
      if (fig.plana) { fig.plana.segunVelocidad(v); fig.plana.animar(dt); return; }
      piernas[0].rotation.z = Math.sin(fase) * 0.5; piernas[1].rotation.z = -Math.sin(fase) * 0.5;
    },
    /** Cambia al recortable de sprites/<nombre>/ (o vuelve a los bloques con null). Si no carga, no cambia nada. */
    async vestir(nombre) {
      if (fig.plana) { grupo.remove(fig.plana.grupo); fig.plana = null; fig.ropa = null; bloques.visible = true; }
      nombre = elegirSprite(nombre);
      if (!nombre || !planos?.crear) return false;
      try {
        const f = await planos.crear(nombre);
        fig.plana = f; fig.ropa = nombre; grupo.add(f.grupo); bloques.visible = false;
        return true;
      } catch (err) { console.info('Policía: sin recortable de agente, sigue el muñeco de uniforme.', err.message); return false; }
    },
  };
  const nombre = elegirSprite(sprite);
  if (nombre) fig.vestir(nombre);
  return fig;
}

/** Franja lateral de cuadros azul y amarillo, capó marino y rótulo: lo que hace que el coche se lea como patrulla. */
function modeloDistintivos(techo) {
  const U = UNIFORME, m = new Malla();
  for (const y of [-0.835, 0.835]) for (let i = 0; i < 8; i++)
    m.caja(-1.4 + i * 0.4, y, 0.4, 0.03, 0.56, 0.78, i % 2 ? U.reflectante : '#1c3f9e');
  m.caja(1.3, 0, 0.9, 1.5, 0.95, 0.965, U.marino);      // capó
  m.caja(-1.75, 0, 0.3, 1.5, 0.95, 0.965, U.marino);    // maletero
  m.caja(-0.54, 0, 0.5, 1.2, techo, techo + 0.04, U.negro);   // base del puente de luces, sobre el techo real
  return m.geometria();
}

/**
 * Coche patrulla: utilitario blanco con distintivos, puente de luces y un agente al volante que se ve tras el cristal.
 * Devuelve { grupo, luz, destello(tiempoMs) }.
 */
export function crearCochePatrulla({ escena, material, conductor = true }) {
  const U = UNIFORME, g = new THREE.Group();
  const { chapa, cristal } = una('coche', () => modeloVehiculo('utilitario', U.blanco, true));
  // Altura real del techo del modelo (no un número fijo): si cambia la silueta del utilitario, luces y conductor la siguen.
  const techo = una('techo', () => { chapa.computeBoundingBox(); return chapa.boundingBox.max.y; });
  g.add(new THREE.Mesh(chapa, material));
  g.add(new THREE.Mesh(una('distintivos', () => modeloDistintivos(techo)), material));
  if (cristal) {
    const vidrio = new THREE.Mesh(cristal, una('matCristal', () => new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.42, depthWrite: false })));
    vidrio.renderOrder = 2;
    g.add(vidrio);
  }
  if (conductor) {
    // Sentado a la izquierda (y positiva), de la cadera para arriba y a media escala para que quepa bajo el techo.
    const c = new THREE.Mesh(una('agente', modeloAgente), material);
    const k = Math.max(0.35, (techo - 0.07 - 1.0) / (1.87 - 0.84));   // la gorra queda justo bajo el techo
    c.scale.setScalar(k);
    c.position.set(-0.3, 1.0 - 0.84 * k, -0.36);
    g.add(c);
  }
  const luces = [-0.3, 0.3].map((z, i) => {
    const l = new THREE.Mesh(una('geoLuz', () => new THREE.BoxGeometry(0.42, 0.16, 0.52)), new THREE.MeshBasicMaterial({ color: i ? '#ff3b3b' : U.luz }));
    l.position.set(-0.54, techo + 0.12, z);
    g.add(l);
    return l;
  });
  escena?.add(g);
  return {
    grupo: g, luz: luces[0],
    destello(t = performance.now()) {
      const k = Math.floor(t / 180) % 2;
      luces[0].material.color.set(k ? U.luz : '#12245c'); luces[1].material.color.set(k ? '#5c1212' : '#ff3b3b');
    },
  };
}
