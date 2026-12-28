// Fundido por distancia entre niveles de detalle: cada material se ve entre dos distancias y
// se deshace en una trama de puntos en los bordes. Dos niveles con bandas complementarias
// (uno sale donde el otro entra) se relevan píxel a píxel, sin salto ni doble dibujo.
import * as THREE from '../../vendor/three.module.js';

/** El color de las mallas compactas va en un byte por canal con margen hasta 2,0; el material lo multiplica por esto. */
export const ESCALA_COLOR = 255 / 127;
export const SIN_CERCA = -1, SIN_LEJOS = 1e9;

/** Banda: [entraDesde, entraHasta, saleDesde, saleHasta] en metros desde la cámara. */
export function banda(entra0 = SIN_CERCA, entra1 = SIN_CERCA, sale0 = SIN_LEJOS, sale1 = SIN_LEJOS) {
  return new THREE.Vector4(entra0, entra1, sale0, sale1);
}

const PARS = `
uniform vec4 uFundido;
uniform float uNieblaMax;
float umbralTrama() {
  ivec2 p = ivec2(gl_FragCoord.xy) & 3;
  const float m[16] = float[16](0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
  return (m[p.x + p.y * 4] + 0.5) / 16.0;
}`;
const CORTE = `
{
  float dFundido = length(vViewPosition), uTrama = umbralTrama();
  if (dFundido < mix(uFundido.x, uFundido.y, uTrama) || dFundido > mix(uFundido.z, uFundido.w, uTrama)) discard;
}`;
const NIEBLA = `
#ifdef USE_FOG
  float fogFactor = min(smoothstep(fogNear, fogFar, vFogDepth), uNieblaMax);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, fogFactor);
#endif`;

/**
 * Añade al sombreador de un material Lambert el corte por distancia y el tope de niebla.
 * Llamar dentro de onBeforeCompile. nieblaMax < 1 deja ver la silueta a través de la bruma.
 */
export function inyectarFundido(s, uFundido, nieblaMax = 1) {
  s.uniforms.uFundido = { value: uFundido };
  s.uniforms.uNieblaMax = { value: nieblaMax };
  s.fragmentShader = s.fragmentShader
    .replace('#include <common>', '#include <common>' + PARS)
    .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>' + CORTE)
    .replace('#include <fog_fragment>', NIEBLA);
}

/** Material Lambert de color por vértice con fundido (árboles). */
export function materialConFundido(uFundido, opciones = {}) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, ...opciones });
  m.onBeforeCompile = s => inyectarFundido(s, uFundido);
  m.customProgramCacheKey = () => 'fundido';
  return m;
}
