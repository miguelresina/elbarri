// Cielo, luz mediterránea, niebla, sombras proyectadas y sombras «blob».
import * as THREE from '../vendor/three.module.js';

const DIA = { cenit: '#4f86cf', horizonte: '#bdd5ec', sol: '#fff0cf', luz: 2.0, amb: 1.55, dir: [0.55, 0.75, 0.45] };
const TARDE = { cenit: '#4a5f9c', horizonte: '#eeb088', sol: '#ff9d4d', luz: 1.9, amb: 1.1, dir: [-0.85, 0.3, 0.42] };

export class Ambiente {
  constructor(escena, renderer, sombras) {
    this.sombras = sombras;
    this.niebla = new THREE.Fog(DIA.horizonte, 420, 1700);
    escena.fog = this.niebla;
    escena.background = new THREE.Color(DIA.horizonte);
    this.hemi = new THREE.HemisphereLight('#dbe9ff', '#9a7f5a', DIA.amb);
    this.sol = new THREE.DirectionalLight(DIA.sol, DIA.luz);
    this.dir = new THREE.Vector3();
    escena.add(this.hemi, this.sol, this.sol.target);
    if (sombras) {
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFShadowMap;
      this.sol.castShadow = true;
      const s = this.sol.shadow;
      s.mapSize.set(1024, 1024);
      s.camera.left = s.camera.bottom = -60;
      s.camera.right = s.camera.top = 60;
      s.camera.near = 1; s.camera.far = 320;
      s.bias = -0.0006;
      s.normalBias = 0.12;
    }
    this.uniformes = { cenit: { value: new THREE.Color() }, horizonte: { value: new THREE.Color() }, colorSol: { value: new THREE.Color() }, dirSol: { value: new THREE.Vector3() } };
    this.cielo = new THREE.Mesh(new THREE.SphereGeometry(1900, 24, 12), new THREE.ShaderMaterial({
      uniforms: this.uniformes, side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 cenit, horizonte, colorSol, dirSol; varying vec3 vDir;
        void main() {
          vec3 d = normalize(vDir);
          vec3 c = mix(horizonte, cenit, pow(clamp(d.y, 0.0, 1.0), 0.55));
          float s = max(dot(d, dirSol), 0.0);
          c += colorSol * (pow(s, 900.0) * 1.5 + pow(s, 12.0) * 0.18);
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    }));
    this.cielo.renderOrder = -5;
    this.cielo.frustumCulled = false;
    escena.add(this.cielo);
    this.escena = escena;
    this.luz(false);
  }

  luz(tarde) {
    const a = tarde ? TARDE : DIA;
    this.niebla.color.set(a.horizonte);
    this.escena.background.set(a.horizonte);
    this.sol.color.set(a.sol); this.sol.intensity = a.luz;
    this.hemi.intensity = a.amb;
    this.dir.set(...a.dir).normalize();
    this.uniformes.cenit.value.set(a.cenit);
    this.uniformes.horizonte.value.set(a.horizonte);
    this.uniformes.colorSol.value.set(a.sol);
    this.uniformes.dirSol.value.copy(this.dir);
  }

  seguir(camara, x, y, z) {
    this.cielo.position.copy(camara.position);
    // Ajuste a una rejilla para que el borde de las sombras no hierva al andar.
    const k = 120 / 1024 * 2;
    const t = this.sol.target.position.set(Math.round(x / k) * k, z, -Math.round(y / k) * k);
    this.sol.position.copy(this.dir).multiplyScalar(150).add(t);
    this.sol.target.updateMatrixWorld();
  }
}

/** Manchas suaves bajo personajes y vehículos: una sola llamada de dibujo. */
export class SombrasBlandas {
  constructor(escena, mapa, max) {
    this.mapa = mapa;
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 4, 32, 32, 32);
    gr.addColorStop(0, 'rgba(0,0,0,0.5)'); gr.addColorStop(0.6, 'rgba(0,0,0,0.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    const geo = new THREE.PlaneGeometry(2, 2);
    geo.rotateX(-Math.PI / 2);
    this.malla = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8,
    }), max);
    this.malla.frustumCulled = false;
    this.malla.renderOrder = 1;
    escena.add(this.malla);
    this.o = new THREE.Object3D();
  }

  actualizar(x, y, jugador, conduce, vehiculos, vida, otros = []) {
    let n = 0;
    const o = this.o, m = this.mapa;
    const poner = (px, py, largo, ancho, rumbo) => {
      if (n >= this.malla.instanceMatrix.count || Math.hypot(px - x, py - y) > 120) return;
      const c = Math.cos(rumbo), s = Math.sin(rumbo);
      const cab = Math.atan2(m.alturaEn(px + c, py + s) - m.alturaEn(px - c, py - s), 2);
      const ala = Math.atan2(m.alturaEn(px - s, py + c) - m.alturaEn(px + s, py - c), 2);
      o.position.set(px, m.alturaEn(px, py) + 0.11, -py);
      o.rotation.set(ala, rumbo, cab, 'YZX');
      o.scale.set(largo, 1, ancho);
      o.updateMatrix();
      this.malla.setMatrixAt(n++, o.matrix);
    };
    if (!conduce) poner(jugador.x, jugador.y, 0.55, 0.55, jugador.rumbo);
    for (const v of vehiculos) poner(v.x, v.y, v.t.medio + v.t.radio + 0.3, v.t.radio * 1.35, v.rumbo);
    for (const v of vida.coches) poner(v.x, v.y, 2.3, 1.25, v.rumbo);
    for (const p of [...vida.peatones, ...otros]) poner(p.x, p.y, 0.45, 0.45, 0);
    this.malla.count = n;
    this.malla.instanceMatrix.needsUpdate = true;
  }
}
