// Tira de fotogramas alrededor de un gesto o figura (p. ej. un abrazo), para revisarlo en movimiento.
//
//   node js/cine/herramientas/tira.mjs <escena> <patrón> [carpeta] [url] [desfases]
//
//   <patrón>   expresión regular sobre el `nombre` del evento de actor (p. ej. «abraz»)
//   desfases   segundos respecto al evento, separados por comas (por defecto -0.8,0.2,1,2,3)
//   Guarda <carpeta>/<escena>-<n>.png y escribe en la salida los instantes y dónde está y hacia dónde
//   mira cada actor visible en cada uno.
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const [, , pedida, patron = 'abraz', carpetaPedida, url = 'http://127.0.0.1:8000', desf = '-0.8,0.2,1,2,3'] = process.argv;
const desfases = desf.split(',').map(Number);
const [escena, version = ''] = (pedida || '').split(':');
const carpeta = carpetaPedida || `capturas/cine/abrazos/${escena}${version ? '-' + version.replace(/[^a-z0-9]+/gi, '-') : ''}`;
if (!escena) { console.error('Falta la escena. Ejemplo: node js/cine/herramientas/capturas.mjs c02'); process.exit(1); }

const puerto = 9400 + Math.floor(Math.random() * 400), perfil = mkdtempSync(join(tmpdir(), 'cine-'));
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${puerto}`, `--user-data-dir=${perfil}`, '--no-first-run',
  '--autoplay-policy=no-user-gesture-required', '--window-size=844,390', 'about:blank'], { stdio: 'ignore' });
const espera = ms => new Promise(r => setTimeout(r, ms));
try {
  let pagina;
  for (let i = 0; i < 100 && !pagina; i++) {
    await espera(100);
    pagina = await fetch(`http://127.0.0.1:${puerto}/json/list`).then(r => r.json()).then(l => l.find(t => t.type === 'page')).catch(() => null);
  }
  const ws = new WebSocket(pagina.webSocketDebuggerUrl);
  await new Promise(r => (ws.onopen = r));
  let n = 0;
  const pendientes = new Map(), errores = [];
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id) return pendientes.get(m.id)?.(m);
    if (m.method === 'Runtime.exceptionThrown') errores.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errores.push(m.params.args.map(a => a.value ?? a.description).join(' '));
  };
  const cdp = (method, params = {}) => new Promise(r => { pendientes.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); });
  const js = async expr => {
    const r = await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description);
    return r.result.result.value;
  };
  await cdp('Runtime.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 844, height: 390, deviceScaleFactor: 1, mobile: false });
  await cdp('Page.navigate', { url: `${url}/?sombras=1&cine=${escena}&editor=1${version ? '&' + version.replace(/,/g, '&') : ''}` });
  let lista = false;
  for (let i = 0; i < 150 && !lista; i++) { await espera(200); lista = await js('!!window.__juego?.cine?.actual').catch(() => false); }
  if (!lista) throw new Error(`La escena no ha arrancado (¿servidor en ${url}?, ¿existe «${escena}»?). ${errores.join(' | ')}`);
  // Sin el panel de autor: lo que verá el jugador.
  await js(`document.getElementById('cine-autor').style.display='none'; document.getElementById('cine').classList.remove('autor'); 0`);
  const ev = JSON.parse(await js(`JSON.stringify(__juego.cine.actual.linea.actores.filter(e => /${patron}/i.test(e.nombre || '')).map(e => e.t))`));
  if (!ev.length) throw new Error('Ningún evento casa con «' + patron + '».');
  mkdirSync(carpeta, { recursive: true });
  let k = 0;
  for (const t0 of ev) for (const d of desfases) {
    const t = t0 + d;
    await js(`__juego.cine.buscar(${t}); __juego.paso(0); __juego.paso(0); 0`);
    await espera(150);
    const r = await cdp('Page.captureScreenshot', { format: 'png' });
    writeFileSync(join(carpeta, `${escena}-${++k}.png`), Buffer.from(r.result.data, 'base64'));
    console.log(k, t.toFixed(2), await js(`JSON.stringify([...__juego.cine.actual.r.actores.values()].filter(a => a.visible).map(a => [a.id, +a.x.toFixed(2), +a.y.toFixed(2), Math.round(a.rumbo * 57.3), a.fig.figura?.vista, +(a.fig.figura?.malla.scale.x ?? 0).toFixed(2)]))`));
  }
  if (errores.length) console.log('ERRORES DE CONSOLA\n  ' + errores.join('\n  '));
  ws.close();
} finally {
  chrome.kill();
  await espera(500);
  // Chrome puede tardar en soltar su perfil temporal: si no se deja borrar, se queda en la carpeta temporal del sistema.
  try { rmSync(perfil, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* nada */ }
}
