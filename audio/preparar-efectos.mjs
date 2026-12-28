// Convierte efectos descargados (<nombre del banco>.mp3) en audio/efectos/*.wav y manifest.json.
// Uso (desde prototipo/): node audio/preparar-efectos.mjs <carpeta-de-origen>
import { execFileSync } from 'node:child_process';
import { readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { BANCO, BUCLES } from '../js/sonido/banco.js';
const SR = 32000, origen = process.argv[2], destino = new URL('./efectos/', import.meta.url);
mkdirSync(destino, { recursive: true });
const rms = x => { // solo la parte que suena
  let p = 0; for (const v of x) p = Math.max(p, Math.abs(v));
  let s = 0, n = 0; for (const v of x) if (Math.abs(v) > p * 0.03) { s += v * v; n++; }
  return n ? Math.sqrt(s / n) : 0;
};
const manifest = {}; const avisos = [];
for (const f of readdirSync(origen).filter(f => f.endsWith('.mp3')).sort()) {
  const nombre = f.slice(0, -4);
  if (!BANCO[nombre]) { avisos.push('sin nombre en el banco: ' + nombre); continue; }
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', `${origen}/${f}`, '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1 << 28 });
  let x = Float32Array.from(new Float32Array(raw.buffer, raw.byteOffset, raw.length / 4));
  let pico = 0; for (const v of x) pico = Math.max(pico, Math.abs(v));
  if (pico < 0.003) { avisos.push('casi mudo, se queda el sintético: ' + nombre); continue; }
  if (BUCLES.has(nombre)) { // funde la cola sobre el principio para que empalme
    const n = Math.round(SR * 0.05), y = x.slice(0, x.length - n);
    for (let i = 0; i < n; i++) { const t = i / n; y[i] = y[i] * Math.sin(t * Math.PI / 2) + x[x.length - n + i] * Math.cos(t * Math.PI / 2); }
    x = y;
  } else { // recorta silencio de los extremos
    let a = 0, b = x.length - 1;
    while (a < b && Math.abs(x[a]) < pico * 0.04) a++;
    while (b > a && Math.abs(x[b]) < pico * 0.01) b--;
    x = x.slice(Math.max(0, a - 32), b + 1);
    const n = Math.min(Math.round(SR * 0.02), x.length >> 2);
    for (let i = 0; i < n; i++) x[x.length - 1 - i] *= i / n;
  }
  // Mismo volumen que el sintético al que sustituye, sin pasar de -1 dB.
  let p2 = 0; for (const v of x) p2 = Math.max(p2, Math.abs(v));
  const g = Math.min(rms(BANCO[nombre]()) / rms(x), 0.89 / p2);
  const wav = Buffer.alloc(44 + x.length * 2);
  wav.write('RIFF', 0); wav.writeUInt32LE(36 + x.length * 2, 4); wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22); wav.writeUInt32LE(SR, 24);
  wav.writeUInt32LE(SR * 2, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(x.length * 2, 40);
  x.forEach((v, i) => wav.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v * g)) * 32767), 44 + i * 2));
  writeFileSync(new URL(nombre + '.wav', destino), wav);
  manifest[nombre] = nombre + '.wav';
  console.log(nombre.padEnd(22), (x.length / SR).toFixed(2), 's  ganancia', g.toFixed(2));
}
writeFileSync(new URL('manifest.json', destino), JSON.stringify(manifest, null, 1));
console.log(Object.keys(manifest).length, 'efectos;', avisos.join(' | '));
