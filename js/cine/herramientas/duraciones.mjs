// Duración de cada cinemática (y de cada versión) con los audios de voz que ya existen:
//   node js/cine/herramientas/duraciones.mjs        (desde prototipo/; necesita ffprobe)
// Sin audio, cada línea dura lo que tarda en leerse; con audio manda el audio. Avisa de las que
// se salen de 60-120 s.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { LISTA, cargarEscena } from '../escenas/indice.js';
import { compilar } from '../reproductor.js';

const raiz = new URL('../../../audio/voces/', import.meta.url);
let manifiesto = {};
try { manifiesto = JSON.parse(readFileSync(new URL('manifest.json', raiz), 'utf8')); } catch { /* sin voces */ }
const dur = archivo => { try { return +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', decodeURIComponent(new URL(archivo, raiz).pathname)], { encoding: 'utf8' }); } catch { return undefined; } };
const versiones = c => Object.entries(c.variantes || {}).reduce((l, [k, v]) => l.flatMap(x => v.opciones.map(o => ({ ...x, [k]: o }))), [{}]);
for (const c of LISTA) {
  const e = await cargarEscena(c.id), voces = new Map();
  for (const a of manifiesto[c.id] || []) if (Number.isInteger(parseInt(a, 10))) voces.set(parseInt(a, 10), dur(`${c.id}/${a}`));
  for (const v of versiones(c)) {
    const sin = compilar(e, undefined, v).dur, con = compilar(e, n => voces.get(n), v).dur;
    const aviso = con < 60 || con > 120 ? '  ← FUERA DE 60-120 s' : '';
    console.log(`${String(c.n).padStart(2)} ${c.id}${Object.keys(v).length ? ' (' + Object.values(v).join(' · ') + ')' : ''}: ${sin.toFixed(1)} s sin audio; ${con.toFixed(1)} s con los ${voces.size} audios que hay${aviso}`);
  }
}
