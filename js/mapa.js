// Carga del mapa, del relieve y de los edificios, e índices espaciales (colisiones, vías, distritos).
import { anilloCCW, caja, dentro, cercanoEnSegmento, Rejilla, azar, areaConSigno } from './geo.js';
import { Terreno } from './terreno.js';
import { aplicarFachadas } from './fachadas-plan.js';
import { progreso, pausa } from './carga/progreso.js';
import { comprobarDispositivo } from './carga/dispositivo.js';
import { calidad, elegirPerfil } from './carga/perfiles.js';

export const ANCHOS = {
  primary: 9, primary_link: 5.5, secondary: 8, tertiary: 7, tertiary_link: 5, residential: 6,
  unclassified: 5.5, living_street: 4.8, service: 3.8, track: 3, path: 1.5, footway: 2,
  pedestrian: 5, cycleway: 2, steps: 2, raceway: 6,
};

const USOS = [null, 'residential', 'industrial', 'agriculture', 'publicServices', 'retail', 'office'];
export const ALTO_PLANTA = 3;

async function json(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error('No se pudo cargar ' + url + ': ' + r.status);
  return r.json();
}

export async function cargarMapa(base = 'data/') {
  comprobarDispositivo(); // si no puede con el juego, error con un mensaje claro
  let recibidos = 0;
  const llega = v => (progreso.poner('datos', ++recibidos / 4), v);
  const [mapa, relieve, edificios] = await Promise.all(
    ['larboc-map.json', 'larboc-relieve.json', 'edificios.json'].map(f => json(base + f).then(llega)));
  // Fichas de fachada por edificio: opcionales.
  const fichas = await json(base + 'fachadas.json').catch(e => (console.warn(e.message), null));
  llega();
  await pausa();
  const t0 = performance.now();
  const listo = prepararMapa(mapa, new Terreno(relieve), edificios, fichas);
  // Lo que tarda esto es la medida de CPU con la que se elige el perfil de calidad inicial.
  listo.msPreparar = performance.now() - t0;
  const e = elegirPerfil(new URLSearchParams(location.search), listo.msPreparar);
  calidad.poner(e.nombre, e.origen, e.motivo);
  calidad.msMapa = listo.msPreparar;
  progreso.poner('mapa', 1);
  await pausa();
  return listo;
}

function decodificar(v) {
  let x = v[0], y = v[1];
  const pts = [[x / 10, y / 10]];
  for (let i = 2; i < v.length; i += 2) { x += v[i]; y += v[i + 1]; pts.push([x / 10, y / 10]); }
  return pts;
}

/** Estilo de fachada según año, uso y situación. */
function estiloDe(anyo, uso, plantas, area, cx, cy, marca) {
  if (marca) return marca === 'hospital' || marca === 'bellesguard' ? marca : 'casco';
  const r = Math.hypot(cx, cy);
  if (uso === 'industrial') return r < 230 && anyo < 1950 ? 'casco' : 'nave';
  if (uso === 'agriculture') return plantas <= 2 && (area > 120 || anyo >= 1960) ? 'nave' : 'casco';
  if ((anyo && anyo < 1950) || (r < 230 && (!anyo || anyo < 1975))) return 'casco';
  if (plantas <= 2 && anyo >= 1980 && r > 260) return 'adosada';
  return 'ensanche';
}

function crearParte(terreno, pts, huecos, plantas, semilla, anyo, uso, marca, rnd) {
  const area = Math.abs(areaConSigno(pts));
  const c = caja(pts);
  const cx = (c[0] + c[2]) / 2, cy = (c[1] + c[3]) / 2;
  const estilo = estiloDe(anyo, uso, plantas, area, cx, cy, marca);
  const base = terreno.minimo(pts);
  // Altura total = 2 + 3 × plantas (incluye cubierta). El alero queda algo por debajo.
  let alero = plantas * ALTO_PLANTA + 0.5 + rnd() * 0.25;
  if (estilo === 'nave') alero = Math.max(4.2, alero + 1.2);
  return { pts, huecos, plantas, semilla, anyo, uso, marca, estilo, area, caja: c, cx, cy, base, alero, techo: base + alero + 1.5, muros: [] };
}

/** Partes del Catastro más las huellas de OSM donde el Catastro no tiene nada. */
function crearPartes(d, terreno, cat) {
  const partes = [], rej = new Rejilla(25);
  for (const [semilla, anyo, uso, marca, lista] of cat.edificios) {
    const rnd = azar(semilla);
    const comun = rnd();
    for (const [plantas, anillo, ...hs] of lista) {
      const pts = anilloCCW(decodificar(anillo));
      if (pts.length < 3) continue;
      const huecos = hs.map(h => anilloCCW(decodificar(h)).reverse()).filter(h => h.length >= 3);
      const p = crearParte(terreno, pts, huecos, plantas, semilla, anyo, USOS[uso], marca || null, azar(semilla + plantas));
      p.comun = comun;
      partes.push(p);
      rej.meter(p, ...p.caja);
    }
  }
  for (const b of d.buildings) {
    if (['roof'].includes(b.kind)) continue;
    const pts = anilloCCW(b.pts);
    if (pts.length < 3) continue;
    const c = caja(pts);
    const cx = (c[0] + c[2]) / 2, cy = (c[1] + c[3]) / 2, r = Math.hypot(c[2] - c[0], c[3] - c[1]) / 2;
    const cubierto = rej.buscar(cx, cy, r).some(p =>
      dentro(p.cx, p.cy, pts) || dentro(cx, cy, p.pts) || pts.some(q => dentro(q[0], q[1], p.pts)));
    if (cubierto) continue;
    const industrial = ['industrial', 'warehouse', 'hangar'].includes(b.kind) || Math.abs(areaConSigno(pts)) > 900;
    const semilla = b.id % 2147483647;
    const p = crearParte(terreno, pts, [], industrial ? 2 : b.kind === 'shed' || b.kind === 'garage' ? 1 : 2,
      semilla, 0, industrial ? 'industrial' : 'residential', null, azar(semilla));
    p.comun = azar(semilla)();
    p.osm = true;
    partes.push(p);
    rej.meter(p, ...p.caja);
  }
  return { partes, rej };
}

const enParte = (x, y, p) => x >= p.caja[0] && x <= p.caja[2] && y >= p.caja[1] && y <= p.caja[3]
  && dentro(x, y, p.pts) && !p.huecos.some(h => dentro(x, y, h));

/** Trocea cada lado en los puntos donde toca a un vecino y marca medianeras y fachadas a calle. */
function calcularMuros(partes, rej, viaCercana) {
  for (const p of partes) {
    const x0 = p.caja[0] - 0.3, y0 = p.caja[1] - 0.3, x1 = p.caja[2] + 0.3, y1 = p.caja[3] + 0.3;
    const vecinas = rej.buscar((x0 + x1) / 2, (y0 + y1) / 2, Math.max(x1 - x0, y1 - y0) / 2)
      .filter(q => q !== p && q.caja[0] <= x1 && q.caja[2] >= x0 && q.caja[1] <= y1 && q.caja[3] >= y0);
    for (const anillo of [p.pts, ...p.huecos]) {
      for (let i = 0; i < anillo.length; i++) {
        const a = anillo[i], b = anillo[(i + 1) % anillo.length];
        const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
        if (l < 0.15) continue;
        const nx = dy / l, ny = -dx / l;
        const cortes = [0, 1];
        for (const q of vecinas)
          for (const v of q.pts) {
            const t = ((v[0] - a[0]) * dx + (v[1] - a[1]) * dy) / (l * l);
            if (t > 0.02 && t < 0.98 && Math.abs((v[0] - a[0]) * nx + (v[1] - a[1]) * ny) < 0.25) cortes.push(t);
          }
        cortes.sort((u, v) => u - v);
        let previo = null;
        for (let k = 0; k + 1 < cortes.length; k++) {
          const t0 = cortes[k], t1 = cortes[k + 1];
          if ((t1 - t0) * l < 0.2) continue;
          const tm = (t0 + t1) / 2;
          const mx = a[0] + dx * tm + nx * 0.2, my = a[1] + dy * tm + ny * 0.2;
          const vecino = vecinas.find(q => enParte(mx, my, q)) || null;
          const ini = previo && previo.vecino === vecino ? previo : null;
          if (ini) { ini.b = [a[0] + dx * t1, a[1] + dy * t1]; continue; }
          previo = { a: [a[0] + dx * t0, a[1] + dy * t0], b: [a[0] + dx * t1, a[1] + dy * t1], nx, ny, vecino, calle: false };
          p.muros.push(previo);
        }
      }
    }
    for (const m of p.muros) {
      if (m.vecino) continue;
      const mx = (m.a[0] + m.b[0]) / 2 + m.nx, my = (m.a[1] + m.b[1]) / 2 + m.ny;
      const v = viaCercana(mx, my, null, 14);
      m.calle = !!v && v.dist < v.s.w / 2 + 6 && ((v.x - mx) * m.nx + (v.y - my) * m.ny) > -0.5;
    }
  }
}

/**
 * Deja el campo `pisos` de cada ficha como lo espera fachadas.js: una entrada por planta, que es
 * «tipo:n» o una lista de tipos. Acepta también la planta mixta escrita como cadena
 * («balcon:1,ventana:2» → ['balcon', 'ventana', 'ventana']) y avisa de lo que no entiende.
 */
export function normalizarFichas(edificios) {
  let raras = 0;
  const planta = v => {
    if (Array.isArray(v)) return v;
    const trozos = String(v).split(',').map(t => t.trim()).filter(Boolean);
    const lista = [];
    for (const t of trozos) {
      const [tipo, n = '1'] = t.split(':');
      const veces = Number(n);
      if (!tipo || !Number.isInteger(veces) || veces < 0 || veces > 40) { raras++; return 'nada'; }
      if (trozos.length === 1) return veces === 1 && n === '1' && !t.includes(':') ? tipo : `${tipo}:${veces}`;
      for (let k = 0; k < veces; k++) lista.push(tipo === 'corrido' ? 'balcon' : tipo);
    }
    return lista.length ? lista : 'nada';
  };
  const cara = c => {
    if (!c || typeof c !== 'object') return;
    if (c.pisos !== undefined) c.pisos = (Array.isArray(c.pisos) ? c.pisos : [c.pisos]).map(planta);
    if (typeof c.baja === 'string') c.baja = c.baja.split(',').map(t => t.trim()).filter(Boolean);
    if (Array.isArray(c.tramos)) c.tramos.forEach(cara);
  };
  for (const caras of Object.values(edificios || {})) if (Array.isArray(caras)) caras.forEach(cara);
  if (raras) console.warn(`fachadas.json: ${raras} plantas con un formato que no se entiende; se dejan sin vanos.`);
  return edificios;
}

export function prepararMapa(d, terreno, cat, fichas) {
  const { partes, rej: rejEdif } = crearPartes(d, terreno, cat);

  const rejVias = new Rejilla(40);
  const rejN340 = new Rejilla(60);
  for (const v of d.roads) {
    const w = ANCHOS[v.kind] ?? 4;
    for (let i = 1; i < v.pts.length; i++) {
      const a = v.pts[i - 1], b = v.pts[i];
      const s = { a, b, w, kind: v.kind, name: v.name, ref: v.ref };
      rejVias.meter(s, Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]));
      if (v.ref === 'N-340') rejN340.meter({ a, b }, Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]));
    }
  }

  const firmes = d.areas.filter(a => ['parking', 'pedestrian', 'platform'].includes(a.kind)).map(a => ({ pts: a.pts, caja: caja(a.pts) }));
  const industriales = d.areas.filter(a => a.kind === 'industrial').map(a => a.pts);
  const rejFirme = new Rejilla(60);
  for (const f of firmes) rejFirme.meter(f, ...f.caja);

  const rejMuros = new Rejilla(10);   // solo los muros que dan al exterior
  const rejPorches = new Rejilla(10); // soportales por los que se puede pasar
  const rejPostes = new Rejilla(10);  // círculos fijos: farolas, árboles, coches aparcados…

  const mapa = {
    datos: d, terreno, edificios: partes, rejEdif, rejVias,

    alturaEn: (x, y) => terreno.alturaEn(x, y),

    /** ¿Bajo un soportal? */
    porcheEn(x, y) {
      for (const q of rejPorches.buscar(x, y, 0.1)) if (dentro(x, y, q.contorno)) return q;
      return null;
    },

    edificioEn(x, y) {
      if (this.porcheEn(x, y)) return null;
      for (const e of rejEdif.buscar(x, y, 0.1)) if (enParte(x, y, e)) return e;
      return null;
    },

    /** Obstáculo circular fijo. */
    poste(x, y, r) { rejPostes.meter({ x, y, r }, x - r, y - r, x + r, y + r); },

    /** Empuja un círculo fuera de los edificios y obstáculos fijos. Devuelve {x, y, toca, nx, ny}. */
    expulsar(x, y, r) {
      let toca = false, nx = 0, ny = 0;
      for (let vuelta = 0; vuelta < 4; vuelta++) {
        let movido = false;
        const dentroDe = this.edificioEn(x, y);
        if (dentroDe) {
          // Centro dentro de una huella: salir por el muro exterior más cercano.
          let mejor = null, md = Infinity;
          for (let radio = 4; radio <= 64 && !mejor; radio *= 4)
            for (const m of rejMuros.buscar(x, y, radio)) {
              const c = cercanoEnSegmento(x, y, m.a, m.b);
              if (c[2] < md) { md = c[2]; mejor = { c, m }; }
            }
          if (mejor) {
            nx = mejor.m.nx; ny = mejor.m.ny;
            x = mejor.c[0] + nx * (r + 0.01); y = mejor.c[1] + ny * (r + 0.01);
            toca = movido = true;
          }
        } else {
          for (const m of rejMuros.buscar(x, y, r)) {
            const c = cercanoEnSegmento(x, y, m.a, m.b);
            if (c[2] >= r) continue;
            let ux = m.nx, uy = m.ny;
            if (c[2] > 1e-4 && (x - c[0]) * m.nx + (y - c[1]) * m.ny > 0) { ux = (x - c[0]) / c[2]; uy = (y - c[1]) / c[2]; }
            x = c[0] + ux * (r + 0.001); y = c[1] + uy * (r + 0.001);
            toca = movido = true; nx = ux; ny = uy;
          }
          for (const o of rejPostes.buscar(x, y, r)) {
            const d2 = Math.hypot(x - o.x, y - o.y), min = o.r + r;
            if (d2 >= min || d2 < 1e-4) continue;
            nx = (x - o.x) / d2; ny = (y - o.y) / d2;
            x = o.x + nx * (min + 0.001); y = o.y + ny * (min + 0.001);
            toca = movido = true;
          }
        }
        if (!movido) break;
      }
      return { x, y, toca, nx, ny };
    },

    libre(x, y, r) { return !this.expulsar(x, y, r).toca; },

    /** ¿Hay firme (vía, aparcamiento o plaza) bajo el punto? */
    enVia(x, y) {
      for (const s of rejVias.buscar(x, y, 6)) if (cercanoEnSegmento(x, y, s.a, s.b)[2] < s.w / 2 + 0.6) return true;
      for (const f of rejFirme.buscar(x, y, 0.1)) if (dentro(x, y, f.pts)) return true;
      return false;
    },

    /** ¿Dentro de la calzada de alguna vía? */
    enViaEstrecha(x, y) {
      for (const s of rejVias.buscar(x, y, 6)) if (cercanoEnSegmento(x, y, s.a, s.b)[2] < s.w / 2) return true;
      return false;
    },

    calleCercana(x, y, radio = 90) {
      let best = radio, nombre = null;
      for (const s of rejVias.buscar(x, y, radio)) {
        if (!s.name) continue;
        const dist = cercanoEnSegmento(x, y, s.a, s.b)[2];
        if (dist < best) { best = dist; nombre = s.name; }
      }
      return nombre;
    },

    contexto(x, y) {
      let distN340 = Infinity;
      for (const s of rejN340.buscar(x, y, 50)) distN340 = Math.min(distN340, cercanoEnSegmento(x, y, s.a, s.b)[2]);
      return { distN340, enIndustrial: industriales.some(p => dentro(x, y, p)) };
    },

    /** Segmento de vía más cercano que cumpla el filtro. */
    viaCercana(x, y, filtro, radio = 150) {
      let res = null, best = radio;
      for (const s of rejVias.buscar(x, y, radio)) {
        if (filtro && !filtro(s)) continue;
        const c = cercanoEnSegmento(x, y, s.a, s.b);
        if (c[2] < best) { best = c[2]; res = { s, x: c[0], y: c[1], dist: c[2] }; }
      }
      return res;
    },

    /** Posición libre lo más próxima posible a (x,y). */
    puntoLibre(x, y, r) {
      const vale = (px, py) => !this.edificioEn(px, py) && this.libre(px, py, r);
      if (vale(x, y)) return [x, y];
      for (let d = 1; d < 80; d += 1)
        for (let a = 0; a < 16; a++) {
          const px = x + Math.cos(a * Math.PI / 8) * d, py = y + Math.sin(a * Math.PI / 8) * d;
          if (vale(px, py)) return [px, py];
        }
      return [x, y];
    },
  };

  calcularMuros(partes, rejEdif, (x, y, f, r) => mapa.viaCercana(x, y, f, r));
  const porches = aplicarFachadas(partes, normalizarFichas(fichas && fichas.edificios));
  const meterMuro = m => rejMuros.meter(m, Math.min(m.a[0], m.b[0]), Math.min(m.a[1], m.b[1]), Math.max(m.a[0], m.b[0]), Math.max(m.a[1], m.b[1]));
  for (const p of partes)
    for (const m of p.muros)
      if (!m.vecino && !m.soportal) meterMuro(m);
  // Soportales: el muro que choca es el del fondo, más los cierres de los extremos.
  for (const q of porches) {
    const m = q.muro, l = Math.hypot(m.b[0] - m.a[0], m.b[1] - m.a[1]), tx = (m.b[0] - m.a[0]) / l, ty = (m.b[1] - m.a[1]) / l;
    const xs = q.contorno.map(v => v[0]), ys = q.contorno.map(v => v[1]);
    rejPorches.meter(q, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
    meterMuro({ a: q.ai, b: q.bi, nx: m.nx, ny: m.ny });
    if (q.cierraA) meterMuro({ a: m.a, b: q.ai, nx: tx, ny: ty });
    if (q.cierraB) meterMuro({ a: q.bi, b: m.b, nx: -tx, ny: -ty });
    const n = Math.max(1, Math.round(l / 2.9));
    for (let k = q.cierraA ? 0 : 1; k <= n; k++)
      mapa.poste(m.a[0] + tx * l * k / n - m.nx * 0.25, m.a[1] + ty * l * k / n - m.ny * 0.25, 0.27);
  }
  mapa.porches = porches;
  return mapa;
}

export function rectangulo(cx, cy, w, h, ang) {
  const c = Math.cos(ang), s = Math.sin(ang);
  return [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]
    .map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
}
