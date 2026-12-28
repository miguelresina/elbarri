// Reparto de data/fachadas.json sobre las huellas: qué muros forman cada fachada,
// en qué tramos se divide, altura de las partes afectadas y soportales transitables.
// No depende de Three: lo usa mapa.js al preparar el mapa.

const COS_CARA = Math.cos(50 * Math.PI / 180);

/** Trocea el muro m en los límites s de la fachada y devuelve las piezas. */
function trocear(m, tx, ty, cortes) {
  const sa = m.a[0] * tx + m.a[1] * ty, sb = m.b[0] * tx + m.b[1] * ty;
  const puntos = [sa, ...cortes.filter(c => c > sa + 0.15 && c < sb - 0.15), sb];
  const P = s => {
    const t = sb === sa ? 0 : (s - sa) / (sb - sa);
    return [m.a[0] + (m.b[0] - m.a[0]) * t, m.a[1] + (m.b[1] - m.a[1]) * t];
  };
  const out = [];
  for (let i = 0; i + 1 < puntos.length; i++)
    out.push({ ...m, a: P(puntos[i]), b: P(puntos[i + 1]), sa: puntos[i], sb: puntos[i + 1] });
  return out;
}

/** Cada cara de la ficha se convierte en tramos con su intervalo [s0, s1] sobre la fachada. */
function prepararCara(partes, cara) {
  const az = cara.mira * Math.PI / 180;
  const nx = Math.sin(az), ny = Math.cos(az), tx = -ny, ty = nx;
  let cand = [];
  for (const p of partes)
    for (const m of p.muros) {
      if (m.vecino || m.cara) continue;
      if (m.nx * nx + m.ny * ny < COS_CARA) continue;
      if (Math.hypot(m.b[0] - m.a[0], m.b[1] - m.a[1]) < 0.25) continue;
      cand.push({ p, m, d: (m.a[0] + m.b[0]) / 2 * nx + (m.a[1] + m.b[1]) / 2 * ny });
    }
  if (!cand.length) return;
  const frente = Math.max(...cand.map(c => c.d));
  cand = cand.filter(c => c.d > frente - (cara.fondo || 5));
  let s0 = Infinity, s1 = -Infinity;
  for (const { m } of cand)
    for (const q of [m.a, m.b]) {
      const s = q[0] * tx + q[1] * ty;
      s0 = Math.min(s0, s); s1 = Math.max(s1, s);
    }
  const lista = cara.tramos || [cara];
  const total = lista.reduce((a, t) => a + (t.ancho || 1), 0);
  let s = s0;
  const tramos = lista.map(t => {
    const ancho = (s1 - s0) * (t.ancho || 1) / total;
    const out = { spec: { ...cara, ...t }, s0: s, s1: s + ancho, piezas: [] };
    s += ancho;
    return out;
  });
  const cortes = tramos.slice(1).map(t => t.s0);
  for (const { p, m } of cand) {
    const piezas = trocear(m, tx, ty, cortes);
    for (const pz of piezas) {
      const medio = (pz.sa + pz.sb) / 2;
      const tramo = tramos.find(t => medio <= t.s1 + 1e-6) || tramos[tramos.length - 1];
      pz.cara = tramo;
      pz.calle = true;
      tramo.piezas.push(pz);
    }
    p.muros.splice(p.muros.indexOf(m), 1, ...piezas);
    const plantas = Math.max(...piezas.map(z => z.cara.spec.plantas || 0));
    if (plantas) p.plantasFicha = Math.max(p.plantasFicha || 0, plantas);
    p.ficha = p.ficha || lista[0];
    if (piezas.some(z => ['balaustrada', 'azotea'].includes(z.cara.spec.remate))) p.azotea = true;
  }
}

/** Aplica las fichas. Devuelve los soportales transitables: {pieza, fondo, contorno}. */
export function aplicarFachadas(partes, fichas) {
  const porEdificio = new Map();
  for (const p of partes) {
    if (p.osm || p.marca === 'iglesia' || p.marca === 'giralda' || p.marca === 'hospital') continue;
    let l = porEdificio.get(p.semilla);
    if (!l) porEdificio.set(p.semilla, l = []);
    l.push(p);
  }
  for (const [id, caras] of Object.entries(fichas || {})) {
    const lista = porEdificio.get(Number(id));
    if (!lista) continue;
    for (const cara of caras) prepararCara(lista, cara);
  }
  const porches = [];
  for (const p of partes) {
    if (p.plantasFicha) p.alero = p.plantasFicha * 3 + 0.6;
    if (p.ficha) p.techo = p.base + p.alero + 1.5;
    for (const m of p.muros) {
      const fondo = m.cara && m.cara.spec.soportal;
      if (!fondo || m.sb - m.sa < 1.2) continue;
      m.soportal = fondo === true ? 2.6 : fondo;
      const d = m.soportal, ai = [m.a[0] - m.nx * d, m.a[1] - m.ny * d], bi = [m.b[0] - m.nx * d, m.b[1] - m.ny * d];
      // El contorno sobresale un poco por delante para que el borde no empuje.
      const af = [m.a[0] + m.nx * 0.05, m.a[1] + m.ny * 0.05], bf = [m.b[0] + m.nx * 0.05, m.b[1] + m.ny * 0.05];
      porches.push({ muro: m, contorno: [af, bf, bi, ai], ai, bi });
    }
  }
  // Extremos: se cierran salvo que continúe otro soportal.
  const cerca = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1]) < 0.9;
  for (const q of porches) {
    q.cierraA = !porches.some(o => o !== q && cerca(o.muro.b, q.muro.a));
    q.cierraB = !porches.some(o => o !== q && cerca(o.muro.a, q.muro.b));
    q.muro.cierraA = q.cierraA; q.muro.cierraB = q.cierraB; // también para dibujar el lateral
  }
  return porches;
}
