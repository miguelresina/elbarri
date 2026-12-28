// Escribe js/cine/GUION-VOCES.md: todas las líneas habladas de las diez cinemáticas, con la clave de
// voz de cada una (el archivo que espera cine/voces.js) y su duración prevista sin audio.
//   node js/cine/herramientas/guion.mjs        (desde prototipo/)
import { writeFileSync, readFileSync } from 'node:fs';
import { LISTA, cargarEscena } from '../escenas/indice.js';
import { REPARTO } from '../reparto.js';
import { durTexto } from '../reproductor.js';

let md = `# Guion de voces de las cinemáticas\n\nGenerado por \`js/cine/herramientas/guion.mjs\` a partir de las escenas; no editar a mano.\n\n` +
  `Cada línea espera su audio en \`audio/voces/<clave>.mp3\` (u \`.ogg\`) y apuntado en \`audio/voces/manifest.json\`\n` +
  `(\`{ "<escena>": ["1.mp3", "2.mp3"] }\`). Pueden faltar líneas: la que no tenga audio dura lo que tarda en leerse.\n` +
  `«Versión» dice en qué variante suena la línea; las demás suenan siempre.\n`;
// Qué líneas tienen audio: las de audio/voces/manifest.json, por el número con que empieza cada archivo.
let manifiesto = {};
try { manifiesto = JSON.parse(readFileSync(new URL('../../../audio/voces/manifest.json', import.meta.url), 'utf8')); } catch { /* sin voces */ }
const conAudio = new Set(Object.entries(manifiesto).flatMap(([e, l]) => l.map(a => `${e}/${parseInt(a, 10)}`)));
let total = 0, hechas = 0;
for (const c of LISTA) {
  const e = await cargarEscena(c.id);
  md += `\n## ${c.n} · ${c.titulo} (\`${c.id}\`, ${c.cuando})\n\n| Clave | Quién | Texto | Traducción | Versión | Audio |\n|---|---|---|---|---|---|\n`;
  for (const b of e.bloques) for (const l of b.lineas || []) {
    total++;
    const quien = (REPARTO[e.actores[l.quien].como || l.quien] || {}).nombre || l.quien;
    const version = b.si ? Object.entries(b.si).map(([k, v]) => `${k}: ${[].concat(v).join(', ')}`).join('; ') : '';
    const hay = conAudio.has(l.clave);
    if (hay) hechas++;
    md += `| \`${l.clave}\` | ${quien} | ${l.texto} | ${l.trad?.es || ''} | ${version} | ${hay ? 'sí' : `falta (${(l.dur ?? durTexto(l.texto)).toFixed(1)} s)`} |\n`;
  }
}
md += `\n${total} líneas en total; ${hechas} con audio.\n`;
writeFileSync(new URL('../GUION-VOCES.md', import.meta.url), md);
console.log(`${total} líneas (${hechas} con audio) → js/cine/GUION-VOCES.md`);
