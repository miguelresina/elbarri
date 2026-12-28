// Armas del protagonista (docs/03-jugabilidad.md §7): puños, palo (objeto improvisado), tirachinas (a distancia,
// con piedras contadas) y petardos (arrojadizo que aturde a todos los de alrededor). Nadie muere: dejan fuera de
// combate. Lo usa mandos.js («Pegar» hace lo que toque según el arma). principal.js llama a __armas.paso(dt).
// Cifras y precios provisionales; ninguno es decisión del autor.
import * as THREE from '../vendor/three.module.js';
import { partida } from './guardado/estado.js';
import * as gente from './gente.js';

export const ARMAS = {
  punos: { nombre: 'Puños', boton: 'Pegar' },
  palo: { nombre: 'Palo', boton: 'Palo', dano: 26, alcance: 2.4 },
  tirachinas: { nombre: 'Tirachinas', boton: 'Tirar', precio: 40, dano: 18, alcance: 16, cono: 0.45, cadencia: 0.7, municion: 'piedras', lote: 20, precioLote: 5 },
  petardos: { nombre: 'Petardos', boton: 'Petardo', dano: 22, radio: 4, lanza: 7, mecha: 0.9, cadencia: 1, municion: 'petardos', lote: 5, precioLote: 10, propio: 10 },
};
const ORDEN = ['punos', 'palo', 'tirachinas', 'petardos'];
const est = { actual: 'punos', tirachinas: false, piedras: 0, petardos: 0 };
const efectos = [];   // { malla, t, dur, de: [x, alto, y], a: [x, alto, y], arco, alLlegar } y destellos { malla, t, dur, destello }
let ultimo = -1e9;
const J = () => window.__juego;
const emitir = (tipo, detalle = {}) => dispatchEvent(new CustomEvent(tipo, { detail: detalle }));
const envolver = a => Math.atan2(Math.sin(a), Math.cos(a));
const cambio = () => { emitir('armas:cambio', api.estado()); dispatchEvent(new Event('partida:guardar')); };

try {
  partida.registrar('armas', {
    exportar: () => ({ ...est }),
    importar: d => {
      if (!d) return;
      est.tirachinas = !!d.tirachinas;
      for (const k of ['piedras', 'petardos']) est[k] = Number.isFinite(d[k]) ? Math.max(0, Math.round(d[k])) : 0;
      est.actual = ORDEN.includes(d.actual) && disponibles().includes(d.actual) ? d.actual : 'punos';
      emitir('armas:cambio', api.estado());
    },
  });
} catch (e) { console.warn('Armas: sin guardado', e); }

/** Las que se pueden llevar en la mano ahora. */
function disponibles() { return ORDEN.filter(a => a === 'punos' || a === 'palo' || (a === 'tirachinas' && est.tirachinas) || (a === 'petardos' && est.petardos > 0)); }
const pagar = n => { try { return partida.hacer('dinero', { sucio: -n }) !== false || partida.hacer('dinero', { limpio: -n }) !== false; } catch { return false; } };

function volar(de, a, dur, color, tam, arco, alLlegar) {
  const juego = J();
  if (!juego?.escena) { alLlegar?.(); return; }
  const malla = new THREE.Mesh(new THREE.SphereGeometry(tam, 6, 5), new THREE.MeshBasicMaterial({ color }));
  juego.escena.add(malla);
  efectos.push({ malla, t: 0, dur, de, a, arco, alLlegar });
}
function destello(x, y, radio) {
  const juego = J();
  if (!juego?.escena) return;
  const malla = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffb347', transparent: true, opacity: 0.85, depthWrite: false }));
  malla.position.set(x, juego.mapa.alturaEn(x, y) + 0.5, -y);
  juego.escena.add(malla);
  efectos.push({ malla, t: 0, dur: 0.45, destello: radio });
}

/** Rival de la pelea en curso dentro del cono, o null. */
function rivalEnMira(alcance, cono) {
  const c = window.__combate, j = J().jugador;
  if (!c?.activa) return null;
  let mejor = null, md = alcance;
  for (const r of c.rivales()) {
    if (r.estado === 'ko') continue;
    const d = Math.hypot(r.x - j.x, r.y - j.y);
    if (d < md && (d < 1.5 || Math.abs(envolver(Math.atan2(r.y - j.y, r.x - j.x) - j.rumbo)) < cono)) { md = d; mejor = r; }
  }
  return mejor;
}

function tirachinas() {
  const A = ARMAS.tirachinas, juego = J(), j = juego.jugador, c = window.__combate;
  if (est.piedras <= 0) return { aviso: 'Sin piedras: cómpralas en Acciones' };
  est.piedras--;
  const rival = rivalEnMira(A.alcance, A.cono), persona = rival ? null : gente.blanco(A.alcance, A.cono);
  const q = rival || (persona ? gente.donde(persona) : { x: j.x + Math.cos(j.rumbo) * A.alcance, y: j.y + Math.sin(j.rumbo) * A.alcance });
  if (rival || persona) { j.rumbo = Math.atan2(q.y - j.y, q.x - j.x); j.colocar(); }
  const d = Math.hypot(q.x - j.x, q.y - j.y) || 1, ux = (q.x - j.x) / d, uy = (q.y - j.y) / d;
  const h = (x, y) => juego.mapa.alturaEn(x, y) + 1.2;
  volar([j.x, h(j.x, j.y), j.y], [q.x, h(q.x, q.y), q.y], Math.max(0.08, d / 45), '#d8d2c4', 0.07, 0, () => {
    if (rival) { if (c.activa) c.herir(rival.id, A.dano); }
    else if (persona) {
      const r = gente.derribar(persona, ux, uy, { fuerza: 2.2, revuelve: gente.GENTE.revuelve * 0.5 });
      if (r.acierto) { window.__sonido?.choque?.(0.3, { x: q.x, y: q.y }); emitir('accion:pegar', { acierto: true, x: q.x, y: q.y, arma: 'tirachinas' }); }
    }
  });
  // Arma a distancia: la Alarma sube más que con un puñetazo aunque no dé a nadie.
  if (!rival) emitir('policia:delito', { gravedad: persona ? 1 : 0.3, motivo: 'tirachinas', x: j.x, y: j.y });
  navigator.vibrate?.(15);
  cambio();
  return { tipo: 'tirachinas', blanco: !!(rival || persona), aviso: rival || persona ? `¡Pedrada! (quedan ${est.piedras})` : `Piedra al aire (quedan ${est.piedras})` };
}

function petardo() {
  const A = ARMAS.petardos, juego = J(), j = juego.jugador, c = window.__combate;
  if (est.petardos <= 0) { api.elegir('punos'); return { aviso: 'Sin petardos: cómpralos en Acciones' }; }
  est.petardos--;
  const rival = rivalEnMira(A.lanza + 3, 0.7), persona = rival ? null : gente.blanco(A.lanza + 3, 0.7);
  let q = rival || (persona ? gente.donde(persona) : { x: j.x + Math.cos(j.rumbo) * A.lanza, y: j.y + Math.sin(j.rumbo) * A.lanza });
  const s = juego.mapa.expulsar(q.x, q.y, 0.3); q = { x: s.x, y: s.y };
  const h = (x, y) => juego.mapa.alturaEn(x, y);
  volar([j.x, h(j.x, j.y) + 1.4, j.y], [q.x, h(q.x, q.y) + 0.1, q.y], A.mecha, '#c0392b', 0.09, 2.2, () => {
    emitir('accion:petardo', { x: q.x, y: q.y });
    destello(q.x, q.y, A.radio);
    if (c?.activa) for (const r of c.rivales()) if (r.estado !== 'ko' && Math.hypot(r.x - q.x, r.y - q.y) < A.radio && c.activa) c.herir(r.id, A.dano);
    const caen = gente.explosion(q.x, q.y, A.radio);
    if (Math.hypot(j.x - q.x, j.y - q.y) < 2 && !juego.conduce) c?.danar?.(A.propio);
    emitir('combate:impacto', { intensidad: 0.8 });
    emitir('policia:delito', { gravedad: caen ? 1 : 0.5, motivo: 'petardo', x: q.x, y: q.y });
    navigator.vibrate?.([30, 40, 60]);
  });
  if (est.petardos <= 0) est.actual = 'punos';
  cambio();
  return { tipo: 'petardos', aviso: `Petardo va… (quedan ${est.petardos})` };
}

const api = {
  ARMAS,
  get actual() { return est.actual; },
  estado: () => ({ actual: est.actual, nombre: ARMAS[est.actual].nombre, boton: ARMAS[est.actual].boton, tirachinas: est.tirachinas, piedras: est.piedras, petardos: est.petardos, disponibles: disponibles() }),
  disponibles,
  /** Pasa a la siguiente arma que se tenga. */
  cambiar() { const d = disponibles(); return api.elegir(d[(d.indexOf(est.actual) + 1) % d.length]); },
  elegir(a) { if (!disponibles().includes(a)) return est.actual; est.actual = a; cambio(); return a; },
  /** Daño y alcance del golpe cuerpo a cuerpo con lo que se lleva en la mano (para el combate); null con los puños. */
  cuerpo: () => (est.actual === 'palo' ? { dano: ARMAS.palo.dano, alcance: ARMAS.palo.alcance } : null),
  /**
   * Usa el arma a distancia que se lleve. Devuelve null con puños o palo (el golpe lo da el combate o gente.js),
   * o { tipo, aviso } si ha disparado o tirado algo; { espera: true } si aún no puede.
   */
  usar() {
    const a = est.actual;
    if (a !== 'tirachinas' && a !== 'petardos') return null;
    const juego = J();
    if (!juego?.jugador || juego.conduce) return { aviso: 'Bájate primero' };
    const t = performance.now() / 1000;
    if (t - ultimo < ARMAS[a].cadencia) return { espera: true };
    ultimo = t;
    return a === 'tirachinas' ? tirachinas() : petardo();
  },
  /** Compra: 'tirachinas' (con su primera bolsa de piedras), 'piedras' o 'petardos'. Devuelve { hecho, texto }. */
  comprar(que) {
    if (que === 'tirachinas') {
      if (est.tirachinas) return { hecho: false, texto: 'Ya tienes tirachinas' };
      if (!pagar(ARMAS.tirachinas.precio)) return { hecho: false, texto: `No te llega: son ${ARMAS.tirachinas.precio} €` };
      est.tirachinas = true; est.piedras += ARMAS.tirachinas.lote; est.actual = 'tirachinas';
      cambio(); return { hecho: true, texto: `Tirachinas y ${ARMAS.tirachinas.lote} piedras` };
    }
    const A = que === 'piedras' ? ARMAS.tirachinas : que === 'petardos' ? ARMAS.petardos : null;
    if (!A) return { hecho: false, texto: 'Eso no se vende' };
    if (que === 'piedras' && !est.tirachinas) return { hecho: false, texto: 'Primero el tirachinas' };
    if (!pagar(A.precioLote)) return { hecho: false, texto: `No te llega: son ${A.precioLote} €` };
    est[que] += A.lote;
    if (que === 'petardos') est.actual = 'petardos';
    cambio(); return { hecho: true, texto: `${A.lote} ${que} más (tienes ${est[que]})` };
  },
  /** Para pruebas y misiones: dar armas o munición sin pagar. */
  dar(d = {}) { if (d.tirachinas) est.tirachinas = true; for (const k of ['piedras', 'petardos']) if (Number.isFinite(d[k])) est[k] = Math.max(0, est[k] + d[k]); cambio(); return api.estado(); },
  /** Lo llama el bucle del juego: piedras y petardos en vuelo y el destello. */
  paso(dt) {
    const juego = J();
    gente.paso(dt);   // los recortables de los vecinos se mueven en el mismo paso
    for (let i = efectos.length - 1; i >= 0; i--) {
      const e = efectos[i];
      e.t += dt;
      const k = Math.min(1, e.t / e.dur);
      if (e.destello) { e.malla.scale.setScalar(0.3 + k * e.destello); e.malla.material.opacity = 0.85 * (1 - k); }
      else e.malla.position.set(e.de[0] + (e.a[0] - e.de[0]) * k, e.de[1] + (e.a[1] - e.de[1]) * k + Math.sin(k * Math.PI) * e.arco, -(e.de[2] + (e.a[2] - e.de[2]) * k));
      if (k >= 1) {
        juego?.escena.remove(e.malla); e.malla.geometry.dispose(); e.malla.material.dispose();
        efectos.splice(i, 1);
        try { e.alLlegar?.(); } catch (err) { console.warn('armas:', err); }
      }
    }
  },
};
export default api;
if (typeof window !== 'undefined') window.__armas = api;
