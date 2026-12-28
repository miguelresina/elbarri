// Comprueba en Chrome sin interfaz dos cosas del reproductor que no se ven en las pruebas de node:
//   1) con pocos fotogramas por segundo (se frena el hilo a unos 8 fps) la imagen sigue a la voz;
//   2) cambiar el volumen de voces a media frase hace efecto al momento.
//   node js/cine/herramientas/sincronia.mjs [url]     (por defecto http://127.0.0.1:8000, con el servidor arrancado)
import { spawn } from 'node:child_process'; import { mkdtempSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const url = process.argv[2] || 'http://127.0.0.1:8000';
const puerto = 9500 + Math.floor(Math.random() * 90), perfil = mkdtempSync(join(tmpdir(), 'sinc-'));
const chrome = spawn(process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${puerto}`, `--user-data-dir=${perfil}`, '--no-first-run', '--autoplay-policy=no-user-gesture-required', '--window-size=844,390', 'about:blank'], { stdio: 'ignore' });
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
  await cdp('Emulation.setDeviceMetricsOverride', { width: 844, height: 390, deviceScaleFactor: 1, mobile: false });
  await cdp('Page.navigate', { url: url + '/?misiones=0' });
  for (let i = 0; i < 150; i++) { await espera(200); if (await js(`!!(window.__juego?.cine && !document.getElementById('b-jugar').disabled)`) === true) break; }
  await js(`document.getElementById('b-jugar').click(); 0`); await espera(1500);
  // 1) A unos 8 fps: se bloquea el hilo 110 ms en cada fotograma y se mide, a mitad de cada línea con voz, cuánto se separa la imagen del audio.
  await js(`__juego.cine.reproducir('c02-el-favor', { modo: 'galeria' }); 0`);
  for (let i = 0; i < 100 && !(await js('!!__juego.cine.actual')); i++) await espera(200);
  await js(`window.__freno = true; window.__f = 0; (function freno() { window.__f++; const t0 = performance.now(); while (window.__freno && performance.now() - t0 < 110); requestAnimationFrame(freno); })(); 0`);
  const t0 = Date.now(), muestras = [];
  while (Date.now() - t0 < 30000) {
    await espera(700);
    const m = await js(`(() => { const a = __juego.cine.actual; if (!a?.voz || a.voz.paused || a.voz.ended || !a.lineaVista) return null; return { n: a.lineaVista.n, imagen: a.t - a.lineaVista.t, voz: a.voz.currentTime }; })()`);
    if (m && m.voz > 0.3) muestras.push(m);
  }
  const fps = Math.round((await js('window.__f')) / 30), peor = Math.max(0, ...muestras.map(m => Math.abs(m.imagen - m.voz)));
  const t = await js('__juego.cine.actual.t');
  console.log(`1) a ${fps} fps: ${muestras.length} medidas en ${new Set(muestras.map(m => m.n)).size} líneas; desfase máximo imagen-voz ${(peor * 1000).toFixed(0)} ms; tras 30 s reales la escena va por ${t.toFixed(1)} s`);
  if (!muestras.length || peor > 0.25 || Math.abs(t - 30) > 3) { fallos++; console.log('   FALLA (se admite hasta 250 ms de desfase y 3 s de diferencia con el reloj)'); }
  await js('window.__freno = false; 0');
  // 2) Volumen a media frase.
  // Se va al principio de la línea más larga de la escena, para que dé tiempo a los tres cambios.
  await js(`(() => { const c = __juego.cine, l = [...c.actual.linea.lineas].sort((a, b) => b.dur - a.dur)[0]; c.buscar(l.t + 0.05); })(); 0`);
  let v0 = null; for (let i = 0; i < 40 && v0 === null; i++) { await espera(150); v0 = await js(`(() => { const v = __juego.cine.actual.voz; return v && !v.paused ? v.volume : null; })()`); }
  const antes = await js('JSON.stringify(__sonido.ajustes.volumen)');
  await js(`__sonido.volumen('voces', 0.3); 0`); await espera(150);
  const v1 = await js('__juego.cine.actual.voz?.volume');
  await js(`__sonido.silenciar('voces', true); 0`); await espera(150);
  const v2 = await js('__juego.cine.actual.voz?.volume');
  await js(`__sonido.silenciar('voces', false); __sonido.volumen('voces', ${JSON.parse(antes).voces ?? 1}); 0`); await espera(150);
  const v3 = await js('__juego.cine.actual.voz?.volume');
  console.log(`2) volumen de la voz a media frase: ${v0} → ${v1} al bajar voces a 0,3 → ${v2} al silenciar → ${v3} al volver`);
  if (!(v0 > v1 && v1 > 0 && v2 === 0 && v3 === v0)) { fallos++; console.log('   FALLA'); }
  console.log(`errores de consola: ${errores.length}${errores.length ? ' · ' + errores.join(' | ') : ''}`);
  if (errores.length) fallos++;
  ws.close();
} finally { chrome.kill(); }
process.exit(fallos ? 1 : 0);
