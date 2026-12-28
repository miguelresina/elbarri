// Cielo, luz mediterránea, niebla, sombras proyectadas y sombras «blob».
import * as THREE from '../vendor/three.module.js';

// Luz de antes (?graficos=0): mucha luz de ambiente y poco sol, sin curva de tono; todo queda claro y plano.
const DIA_PLANO = { cenit: '#4f86cf', horizonte: '#bdd5ec', sol: '#fff0cf', luz: 2.0, amb: 1.55, dir: [0.55, 0.75, 0.45], niebla: [420, 1700] };
const TARDE_PLANO = { cenit: '#4a5f9c', horizonte: '#eeb088', sol: '#ff9d4d', luz: 1.9, amb: 1.1, dir: [-0.85, 0.3, 0.42], niebla: [420, 1700] };
// Luz mejorada: sol fuerte y ambiente azulado más bajo (las caras en sombra se distinguen de las soleadas), curva de
// tono de cine para que lo muy claro no se queme, cielo más hondo con bruma en el horizonte y niebla que empieza antes.
const DIA = { cenit: '#1c55b4', horizonte: '#bfd6ee', sol: '#fff1d4', luz: 4.0, amb: 0.8, cieloAmb: '#a9c8ff', sueloAmb: '#a88c5e', dir: [0.55, 0.75, 0.45], niebla: [240, 1900], exposicion: 0.74 };
const TARDE = { cenit: '#31468f', horizonte: '#f1ae82', sol: '#ff9a4c', luz: 4.2, amb: 0.7, cieloAmb: '#a9b6ee', sueloAmb: '#a87250', dir: [-0.85, 0.3, 0.42], niebla: [220, 1800], exposicion: 0.8 };
// Variante propuesta por Codex (?luz=suave), para comparar: más luz de ambiente y niebla desde muy cerca (58 m).
const DIA_SUAVE = { ...DIA, luz: 3.05, amb: 2.05, cieloAmb: '#d1e4ff', sueloAmb: '#f4ceb2', niebla: [58, 1050], exposicion: 0.88 };
const TARDE_SUAVE = { ...TARDE, luz: 3.45, amb: 1.53, cieloAmb: '#c8d4ff', sueloAmb: '#e6ae89', niebla: [55, 960], exposicion: 0.8 };

export class Ambiente {
  /** mejoras = false (?graficos=0) deja la luz, el cielo y las sombras como estaban antes de la mejora gráfica. */
  constructor(escena, renderer, sombras, mejoras = true) {
    this.sombras = sombras;
    this.mejoras = mejoras;
    this.renderer = renderer;
    this.sinMinimo = typeof location !== 'undefined' && new URLSearchParams(location.search).get('noche') === '0';
    const suave = typeof location !== 'undefined' && new URLSearchParams(location.search).get('luz') === 'suave';
    this.DIA = !mejoras ? DIA_PLANO : suave ? DIA_SUAVE : DIA; this.TARDE = !mejoras ? TARDE_PLANO : suave ? TARDE_SUAVE : TARDE;
    if (mejoras) renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.lado = mejoras ? 2048 : 1024;   // lado del mapa de sombras
    this.niebla = new THREE.Fog(DIA.horizonte, 420, 1700);
    escena.fog = this.niebla;
    escena.background = new THREE.Color(DIA.horizonte);
    this.hemi = new THREE.HemisphereLight('#dbe9ff', '#9a7f5a', DIA.amb);
    this.sol = new THREE.DirectionalLight(DIA.sol, DIA.luz);
    this.dir = new THREE.Vector3();
    escena.add(this.hemi, this.sol, this.sol.target);
    if (sombras) {
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = mejoras ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
      this.sol.castShadow = true;
      const s = this.sol.shadow;
      s.mapSize.set(this.lado, this.lado);
      s.camera.left = s.camera.bottom = -60;
      s.camera.right = s.camera.top = 60;
      s.camera.near = 1; s.camera.far = 320;
      s.bias = -0.0006;
      s.normalBias = 0.12;
    }
    this.uniformes = { cenit: { value: new THREE.Color() }, horizonte: { value: new THREE.Color() }, colorSol: { value: new THREE.Color() }, dirSol: { value: new THREE.Vector3() },
      uNubes: { value: 0 }, uBruma: { value: mejoras ? 1 : 0 } };
    this.cielo = new THREE.Mesh(new THREE.SphereGeometry(1900, 24, 12), new THREE.ShaderMaterial({
      uniforms: this.uniformes, side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 cenit, horizonte, colorSol, dirSol; uniform float uNubes, uBruma; varying vec3 vDir;
        float azarN(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float ruido(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(azarN(i), azarN(i + vec2(1.0, 0.0)), f.x), mix(azarN(i + vec2(0.0, 1.0)), azarN(i + vec2(1.0, 1.0)), f.x), f.y); }
        void main() {
          vec3 d = normalize(vDir);
          float h = clamp(d.y, 0.0, 1.0);
          vec3 c = mix(horizonte, cenit, pow(h, mix(0.55, 0.42, uBruma)));
          // Bruma clara pegada al horizonte: es el color de la niebla, así el fondo lejano se funde con el cielo.
          c = mix(c, horizonte, uBruma * exp(-h * 14.0) * 0.6);
          float s = max(dot(d, dirSol), 0.0);
          c += colorSol * (pow(s, 900.0) * 1.5 + pow(s, 12.0) * 0.18 + uBruma * pow(s, 3.0) * 0.07);
          if (uNubes > 0.0 && d.y > 0.02) {
            // Nubes altas y ralas: cuatro octavas de ruido sobre un plano, más finas hacia el horizonte.
            vec2 p = d.xz / (d.y + 0.12) * 1.6;
            float n = ruido(p) * 0.5 + ruido(p * 2.1 + 7.3) * 0.26 + ruido(p * 4.3 + 1.7) * 0.15 + ruido(p * 8.9) * 0.09;
            float nube = smoothstep(0.56, 0.82, n) * smoothstep(0.02, 0.22, d.y) * uNubes;
            // La nube toma el color del sol: blanca de día, anaranjada al atardecer y oscura de noche.
            c = mix(c, mix(horizonte, colorSol, 0.78), nube * 0.8);
          }
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }));
    this.cielo.renderOrder = -5;
    this.cielo.frustumCulled = false;
    escena.add(this.cielo);
    this.escena = escena;
    this.luz(false);
  }

  /** Lo que depende del perfil de calidad: nubes en el cielo (medio y alto). */
  calidad(p) { this.uniformes.uNubes.value = this.mejoras && p.nubes ? 1 : 0; }

  luz(tarde) {
    const a = tarde ? this.TARDE : this.DIA;
    this.paleta = a;
    this.niebla.near = a.niebla[0]; this.niebla.far = a.niebla[1];
    if (this.mejoras) { this.renderer.toneMappingExposure = a.exposicion; this.hemi.color.set(a.cieloAmb); this.hemi.groundColor.set(a.sueloAmb); }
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

  /**
   * Mínimo nocturno. Las cinemáticas ponen la noche bajando a mano el sol y el ambiente (js/cine/cine.js) con cifras
   * pensadas para la luz de antes; con la curva de tono salía tan oscura que costaba ver peatones y coches. Cuando
   * la luz total cae por debajo de la mitad de la de la paleta en curso, se sube la exposición para compensar en
   * parte (sigue siendo de noche, pero se ve). ?noche=0 lo quita, para comparar.
   */
  _minimoNocturno() {
    if (!this.mejoras || this.sinMinimo) return;
    const a = this.paleta, base = a.luz + a.amb, hay = this.sol.intensity + this.hemi.intensity;
    const sube = hay < base * 0.5 ? Math.min(2.4, Math.pow(base / Math.max(0.2, hay), 0.45)) : 1;
    const quiero = a.exposicion * sube;
    if (Math.abs(this.renderer.toneMappingExposure - quiero) > 0.001) this.renderer.toneMappingExposure = quiero;
  }

  seguir(camara, x, y, z) {
    this._minimoNocturno();
    this.cielo.position.copy(camara.position);
    // Ajuste a una rejilla para que el borde de las sombras no hierva al andar.
    const k = 120 / this.lado * 2;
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
