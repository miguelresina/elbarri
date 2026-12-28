// Combate a puños: reglas. Sin DOM ni Three: solo números, se prueba con node (pruebas/pruebas.mjs).
// Tono de docs/03-jugabilidad.md §7: nadie muere; los rivales quedan fuera de combate y el jugador, si cae,
// vuelve al último punto de control. Todas las cifras son provisionales.

export const AJUSTES = {
  jugador: {
    dano: 14,            // por puñetazo (más 2 por nivel de la habilidad «pegar»)
    alcance: 1.8,        // metros
    arco: 1.25,          // radianes a cada lado de hacia donde mira
    enfria: 0.42,        // segundos entre puñetazos
    esquiva: { dura: 0.36, inmune: 0.34, enfria: 0.9, metros: 2.6 },
  },
  rival: {
    salud: 40, dano: 10, v: 3.0, alcance: 1.5,
    prepara: 0.55,       // aviso antes de pegar: es la ventana para esquivar o para cortarle con un golpe
    recupera: 0.8, aturdido: 0.4, empuje: 0.7,
  },
  turno: 2,              // cuántos rivales atacan a la vez; los demás esperan su turno alrededor
  espera: 2.6,           // a qué distancia esperan
  rodeo: { giro: 1.35, dura: 1.1, atasco: 5 },   // si un muro le para, lo bordea; atascado esto (s) y sin línea libre, index.js lo recoloca
  soltar: 45,            // si el jugador se aleja esto de todos, la pelea se da por abandonada
  regenera: { hasta: 34, porSegundo: 1.5, tras: 6 },   // fuera de combate, la salud vuelve sola hasta un tercio
};

const lim = (v, a, b) => (v < a ? a : v > b ? b : v);
const envolver = a => Math.atan2(Math.sin(a), Math.cos(a));

/** Rival con sus valores por defecto. */
export function crearRival(d, i = 0) {
  const R = AJUSTES.rival, salud = d.salud ?? R.salud;
  return {
    id: d.id ?? 'r' + i, quien: d.quien ?? null, nombre: d.nombre ?? '', x: d.x, y: d.y, rumbo: d.rumbo ?? 0,
    salud, saludMax: salud, dano: d.dano ?? R.dano, v: d.v ?? R.v,
    estado: 'acerca', t: 0, puesto: i,
  };
}

/** Pelea nueva. rivales: [{id, quien, nombre, x, y, salud, dano, v}]. */
export function crearPelea(rivales, opciones = {}) {
  return {
    id: opciones.id ?? null,
    rivales: rivales.map(crearRival),
    t: 0, fin: null,
    j: { enfria: 0, esquiva: 0, inmune: 0, enfriaEsquiva: 0, dx: 0, dy: 0, pega: 0 },
  };
}

export const enPie = p => p.rivales.filter(r => r.estado !== 'ko');

/**
 * Puñetazo del jugador. j: {x, y, rumbo}. nivel: nivel de la habilidad «pegar».
 * Devuelve eventos: {tipo: 'golpe', de: 'jugador', a, dano, acierto, ko, x, y}.
 */
export function golpear(p, j, nivel = 0, arma = null) {
  // arma: { dano, alcance } de lo que lleve en la mano (js/armas.js); sin ella, los puños.
  const A = arma ? { ...AJUSTES.jugador, ...arma } : AJUSTES.jugador, e = p.j;
  if (p.fin || e.enfria > 0 || e.esquiva > 0) return [];
  e.enfria = A.enfria; e.pega = 0.22;
  // El más cercano dentro del alcance y delante; pegado al cuerpo (1 m) vale aunque esté de lado.
  let mejor = null, md = Infinity;
  for (const r of enPie(p)) {
    const d = Math.hypot(r.x - j.x, r.y - j.y);
    if (d > A.alcance) continue;
    const dif = Math.abs(envolver(Math.atan2(r.y - j.y, r.x - j.x) - j.rumbo));
    if (dif > A.arco && d > 1) continue;
    if (d < md) { md = d; mejor = r; }
  }
  if (!mejor) return [{ tipo: 'golpe', de: 'jugador', a: null, dano: 0, acierto: false, ko: false, x: j.x, y: j.y }];
  const r = mejor, dano = A.dano + 2 * nivel, d = md || 1;
  r.salud = Math.max(0, r.salud - dano);
  // Sale empujado y, si estaba preparando el golpe, se le corta.
  r.ex = (r.x - j.x) / d * AJUSTES.rival.empuje; r.ey = (r.y - j.y) / d * AJUSTES.rival.empuje;
  const ko = r.salud <= 0;
  r.estado = ko ? 'ko' : 'aturdido'; r.t = AJUSTES.rival.aturdido;
  const ev = [{ tipo: 'golpe', de: 'jugador', a: r.id, dano, acierto: true, ko, x: r.x, y: r.y, rumbo: Math.atan2(r.y - j.y, r.x - j.x) }];
  if (ko) ev.push({ tipo: 'ko', id: r.id, quedan: enPie(p).length });
  return ev;
}

/** Daño a un rival desde lejos (pedrada, petardo). j: {x, y}. Devuelve los mismos eventos que un golpe. */
export function herir(p, id, dano, j) {
  const r = p.rivales.find(x => x.id === id);
  if (p.fin || !r || r.estado === 'ko') return [];
  r.salud = Math.max(0, r.salud - dano);
  const ko = r.salud <= 0;
  r.estado = ko ? 'ko' : 'aturdido'; r.t = AJUSTES.rival.aturdido;
  const ev = [{ tipo: 'golpe', de: 'jugador', a: r.id, dano, acierto: true, ko, x: r.x, y: r.y, rumbo: Math.atan2(r.y - j.y, r.x - j.x), lejos: true }];
  if (ko) ev.push({ tipo: 'ko', id: r.id, quedan: enPie(p).length });
  return ev;
}

/** Esquiva hacia (dx, dy) (dirección en el mapa; sin dirección, hacia atrás). Devuelve si ha empezado. */
export function esquivar(p, j, dx = 0, dy = 0) {
  const A = AJUSTES.jugador.esquiva, e = p.j;
  if (p.fin || e.esquiva > 0 || e.enfriaEsquiva > 0) return false;
  let l = Math.hypot(dx, dy);
  if (l < 0.2) { dx = -Math.cos(j.rumbo); dy = -Math.sin(j.rumbo); l = 1; }
  e.dx = dx / l; e.dy = dy / l;
  e.esquiva = A.dura; e.inmune = A.inmune; e.enfriaEsquiva = A.enfria;
  return true;
}

/**
 * Avanza dt segundos. j: {x, y, rumbo, salud, enVehiculo} (se modifica x, y al esquivar y salud al recibir).
 * expulsar(x, y, r) → {x, y}: saca un punto de muros y mobiliario (mapa.expulsar). Devuelve eventos.
 */
export function avanzar(p, dt, j, expulsar = (x, y) => ({ x, y })) {
  const ev = [], e = p.j, R = AJUSTES.rival;
  if (p.fin) return ev;
  p.t += dt;
  for (const k of ['enfria', 'inmune', 'enfriaEsquiva', 'pega']) e[k] = Math.max(0, e[k] - dt);
  if (e.esquiva > 0) {
    const paso = Math.min(dt, e.esquiva) * AJUSTES.jugador.esquiva.metros / AJUSTES.jugador.esquiva.dura;
    const q = expulsar(j.x + e.dx * paso, j.y + e.dy * paso, 0.45);
    j.x = q.x; j.y = q.y;
    e.esquiva = Math.max(0, e.esquiva - dt);
  }
  const vivos = enPie(p);
  // Turnos: los huecos libres son para los que están más cerca; los demás esperan alrededor.
  const atacando = vivos.filter(r => r.estado === 'prepara' || r.estado === 'recupera').length;
  const conTurno = new Set(vivos.filter(r => r.estado === 'acerca')
    .sort((a, b) => Math.hypot(a.x - j.x, a.y - j.y) - Math.hypot(b.x - j.x, b.y - j.y))
    .slice(0, Math.max(0, AJUSTES.turno - atacando)));
  let cerca = Infinity;
  vivos.forEach((r, n) => {
    const dx = j.x - r.x, dy = j.y - r.y, d = Math.hypot(dx, dy) || 0.001;
    cerca = Math.min(cerca, d);
    // Empujón pendiente de un golpe recibido.
    if (r.ex || r.ey) {
      const q = expulsar(r.x + r.ex, r.y + r.ey, 0.4); r.x = q.x; r.y = q.y; r.ex = r.ey = 0;
    }
    if (r.estado === 'aturdido' || r.estado === 'recupera') {
      r.t -= dt;
      if (r.t <= 0) r.estado = 'acerca';
      return;
    }
    r.rumbo = Math.atan2(dy, dx);
    if (r.estado === 'prepara') {
      r.t -= dt;
      if (r.t > 0) return;
      const da = d <= R.alcance + 0.25 && e.inmune <= 0 && !j.enVehiculo;
      ev.push({ tipo: 'golpe', de: r.id, a: 'jugador', dano: da ? r.dano : 0, acierto: da, esquivado: !da && e.inmune > 0, x: j.x, y: j.y });
      if (da) j.salud = Math.max(0, j.salud - r.dano);
      r.estado = 'recupera'; r.t = R.recupera;
      return;
    }
    // Se acerca: los que tienen turno, hasta el cuerpo; los demás esperan alrededor, cada uno en su ángulo.
    const turno = conTurno.has(r);
    if (turno && d <= R.alcance - 0.2 && !j.enVehiculo) { r.estado = 'prepara'; r.t = R.prepara; r.atasco = 0; r.mejor = Infinity; r.intentos = 0; ev.push({ tipo: 'aviso', id: r.id }); return; }
    // Atasco: tiene turno y lleva un rato sin acercarse (un muro por medio, un entrante de fachada).
    if (turno && !j.enVehiculo) { if (d < (r.mejor ?? Infinity) - 0.3) { r.mejor = d; r.atasco = 0; } else r.atasco = (r.atasco || 0) + dt; }
    let tx, ty;
    if (turno) { tx = j.x - dx / d * 1.1; ty = j.y - dy / d * 1.1; }
    else { const a = Math.atan2(-dy, -dx) + (n % 2 ? 0.9 : -0.9) * (1 + (n >> 1) * 0.5); tx = j.x + Math.cos(a) * AJUSTES.espera; ty = j.y + Math.sin(a) * AJUSTES.espera; }
    const mx = tx - r.x, my = ty - r.y, m = Math.hypot(mx, my);
    if (m > 0.05) {
      const paso = Math.min(m, r.v * dt), G = AJUSTES.rodeo;
      // Si algo le paró hace poco, bordea: camina girado respecto al destino durante un rato.
      let ang = Math.atan2(my, mx);
      if (r.rodeo > 0) { r.rodeo -= dt; ang += r.lado * G.giro; }
      let nx = r.x + Math.cos(ang) * paso, ny = r.y + Math.sin(ang) * paso;
      // No se montan unos encima de otros.
      for (const o of vivos) {
        if (o === r) continue;
        const sx = nx - o.x, sy = ny - o.y, s = Math.hypot(sx, sy);
        if (s < 0.8 && s > 1e-3) { nx = o.x + sx / s * 0.8; ny = o.y + sy / s * 0.8; }
      }
      // Quien espera turno no se mete en el cuerpo a cuerpo aunque lo empujen.
      const lj = Math.hypot(nx - j.x, ny - j.y), minimo = AJUSTES.espera - 0.4;
      if (!turno && lj < minimo && lj > 1e-3) { nx = j.x + (nx - j.x) / lj * minimo; ny = j.y + (ny - j.y) / lj * minimo; }
      const q = expulsar(nx, ny, 0.4), hecho = Math.hypot(q.x - r.x, q.y - r.y);
      // Un muro le ha parado: lo bordea por un lado, cada vez un rato más largo; al cuarto intento prueba por el otro.
      if (m > 0.5 && hecho < paso * 0.45 && !(r.rodeo > 0)) {
        r.lado ||= n % 2 ? 1 : -1;
        if (r.intentos && r.intentos % 4 === 0) r.lado = -r.lado;
        r.intentos = (r.intentos || 0) + 1;
        r.rodeo = Math.min(3, G.dura + 0.4 * ((r.intentos - 1) % 4));
      }
      r.x = q.x; r.y = q.y;
      r.anda = hecho / dt;
    } else r.anda = 0;
  });
  if (j.salud <= 0) { p.fin = { ganada: false, caido: true }; ev.push({ tipo: 'caido' }); }
  else if (!vivos.length) { p.fin = { ganada: true }; ev.push({ tipo: 'fin', ganada: true }); }
  else if (cerca > AJUSTES.soltar) { p.fin = { ganada: false, huida: true }; ev.push({ tipo: 'fin', ganada: false, huida: true }); }
  return ev;
}

/** Salud que se recupera sola fuera de combate: hasta un tercio, pasados unos segundos del último golpe. */
export function regenerar(salud, dt, sinGolpes) {
  const G = AJUSTES.regenera;
  if (salud <= 0 || salud >= G.hasta || sinGolpes < G.tras) return salud;
  return Math.min(G.hasta, salud + G.porSegundo * dt);
}

/** Puntos y nivel de la habilidad «pegar» tras dejar a alguien fuera de combate (tres hitos, como pide el diseño). */
export function subirHabilidad(h) {
  const puntos = (h?.puntos || 0) + 1;
  return { puntos, nivel: lim(Math.floor(puntos / 5), 0, 3) };
}
