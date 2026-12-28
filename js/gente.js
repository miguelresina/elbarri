// Trato con la gente de la calle (peatones de vida.js y NPC de npc.js): pegarles, que caigan, huyan o se revuelvan.
// Lo usa mandos.js («Pegar», «Robar»). La caída es la misma de los atropellos (fisica/sistema.js, `tumbar`).
// Cifras provisionales; ninguna es decisión del autor. Tono de docs/03-jugabilidad.md §7: nadie muere.
export const GENTE = {
  alcance: 2.2,        // m a los que llega el puñetazo
  cadencia: 0.42,      // s entre golpes (como en combate)
  empujon: 3.2,        // m/s con que sale despedido
  huida: { v: 4.4, s: 7 },     // corre a 4,4 m/s durante 7 s
  testigos: 11,        // m: los que lo ven también salen corriendo
  revuelve: 0.25,      // uno de cada cuatro se levanta y planta cara
  rival: { salud: 30, dano: 6, v: 3 },
};
const FRASES_GOLPE = ['¡Zas!', '¡Toma!', '¡Al suelo!'];
const FRASES_TESTIGO = ['—¡Eh, tú! ¿Qué haces?', '—¡Que llamo a la policía!', '—¡Socorro!', '—¡Estás loco, nen!'];
const elegir = l => l[Math.floor(Math.random() * l.length)];
const emitir = (tipo, detalle = {}) => dispatchEvent(new CustomEvent(tipo, { detail: detalle }));

let ultimo = -1e9;
const J = () => window.__juego;
const caido = p => p._f && p._f.caido > 0;
/** Dónde se ve a la persona: tumbada, donde cayó; un NPC de puesto fijo, en su puesto más lo que se haya apartado. */
export function donde(p) {
  const e = p._f;
  if (e && e.caido > 0) return { x: e.bx, y: e.by };
  if (p._base && e) return { x: p._base.x + e.ox, y: p._base.y + e.oy };
  return { x: p.x, y: p.y };
}

/** La persona en pie más a mano (las que se tienen delante cuentan como más cercanas). */
export function cercano(radio = GENTE.alcance) {
  const juego = J(), j = juego?.jugador;
  if (!j || juego.conduce) return null;
  let mejor = null, mp = Infinity;
  for (const p of [...(juego.vida?.peatones || []), ...(juego.npcs?.lista || [])]) {
    if (caido(p)) continue;
    const q = donde(p), dx = q.x - j.x, dy = q.y - j.y, d = Math.hypot(dx, dy);
    if (d >= radio) continue;
    const peso = d + (1 - Math.cos(Math.atan2(dy, dx) - j.rumbo)) * 0.6;
    if (peso < mp) { mp = peso; mejor = p; }
  }
  return mejor;
}

/** Sale corriendo por su calle, alejándose del punto (x, y). Solo los que pasean por la red de calles. */
export function huir(p, x, y, s = GENTE.huida.s) {
  if (!p.a || !p.b || caido(p)) return false;
  const da = Math.hypot(p.a.x - x, p.a.y - y), db = Math.hypot(p.b.x - x, p.b.y - y);
  if (db < da) { const l = Math.hypot(p.b.x - p.a.x, p.b.y - p.a.y); [p.a, p.b, p.s] = [p.b, p.a, Math.max(0, l - p.s)]; }
  p.v0 ??= p.v;
  p.v = GENTE.huida.v; p.huye = s;
  return true;
}

/** Los que lo han visto de cerca echan a correr. Devuelve cuántos. */
function espantar(x, y, menos) {
  let n = 0;
  for (const p of J().vida?.peatones || []) {
    if (p === menos) continue;
    const q = donde(p);
    if (Math.hypot(q.x - x, q.y - y) < GENTE.testigos && huir(p, x, y, GENTE.huida.s * 0.7)) n++;
  }
  return n;
}

/** Se levanta y planta cara: el peatón se va de la escena y en su sitio sale un rival del combate. */
function revolverse(p) {
  const juego = J(), c = window.__combate, j = juego.jugador;
  let enMision = false;
  try { enMision = !!juego.misiones?.estado?.()?.activa; } catch { /* sin misiones */ }
  if (!c || c.activa || enMision || juego.conduce || juego.cine?.activa) return huir(p, j.x, j.y);
  const q = donde(p);
  // El muñeco se va lejos, a otra calle, y sigue su paseo: quien pelea es el rival.
  const nodos = juego.vida.nodosPie.filter(n => Math.hypot(n.x - j.x, n.y - j.y) > 90);
  const a = nodos[Math.floor(Math.random() * nodos.length)];
  if (a && p.a) { p.a = a; p.b = a.sal[0].n; p.s = 0; p.x = a.x; p.y = a.y; p._f = null; }
  emitir('gente:revuelve', { x: q.x, y: q.y });
  c.pelea([{ quien: Math.random() < 0.5 ? 'silbido-tipo' : 'nave-tipo', nombre: 'Vecino cabreado', x: q.x, y: q.y, ...GENTE.rival }], { id: 'vecino' });
  return true;
}

/**
 * Puñetazo a quien se tenga al lado. Devuelve { acierto, x, y, testigos, frase } o { acierto: false, espera }.
 * `azar` (0-1) decide si se revuelve: se puede fijar en las pruebas.
 */
export function pegar(azar = Math.random()) {
  const juego = J(), j = juego?.jugador;
  if (!j || juego.conduce) return { acierto: false };
  const ahora = performance.now() / 1000;
  if (ahora - ultimo < GENTE.cadencia) return { acierto: false, espera: true };
  ultimo = ahora;
  const p = cercano();
  // Pose de puñetazo aunque dé al aire.
  if (j.figura?.plana && j.figura.vistas?.punetazo) { j.figura.forzada = 'punetazo'; setTimeout(() => { if (!window.__combate?.activa && j.figura) j.figura.forzada = null; }, 220); }
  if (!p) return { acierto: false };
  const q = donde(p), dx = q.x - j.x, dy = q.y - j.y, d = Math.hypot(dx, dy) || 1;
  j.rumbo = Math.atan2(dy, dx); j.colocar();
  juego.fisica?.tumbar?.(p, dx / d * GENTE.empujon, dy / d * GENTE.empujon);
  const seRevuelve = !!p.a && azar < GENTE.revuelve;
  p.alLevantarse = () => (seRevuelve ? revolverse(p) : huir(p, j.x, j.y));
  const testigos = espantar(q.x, q.y, p);
  navigator.vibrate?.(40);
  window.__sonido?.choque?.(0.3, { x: q.x, y: q.y });
  emitir('combate:impacto', { intensidad: 0.5 });
  emitir('gente:golpe', { x: q.x, y: q.y, testigos, revuelve: seRevuelve });
  return { acierto: true, x: q.x, y: q.y, testigos, frase: testigos ? elegir(FRASES_TESTIGO) : elegir(FRASES_GOLPE) };
}

/** Tras un robo, la víctima se aleja deprisa. */
export function trasRobo(p) { const j = J()?.jugador; if (j) huir(p, j.x, j.y, 5); }

if (typeof window !== 'undefined') window.__gente = { GENTE, cercano, pegar, huir, donde };
