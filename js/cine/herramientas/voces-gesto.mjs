// Comprueba que las voces suenan cuando el navegador exige un gesto por cada play(), como Safari de iPhone:
// Chrome sin interfaz con `--autoplay-policy=user-gesture-required`, un solo toque de verdad en «Jugar» y la
// cinemática lanzada después desde código (como la lanzan las misiones, fuera de cualquier gesto).
//   node js/cine/herramientas/voces-gesto.mjs [url] [escena]   (por defecto http://127.0.0.1:8000 y c02-el-favor)
// Cuenta, línea a línea, si su voz ha avanzado de verdad en un contexto de audio en marcha, y lo mismo con las
// pistas de un audio del móvil. Sale con código 1 si alguna línea con archivo no ha sonado.
import { spawn } from 'node:child_process'; import { mkdtempSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const url = process.argv[2] || 'http://127.0.0.1:8000', escena = process.argv[3] || 'c02-el-favor';
const puerto = 9600 + Math.floor(Math.random() * 90), perfil = mkdtempSync(join(tmpdir(), 'gesto-'));
const chrome = spawn(process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${puerto}`, `--user-data-dir=${perfil}`, '--no-first-run', '--autoplay-policy=user-gesture-required', '--window-size=844,390', 'about:blank'], { stdio: 'ignore' });
const espera = ms => new Promise(r => setTimeout(r, ms));
let fallos = 0;
try {
  let pagina; for (let i = 0; i < 100 && !pagina; i++) { await espera(100); pagina = await fetch(`http://127.0.0.1:${puerto}/json/list`).then(r => r.json()).then(l => l.find(t => t.type === 'page')).catch(() => null); }
  const ws = new WebSocket(pagina.webSocketDebuggerUrl); await new Promise(r => (ws.onopen = r));
  let n = 0; const pend = new Map(), errores = [];
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) return pend.get(m.id)?.(m);
    if (m.method === 'Runtime.exceptionThrown') errores.push((m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).slice(0, 300));
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errores.push(m.params.args.map(a => a.value ?? a.description).join(' ').slice(0, 300)); };
  const cdp = (method, params = {}) => new Promise(r => { pend.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); });
  const js = async expr => { const r = await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); return r.result.exceptionDetails ? 'EXC ' + r.result.exceptionDetails.exception?.description : r.result.result?.value; };
  await cdp('Runtime.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 844, height: 390, deviceScaleFactor: 1, mobile: true });
  await cdp('Emulation.setTouchEmulationEnabled', { enabled: true });
  await cdp('Page.navigate', { url: url + '/?misiones=0' });
  for (let i = 0; i < 150; i++) { await espera(200); if (await js(`!!(window.__juego?.cine && !document.getElementById('b-jugar').disabled)`) === true) break; }
  // El único gesto de la prueba: un toque de verdad en «Jugar».
  const c = JSON.parse(await js(`(() => { const r = document.getElementById('b-jugar').getBoundingClientRect(); return JSON.stringify([r.x + r.width / 2, r.y + r.height / 2]); })()`));
  for (const type of ['touchStart', 'touchEnd']) await cdp('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchStart' ? [{ x: c[0], y: c[1] }] : [] });
  await espera(2500);
  console.log('Tras tocar «Jugar»: contexto de sonido', await js('__sonido?.m?.ctx.state'), '· un <audio> suelto:', await js(`new Audio('audio/voces/${escena}/1.mp3').play().then(() => 'suena', e => e.name)`));

  // 1) La cinemática, lanzada fuera de cualquier gesto.
  await js(`__juego.cine.reproducir('${escena}', { modo: 'galeria' }); 0`);
  for (let i = 0; i < 100 && !(await js('!!__juego.cine.actual')); i++) await espera(200);
  await js(`window.__oidas = {}; window.__m = setInterval(() => { const a = __juego.cine.actual; if (!a?.voz || !a.lineaVista) return; const v = a.voz; if (!v.paused && v.currentTime > 0.3 && v._ctx?.state === 'running' && v.volume > 0) __oidas[a.lineaVista.n] = 1; }, 100); 0`);
  const con = JSON.parse(await js('JSON.stringify((a => a.linea.lineas.map(l => l.n).filter(k => a.voces.has(k)))(__juego.cine.actual))'));
  const dur = await js('__juego.cine.actual.linea.dur');
  for (let i = 0; i < (dur + 15) * 5 && await js('!!__juego.cine.actual'); i++) await espera(200);
  const oidas = Object.keys(JSON.parse(await js('clearInterval(__m); JSON.stringify(__oidas)'))).map(Number);
  const mudas = con.filter(k => !oidas.includes(k));
  console.log(`${escena}: han sonado ${oidas.length} de ${con.length} líneas con archivo` + (mudas.length ? ` · MUDAS: ${mudas.join(', ')}` : ''));
  if (mudas.length || !con.length) fallos++;

  // 2) Un audio del móvil de varias pistas, también fuera de gesto: cuántas pistas arrancan de verdad.
  const audios = JSON.parse(await js('__audioMovil.lista().then(l => JSON.stringify(l.map(a => [a.id, a.pistas.length])))'));
  const largo = audios.sort((a, b) => b[1] - a[1])[0];
  if (largo) {
    await js(`window.__arr = 0; const s0 = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { if (this.buffer?.duration > 0.5) __arr++; return s0.apply(this, a); }; 0`);
    const res = await js(`__audioMovil.reproducir('${largo[0]}').then(r => JSON.stringify(r))`);
    const arr = await js('__arr');
    console.log(`audio del móvil «${largo[0]}»: han arrancado ${arr} de ${largo[1]} pistas · ${res}`);
    if (arr < largo[1]) fallos++;
  }
  console.log(errores.length ? 'ERRORES DE CONSOLA\n  ' + errores.join('\n  ') : 'Consola: sin errores.');
  if (errores.length) fallos++;
  ws.close();
} finally { chrome.kill(); }
process.exit(fallos ? 1 : 0);
