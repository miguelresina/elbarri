// Reproduce las diez cinemáticas (y cada final) a velocidad real, de principio a fin, en Chrome sin interfaz a
// 844×390, y apunta fotogramas por segundo y errores de consola. Tarda unos 18 minutos.
//   node js/cine/herramientas/velocidad-real.mjs [url]     (por defecto http://127.0.0.1:8000, con el servidor arrancado)
import { spawn } from 'node:child_process'; import { mkdtempSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const puerto = 9700 + Math.floor(Math.random() * 90), perfil = mkdtempSync(join(tmpdir(), 'real-'));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${puerto}`, `--user-data-dir=${perfil}`, '--no-first-run', '--autoplay-policy=no-user-gesture-required', '--window-size=844,390', 'about:blank'], { stdio: 'ignore' });
const espera = ms => new Promise(r => setTimeout(r, ms));
try {
  let pagina; for (let i = 0; i < 100 && !pagina; i++) { await espera(100); pagina = await fetch(`http://127.0.0.1:${puerto}/json/list`).then(r => r.json()).then(l => l.find(t => t.type === 'page')).catch(() => null); }
  const ws = new WebSocket(pagina.webSocketDebuggerUrl); await new Promise(r => (ws.onopen = r));
  let n = 0; const pend = new Map(), errores = [];
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) return pend.get(m.id)?.(m);
    if (m.method === 'Runtime.exceptionThrown') errores.push('EXC ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).slice(0, 300));
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errores.push('error ' + m.params.args.map(a => a.value ?? a.description).join(' ').slice(0, 300)); };
  const cdp = (method, params = {}) => new Promise(r => { pend.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); });
  const js = async expr => { const r = await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); return r.result.exceptionDetails ? 'EXC ' + r.result.exceptionDetails.exception?.description : r.result.result?.value; };
  await cdp('Runtime.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 844, height: 390, deviceScaleFactor: 1, mobile: false });
  await cdp('Page.navigate', { url: (process.argv[2] || 'http://127.0.0.1:8000') + '/?misiones=0' });
  for (let i = 0; i < 150; i++) { await espera(200); if (await js(`!!(window.__juego?.cine && !document.getElementById('b-jugar').disabled)`) === true) break; }
  await js(`document.getElementById('b-jugar').click(); 0`); await espera(1500);
  const casos = [['inicio', {}], ['c02-el-favor', {}], ['i10-carretillada', {}], ['ii8-la-libreta', {}], ['ii9-chivatazo', {}], ['ii10-hermanos', {}], ['iii6-tieso', {}], ['iii7-el-micro-dorado', {}],
    ['iii9-el-juicio', { sentencia: 'absolucion' }], ['iii9-el-juicio', { sentencia: 'condena' }], ['finales', { final: 'triunfar', remate: 'nave' }], ['finales', { final: 'reinar', remate: 'silbido' }], ['finales', { final: 'quemarlo-todo', remate: 'pelaos' }], ['finales', { final: 'triunfar', remate: 'clan' }]];
  for (const [id, v] of casos) {
    const antes = errores.length, t0 = Date.now();
    await js(`window.__voz = 0; window.__lin = 0; window.__oyeVoz ||= (addEventListener('cine:voz', () => window.__voz++), addEventListener('cine:linea', () => window.__lin++), 1); 0`);
    await js(`window.__r = null; window.__f = 0; (function cuenta() { window.__f++; if (!window.__r) requestAnimationFrame(cuenta); })(); __juego.cine.reproducir(${JSON.stringify(id)}, { modo: 'galeria', variantes: ${JSON.stringify(v)} }).then(r => window.__r = r || 'nada', e => window.__r = 'ERROR ' + e.message); 0`);
    let r = null; for (let i = 0; i < 700 && !r; i++) { await espera(250); r = await js('window.__r'); }
    const s = (Date.now() - t0) / 1000, f = await js('window.__f');
    console.log(`${id} ${JSON.stringify(v)}: ${typeof r === 'object' ? (r.saltada ? 'SALTADA' : 'entera') : r} en ${s.toFixed(1)} s reales, ${Math.round(f / s)} fps, voces ${await js('window.__voz')}/${await js('window.__lin')} líneas, errores de consola: ${errores.length - antes}`);
    for (const e of errores.slice(antes)) console.log('   ' + e);
  }
  ws.close();
} finally { chrome.kill(); }
