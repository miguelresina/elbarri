// Árboles por celdas de 250 m, en dos niveles (modelo completo y copa simple), y cepas cerca del jugador.
import * as THREE from '../vendor/three.module.js';
import { Malla } from './geom.js';
import { MallaV } from './carga/malla.js';
import { materialConFundido, banda } from './carga/fundido.js';
import { azar, caja, dentro, anilloCCW, Rejilla } from './geo.js';
import { orientacion } from './suelo.js';

// Plátanos de cerca con ramas y copa en dos anillos (diff de vegetación de Codex, 28-12-2026; mismos triángulos:
// 42 por árbol). Del mismo diff NO se han tomado las cepas en dos conos ni los troncos y copas lejanas de tres lados.
// Anillos desfasados y ramas inclinadas para los ejemplares cercanos.
function copaPlaza(m,x,y,z,rx,rz,hex,hex2,ry=rx,giro=0) {
  const ring=(h,k,a)=>Array.from({length:5},(_,i)=>{
    const t=giro+a+i*Math.PI*2/5, r=k*(1+.11*Math.sin(i*4+giro));
    return [x+rx*r*Math.cos(t),z+rz*(h+.12*Math.sin(3*i+a)), -y-ry*r*Math.sin(t)];
  });
  const lo=ring(-.32,.88,0), hi=ring(.42,.83,.33);
  for(let i=0;i<5;i++){
    const j=(i+1)%5;
    m.tri(lo[j],lo[i],[x,z-rz*.79,-y],hex);
    m.quad(lo[i],lo[j],hi[j],hi[i],i%3?hex:hex2);
    m.tri(hi[i],hi[j],[x+.13*rx,z+rz,-y],hex2);
  }
}
function ramaPlaza(m,r,h,hex='#796048'){
  function rama(x,z,y,X,Z,Y,a,b){
    const pts=Array.from({length:3},(_,i)=>[Math.cos(i*2*Math.PI/3),-Math.sin(i*2*Math.PI/3)]);
    const A=pts.map(([u,v])=>[x+a*u,z,y+a*v]), B=pts.map(([u,v])=>[X+b*u,Z,Y+b*v]);
    for(let i=0;i<3;i++)if(!b)m.tri(A[i],A[(i+1)%3],B[i],hex);else m.quad(A[i],A[(i+1)%3],B[(i+1)%3],B[i],hex);
  }
  rama(0,-.3,0,.1,h+.25,.03,.69*r,.32*r);
  if(h>1.2)for(const d of [-1,1])rama(.06,h*.59,0,d*.27*h,h+1.15,-d*.11*h,r*.42,0);
}
/** Copa irregular de cinco lados (10 triángulos); giro rompe la simetría. */
function copa(m, x, y, z, rx, rz, hex, hex2, ry = rx, giro = 0) {
  const p = Array.from({ length: 5 }, (_, i) => {
    const a = giro + i * Math.PI * 2 / 5, k = i % 2 ? 0.8 : 1.08;
    return [x + Math.cos(a) * rx * k, z + (i % 3 - 1) * rz * 0.2, -(y + Math.sin(a) * ry * k)];
  });
  for (let i = 0; i < 5; i++) {
    const a = p[i], b = p[(i + 1) % 5];
    m.tri(a, b, [x + rx * 0.1, z + rz, -y], i % 2 ? hex : hex2);
    m.tri(b, a, [x, z - rz * 0.75, -y], hex);
  }
}
const tronco = (m, r, h, hex = '#6a4d33') => m.caja(0, 0, r, r, -0.3, h, hex);

const MODELOS = {
  pino(m) { tronco(m, 0.35, 3.6); copa(m, 0, 0, 4.4, 2.7, 1.0, '#34552c', '#436634'); copa(m, 0.6, 0.4, 5.2, 1.8, 0.9, '#3f6231', '#4f7539', 1.8, 1); },
  olivo(m) { tronco(m, 0.4, 1.3, '#6e5a45'); copa(m, -0.4, 0.2, 2.1, 1.35, 0.95, '#76835e', '#8a9670'); copa(m, 0.6, -0.3, 2.4, 1.15, 0.85, '#808c66', '#949f78', 1.15, 2); },
  almendro(m) { tronco(m, 0.25, 1.6); copa(m, 0, 0, 2.6, 1.6, 1.15, '#73904a', '#8ca65a'); },
  cipres(m) { tronco(m, 0.25, 1); copa(m, 0, 0, 3.4, 0.75, 3.4, '#2b4729', '#375731'); },
  platano(m) { ramaPlaza(m,.35,3.6,'#8b7861'); copaPlaza(m,-.34,0,4.52,2.25,1.56,'#506f3c','#7c9a44'); copa(m,.74,.36,5.08,1.85,1.54,'#728f3e','#96ae57',1.8,.72); },
  cepa(m) { // mata baja y alargada, que forma hilera continua
    m.caja(0, 0, 0.1, 0.1, -0.1, 0.35, '#5a4030');
    const b = [[-0.88, -0.28, 0.24], [0.88, -0.28, 0.28], [0.88, 0.28, 0.24], [-0.88, 0.28, 0.28]].map(([x, y, z]) => [x, z, -y]);
    const t = [[-0.86, -0.1, 0.74], [0.82, -0.14, 0.86], [0.84, 0.12, 0.72], [-0.8, 0.16, 0.82]].map(([x, y, z]) => [x, z, -y]);
    for (let i = 0; i < 4; i++) m.quad(b[i], b[(i + 1) % 4], t[(i + 1) % 4], t[i], i % 2 ? '#5c702b' : '#6c7c30');
    m.quad(t[0], t[1], t[2], t[3], '#86903a');
  },
};

/** Copa de cuatro lados (8 triángulos) para los árboles lejanos. */
function copaLejos(m, x, y, z, rx, rz, hex, hex2) {
  const p = [0, 1, 2, 3].map(i => { const a = 0.5 + i * Math.PI / 2; return [x + Math.cos(a) * rx, z, -(y + Math.sin(a) * rx)]; });
  for (let i = 0; i < 4; i++) {
    const a = p[i], b = p[(i + 1) % 4];
    m.tri(a, b, [x, z + rz, -y], i % 2 ? hex : hex2);
    m.tri(b, a, [x, z - rz * 0.75, -y], hex);
  }
}
function troncoLejos(m, r, h, hex = '#6a4d33') {
  const p = [0, 1, 2].map(i => { const a = i * Math.PI * 2 / 3; return [Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7]; });
  for (let i = 0; i < 3; i++) {
    const a = p[i], b = p[(i + 1) % 3];
    m.quad([a[0], -0.3, -a[1]], [b[0], -0.3, -b[1]], [b[0], h, -b[1]], [a[0], h, -a[1]], hex);
  }
}
const LEJOS = {
  pino(m) { troncoLejos(m, 0.35, 3.8); copaLejos(m, 0.25, 0.15, 4.7, 2.6, 1.3, '#34552c', '#476b37'); },
  olivo(m) { copaLejos(m, 0.05, 0, 2.2, 1.65, 1.0, '#76835e', '#8f9b74'); },
  almendro(m) { copaLejos(m, 0, 0, 2.6, 1.6, 1.15, '#73904a', '#8ca65a'); },
  cipres(m) { copaLejos(m, 0, 0, 3.4, 0.75, 3.4, '#2b4729', '#375731'); },
  platano(m) { troncoLejos(m, 0.35, 3.8, '#8b7861'); copaLejos(m, 0.1, 0, 4.9, 2.2, 1.5, '#506f3c', '#84a148'); },
};
const TIPOS = ['pino', 'olivo', 'almendro', 'cipres', 'platano'];
const modelo = f => { const m = new Malla(); f(m); return { p: Float32Array.from(m.p), n: Float32Array.from(m.n), c: Float32Array.from(m.c) }; };
const geometria = nombre => { const m = new Malla(); MODELOS[nombre](m); return m.geometria(); };
export const LADO_VEG = 250;

/**
 * perfil(): perfil de calidad vigente (carga/perfiles.js). Las posiciones se deciden todas al crear
 * (son las mismas que antes); la geometría de cada celda se genera con `construir`.
 */
export function crearVegetacion(escena, mapa, perfil) {
  const fundidos = { cerca: banda(), lejos: banda() };
  const materiales = { cerca: materialConFundido(fundidos.cerca), lejos: materialConFundido(fundidos.lejos) };
  const material = new THREE.MeshLambertMaterial({ vertexColors: true });
  const celdas = new Map(); // "i,j" → [[tipo, x, y, escala, giro], ...]
  const rnd = azar(311);
  const plantar = (tipo, x, y, esc = 1) => {
    const k = Math.floor(x / LADO_VEG) + ',' + Math.floor(y / LADO_VEG);
    let g = celdas.get(k);
    if (!g) celdas.set(k, g = []);
    g.push([TIPOS.indexOf(tipo), x, y, esc * (0.8 + rnd() * 0.45), rnd() * 6.28]);
  };
  const cabe = (x, y, r) => !mapa.enVia(x, y) && !mapa.edificioEn(x, y) && mapa.libre(x, y, r);

  const SIEMBRA = {
    forest: [11, ['pino', 'pino', 'pino', 'olivo']], wood: [11, ['pino', 'pino', 'olivo']], scrub: [22, ['pino', 'olivo']],
    orchard: [9, ['olivo', 'olivo', 'almendro']], park: [12, ['platano', 'pino', 'cipres']], cemetery: [9, ['cipres']],
    garden: [14, ['olivo', 'almendro', 'cipres']], farmland: [45, ['olivo', 'almendro']],
  };
  for (const a of mapa.datos.areas) {
    const s = SIEMBRA[a.kind];
    if (!s) continue;
    const pts = anilloCCW(a.pts);
    const [x0, y0, x1, y1] = caja(pts);
    const [paso, tipos] = s;
    for (let x = x0 + paso / 2; x < x1; x += paso)
      for (let y = y0 + paso / 2; y < y1; y += paso) {
        const px = x + (rnd() - 0.5) * paso * 0.7, py = y + (rnd() - 0.5) * paso * 0.7;
        if (!dentro(px, py, pts) || !cabe(px, py, 1.5)) continue;
        plantar(tipos[Math.floor(rnd() * tipos.length)], px, py, a.kind === 'scrub' ? 0.7 : a.kind === 'garden' ? 0.75 : 1);
      }
  }

  const vinas = new Rejilla(100);
  for (const a of mapa.datos.areas) {
    if (a.kind !== 'vineyard') continue;
    const ang = orientacion(a.pts), c = Math.cos(ang), s = Math.sin(ang);
    const v = { pts: a.pts, c, s, local: caja(a.pts.map(([x, y]) => [x * c + y * s, -x * s + y * c])) };
    vinas.meter(v, ...caja(a.pts));
  }
  const MAX = 1400;
  const cepas = new THREE.InstancedMesh(geometria('cepa'), material, MAX);
  cepas.frustumCulled = false;
  cepas.count = 0;
  escena.add(cepas);
  const o = new THREE.Object3D();
  let ux = 1e9, uy = 1e9, uMax = 0, tCepas = -1e9;

  /**
   * Cepas alrededor del jugador. Cada cepa tiene un número fijo (por su sitio en la hilera); cerca se plantan todas y,
   * de ahí al borde, cada vez menos, y las que entran lo hacen creciendo desde el suelo. Así el campo no aparece ni
   * desaparece a trozos al andar: antes se llenaba por hileras hasta agotar el cupo y un lado entero se quedaba sin
   * cepas, que cambiaba de sitio a cada relleno. Se rehace cada 3 m. Los radios y el cupo salen del perfil
   * (radioCepas y cepas están calculados para que el cupo alcance con esta densidad).
   */
  function llenarCepas(x, y) {
    const { cepas: max, radioCepas: RADIO } = perfil(), LLENO = RADIO * 0.43;
    ux = x; uy = y; uMax = max;
    let n = 0;
    for (const v of vinas.buscar(x, y, RADIO)) {
      const u0 = x * v.c + y * v.s, w0 = -x * v.s + y * v.c;
      const [a0, b0, a1, b1] = v.local;
      for (let w = Math.ceil(Math.max(b0 + 1.5, w0 - RADIO) / 3) * 3; w < Math.min(b1 - 1, w0 + RADIO) && n < max; w += 3)
        for (let u = Math.ceil(Math.max(a0 + 1, u0 - RADIO) / 1.7) * 1.7; u < Math.min(a1 - 1, u0 + RADIO) && n < max; u += 1.7) {
          const d = Math.hypot(u - u0, w - w0);
          if (d > RADIO) continue;
          // Número fijo de la cepa (0-1) y cuánta densidad toca a esta distancia: entra cuando la densidad lo supera.
          const azar = (Math.imul(Math.round(u / 1.7) * 73856093 ^ Math.round(w / 3) * 19349663, 2654435761) >>> 8) / 16777216;
          const crece = Math.min(1, (Math.min(1, (RADIO - d) / (RADIO - LLENO)) - azar) / 0.35);
          if (crece <= 0.02) continue;
          const px = u * v.c - w * v.s, py = u * v.s + w * v.c;
          if (!dentro(px, py, v.pts) || mapa.enVia(px, py)) continue;
          o.position.set(px, mapa.alturaEn(px, py), -py); o.rotation.set(0, Math.atan2(v.s, v.c) + (((u * 7 + w) % 1) - 0.5) * 0.12, 0);
          o.scale.setScalar((0.85 + ((u * 13 + w * 7) % 10 + 10) % 10 / 30) * crece); o.updateMatrix();
          cepas.setMatrixAt(n++, o.matrix);
        }
    }
    cepas.count = n;
    cepas.instanceMatrix.needsUpdate = true;
  }

  let completos = null, simples = null;

  return {
    plantar,
    lado: LADO_VEG,
    materiales, fundidos,
    existe: (i, j) => celdas.has(i + ',' + j),
    /** Árboles plantados en total (para el contador). */
    get total() { let n = 0; for (const g of celdas.values()) n += g.length; return n; },
    /**
     * Generador: MallaV con los árboles de la celda. lejos: copa simple. densidad 0-1: qué parte se dibuja
     * (siempre los mismos árboles, elegidos por su posición en la lista).
     */
    *construir(i, j, lejos, densidad = 1) {
      completos = completos || TIPOS.map(t => modelo(MODELOS[t]));
      simples = simples || TIPOS.map(t => modelo(LEJOS[t]));
      const lista = celdas.get(i + ',' + j) || [], modelos = lejos ? simples : completos;
      const m = new MallaV(Math.max(256, lista.length * (lejos ? 30 : 100)));
      for (let k = 0; k < lista.length; k++) {
        if (densidad < 1 && ((Math.imul(k + 1, 2654435761) >>> 0) / 4294967296) >= densidad) continue;
        const [tipo, x, y, esc, giro] = lista[k];
        m.copiar(modelos[tipo], x, mapa.alturaEn(x, y), -y, esc, giro);
        if (k % 24 === 23) yield;
      }
      return m;
    },
    /** Para pruebas: cuántas cepas hay plantadas y sus posiciones y tamaños. */
    cepas: () => { const m = new THREE.Matrix4(), e = m.elements, r = []; for (let i = 0; i < cepas.count; i++) { cepas.getMatrixAt(i, m); r.push([e[12], -e[14], Math.hypot(e[0], e[1], e[2])]); } return r; },
    actualizar(x, y) {
      // Cada 1,2 m andados; en coche, como mucho cada 0,15 s (o cada 5 m) para que no pese en móviles.
      const d = Math.hypot(x - ux, y - uy), ahora = performance.now();
      if (uMax !== perfil().cepas || d > 5 || (d > 1.2 && ahora - tCepas > 150)) { tCepas = ahora; llenarCepas(x, y); }
    },
  };
}
