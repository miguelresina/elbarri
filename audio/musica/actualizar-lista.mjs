// Rellena manifest.json con los archivos de esta carpeta, según cómo empiece su nombre.
// Uso (desde prototipo/):  node audio/musica/actualizar-lista.mjs
import { readdirSync, writeFileSync } from 'node:fs';

const EMISORA = { boombap: 'boombap', east: 'boombap', west: 'boombap', rumba: 'rumba', maquina: 'maquina', sardana: 'municipal', pasodoble: 'municipal' };
const man = { capas: {}, emisoras: {} };
const sin = [];
for (const f of readdirSync(new URL('.', import.meta.url)).sort()) {
  if (!/\.(mp3|m4a|ogg|wav)$/i.test(f)) continue;
  const [a, b] = f.toLowerCase().replace(/\.\w+$/, '').split('-');
  const cuna = a === 'cuna';
  const id = EMISORA[cuna ? b : a];
  if (a === 'capa' && ['calma', 'tension', 'persecucion'].includes(b)) man.capas[b] = f;
  else if (id) ((man.emisoras[id] ||= { pistas: [], cunas: [] })[cuna ? 'cunas' : 'pistas']).push(f);
  else sin.push(f);
}
writeFileSync(new URL('manifest.json', import.meta.url), JSON.stringify(man, null, 2) + '\n');
console.log(JSON.stringify(man, null, 2));
if (sin.length) console.log('Sin asignar (revisa el nombre):', sin.join(', '));
