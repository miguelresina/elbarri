// Genera el atlas de cada personaje plano a partir de sus láminas (js/plano/fichas.js):
//   node js/plano/herramientas/recortar.mjs [personaje…]      (desde prototipo/; sin nombres, todos)
// Escribe sprites/<personaje>/atlas.png y atlas.json. Usa Google Chrome sin interfaz para el recorte
// (ruta de macOS; en otro sistema, variable CHROME). No sube nada a ningún sitio.
import { spawn, spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, extname, normalize, resolve } from 'node:path';

const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const prototipo = resolve(new URL('../../..', import.meta.url).pathname.replace(/%20/g, ' ')), raiz = resolve(prototipo, '..');
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg' };
// Separador de figura y fondo de macOS (Vision), compilado una vez en la carpeta temporal.
// Sin él (otro sistema, o sin las herramientas de Xcode) se recorta por color, que falla con la ropa clara.
const cache = join(tmpdir(), 'carretillada-sujeto');
mkdirSync(cache, { recursive: true });
const fuente = join(prototipo, 'js/plano/herramientas/sujeto.swift'), binario = join(cache, 'sujeto');
let hayVision = process.platform === 'darwin';
if (hayVision && (!existsSync(binario) || statSync(binario).mtimeMs < statSync(fuente).mtimeMs))
  hayVision = spawnSync('swiftc', ['-O', '-o', binario, fuente], { stdio: 'ignore' }).status === 0;
if (!hayVision) console.error('Aviso: sin separador de sujeto de macOS; se recorta por color.');
function separada(lamina) {
  const origen = join(raiz, 'personajes/referencias/laminas', lamina);
  if (!hayVision) return origen;
  const e = statSync(origen), destino = join(cache, `${lamina.replace(/[\/ ]/g, '_')}-${e.size}.png`);
  if (!existsSync(destino) && spawnSync(binario, [origen, destino], { stdio: 'ignore' }).status !== 0) return origen;
  return destino;
}
const servidor = createServer(async (req, res) => {
  const ruta = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (ruta.startsWith('/__sujeto/')) {
    try { res.writeHead(200, { 'Content-Type': 'image/png' }); res.end(await readFile(separada(ruta.slice(10)))); } catch { res.writeHead(404); res.end(); }
    return;
  }
  try { const d = await readFile(join(raiz, ruta)); res.writeHead(200, { 'Content-Type': tipos[extname(ruta)] || 'application/octet-stream' }); res.end(d); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise(r => servidor.listen(0, '127.0.0.1', r));
const puertoWeb = servidor.address().port, puerto = 9400 + Math.floor(Math.random() * 400), perfil = mkdtempSync(join(tmpdir(), 'plano-'));
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${puerto}`, `--user-data-dir=${perfil}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
const espera = ms => new Promise(r => setTimeout(r, ms));
let fallo = 0;
try {
  let pagina;
  for (let i = 0; i < 100 && !pagina; i++) { await espera(100); pagina = await fetch(`http://127.0.0.1:${puerto}/json/list`).then(r => r.json()).then(l => l.find(t => t.type === 'page')).catch(() => null); }
  const ws = new WebSocket(pagina.webSocketDebuggerUrl);
  await new Promise(r => (ws.onopen = r));
  let n = 0; const pend = new Map();
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) pend.get(m.id)?.(m); };
  const cdp = (method, params = {}) => new Promise(r => { pend.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); });
  const js = async expr => { const r = await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text); return r.result.result.value; };
  await cdp('Page.navigate', { url: `http://127.0.0.1:${puertoWeb}/prototipo/js/plano/herramientas/recortar.html` });
  let todos;
  for (let i = 0; i < 50 && !todos; i++) { await espera(100); todos = await js('window.listo').catch(() => null); }
  for (const quien of process.argv.length > 2 ? process.argv.slice(2) : todos) {
    try {
      const carpeta = join(raiz, 'personajes/referencias/laminas', quien, 'originales');
      const archivos = readdirSync(carpeta).filter(a => /\.png$/.test(a)).sort().map(a => ({ ruta: `${quien}/originales/${a}`, bytes: statSync(join(carpeta, a)).size }));
      const r = await js(`recortar(${JSON.stringify(quien)}, ${JSON.stringify(archivos)})`);
      const dir = join(prototipo, 'sprites', quien);
      mkdirSync(dir, { recursive: true });
      const png = Buffer.from(r.png.split(',')[1], 'base64');
      writeFileSync(join(dir, 'atlas.png'), png);
      writeFileSync(join(dir, 'atlas.json'), JSON.stringify(r.datos, null, 1) + '\n');
      console.log(`${quien}: giro ${r.giro.split('/').pop()} · ${Object.keys(r.datos.vistas).join(', ')} · ${r.datos.ancho}×${r.datos.alto} px · ${Math.round(png.length / 1024)} KB`);
    } catch (e) {
      fallo = 1;
      console.error(`${quien}: ${e.message.split('\n')[0]}`);
      // Para arreglarlo: qué figuras ve en cada lámina (ancho x alto @ x). Con eso se elige `giro` en fichas.js.
      const carpeta = join(raiz, 'personajes/referencias/laminas', quien, 'originales');
      if (!existsSync(carpeta)) { console.error(`    no existe ${carpeta}`); continue; }
      const archivos = readdirSync(carpeta).filter(a => /\.png$/.test(a)).sort().map(a => `${quien}/originales/${a}`);
      for (const l of await js(`diagnostico(${JSON.stringify(archivos)})`).catch(() => [])) console.error('    ' + l);
    }
  }
  ws.close();
} finally {
  chrome.kill(); servidor.close(); await espera(500);
  try { rmSync(perfil, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* se queda en la carpeta temporal */ }
}
process.exit(fallo);
