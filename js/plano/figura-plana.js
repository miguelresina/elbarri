// Personaje plano: un recortable de su lámina que gira hacia la cámara y cambia de vista según
// desde dónde se le mira. Misma interfaz que Figura (npc.js): grupo, poner, segunVelocidad, animar.
// El atlas (sprites/<quien>/atlas.png y .json) lo genera herramientas/recortar.mjs.
//
// Movimiento sin dibujos nuevos (todo sale de las figuras que ya hay en el atlas):
//  - de tres cuartos, ciclo de dos dibujos que miran al mismo lado: la zancada (pose «andar») y las piernas juntas;
//  - de lado, siempre el perfil (corriendo, la pose «correr»), mirando hacia donde va, y las dos mitades de la
//    pierna del dibujo se abren y se cierran a cada paso;
//  - de espaldas y de frente, donde no hay pose de andar, cada pierna del dibujo se encoge por turnos (el pie
//    que avanza se levanta del suelo);
//  - montado o sentado visto por detrás o de lado, se dibuja solo de la cadera para arriba: las piernas
//    quedan dentro del vehículo o del asiento.
import * as THREE from '../../vendor/three.module.js';

const atlas = new Map();

function cargarAtlas(quien, base) {
  if (!atlas.has(quien)) atlas.set(quien, (async () => {
    const r = await fetch(`${base}${quien}/atlas.json`);
    if (!r.ok) throw new Error(`No hay recortable de «${quien}» (${r.status})`);
    const datos = await r.json();
    const textura = await new THREE.TextureLoader().loadAsync(`${base}${quien}/atlas.png`);
    textura.colorSpace = THREE.SRGBColorSpace;
    textura.anisotropy = 4;
    return { datos, textura };
  })());
  return atlas.get(quien);
}

/** ambiente: el del juego, para teñir el recortable con la luz de la escena (opcional). */
export async function crearFiguraPlana(quien, ambiente = null, base = 'sprites/') {
  const { datos, textura } = await cargarAtlas(quien, base);
  return new FiguraPlana(quien, datos, textura, ambiente);
}

const BLANCO = new THREE.Color('#ffffff');
const dirCam = new THREE.Vector3(), pos = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler();
/** Altura de la cadera en las cuatro figuras de pie del giro, en fracción de la altura del dibujo. */
export const CADERA = 0.47;
const DE_PIE = new Set(['frente', 'lado', 'espalda', 'cuartos']);

/**
 * Tres recuadros en el espacio del dibujo (x de -0,5 a 0,5; y de 0 a 1): el cuerpo y una pierna a cada lado.
 * Las piernas no comparten vértices entre sí, así que cada una se puede encoger o adelantar por su cuenta.
 */
function geometria() {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(36), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(24), 2));
  g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7, 8, 9, 10, 8, 10, 11]);
  return g;
}

export class FiguraPlana {
  constructor(quien, datos, textura, ambiente) {
    this.quien = quien;
    this.datos = datos;
    this.vistas = datos.vistas;
    this.ambiente = ambiente;
    this.plana = true;
    this.grupo = new THREE.Group();     // lo orienta quien lo lleva (mira a +X)
    // Cada figura tiene su copia de la textura (comparten la imagen) para mover el recuadro del atlas.
    this.textura = textura.clone();
    this.material = new THREE.MeshBasicMaterial({ map: this.textura, transparent: true, alphaTest: 0.12, side: THREE.DoubleSide });
    this.malla = new THREE.Mesh(geometria(), this.material);
    this.malla.frustumCulled = false;
    this.grupo.add(this.malla);
    this.clip = 'reposo';
    this.fase = 0;
    this.vel = null;       // m/s, si quien lo mueve la da (segunVelocidad): marca la cadencia del paso
    this.vista = null;
    this.pedales = null;   // en bici: fase del pedaleo (rad); null = montado de la cadera para arriba
    this.forzada = null;   // nombre de una figura del atlas que se enseña desde cualquier ángulo (cinemáticas)
    this.habla = 0;        // 0-1: boca abierta
    this._forma = '';
    this._poner(CADERA, 0, 0, 0, 0, 0);
    // Boca: un óvalo oscuro encima del dibujo, donde la ficha diga que está la boca de esa vista.
    this.boca = new THREE.Mesh(new THREE.CircleGeometry(0.5, 14), new THREE.MeshBasicMaterial({ color: '#3b1014' }));
    this.boca.visible = false;
    this.malla.add(this.boca);
    // Antes de dibujar: girar el recorte hacia la cámara y elegir la vista.
    this.malla.onBeforeRender = (r, escena, camara) => this._encarar(camara);
  }

  /** 'reposo' | 'andar' | 'correr' | 'sentado' | 'montado' (sobre un vehículo: de la cadera para arriba). */
  poner(nombre) { this.clip = nombre; this.vel = null; }
  segunVelocidad(v, quieto = 'reposo') { this.clip = v < 0.15 ? quieto : v < 3.8 ? 'andar' : 'correr'; this.vel = v; }
  /** La fase da una vuelta (2π) cada dos pasos; la cadencia sube con la velocidad (2,2 pasos/s andando, 3,2 corriendo). */
  animar(dt) {
    const mueve = this.clip === 'andar' || this.clip === 'correr';
    if (!mueve) return;
    const pasos = this.vel != null ? 1.5 + 0.27 * Math.min(8, this.vel) : this.clip === 'correr' ? 3.2 : 2.2;
    this.fase += dt * Math.PI * pasos;
  }

  /** Vista de pie según el ángulo a (0 = la cámara lo ve de frente, π = de espaldas). */
  _giro(a) { return a > 2.2 ? 'espalda' : a > 1.1 ? 'lado' : a > 0.42 ? 'cuartos' : 'frente'; }

  /** Vista según el ángulo y lo que está haciendo. */
  _elegir(a) {
    const pedida = this.forzada && (this.vistas[this.forzada] ? this.forzada : this.datos.alias?.[this.forzada]);
    if (pedida && this.vistas[pedida]) return pedida;
    const v = this.vistas, clip = this.clip;
    if (clip === 'montado') return this._giro(a);
    if (clip === 'sentado') return v.sentado && a < 1.3 ? 'sentado' : this._giro(a);
    if (clip !== 'andar' && clip !== 'correr') return this._giro(a);
    if (a > 2.2) return 'espalda';
    if (a <= 0.42) return 'frente';
    // De lado, siempre de perfil hacia donde va (sin girarse a cada paso): andando, el perfil de pie con las
    // piernas en tijera; corriendo, la pose de correr.
    if (a > 1.1) return clip === 'correr' && v.correr ? 'correr' : 'lado';
    // De tres cuartos, dos dibujos que miran igual: la zancada y las piernas juntas, uno por paso.
    return v.andar && Math.sin(this.fase * 2) > -0.2 ? 'andar' : 'cuartos';
  }

  /**
   * Coloca los vértices. corte: altura (0-1) por debajo de la cual no se dibuja el cuerpo (la cadera, si hay piernas);
   * pi, pd: cuánto se encoge cada pierna (0-1 de la altura); xi, xd: desplazamiento de cada pie a lo ancho; sin: true = sin piernas.
   */
  _poner(corte, pi, pd, xi, xd, sin) {
    const forma = `${corte.toFixed(3)},${pi.toFixed(3)},${pd.toFixed(3)},${xi.toFixed(3)},${xd.toFixed(3)},${sin ? 1 : 0}`;
    if (forma === this._forma) return;
    this._forma = forma;
    const g = this.malla.geometry, p = g.attributes.position, u = g.attributes.uv;
    const pon = (i, x, y, ux = x + 0.5, uy = y) => { p.setXYZ(i, x, y, 0); u.setXY(i, ux, uy); };
    pon(0, -0.5, corte); pon(1, 0.5, corte); pon(2, 0.5, 1); pon(3, -0.5, 1);
    if (sin) for (let i = 4; i < 12; i++) pon(i, 0, corte);
    else {
      // El pie sube (la pierna que avanza se ve más corta) y se va un poco hacia delante o hacia atrás.
      pon(4, -0.5 + xi, pi, 0, 0); pon(5, xi, pi, 0.5, 0); pon(6, 0, corte); pon(7, -0.5, corte);
      pon(8, xd, pd, 0.5, 0); pon(9, 0.5 + xd, pd, 1, 0); pon(10, 0.5, corte); pon(11, 0, corte);
    }
    p.needsUpdate = u.needsUpdate = true;
  }

  _encarar(camara) {
    const g = this.grupo;
    g.getWorldPosition(pos);
    dirCam.copy(camara.position).sub(pos);
    const haciaCam = Math.atan2(-dirCam.z, dirCam.x);                     // ángulo en el mapa hacia la cámara
    e.setFromQuaternion(g.getWorldQuaternion(q), 'YXZ');
    const rumbo = e.y;                                                    // hacia dónde mira el personaje
    const t = Math.atan2(Math.sin(haciaCam - rumbo), Math.cos(haciaCam - rumbo)), a = Math.abs(t);
    const nombre = this._elegir(a), v = this.vistas[nombre];
    // Con la cámara a su izquierda (t > 0), en pantalla el personaje mira a la izquierda; a su derecha, a la derecha.
    // `mira` es hacia dónde mira el dibujo (-1 izquierda, 1 derecha): se voltea cuando no coincide.
    // (Hasta el 27-12-2026 el signo estaba al revés y de lado andaba de espaldas a su marcha.)
    const mira = v.mira === 0 ? 1 : (t > 0 ? -1 : 1) * v.mira;
    if (nombre !== this.vista) {
      this.vista = nombre;
      const d = this.datos;
      this.textura.repeat.set(v.w / d.ancho, v.h / d.alto);
      this.textura.offset.set(v.x / d.ancho, 1 - (v.y + v.h) / d.alto);
    }
    // Teñido con la luz del sol de la escena, algo apagado para que no brille más que las fachadas.
    if (this.ambiente) this.material.color.copy(this.ambiente.sol.color).lerp(BLANCO, 0.45).multiplyScalar(0.9);
    const clip = this.clip, mueve = clip === 'andar' || clip === 'correr', m = this.malla;
    const dePie = DE_PIE.has(nombre) && !this.forzada;

    // Piernas: solo en las figuras de pie del giro.
    let corte = dePie ? CADERA : 0, pi = 0, pd = 0, xi = 0, xd = 0, sin = !dePie, baja = 0;
    if (dePie && clip === 'montado' && this.pedales != null) {
      // En bici se ve entero: las piernas recogidas hasta los pedales, subiendo y bajando por turnos al pedalear.
      const s = Math.sin(this.pedales);
      pi = 0.085 + s * 0.05; pd = 0.085 - s * 0.05;
      if (nombre === 'lado') { xi = -0.05 - s * 0.04; xd = 0.05 + s * 0.04; }
    } else if (dePie && (clip === 'montado' || clip === 'sentado')) {
      // Sobre un vehículo o un asiento, visto desde donde no hay dibujo sentado: de la cadera para arriba.
      sin = true;
      if (clip === 'sentado') baja = v.alto - (this.vistas.sentado?.alto ?? v.alto * 0.74);
    } else if (dePie && mueve) {
      const s = Math.sin(this.fase), amp = clip === 'correr' ? 0.11 : 0.07;
      if (nombre === 'lado') {
        // De perfil solo se ve una pierna: sus dos mitades se separan (zancada) y se juntan, dos veces por vuelta,
        // y el pie de atrás se levanta un poco.
        const abre = Math.abs(s) * (clip === 'correr' ? 0.1 : 0.07);
        xi = -abre; xd = abre; pi = Math.max(0, s) * amp * 0.5; pd = Math.max(0, -s) * amp * 0.5;
      } else { pi = Math.max(0, s) * amp; pd = Math.max(0, -s) * amp; }
    }
    this._poner(corte, pi, pd, xi, xd, sin);

    // Al hablar: la boca se abre si la vista la tiene situada; si no, la figura bota un poco.
    const b = v.boca && this.habla > 0.02 ? v.boca : null;
    this.boca.visible = !!b;
    if (b) {
      const ancho = v.alto * v.w / v.h;
      this.boca.position.set(b[0] - 0.5, 1 - b[1] - b[2] * ancho / v.alto * 0.18 * this.habla, 0.004);
      this.boca.scale.set(b[2], b[2] * ancho / v.alto * (0.18 + 0.62 * this.habla), 1);
    }
    m.scale.set(v.alto * v.w / v.h * mira, v.alto * (b ? 1 : 1 + 0.014 * this.habla), 1);
    // Bote de cada paso (dos por vuelta de la fase) y balanceo de hombros.
    m.position.y = (mueve ? Math.abs(Math.sin(this.fase)) * (clip === 'correr' ? 0.07 : 0.035) : 0) - baja;
    // El plano mira a la cámara girando solo sobre el eje vertical (no se tumba al mirar desde arriba).
    m.rotation.set(0, haciaCam - rumbo + Math.PI / 2, mueve ? Math.sin(this.fase) * (nombre === 'espalda' || nombre === 'frente' ? 0.045 : 0.02) : 0, 'YXZ');
    m.updateMatrixWorld(true);
  }
}
