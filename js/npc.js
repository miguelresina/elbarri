// NPC modelados (glTF con esqueleto). Los .glb salen de los scripts de Blender de la carpeta de arte.
import * as THREE from '../vendor/three.module.js';
import { GLTFLoader } from '../vendor/loaders/GLTFLoader.js';
import { clone } from '../vendor/utils/SkeletonUtils.js';
import { avanzar, posicion } from './vida.js';

// Velocidad (m/s) para la que se diseñó cada ciclo; el ritmo se ajusta a la velocidad real.
const DISENO = { andar: 1.7, correr: 5.0 };

// A partir de estos metros de la cámara se dibuja la versión ligera (npc_am_NN_lod.glb).
const LEJOS = 12;
// Caja de descarte fija que sirve para todas las poses (la de la pose de reposo se queda corta).
const ESFERA = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 1.4);

const malla = objeto => { let m = null; objeto.traverse(o => { if (o.isSkinnedMesh) m = o; }); return m; };

/** Cuelga del mismo esqueleto la malla ligera; THREE.LOD elige una u otra según la distancia. */
function conNiveles(cuerpo, ligero) {
  const completa = malla(cuerpo), origen = malla(ligero);
  const lejana = new THREE.SkinnedMesh(origen.geometry, completa.material);
  lejana.bind(completa.skeleton, completa.bindMatrix);     // mismos huesos y en el mismo orden
  lejana.position.copy(completa.position);
  lejana.quaternion.copy(completa.quaternion);
  lejana.scale.copy(completa.scale);
  lejana.boundingSphere = ESFERA.clone();
  completa.boundingSphere = ESFERA.clone();
  const niveles = new THREE.LOD();
  completa.parent.add(niveles);
  niveles.addLevel(completa, 0);
  niveles.addLevel(lejana, LEJOS, 0.1);                    // 10 % de histéresis para que no parpadee
}

export class Figura {
  constructor(modelo, clips, ligero = null) {
    this.grupo = new THREE.Group();          // mira a +X, como el resto del prototipo
    const cuerpo = clone(modelo);
    cuerpo.rotation.y = Math.PI / 2;          // el .glb mira a +Z
    this.grupo.add(cuerpo);
    if (ligero) conNiveles(cuerpo, ligero);
    this.mezclador = new THREE.AnimationMixer(cuerpo);
    this.acciones = Object.fromEntries(clips.map(c => [c.name, this.mezclador.clipAction(c)]));
    this.clip = null;
    this.poner('reposo');
  }

  poner(nombre, fundido = 0.2) {
    if (nombre === this.clip) return;
    const nueva = this.acciones[nombre];
    if (!nueva) return;
    nueva.reset().setEffectiveWeight(1).play();
    if (this.clip) this.acciones[this.clip].crossFadeTo(nueva, fundido, false);
    this.clip = nombre;
  }

  /** Elige reposo, andar o correr según la velocidad. `quieto`: ciclo a usar estando parado. */
  segunVelocidad(v, quieto = 'reposo') {
    const nombre = v < 0.15 ? quieto : v < 3.8 ? 'andar' : 'correr';
    this.poner(nombre);
    this.acciones[nombre].timeScale = DISENO[nombre] ? v / DISENO[nombre] : 1;
  }

  animar(dt) { this.mezclador.update(dt); }
}

async function cargarModelo(url) {
  const gltf = await new GLTFLoader().loadAsync(url);
  gltf.scene.traverse(o => {
    if (!o.isMesh) return;
    // Lambert, como el resto de figuras: color plano facetado y barato en móvil.
    // El mapa como emisivo al 14 % evita que el chaleco y la cara se apaguen a contraluz.
    const map = o.material.map;
    o.material = new THREE.MeshLambertMaterial({ map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.14 });
    o.castShadow = true;
  });
  return { modelo: gltf.scene, clips: gltf.animations };
}

// Los seis del grupo amarillo (ver 3D/REGISTRO.md en la carpeta de arte).
const REPARTO = ['01', '02', '03', '04', '05', '06'];

/**
 * Cerca de la salida: dos de paseo por el casco, uno sentado, uno trabajando y dos de pie.
 * Con ?npc=01…06 el personaje controlable usa además ese modelo (?anim=sentado|trabajar cambia su pose en parado).
 */
export async function crearNPCs({ escena, mapa, vida, jugador, rumbo, parametros }) {
  const modelos = Object.fromEntries(await Promise.all(
    REPARTO.map(async n => {
      const [completo, ligero] = await Promise.all(
        [cargarModelo(`modelos/npc_am_${n}.glb`), cargarModelo(`modelos/npc_am_${n}_lod.glb`)]);
      return [n, { ...completo, ligero: ligero.modelo }];
    })));
  const figura = n => new Figura(modelos[n].modelo, modelos[n].clips, modelos[n].ligero);
  const lista = [];

  const elegido = parametros.get('npc');
  if (modelos[elegido]) jugador.vestir(figura(elegido), parametros.get('anim'));

  // Puestos fijos delante del punto de salida: [quién, adelante, a la izquierda, giro, ciclo]
  const c = Math.cos(rumbo), s = Math.sin(rumbo);
  for (const [quien, ad, iz, giro, ciclo] of [
    ['01', 7, 1.6, Math.PI * 0.8, 'sentado'], ['06', 8, -1.8, -Math.PI * 0.7, 'trabajar'],
    ['02', 9.5, 2.2, Math.PI * 0.95, 'reposo'], ['04', 9.8, 0.7, Math.PI * 1.05, 'reposo']]) {
    const [x, y] = mapa.puntoLibre(jugador.x + c * ad - s * iz, jugador.y + s * ad + c * iz, 0.6);
    const f = figura(quien);
    f.poner(ciclo);
    f.grupo.position.set(x, mapa.alturaEn(x, y) + 0.07, -y);
    f.grupo.rotation.y = rumbo + giro;
    if (ciclo === 'sentado') {
      const caja = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.43, 0.46), new THREE.MeshLambertMaterial({ color: '#8d8a86' }));
      caja.position.set(-0.11, 0.215, 0);
      caja.castShadow = true;
      f.grupo.add(caja);
    }
    lista.push({ f, x, y, quien });
  }

  // Los que pasean, por la misma red de calles que los demás peatones.
  const cerca = vida.nodosPie.reduce((m, n) =>
    Math.hypot(n.x - jugador.x, n.y - jugador.y) < Math.hypot(m.x - jugador.x, m.y - jugador.y) ? n : m);
  for (const [quien, v, salida] of [['03', 1.45, 0], ['05', 1.05, 1]]) {
    const b = cerca.sal[salida % cerca.sal.length].n;
    lista.push({ quien, f: figura(quien), a: cerca, b, s: 0, v, rumbo: 0, x: cerca.x, y: cerca.y, pasea: true });
  }
  for (const n of lista) escena.add(n.f.grupo);

  return {
    lista,
    actualizar(dt, andando) {
      for (const n of lista) {
        if (n.pasea && andando) {
          if (!avanzar(n, n.v * dt, vida.rnd)) [n.a, n.b, n.s] = [n.b, n.a, 0];
          posicion(n, 0.6);
          const r = mapa.expulsar(n.x, n.y, 0.4);
          n.x = r.x; n.y = r.y;
          n.f.grupo.position.set(n.x, mapa.alturaEn(n.x, n.y) + 0.07, -n.y);
          n.f.grupo.rotation.y = n.rumbo;
        }
        if (n.pasea) n.f.segunVelocidad(andando ? n.v : 0);
        n.f.animar(dt);
      }
      jugador.figura?.animar(dt);
    },
  };
}
