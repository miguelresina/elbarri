// Poses y gestos. Ángulos en radianes; positivo = hacia delante (brazos/muslos),
// rodilla y codo doblados en positivo. brazo: [adelante, abrir, codo, torsión].

const s = Math.sin, abs = Math.abs;

export function neutra(t, fase = 0) {
  const r = s(t * 1.7 + fase);
  return {
    alto: r * 0.004, inclina: 0.02 + r * 0.008, ladeo: 0, giro: 0, abre: 0.03,
    cabezaGiro: s(t * 0.53 + fase * 2) * 0.05, cabezaBaja: 0,
    brazo: [[0.04, 0.09, 0.16, 0], [0.04, 0.09, 0.16, 0]],
    pierna: [[0, 0.02], [0, 0.02]], boca: 0, clip: 'reposo',
  };
}

/** Poses de base (se mantienen hasta que se cambian). */
export const BASE = {
  reposo: () => {},
  sentado(p) {
    p.alto = -0.38; p.clip = 'sentado'; p.inclina = 0.06;
    p.pierna = [[1.5, 1.5], [1.5, 1.5]]; p.abre = 0.1;
    p.brazo = [[0.5, 0.1, 0.8], [0.5, 0.1, 0.8]];
  },
  /** La Iaia en la silla baja con el cojín de bolillos. */
  bolillos(p, t) {
    BASE.sentado(p);
    p.inclina = 0.2; p.cabezaBaja = 0.38; p.cabezaGiro = 0; p.abre = 0.06;
    const a = s(t * 11), b = s(t * 11 + Math.PI);
    p.brazo = [[0.62 + a * 0.07, 0.04, 1.05 + a * 0.16], [0.62 + b * 0.07, 0.04, 1.05 + b * 0.16]];
  },
  /** De pie, con la libreta en la izquierda y escribiendo con la derecha. */
  escribir(p, t) {
    p.inclina = 0.1; p.cabezaBaja = 0.42; p.cabezaGiro = 0.1;
    p.brazo = [[0.75, -0.1, 1.25, -0.5], [0.8 + s(t * 9) * 0.03, -0.12, 1.3 + s(t * 13) * 0.05, -0.75]];
  },
  cruzado(p) { p.brazo = [[0.3, 0.06, 1.75, -0.9], [0.42, 0.06, 1.65, -0.9]]; p.inclina = -0.04; },
  jarras(p) { p.brazo = [[-0.15, 0.6, 1.4, 1.2], [-0.15, 0.6, 1.4, 1.2]]; },
  cabizbajo(p) { p.inclina = 0.14; p.cabezaBaja = 0.45; },
};

/** Gestos puntuales: reciben la pose, el tiempo desde que empezó y la duración. */
export const GESTOS = {
  hablar(p, t, d, fase = 0) {
    const a = s(t * 5.1 + fase), b = s(t * 3.3 + fase + 1);
    p.brazo[1] = [0.42 + a * 0.18, 0.2 + b * 0.08, 1.15 + b * 0.25];
    if (b > 0.35) p.brazo[0] = [0.3 + a * 0.1, 0.18, 0.9 + a * 0.2];
    p.cabezaBaja += s(t * 4.2) * 0.05; p.ladeo += b * 0.02;
  },
  brazosAbiertos(p, t) {
    const a = s(t * 3);
    p.brazo = [[0.55 + a * 0.05, 1.05, 0.35], [0.55 - a * 0.05, 1.05, 0.35]];
    p.inclina = -0.08; p.cabezaBaja = -0.08;
  },
  abrazo(p, t) {
    p.brazo = [[1.3, 0.28, 0.75, 0], [1.2, 0.3, 0.85, 0]];
    p.inclina = 0.14; p.ladeo = s(t * 7) * 0.035; p.cabezaGiro = 0.35;
  },
  llorar(p, t) {
    const h = abs(s(t * 8.5));
    // La derecha a los ojos; la izquierda aprieta contra el pecho lo que lleve.
    p.brazo = [[0.55, -0.05, 1.5, -0.5], [0.85, 0.06, 2.15, -0.25]];
    p.inclina = 0.22 + h * 0.035; p.cabezaBaja = 0.4; p.alto = -h * 0.012; p.cabezaGiro = s(t * 2.1) * 0.12;
  },
  suplicar(p, t) {
    const a = s(t * 6) * 0.06;
    p.brazo = [[0.75 + a, -0.05, 1.45, -0.45], [0.75 + a, -0.05, 1.45, -0.45]];
    p.inclina = 0.2; p.cabezaBaja = -0.1;
  },
  senalar(p, t) { p.brazo[1] = [1.45 + s(t * 6) * 0.05, 0.12, 0.12]; p.inclina = 0.06; },
  contar(p, t) { p.brazo[1] = [0.85, 0.08, 1.5 + abs(s(t * 6)) * 0.25]; p.cabezaBaja += 0.05; },
  dar(p) { p.brazo[1] = [1.15, 0.04, 0.4]; p.inclina = 0.12; },
  cogerConDos(p) { p.brazo = [[0.7, -0.02, 0.95, -0.3], [0.7, -0.02, 0.95, -0.3]]; p.cabezaBaja = 0.3; },
  encogerse(p) { p.brazo = [[0.25, 0.55, 1.3, 0.6], [0.25, 0.55, 1.3, 0.6]]; p.alto += 0.012; p.ladeo = 0.06; },
  negar(p, t) { p.cabezaGiro = s(t * 9) * 0.38; },
  asentir(p, t) { p.cabezaBaja = abs(s(t * 6)) * 0.28; },
  nuca(p, t) { p.brazo[1] = [2.2, 0.7, 2.3, -0.3]; p.cabezaBaja = 0.2; p.cabezaGiro = s(t * 1.8) * 0.15; },
  mirarArriba(p) { p.cabezaBaja = -0.35; },
  mirarAbajo(p) { p.cabezaBaja = 0.5; },
  mirarLados(p, t) { p.cabezaGiro = s(t * 2.6) * 0.75; },
  firmeza(p, t) { p.brazo[1] = [1.0 + abs(s(t * 4)) * 0.25, 0.15, 1.2]; p.inclina = 0.08; },
};

/** Ciclo de andar o correr. d: metros recorridos; v: velocidad. */
export function andar(p, d, v) {
  const corre = v > 3.5, f = d * (corre ? 2.1 : 3.9), a = corre ? 0.85 : 0.48;
  p.pierna = [0, Math.PI].map(o => [s(f + o) * a, Math.max(0, Math.cos(f + o)) * (corre ? 1.4 : 0.8)]);
  p.brazo = [Math.PI, 0].map(o => [s(f + o) * a * 0.75, 0.1, corre ? 1.3 : 0.3]);
  p.alto = abs(Math.cos(f)) * 0.035 - 0.02;
  p.inclina = corre ? 0.22 : 0.06;
  p.clip = corre ? 'correr' : 'andar';
}

export function mezclar(a, b, k) {
  const l = (x, y) => x + (y - x) * k;
  const r = { ...b };
  for (const c of ['alto', 'inclina', 'ladeo', 'giro', 'abre', 'cabezaGiro', 'cabezaBaja', 'boca']) r[c] = l(a[c] || 0, b[c] || 0);
  r.brazo = b.brazo.map((br, i) => [0, 1, 2, 3].map(j => l(a.brazo[i][j] || 0, br[j] || 0)));
  r.pierna = b.pierna.map((pi, i) => [l(a.pierna[i][0], pi[0]), l(a.pierna[i][1], pi[1])]);
  return r;
}
