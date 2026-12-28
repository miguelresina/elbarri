// Mide todos los sonidos sintetizados y exporta muestras WAV.
// Uso (desde prototipo/):  node audio/medir.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { BANCO, BUCLES } from '../js/sonido/banco.js';
import { SR, azar } from '../js/sonido/sintesis.js';

const dB = v => (20 * Math.log10(v || 1e-9)).toFixed(1);
const cache = {}, ms = {};
const gen = n => { if (!cache[n]) { const t = performance.now(); cache[n] = BANCO[n](); ms[n] = performance.now() - t; } return cache[n]; };
let fallos = 0, total = 0, bytes = 0, tiempo = 0;
const filas = [];
for (const n in BANCO) {
  const x = gen(n);
  let pico = 0, suma = 0, saltoMax = 0;
  const saltos = [];
  for (let i = 0; i < x.length; i++) {
    const v = x[i];
    if (!Number.isFinite(v)) { pico = Infinity; break; }
    pico = Math.max(pico, Math.abs(v)); suma += v * v;
    if (i) saltos.push(Math.abs(v - x[i - 1]));
  }
  const rms = Math.sqrt(suma / x.length);
  const problemas = [];
  if (rms < 0.005) problemas.push('SILENCIO');
  if (!(pico < 0.99)) problemas.push('SATURA');
  let costura = '';
  if (BUCLES.has(n)) {
    saltos.sort((a, b) => a - b);
    const p999 = saltos[Math.floor(saltos.length * 0.999)];
    const s = Math.abs(x[0] - x[x.length - 1]);
    costura = `salto ${s.toFixed(4)} / p99.9 ${p999.toFixed(4)}`;
    if (s > p999 * 1.2 + 0.002) problemas.push('CLIC');
  } else if (Math.abs(x[x.length - 1]) > 0.02) problemas.push('CORTE AL FINAL');
  if (problemas.length) fallos++;
  total++; bytes += x.length * 4; tiempo += ms[n];
  filas.push(`${n.padEnd(22)} ${(x.length / SR).toFixed(2).padStart(6)} s  pico ${dB(pico).padStart(6)} dB  rms ${dB(rms).padStart(6)} dB  ${costura.padEnd(30)} ${ms[n].toFixed(0).padStart(4)} ms ${problemas.join(' ')}`);
}
console.log(filas.join('\n'));
console.log(`\n${total} sonidos, ${fallos} con problemas, ${(bytes / 1e6).toFixed(1)} MB en memoria si se generan todos, ${tiempo.toFixed(0)} ms de generación`);

// ── Muestras para escuchar ──
function wav(nombre, x) {
  let pico = 0; for (const v of x) pico = Math.max(pico, Math.abs(v));
  const k = 0.89 / (pico || 1), b = Buffer.alloc(44 + x.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24);
  b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(x.length * 2, 40);
  for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.round(x[i] * k * 32767), 44 + i * 2);
  writeFileSync(new URL('muestras/' + nombre, import.meta.url), b);
}
const lienzo = s => new Float32Array(Math.round(s * SR));
const pon = (d, n, t, g = 1) => { const x = gen(n), i0 = Math.round(t * SR); for (let i = 0; i < x.length && i0 + i < d.length; i++) d[i0 + i] += x[i] * g; };
/** Bucle leído a velocidad variable (como hace playbackRate). */
function motorAcelerando(d, n, t0, dur) {
  const x = gen(n); let f = 0;
  for (let i = 0; i < dur * SR; i++) {
    const t = i / SR, r = t < 1 ? 0.7 : t < dur - 2 ? 0.7 + 1.4 * (((t - 1) / ((dur - 3) / 3)) % 1 * 0.75 + Math.floor((t - 1) / ((dur - 3) / 3)) * 0.12) : Math.max(0.7, 2 - (t - dur + 2));
    f = (f + r) % x.length;
    d[Math.round(t0 * SR) + i] += x[f | 0] * Math.min(1, i / 500, (dur * SR - i) / 2000) * (0.6 + 0.2 * r);
  }
}
mkdirSync(new URL('muestras/', import.meta.url), { recursive: true });
let d = lienzo(24);
motorAcelerando(d, 'motor.ciclomotor', 0, 8); motorAcelerando(d, 'motor.tractor', 8, 8); motorAcelerando(d, 'motor.utilitario', 16, 8);
wav('1-motores-ciclomotor-tractor-utilitario.wav', d);
d = lienzo(10); pon(d, 'campana', 0); pon(d, 'campana', 1.6); pon(d, 'campana', 3.2); pon(d, 'ui.megafono', 7.5);
wav('2-campanas-y-aviso-municipal.wav', d);
d = lienzo(10); ['adoquin', 'asfalto', 'tierra', 'hierba'].forEach((s, k) => { for (let i = 0; i < 4; i++) pon(d, `paso.${s}.${i % 3}`, k * 2.4 + i * 0.45); });
wav('3-pasos-adoquin-asfalto-tierra-hierba.wav', d);
d = lienzo(13); pon(d, 'silbido', 0); pon(d, 'bolillos', 1.6); pon(d, 'espray', 3.6); pon(d, 'traca', 5.4); pon(d, 'choque.2', 10); pon(d, 'claxon.ciclomotor', 11.8);
wav('4-silbido-bolillos-espray-traca-choque-claxon.wav', d);
d = lienzo(16);
for (const [n, g] of [['amb.aire', 0.5], ['amb.murmullo', 0.55], ['amb.trafico', 0.08]]) { const x = gen(n); for (let i = 0; i < d.length; i++) d[i] += x[i % x.length] * g; }
const r = azar(5);
for (let t = 0.5; t < 14; t += 1.5 + r()) pon(d, 'suceso.golondrina', t, 0.4 + r() * 0.3);
pon(d, 'suceso.persiana', 4, 0.6); pon(d, 'campana', 9, 0.3);
wav('5-ambiente-casco-manana.wav', d);
wav('6-radio-boombap.wav', gen('pista.boombap.0'));
wav('7-radio-rumba.wav', gen('pista.rumba.0'));
d = lienzo(30); pon(d, 'pista.pasodoble.0', 0); d.fill(0, 14 * SR); pon(d, 'pista.maquina.0', 14.5);
wav('8-pasodoble-y-electronica.wav', d);
