// Capturas de una cinemática con Chrome sin interfaz, a 844×390, para revisar encuadres.
//
//   node js/cine/herramientas/capturas.mjs <escena> [planos | t1,t2,…] [carpeta] [url]
//
//   <escena>   id, «c02» o «2»; con versión: «finales:final=reinar,remate=clan», «iii9-el-juicio:sentencia=condena»
//   planos     (por defecto) dos capturas por plano: al empezar y al acabar
//   carpeta    por defecto, capturas/cine/revision/<escena>
//   url        por defecto, http://127.0.0.1:8000 (el servidor del prototipo tiene que estar arrancado)
//
// Además avisa si en algún momento de la escena la cámara queda dentro de un edificio o bajo el suelo.
// Necesita Node 22 o posterior y Google Chrome instalado (ruta de macOS; cambiar CHROME en otro sistema).
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const [, , pedida, tiempos = 'planos', carpetaPedida, url = 'http://127.0.0.1:8000'] = process.argv;
const [escena, version = ''] = (pedida || '').split(':');
const carpeta = carpetaPedida || `capturas/cine/revision/${escena}${version ? '-' + version.replace(/[^a-z0-9]+/gi, '-') : ''}`;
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
  const dur = await js('__juego.cine.actual.linea.dur');
  const instantes = tiempos === 'planos'
    ? JSON.parse(await js('JSON.stringify(__juego.cine.actual.linea.planos.flatMap(p => [p.t + 0.5, p.fin - 0.15]))'))
    : tiempos.split(',').map(Number);
  mkdirSync(carpeta, { recursive: true });
  for (const t of instantes) {
    await js(`__juego.cine.buscar(${t}); __juego.paso(0); __juego.paso(0); 0`);
    await espera(150);
    const r = await cdp('Page.captureScreenshot', { format: 'png' });
    writeFileSync(join(carpeta, `t${t.toFixed(1).padStart(5, '0')}.png`), Buffer.from(r.result.data, 'base64'));
  }
  const avisos = await js(`(()=>{const c=__juego.cine,a=c.actual,o=[]; for(let t=0;t<a.linea.dur;t+=0.25){c.buscar(t); const v=a.r.avisos(); if(v.length) o.push(t.toFixed(2)+' s: '+v.join(', '));} return o})()`);
  console.log(`${pedida}: ${dur.toFixed(1)} s, ${instantes.length} capturas en ${carpeta}`);
  console.log(avisos.length ? 'AVISOS\n  ' + avisos.join('\n  ') : 'Cámara: sin avisos en toda la escena.');
  if (errores.length) console.log('ERRORES DE CONSOLA\n  ' + errores.join('\n  '));
  ws.close();
} finally {
  chrome.kill();
  await espera(500);
  // Chrome puede tardar en soltar su perfil temporal: si no se deja borrar, se queda en la carpeta temporal del sistema.
  try { rmSync(perfil, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* nada */ }
}
