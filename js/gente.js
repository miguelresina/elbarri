// Trato con la gente de la calle (peatones de vida.js y NPC de npc.js): pegarles, robarles (por la espalda en sigilo,
// de un tirón o atracándolos), y lo que hacen ellos: caer, huir, plantar cara o salir en defensa de otro.
// Lo usan mandos.js (botones y menú) y armas.js (tirachinas, petardos). La caída es la de los atropellos
// (fisica/sistema.js, `tumbar`). Cifras provisionales; ninguna es decisión del autor. Tono de docs/03-jugabilidad.md §7.
import { partida } from './guardado/estado.js';

export const GENTE = {
  alcance: 2.2,        // m a los que llega el puñetazo o la mano
  cadencia: 0.42,      // s entre golpes (como en combate)
  empujon: 3.2,        // m/s con que sale despedido
  huida: { v: 4.4, s: 7 },     // corre a 4,4 m/s durante 7 s
  testigos: 11,        // m: los que lo ven reaccionan
  revuelve: 0.35,      // probabilidad de que el agredido se levante y plante cara
  defiende: 0.25,      // probabilidad de que cada testigo salga en su defensa en vez de huir
  defensores: 2,       // como mucho, por agresión
  rival: { salud: 30, dano: 6, v: 3 },
  calorGolpe: 0.5,     // lo que sube la policía por un puñetazo o un palo a alguien de la calle
  robo: { min: 5, max: 40, descanso: 180, pilla: 0.15, revuelve: 0.35 },   // descanso: s hasta que vuelve a llevar algo encima
  atraco: { alcance: 3.2, min: 20, max: 80, quieto: 1.4, resiste: { punos: 0.45, palo: 0.2, petardos: 0.3, tirachinas: 0.1 } },
  sigilo: { paso: 0.5, espalda: 2.0, testigos: 5 },   // paso: fracción de la velocidad; espalda: rad desde su frente; testigos: m
};
const FRASES_GOLPE = ['¡Zas!', '¡Toma!', '¡Al suelo!'];
const FRASES_TESTIGO = ['—¡Eh, tú! ¿Qué haces?', '—¡Que llamo a la policía!', '—¡Socorro!', '—¡Estás loco, nen!'];
const FRASES_DEFENSA = ['—¡Déjalo en paz!', '—¡A ese no lo tocas!', '—¡Ahora verás!'];
const elegir = l => l[Math.floor(Math.random() * l.length)];
const emitir = (tipo, detalle = {}) => dispatchEvent(new CustomEvent(tipo, { detail: detalle }));
const envolver = a => Math.atan2(Math.sin(a), Math.cos(a));

let ultimo = -1e9, enSigilo = false;
const J = () => window.__juego;
const ahora = () => performance.now() / 1000;
const caido = p => p._f && p._f.caido > 0;
const arma = () => window.__armas?.actual || 'punos';
/** Dónde se ve a la persona: tumbada, donde cayó; un NPC de puesto fijo, en su puesto más lo que se haya apartado. */
export function donde(p) {
  const e = p._f;
  if (e && e.caido > 0) return { x: e.bx, y: e.by };
  if (p._base && e) return { x: p._base.x + e.ox, y: p._base.y + e.oy };
  return { x: p.x, y: p.y };
}
const todos = () => [...(J()?.vida?.peatones || []), ...(J()?.npcs?.lista || [])];
const rumboDe = p => p.rumbo ?? p.f?.grupo.rotation.y ?? 0;
/** ¿Está el jugador a la espalda de la persona? */
function porLaEspalda(p) {
  const j = J().jugador, q = donde(p);
  return Math.abs(envolver(Math.atan2(j.y - q.y, j.x - q.x) - rumboDe(p))) > GENTE.sigilo.espalda;
}
/** Con misión, cinemática o vehículo no se monta una pelea con vecinos: se cruzaría con el guion. */
function sinPeleas() {
  const juego = J();
  let enMision = false;
  try { enMision = !!juego.misiones?.estado?.()?.activa; } catch { /* sin misiones */ }
  return enMision || !!juego.conduce || !!juego.cine?.activa || !window.__combate;
}

/** La persona en pie más a mano (las que se tienen delante cuentan como más cercanas). */
export function cercano(radio = GENTE.alcance) {
  const juego = J(), j = juego?.jugador;
  if (!j || juego.conduce) return null;
  let mejor = null, mp = Infinity;
  for (const p of todos()) {
    if (caido(p)) continue;
    const q = donde(p), dx = q.x - j.x, dy = q.y - j.y, d = Math.hypot(dx, dy);
    if (d >= radio) continue;
    const peso = d + (1 - Math.cos(Math.atan2(dy, dx) - j.rumbo)) * 0.6;
    if (peso < mp) { mp = peso; mejor = p; }
  }
  return mejor;
}

/** La persona en pie más cercana dentro de un cono delante del jugador (tirachinas, petardos). */
export function blanco(alcance, cono) {
  const juego = J(), j = juego?.jugador;
  if (!j) return null;
  let mejor = null, md = alcance;
  for (const p of todos()) {
    if (caido(p)) continue;
    const q = donde(p), dx = q.x - j.x, dy = q.y - j.y, d = Math.hypot(dx, dy);
    if (d >= md || Math.abs(envolver(Math.atan2(dy, dx) - j.rumbo)) > cono) continue;
    md = d; mejor = p;
  }
  return mejor;
}

/** Sale corriendo por su calle, alejándose del punto (x, y). Solo los que pasean por la red de calles. */
export function huir(p, x, y, s = GENTE.huida.s) {
  if (!p.a || !p.b || caido(p)) return false;
  const da = Math.hypot(p.a.x - x, p.a.y - y), db = Math.hypot(p.b.x - x, p.b.y - y);
  if (db < da) { const l = Math.hypot(p.b.x - p.a.x, p.b.y - p.a.y); [p.a, p.b, p.s] = [p.b, p.a, Math.max(0, l - p.s)]; }
  p.v0 ??= p.v;
  p.v = GENTE.huida.v; p.huye = s; p.quieto = 0;
  return true;
}

/**
 * Planta cara: el muñeco se va de la escena, a otra calle, y en su sitio sale un rival del combate. Si ya hay una
 * pelea con vecinos, se suma a ella. Devuelve false si no procede (misión, vehículo, otra pelea, NPC de puesto fijo).
 */
export function plantarCara(p, nombre = 'Vecino cabreado') {
  const juego = J(), c = window.__combate, j = juego.jugador;
  if (!p.a || sinPeleas()) return false;
  if (c.activa && c.estado().id !== 'vecino') return false;
  const q = donde(p);
  const nodos = juego.vida.nodosPie.filter(n => Math.hypot(n.x - j.x, n.y - j.y) > 90);
  const a = nodos[Math.floor(Math.random() * nodos.length)];
  if (a) { p.a = a; p.b = a.sal[0].n; p.s = 0; p.x = a.x; p.y = a.y; p._f = null; p.alLevantarse = null; p.quieto = 0; }
  // El rival lleva el mismo recortable que el vecino que paseaba: no cambia de cara al empezar la pelea.
  const rival = { quien: p.quien || VECINOS[Math.floor(Math.random() * VECINOS.length)], nombre, x: q.x, y: q.y, ...GENTE.rival };
  if (c.activa) c.anadir(rival); else c.pelea([rival], { id: 'vecino' });
  emitir('gente:revuelve', { x: q.x, y: q.y, nombre });
  return true;
}

/** Los que lo han visto: unos salen en defensa del agredido y los demás echan a correr. */
function testigos(x, y, menos, radio = GENTE.testigos, defiende = GENTE.defiende) {
  let huyen = 0, defienden = 0;
  for (const p of J().vida?.peatones || []) {
    if (p === menos || caido(p)) continue;
    const q = donde(p);
    if (Math.hypot(q.x - x, q.y - y) >= radio) continue;
    if (defienden < GENTE.defensores && Math.random() < defiende && plantarCara(p, 'Vecino que lo defiende')) defienden++;
    else if (huir(p, x, y, GENTE.huida.s * 0.7)) huyen++;
  }
  return { huyen, defienden, total: huyen + defienden };
}
const cuantosCerca = (x, y, radio, menos) => (J().vida?.peatones || []).filter(p => p !== menos && !caido(p) && Math.hypot(donde(p).x - x, donde(p).y - y) < radio).length;

/**
 * Tira a alguien al suelo desde (ux, uy) (dirección del golpe). Común a puños, palo, tirachinas y petardos.
 * o: { azar (0-1, decide si se revuelve), fuerza (m/s), revuelve (probabilidad), callado (nadie se entera) }.
 */
export function derribar(p, ux, uy, o = {}) {
  const juego = J(), j = juego.jugador, q = donde(p);
  const fuerza = o.fuerza ?? GENTE.empujon;
  if (!juego.fisica?.tumbar?.(p, ux * fuerza, uy * fuerza)) return { acierto: false };
  const seRevuelve = !o.callado && !!p.a && (o.azar ?? Math.random()) < (o.revuelve ?? GENTE.revuelve);
  p.alLevantarse = () => { if (!(seRevuelve && plantarCara(p))) huir(p, j.x, j.y); };
  const t = o.callado ? { huyen: 0, defienden: 0, total: 0 } : testigos(q.x, q.y, p);
  emitir('combate:impacto', { intensidad: 0.5 });
  emitir('gente:golpe', { x: q.x, y: q.y, testigos: t.total, defienden: t.defienden, revuelve: seRevuelve, callado: !!o.callado });
  const frase = o.callado ? 'Ni se ha enterado nadie' : t.defienden ? elegir(FRASES_DEFENSA) : t.total ? elegir(FRASES_TESTIGO) : elegir(FRASES_GOLPE);
  return { acierto: true, x: q.x, y: q.y, testigos: t.total, defienden: t.defienden, revuelve: seRevuelve, callado: !!o.callado, frase };
}

/** Todos los que están en el radio caen (petardo); los de más lejos, hasta `susto` metros, salen corriendo. */
export function explosion(x, y, radio, susto = 14) {
  const juego = J(), j = juego.jugador;
  let caen = 0;
  for (const p of todos()) {
    if (caido(p)) continue;
    const q = donde(p), dx = q.x - x, dy = q.y - y, d = Math.hypot(dx, dy);
    if (d < radio) {
      if (juego.fisica?.tumbar?.(p, dx / (d || 1) * 3, dy / (d || 1) * 3)) { caen++; p.alLevantarse = () => huir(p, x, y); }
    } else if (d < susto) huir(p, x, y, GENTE.huida.s * 0.7);
  }
  emitir('gente:explosion', { x, y, caen });
  return caen;
}

/**
 * Puñetazo (o palo) a quien se tenga al lado. Devuelve { acierto, x, y, testigos, frase, callado } o { acierto: false, espera }.
 * En sigilo y por la espalda, sin nadie a 5 m, es un golpe callado: ni se revuelve ni se entera la policía.
 */
export function pegar(azar = Math.random()) {
  const juego = J(), j = juego?.jugador;
  if (!j || juego.conduce) return { acierto: false };
  if (ahora() - ultimo < GENTE.cadencia) return { acierto: false, espera: true };
  ultimo = ahora();
  const p = cercano(arma() === 'palo' ? GENTE.alcance + 0.5 : GENTE.alcance);
  // Pose de puñetazo aunque dé al aire.
  if (j.figura?.plana && j.figura.vistas?.punetazo) { j.figura.forzada = 'punetazo'; setTimeout(() => { if (!window.__combate?.activa && j.figura) j.figura.forzada = null; }, 220); }
  if (!p) return { acierto: false };
  const q = donde(p), dx = q.x - j.x, dy = q.y - j.y, d = Math.hypot(dx, dy) || 1;
  const callado = enSigilo && porLaEspalda(p) && cuantosCerca(q.x, q.y, GENTE.sigilo.testigos, p) === 0;
  j.rumbo = Math.atan2(dy, dx); j.colocar();
  const conPalo = arma() === 'palo';
  const r = derribar(p, dx / d, dy / d, { azar, callado, fuerza: conPalo ? 5 : GENTE.empujon, revuelve: GENTE.revuelve * (conPalo ? 0.5 : 1) });
  if (r.acierto) {
    navigator.vibrate?.(40); window.__sonido?.choque?.(conPalo ? 0.45 : 0.3, { x: q.x, y: q.y });
    // La policía se entera aquí, se llame desde el botón o desde donde sea (con misión en curso está parada y no suma).
    if (!r.callado) emitir('policia:delito', { gravedad: GENTE.calorGolpe, motivo: 'agresion', x: q.x, y: q.y });
  }
  return r;
}

const botin = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
const cobrar = n => { try { partida.hacer('dinero', { sucio: n }); } catch { /* sin guardado */ } };
const sinNada = p => p.robado != null && ahora() - p.robado < GENTE.robo.descanso;

/**
 * Robar a quien se tenga al lado. En sigilo y por su espalda es un hurto: no se entera (salvo una de cada siete veces).
 * Si no, es un tirón: se entera, y huye o planta cara; los testigos reaccionan y la policía sube.
 * Devuelve { nadie } | { vacio } | { botin, modo: 'hurto' | 'tiron', revuelve, texto }.
 */
export function robar(azar = Math.random()) {
  const juego = J(), j = juego?.jugador;
  if (!j || juego.conduce) return { nadie: true };
  const p = cercano();
  if (!p) return { nadie: true };
  if (sinNada(p)) return { vacio: true, texto: 'No le queda nada encima' };
  const q = donde(p), n = botin(GENTE.robo.min, GENTE.robo.max);
  p.robado = ahora(); cobrar(n);
  if (enSigilo && porLaEspalda(p) && azar >= GENTE.robo.pilla) {
    emitir('gente:hurto', { botin: n, x: q.x, y: q.y });
    return { botin: n, modo: 'hurto', texto: `Le sacas ${n} € sin que se entere` };
  }
  const seRevuelve = azar < GENTE.robo.revuelve && plantarCara(p, 'Vecino robado');
  if (!seRevuelve) huir(p, j.x, j.y, 5);
  const t = testigos(q.x, q.y, p, GENTE.testigos, GENTE.defiende * 0.6);
  emitir('accion:robar', { botin: n, x: q.x, y: q.y });   // la policía y el sonido escuchan este
  return { botin: n, modo: 'tiron', revuelve: seRevuelve, defienden: t.defienden, texto: seRevuelve ? `Le quitas ${n} €… y se revuelve` : `Tirón: ${n} € (dinero sucio)` };
}

/**
 * Atraco: a quien se tenga delante, a 3 m. Se queda quieto, suelta más dinero y luego huye; según el arma que se
 * lleve en la mano puede resistirse y plantar cara. Los testigos reaccionan y la policía sube más que con un tirón.
 * Devuelve { nadie } | { vacio } | { botin, resiste, texto }.
 */
export function atracar(azar = Math.random()) {
  const juego = J(), j = juego?.jugador, A = GENTE.atraco;
  if (!j || juego.conduce) return { nadie: true };
  const p = cercano(A.alcance);
  if (!p) return { nadie: true };
  if (sinNada(p)) return { vacio: true, texto: 'No le queda nada encima' };
  const q = donde(p), con = arma();
  j.rumbo = Math.atan2(q.y - j.y, q.x - j.x); j.colocar();
  emitir('policia:delito', { gravedad: 1.2, motivo: 'atraco', x: q.x, y: q.y });
  if (azar < (A.resiste[con] ?? A.resiste.punos) && plantarCara(p, 'Vecino que se resiste')) {
    testigos(q.x, q.y, p);
    emitir('gente:atraco', { botin: 0, resiste: true, x: q.x, y: q.y });
    return { botin: 0, resiste: true, texto: '—¡A mí no me roba nadie!' };
  }
  const n = Math.round(botin(A.min, A.max) * (con === 'punos' ? 1 : 1.5));
  p.robado = ahora(); cobrar(n);
  // Manos arriba un momento y sale corriendo.
  if (p.a) { p.quieto = A.quieto; p.alSoltar = () => huir(p, j.x, j.y); }
  const t = testigos(q.x, q.y, p);
  emitir('gente:atraco', { botin: n, resiste: false, x: q.x, y: q.y, defienden: t.defienden });
  return { botin: n, resiste: false, defienden: t.defienden, texto: t.defienden ? `Suelta ${n} €… ${elegir(FRASES_DEFENSA)}` : `—¡Toma, toma! (${n} € de dinero sucio)` };
}

/** Sigilo: agachado y despacio. Sin argumento, cambia. Devuelve cómo queda. */
export function sigilo(v = !enSigilo) {
  enSigilo = !!v;
  const f = J()?.jugador?.figura?.grupo;
  if (f) f.scale.y = enSigilo ? 0.78 : 1;
  document.body.classList.toggle('en-sigilo', enSigilo);
  emitir('gente:sigilo', { activo: enSigilo });
  return enSigilo;
}
/** Fracción de la velocidad a pie (principal.js la aplica al joystick). */
export const pasoSigilo = () => (enSigilo ? GENTE.sigilo.paso : 1);

// ---------- Vecinos con recortable (sprites/<nombre>/, generados por el autor el 28-12-2026) ----------
// Cada peatón de vida.js lleva encima una figura plana de las seis de vecinos; los muñecos de piezas se esconden
// cuando todas han cargado (si alguna falla, se quedan los muñecos). Solo se dibujan los que están a menos de
// GENTE.vista metros del jugador. ?gente=munecos lo desactiva.
export const VECINOS = ['vecina-mayor', 'vecino-mayor', 'vecina', 'obrero', 'chica', 'chico'];
GENTE.vista = 80;
// Cada recortable es una llamada de dibujo: como mucho estos a la vez, los más cercanos, según el perfil de calidad.
GENTE.tope = { bajo: 4, medio: 8, alto: 12 };
const vestidos = [];
let vistiendo = false;
async function vestirTodos(juego) {
  const vida = juego.vida, lista = vida.__peatonesCarga || vida.peatones;
  try {
    const figuras = await Promise.all(lista.map((p, i) => { p.quien = VECINOS[i % VECINOS.length]; return juego.planos.crear(p.quien); }));
    figuras.forEach((f, i) => { f.grupo.visible = false; juego.escena.add(f.grupo); vestidos.push({ p: lista[i], f, tumbo: 0 }); });
    for (const m of [vida.torsos, vida.cabezas, vida.piernas]) if (m) m.visible = false;
    emitir('gente:vestida', { n: vestidos.length });
  } catch (e) { for (const p of lista) p.quien = null; console.warn('gente: sin recortables de vecinos, se quedan los muñecos', e?.message || e); }
}
/** Cada fotograma (lo llama armas.js desde su paso): coloca y anima los recortables de los vecinos. */
export function paso(dt) {
  const juego = J();
  if (!juego?.vida || !juego.planos?.crear || !juego.jugador) return;
  if (!vistiendo) { vistiendo = true; if (new URLSearchParams(location.search).get('gente') !== 'munecos') vestirTodos(juego); }
  if (!vestidos.length) return;
  const j = juego.jugador, activos = juego.vida.peatones;
  // A la vista: los `tope` más cercanos dentro de GENTE.vista; los demás no se dibujan.
  const tope = GENTE.tope[window.__carga?.perfil] ?? GENTE.tope.medio;
  for (const v of vestidos) { const q = donde(v.p); v.d = activos.includes(v.p) ? Math.hypot(q.x - j.x, q.y - j.y) : Infinity; }
  const cerca = vestidos.filter(v => v.d < GENTE.vista).sort((a, b) => a.d - b.d).slice(0, tope);
  for (const v of vestidos) v.f.grupo.visible = false;
  for (const v of cerca) {
    const p = v.p, q = donde(p), g = v.f.grupo;
    g.visible = true;
    const enSuelo = caido(p);
    v.tumbo += ((enSuelo ? 1 : 0) - v.tumbo) * Math.min(1, dt * 9);
    g.position.set(q.x, juego.mapa.alturaEn(q.x, q.y) + 0.07 + v.tumbo * 0.18, -q.y);
    g.rotation.set(0, p.rumbo, (p._f?.haciaAtras ? 1 : -1) * v.tumbo * Math.PI / 2);
    v.f.segunVelocidad(enSuelo || p.quieto > 0 ? 0 : p.v);
    v.f.animar(dt);
  }
}

if (typeof window !== 'undefined') {
  window.__gente = { VECINOS, vestidos, GENTE, cercano, blanco, pegar, robar, atracar, huir, donde, derribar, explosion, plantarCara, sigilo, pasoSigilo, get enSigilo() { return enSigilo; } };
  // Al subir a un vehículo se deja el sigilo.
  addEventListener('cine:inicio', () => sigilo(false));
}
