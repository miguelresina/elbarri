// Atlas procedural (canvas 2D) en una textura por capas, y el material único que lo usa.
import * as THREE from '../vendor/three.module.js';
import { azar } from './geo.js';
import { banda, inyectarFundido, ESCALA_COLOR } from './carga/fundido.js';

export const T = 256; // px por capa
export const COLORES_CASCO = ['#dccba8', '#d9a85b', '#c27a58', '#e6e0d2', '#d9b0a2', '#cfae7e'];
const CARPINTERIA = ['#6b4a30', '#4d6b4a', '#7a5238', '#54704f', '#5e3d2c', '#3f5f52'];

/** ?graficos=0 deja el dibujado de antes de la mejora gráfica (también la pintura de cristales y forja de aquí). */
export const MEJORAS = typeof location === 'undefined' || new URLSearchParams(location.search).get('graficos') !== '0';
/**
 * Segunda tanda de fachadas (cristales con interior, forja con volutas, contraventanas entreabiertas, jardineras y
 * toldos): escrita pero sin revisar en captura; apagada por defecto hasta después de publicar. ?fachadas=1 la enseña.
 */
export const FACHADAS = MEJORAS && typeof location !== 'undefined' && new URLSearchParams(location.search).get('fachadas') === '1';
export const CAPA = {};
const pintores = [];
function capa(nombre, pintar) { CAPA[nombre] = pintores.length; pintores.push(pintar); }

// ---------- utilidades de dibujo (origen arriba a la izquierda) ----------
const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
function mezcla(hex, hacia, t) {
  const a = parseInt(hex.slice(1), 16), b = parseInt(hacia.slice(1), 16);
  const c = i => Math.round(((a >> i) & 255) * (1 - t) + ((b >> i) & 255) * t);
  return '#' + ((1 << 24) | (c(16) << 16) | (c(8) << 8) | c(0)).toString(16).slice(1);
}
const oscuro = (c, t) => mezcla(c, '#1d1410', t);
const claro = (c, t) => mezcla(c, '#fffaf0', t);

function grano(g, rnd, n, amp = 0.07) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = rnd() > 0.5 ? `rgba(255,250,235,${amp * rnd()})` : `rgba(40,25,15,${amp * rnd()})`;
    const s = 1 + rnd() * 3;
    g.fillRect(rnd() * T, rnd() * T, s, s);
  }
}
function mancha(g, rnd, x, y, r, color) {
  g.fillStyle = color;
  g.beginPath();
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2, d = r * (0.5 + rnd() * 0.7);
    g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7);
  }
  g.fill();
}
/** Revoco envejecido: chorretones, desconchones con ladrillo a la vista. */
function revoco(g, rnd, color, viejo = true) {
  R(g, 0, 0, T, T, color);
  for (let i = 0; i < 26; i++) mancha(g, rnd, rnd() * T, rnd() * T, 12 + rnd() * 30, rnd() > 0.5 ? 'rgba(255,245,225,0.07)' : 'rgba(90,60,35,0.06)');
  grano(g, rnd, 900, 0.09);
  if (!viejo) return;
  for (let i = 0; i < 2; i++) {
    const x = 20 + rnd() * (T - 40), y = 20 + rnd() * (T - 40);
    mancha(g, rnd, x, y, 8 + rnd() * 12, 'rgba(150,95,65,0.55)');
    for (let k = -2; k < 3; k++) R(g, x - 10 + (k % 2) * 4, y + k * 4, 18, 1, 'rgba(230,200,170,0.5)');
  }
  for (let i = 0; i < 7; i++) R(g, rnd() * T, 0, 2 + rnd() * 4, 20 + rnd() * 80, 'rgba(70,50,35,0.06)');
}
function sillares(g, rnd, x, y, w, h, color, fila = 22, ancho = 46) {
  R(g, x, y, w, h, oscuro(color, 0.28));
  for (let j = 0, fy = y; fy < y + h; j++, fy += fila)
    for (let fx = x - (j % 2) * ancho / 2; fx < x + w;) {
      const a = ancho * (0.7 + rnd() * 0.6);
      const x0 = Math.max(x, fx + 1), x1 = Math.min(x + w, fx + a - 1);
      if (x1 > x0) R(g, x0, fy + 1, x1 - x0, Math.min(fila - 2, y + h - fy - 1), mezcla(color, rnd() > 0.5 ? '#ffffff' : '#6b5a45', rnd() * 0.16));
      fx += a;
    }
}
function ladrillos(g, rnd, x, y, w, h, color) {
  R(g, x, y, w, h, '#c9b8a2');
  for (let j = 0, fy = y; fy < y + h; j++, fy += 8)
    for (let fx = x - (j % 2) * 10; fx < x + w; fx += 20) {
      const x0 = Math.max(x, fx + 1), x1 = Math.min(x + w, fx + 19);
      if (x1 > x0) R(g, x0, fy + 1, x1 - x0, 6, mezcla(color, rnd() > 0.5 ? '#e0a080' : '#4a2a1c', rnd() * 0.25));
    }
}
/** Oclusión falsa: base de la fachada oscurecida. */
function ao(g, alto = 60, fuerza = 0.42) {
  const gr = g.createLinearGradient(0, T - alto, 0, T);
  gr.addColorStop(0, 'rgba(30,20,12,0)'); gr.addColorStop(1, `rgba(30,20,12,${fuerza})`);
  R(g, 0, T - alto, T, alto, gr);
}
function sombraAlero(g, alto = 26) {
  const gr = g.createLinearGradient(0, 0, 0, alto);
  gr.addColorStop(0, 'rgba(30,18,8,0.4)'); gr.addColorStop(1, 'rgba(30,18,8,0)');
  R(g, 0, 0, T, alto, gr);
}
function zocalo(g, rnd, color = '#a89a84', y = 214) {
  sillares(g, rnd, 0, y, T, T - y, color, 21, 52);
  R(g, 0, y - 3, T, 4, claro(color, 0.3));
}
function arco(g, x, y, w, h, color) { // hueco con arco de medio punto rebajado
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x, y + h); g.lineTo(x, y + w * 0.4);
  g.quadraticCurveTo(x, y, x + w / 2, y);
  g.quadraticCurveTo(x + w, y, x + w, y + w * 0.4);
  g.lineTo(x + w, y + h); g.fill();
}
function ojiva(g, x, y, w, h, color) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x, y + h); g.lineTo(x, y + w * 0.7);
  g.quadraticCurveTo(x, y + w * 0.15, x + w / 2, y);
  g.quadraticCurveTo(x + w, y + w * 0.15, x + w, y + w * 0.7);
  g.lineTo(x + w, y + h); g.fill();
}
function cristal(g, x, y, w, h) {
  const gr = g.createLinearGradient(x, y, x + w, y + h);
  if (!FACHADAS) {
    gr.addColorStop(0, '#46586a'); gr.addColorStop(0.45, '#25303a'); gr.addColorStop(0.55, '#5d7384'); gr.addColorStop(1, '#1d252d');
    R(g, x, y, w, h, gr);
    return;
  }
  // Cristal con interior: fondo más hondo, cortinas recogidas a los lados, sombra del dintel y un travesaño
  // (propuesta de Codex, 28-12; solo pintura, no añade caras).
  gr.addColorStop(0, '#597987'); gr.addColorStop(0.58, '#314450'); gr.addColorStop(1, '#192433');
  R(g, x, y, w, h, gr);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  for (const d of [0, 1]) {
    g.fillStyle = 'rgba(244,221,177,.35)';
    g.beginPath(); g.moveTo(x + d * w, y); g.lineTo(x + (d ? 0.68 : 0.32) * w, y);
    g.quadraticCurveTo(x + (d ? 0.94 : 0.06) * w, y + h * 0.54, x + (d ? 0.79 : 0.21) * w, y + h);
    g.lineTo(x + w * d, y + h); g.fill();
  }
  R(g, x, y, w, 0.083 * h, 'rgba(15,22,32,.48)');
  R(g, x, y + h * 0.68, w, h * 0.025, 'rgba(219,201,155,.45)');
  g.restore();
}
/** Persiana enrollable de lamas, bajada hasta la fracción f. */
function persiana(g, x, y, w, h, color, f) {
  R(g, x, y, w, h * f, color);
  for (let k = y + 3; k < y + h * f; k += 6) { R(g, x, k, w, 2, oscuro(color, 0.4)); R(g, x, k + 2, w, 1, claro(color, 0.25)); }
  R(g, x - 2, y - 6, w + 4, 8, oscuro(color, 0.25));
}
function contraventana(g, x, y, w, h, color) {
  R(g, x, y, w, h, color);
  R(g, x, y, w, 2, claro(color, 0.3));
  for (let k = y + 7; k < y + h - 5; k += 7) R(g, x + 3, k, w - 6, 3, oscuro(color, 0.35));
}
function reja(g, x, y, w, h, c = '#2f2b28') {
  for (let k = x; k <= x + w; k += 11) R(g, k, y, 3, h, c);
  R(g, x, y + h * 0.25, w, 3, c); R(g, x, y + h * 0.75, w, 3, c);
}
function marco(g, x, y, w, h, color, b = 7) {
  R(g, x - b, y - b, w + 2 * b, h + b, color);
  R(g, x - b - 4, y - b - 5, w + 2 * b + 8, 6, claro(color, 0.3));
  R(g, x - b, y - b + 1, w + 2 * b, 2, 'rgba(0,0,0,0.25)');
}
function numero(g, rnd, x, y) {
  R(g, x, y, 22, 15, '#f4efe2');
  g.fillStyle = '#23304f'; g.font = 'bold 12px sans-serif'; g.textAlign = 'center';
  g.fillText(String(1 + Math.floor(rnd() * 70)), x + 11, y + 12);
}
const bajante = g => { R(g, 6, 0, 9, T, '#6e6a64'); R(g, 8, 0, 3, T, '#918c84'); for (let y = 20; y < T; y += 70) R(g, 4, y, 13, 5, '#4d4a46'); };

// ---------- casco antiguo ----------
COLORES_CASCO.forEach((col, i) => {
  const carp = CARPINTERIA[i], piedra = '#b9aa90';
  capa('c' + i + '_puerta', (g, rnd) => {
    revoco(g, rnd, col); zocalo(g, rnd);
    arco(g, 58, 36, 140, 220, piedra);
    for (let y = 100; y < 250; y += 30) { R(g, 58, y, 20, 2, '#857762'); R(g, 178, y, 20, 2, '#857762'); }
    arco(g, 76, 56, 104, 200, '#4a2f1e');
    for (let x = 82; x < 176; x += 15) R(g, x, 90, 2, 166, '#2e1c11');
    R(g, 127, 60, 3, 196, '#1f130b'); R(g, 76, 104, 104, 4, '#2e1c11');
    R(g, 112, 170, 8, 8, '#c9a85a'); R(g, 138, 170, 8, 8, '#c9a85a');
    numero(g, rnd, 24, 82); sombraAlero(g, 14); ao(g);
  });
  capa('c' + i + '_comercio', (g, rnd) => {
    revoco(g, rnd, col); zocalo(g, rnd, '#9d9080', 232);
    R(g, 22, 62, 212, 194, oscuro(col, 0.45));
    R(g, 30, 96, 196, 160, '#8d9194');
    for (let y = 102; y < 250; y += 9) { R(g, 30, y, 196, 2, '#5f6366'); R(g, 30, y + 2, 196, 1, '#b9bdc0'); }
    const rot = ['#7a2b2b', '#2f4d6b', '#3f5b39', '#7a5a22', '#4b3551', '#2b5a5a'][i];
    R(g, 30, 62, 196, 34, rot); R(g, 30, 62, 196, 3, claro(rot, 0.35));
    g.fillStyle = '#f3e8cc'; g.font = 'bold 22px Georgia, serif'; g.textAlign = 'center';
    g.fillText(['FORN LA PUNTA', 'BAR EL GAROT', 'QUEVIURES PEP', 'MERCERIA NURI', 'ESTANC 7', 'CAL BADALOT'][i], 128, 87);
    ao(g, 40, 0.35);
  });
  capa('c' + i + '_reja', (g, rnd) => {
    revoco(g, rnd, col); zocalo(g, rnd);
    marco(g, 74, 80, 108, 100, claro(piedra, 0.15), 9);
    cristal(g, 74, 80, 108, 100); R(g, 126, 80, 4, 100, carp);
    reja(g, 74, 80, 108, 100);
    R(g, 62, 180, 132, 10, claro(piedra, 0.25)); R(g, 62, 190, 132, 4, 'rgba(0,0,0,0.3)');
    sombraAlero(g, 14); ao(g);
  });
  capa('c' + i + '_balcon', (g, rnd) => {
    revoco(g, rnd, col);
    marco(g, 76, 44, 104, 196, claro(col, 0.4), 8);
    cristal(g, 76, 44, 104, 196);
    R(g, 126, 44, 4, 196, '#e9e2d0'); R(g, 76, 130, 104, 4, '#e9e2d0'); R(g, 76, 188, 104, 52, carp);
    if (i % 2) { contraventana(g, 46, 44, 28, 196, carp); contraventana(g, 182, 44, 28, 196, carp); }
    persiana(g, 76, 46, 104, 196, i % 2 ? claro(carp, 0.12) : carp, 0.2 + rnd() * 0.45);
    R(g, 30, 238, 196, 12, claro(piedra, 0.2)); R(g, 30, 250, 196, 6, 'rgba(0,0,0,0.35)');
    sombraAlero(g, 18);
  });
  capa('c' + i + '_ventana', (g, rnd) => {
    revoco(g, rnd, col);
    marco(g, 86, 70, 84, 116, claro(col, 0.45), 8);
    cristal(g, 86, 70, 84, 116);
    R(g, 126, 70, 4, 116, '#e9e2d0'); R(g, 86, 112, 84, 3, '#e9e2d0');
    if (i % 3 === 0) persiana(g, 86, 70, 84, 116, carp, 0.3 + rnd() * 0.5);
    else { contraventana(g, 48, 68, 36, 120, carp); contraventana(g, 172, 68, 36, 120, carp); }
    R(g, 74, 186, 108, 10, claro(piedra, 0.25)); R(g, 78, 196, 100, 5, 'rgba(0,0,0,0.25)');
    R(g, 84, 201, 3, 40, 'rgba(60,45,30,0.14)'); R(g, 168, 201, 4, 52, 'rgba(60,45,30,0.14)');
    sombraAlero(g, 18);
  });
  capa('c' + i + '_liso', (g, rnd) => {
    revoco(g, rnd, col);
    if (i % 2 === 0) bajante(g);
    sombraAlero(g, 14);
  });
});

// ---------- ensanche (0 ladrillo, 1 enfoscado, 2 enfoscado claro) ----------
[['#b06a4c', true, '#5d7a52'], ['#e2c79a', false, '#6b4a30'], ['#eae4d8', false, '#56708a']].forEach(([col, lad, toldo], i) => {
  const fondo = (g, rnd) => { if (lad) ladrillos(g, rnd, 0, 0, T, T, col); else { R(g, 0, 0, T, T, col); grano(g, rnd, 700, 0.08); } };
  capa('e' + i + '_bajo', (g, rnd) => {
    fondo(g, rnd); zocalo(g, rnd, '#8f8a82', 206);
    R(g, 24, 70, 92, 186, '#3b3f45'); cristal(g, 32, 80, 34, 160); cristal(g, 74, 80, 34, 160); R(g, 64, 160, 6, 24, '#cfd3d6');
    R(g, 134, 86, 100, 112, '#d8d5cd'); persiana(g, 142, 94, 84, 96, '#8d8f91', 0.75); reja(g, 142, 150, 84, 40);
    R(g, 14, 52, 112, 14, '#d8d5cd'); ao(g, 50, 0.38);
  });
  capa('e' + i + '_piso', (g, rnd) => {
    fondo(g, rnd);
    R(g, 0, 244, T, 12, '#d8d3c6');
    R(g, 40, 56, 176, 190, '#e8e4da'); cristal(g, 48, 64, 160, 182);
    R(g, 126, 64, 5, 182, '#e8e4da');
    persiana(g, 48, 64, 78, 182, '#c9c3b4', 0.15 + rnd() * 0.5);
    persiana(g, 131, 64, 77, 182, '#c9c3b4', 0.15 + rnd() * 0.5);
  });
  capa('e' + i + '_toldo', (g, rnd) => {
    fondo(g, rnd);
    R(g, 0, 244, T, 12, '#d8d3c6');
    marco(g, 66, 72, 124, 128, '#e8e4da', 7); cristal(g, 66, 72, 124, 128); R(g, 126, 72, 4, 128, '#e8e4da');
    R(g, 56, 56, 144, 44, toldo); for (let x = 56; x < 200; x += 24) R(g, x, 56, 12, 44, claro(toldo, 0.45));
    for (let x = 56; x < 200; x += 18) { g.fillStyle = toldo; g.beginPath(); g.arc(x + 9, 100, 9, 0, Math.PI); g.fill(); }
    R(g, 56, 108, 144, 6, 'rgba(0,0,0,0.2)');
  });
  capa('e' + i + '_liso', (g, rnd) => { fondo(g, rnd); sombraAlero(g, 14); });
});

// ---------- adosadas ----------
capa('a_bajo', (g, rnd) => {
  R(g, 0, 0, T, T, '#ead9b8'); grano(g, rnd, 700, 0.07);
  ladrillos(g, rnd, 0, 196, T, 60, '#a8654a');
  R(g, 20, 108, 128, 148, '#d9d6ce'); for (let y = 116; y < 256; y += 16) R(g, 20, y, 128, 3, '#a9a69e');
  R(g, 172, 96, 60, 160, '#6b4a30'); R(g, 182, 108, 40, 50, '#caa97c'); R(g, 214, 180, 8, 8, '#e0c060');
  R(g, 160, 80, 84, 12, '#9c5b43'); ao(g, 40, 0.32);
});
capa('a_piso', (g, rnd) => {
  R(g, 0, 0, T, T, '#ead9b8'); grano(g, rnd, 700, 0.07);
  marco(g, 66, 66, 124, 120, '#a8654a', 8); cristal(g, 66, 66, 124, 120); R(g, 126, 66, 4, 120, '#f0ece2');
  persiana(g, 66, 66, 124, 120, '#7a5238', 0.25 + rnd() * 0.4);
  R(g, 56, 188, 144, 10, '#a8654a'); sombraAlero(g, 18);
});
capa('a_liso', (g, rnd) => { R(g, 0, 0, T, T, '#e3d1ae'); grano(g, rnd, 800, 0.08); sombraAlero(g, 14); });

// ---------- naves ----------
const chapa = (g, rnd, col) => {
  R(g, 0, 0, T, T, col);
  for (let x = 0; x < T; x += 16) { R(g, x, 0, 6, T, claro(col, 0.18)); R(g, x + 9, 0, 3, T, oscuro(col, 0.22)); }
  for (let i = 0; i < 12; i++) R(g, rnd() * T, rnd() * T, 3, 20 + rnd() * 60, 'rgba(130,70,30,0.12)');
};
capa('n_muro', (g, rnd) => { chapa(g, rnd, '#b4b8b6'); R(g, 0, 190, T, 66, '#9c978c'); ao(g, 50); });
capa('n_alto', (g, rnd) => { chapa(g, rnd, '#b4b8b6'); R(g, 40, 90, 176, 46, '#d8d8d2'); cristal(g, 46, 96, 164, 34); for (let x = 46; x < 210; x += 33) R(g, x, 96, 3, 34, '#d8d8d2'); });
capa('n_porton', (g, rnd) => {
  chapa(g, rnd, '#b4b8b6'); R(g, 24, 40, 208, 216, '#4c5358'); R(g, 32, 50, 192, 206, '#6d767d');
  for (let y = 60; y < 256; y += 20) R(g, 32, y, 192, 4, '#525a60');
  for (let x = 24; x < 232; x += 26) { R(g, x, 34, 13, 8, '#e0b52c'); } ao(g, 40);
});
['TALLERS PUIGMOLTÓ|#1f4f7a', 'VIDRES DEL FOIX|#8a2f22', 'LOGÍSTICA BADALOT|#2f6b45'].forEach((t, i) => {
  const [texto, col] = t.split('|');
  capa('n_rotulo' + i, (g, rnd) => {
    chapa(g, rnd, '#b4b8b6'); R(g, 6, 80, 244, 90, col); R(g, 10, 84, 236, 82, claro(col, 0.08));
    g.fillStyle = '#f6f2e6'; g.textAlign = 'center'; g.font = 'bold 30px Arial, sans-serif';
    const [a, ...b] = texto.split(' ');
    g.fillText(a, 128, 118); g.fillText(b.join(' '), 128, 152);
  });
});

// ---------- cubiertas ----------
function teja(g, rnd, base, verde = false) {
  R(g, 0, 0, T, T, oscuro(base, 0.35));
  for (let x = 0; x < T; x += 32) {
    for (let y = 0; y < T; y += 32) {
      const c = mezcla(base, rnd() > 0.55 ? (verde ? '#a8d0a0' : '#e0b080') : '#3a2018', rnd() * 0.3);
      R(g, x + 3, y, 22, 30, c);
      R(g, x + 9, y, 7, 30, claro(c, 0.18));
      R(g, x + 3, y + 28, 22, 4, oscuro(c, 0.4));
    }
  }
  if (!verde) for (let i = 0; i < 18; i++) mancha(g, rnd, rnd() * T, rnd() * T, 5 + rnd() * 9, 'rgba(120,125,80,0.28)');
}
capa('teja', (g, rnd) => teja(g, rnd, '#b0603f'));
capa('teja2', (g, rnd) => teja(g, rnd, '#9c5b43'));
capa('teja_verde', (g, rnd) => teja(g, rnd, '#4f7f63', true));
capa('chapa', (g, rnd) => chapa(g, rnd, '#8f9498'));
capa('azotea', (g, rnd) => {
  R(g, 0, 0, T, T, '#b08068');
  for (let y = 0; y < T; y += 32) for (let x = 0; x < T; x += 32) R(g, x + 1, y + 1, 30, 30, mezcla('#b7765a', rnd() > 0.5 ? '#d8b898' : '#6b4535', rnd() * 0.25));
  for (let i = 0; i < 12; i++) mancha(g, rnd, rnd() * T, rnd() * T, 14 + rnd() * 20, 'rgba(80,70,60,0.14)');
});

// ---------- suelos (baldosa repetible) ----------
capa('asfalto', (g, rnd) => {
  R(g, 0, 0, T, T, '#56575b');
  for (let i = 0; i < 5000; i++) R(g, rnd() * T, rnd() * T, 2, 2, rnd() > 0.5 ? '#6a6b6e' : '#444549');
});
capa('adoquin', (g, rnd) => {
  R(g, 0, 0, T, T, '#6f665a');
  for (let j = 0; j < 8; j++) for (let i = -1; i < 6; i++) {
    const c = mezcla('#a89c8a', rnd() > 0.5 ? '#d8ccb4' : '#6c6256', rnd() * 0.4);
    const x = i * 51.2 + (j % 2) * 25, y = j * 32;
    for (const dx of [0, T]) { R(g, x + 2 + dx, y + 2, 47, 28, c); R(g, x + 2 + dx, y + 2, 47, 3, claro(c, 0.15)); }
  }
});
capa('losa', (g, rnd) => {
  R(g, 0, 0, T, T, '#8c8272');
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) R(g, i * 64 + 2, j * 64 + 2, 61, 61, mezcla('#bdb19c', rnd() > 0.5 ? '#e0d6c0' : '#857b6a', rnd() * 0.3));
  grano(g, rnd, 900, 0.1);
});
capa('tierra', (g, rnd) => {
  R(g, 0, 0, T, T, '#b0895e');
  for (let i = 0; i < 1400; i++) R(g, rnd() * T, rnd() * T, 2 + rnd() * 3, 2 + rnd() * 2, rnd() > 0.5 ? '#c7a67a' : '#8c6a48');
});

// ---------- piedra e hitos ----------
capa('silleria', (g, rnd) => { sillares(g, rnd, 0, 0, T, T, '#c3b79e', 32, 68); for (let i = 0; i < 14; i++) mancha(g, rnd, rnd() * T, rnd() * T, 10 + rnd() * 20, 'rgba(110,95,70,0.12)'); });
capa('mamposteria', (g, rnd) => {
  R(g, 0, 0, T, T, '#6f6658');
  for (let j = 0; j < 9; j++) for (let x = -(j % 2) * 20; x < T;) {
    const a = 26 + rnd() * 34;
    mancha(g, rnd, x + a / 2, j * 30 + 15, a * 0.62, mezcla('#b0a085', rnd() > 0.5 ? '#d6c8a8' : '#776a55', rnd() * 0.5));
    x += a;
  }
});
capa('portada', (g, rnd) => { // portada barroca con columnas y hornacina (6 x 8 m)
  sillares(g, rnd, 0, 0, T, T, '#c3b79e', 24, 50);
  R(g, 22, 62, 212, 14, '#e0d5ba'); R(g, 22, 76, 212, 5, 'rgba(0,0,0,0.3)');
  for (const x of [34, 62, 180, 208]) { R(g, x, 76, 15, 168, '#e2d7bd'); R(g, x + 10, 76, 5, 168, '#a3967c'); R(g, x - 3, 76, 21, 10, '#efe6cf'); R(g, x - 3, 236, 21, 20, '#b4a68a'); }
  arco(g, 82, 86, 92, 170, '#e0d5ba'); arco(g, 90, 98, 76, 158, '#4a2c1a');
  R(g, 127, 110, 3, 146, '#1f120a'); for (let y = 130; y < 250; y += 30) { R(g, 96, y, 26, 18, '#5e3a22'); R(g, 134, y, 26, 18, '#5e3a22'); }
  arco(g, 104, 4, 48, 58, '#e0d5ba'); arco(g, 112, 12, 32, 50, '#5c5246'); R(g, 122, 26, 12, 34, '#d8cdb2'); R(g, 123, 18, 10, 10, '#d8cdb2');
  for (const x of [50, 190]) { R(g, x, 30, 14, 32, '#e0d5ba'); R(g, x + 3, 20, 8, 12, '#e0d5ba'); }
  ao(g, 40, 0.3);
});
capa('roseton', (g, rnd) => {
  sillares(g, rnd, 0, 0, T, T, '#c3b79e', 32, 68);
  const c = (r, col) => { g.fillStyle = col; g.beginPath(); g.arc(128, 128, r, 0, 7); g.fill(); };
  c(84, '#e0d5ba'); c(72, '#8f8268'); c(64, '#2c3848');
  g.strokeStyle = '#e0d5ba'; g.lineWidth = 6;
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 66, 128 + Math.sin(a) * 66); g.stroke(); }
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + 0.26; g.fillStyle = ['#a8432f', '#c9a23c', '#3f6f8f'][i % 3]; g.beginPath(); g.arc(128 + Math.cos(a) * 46, 128 + Math.sin(a) * 46, 7, 0, 7); g.fill(); }
  c(18, '#e0d5ba'); c(9, '#8a5a2c');
});
capa('arcos_piedra', (g, rnd) => { // cuerpo de campanas de piedra
  sillares(g, rnd, 0, 0, T, T, '#c3b79e', 32, 60);
  arco(g, 62, 46, 132, 186, '#e0d5ba'); arco(g, 78, 62, 100, 170, '#2b231b');
  R(g, 108, 112, 40, 34, '#5d4a2c'); arco(g, 108, 90, 40, 34, '#5d4a2c');
  R(g, 0, 0, T, 16, '#ded3b8'); R(g, 0, 232, T, 24, '#ded3b8'); R(g, 0, 16, T, 5, 'rgba(0,0,0,0.3)');
});
capa('reloj', (g, rnd) => {
  sillares(g, rnd, 0, 0, T, T, '#c3b79e', 32, 60);
  g.fillStyle = '#4a4238'; g.beginPath(); g.arc(128, 128, 90, 0, 7); g.fill();
  g.fillStyle = '#f4efe0'; g.beginPath(); g.arc(128, 128, 76, 0, 7); g.fill();
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; R(g, 124 + Math.cos(a) * 62, 124 + Math.sin(a) * 62, 8, 8, '#23201c'); }
  g.strokeStyle = '#23201c'; g.lineWidth = 9; g.beginPath(); g.moveTo(128, 68); g.lineTo(128, 128); g.lineTo(170, 150); g.stroke();
});
// Giralda: fábrica rosada, paños de rombos (sebka) y balcones geminados.
const TEJA_G = '#e2cb9c', BLANCO = '#f4ecd8';
function sebka(g, x, y, w, h) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  R(g, x, y, w, h, '#cfae7a');
  g.strokeStyle = '#f4e6c4'; g.lineWidth = 3;
  for (let k = -h; k < w + h; k += 18) {
    g.beginPath();
    for (let t = 0; t <= h; t += 9) g[t ? 'lineTo' : 'moveTo'](x + k + t * 0.5 + ((t / 9) % 2) * 3, y + t);
    g.stroke();
    g.beginPath();
    for (let t = 0; t <= h; t += 9) g[t ? 'lineTo' : 'moveTo'](x + k - t * 0.5 - ((t / 9) % 2) * 3, y + t);
    g.stroke();
  }
  g.restore();
  g.strokeStyle = BLANCO; g.lineWidth = 3; g.strokeRect(x, y, w, h);
}
function geminado(g, x, y, w, h) {
  R(g, x - 4, y - 4, w + 8, h + 8, BLANCO);
  const a = (w - 8) / 2;
  arco(g, x, y + 6, a, h - 6, '#3b2620'); arco(g, x + a + 8, y + 6, a, h - 6, '#3b2620');
  R(g, x + a + 2, y + h * 0.3, 4, h * 0.7, BLANCO);
  R(g, x - 8, y + h - 2, w + 16, 8, BLANCO);
  for (let k = x - 4; k < x + w + 6; k += 8) R(g, k, y + h - 20, 3, 18, '#efe6d4');
  R(g, x - 6, y + h - 22, w + 12, 3, '#efe6d4');
}
capa('gir_fuste', (g, rnd) => { // una cara, tramo de 6 m
  ladrillos(g, rnd, 0, 0, T, T, TEJA_G);
  sebka(g, 20, 30, 62, 206); sebka(g, 174, 30, 62, 206);
  ojiva(g, 90, 16, 76, 90, BLANCO); ojiva(g, 100, 30, 56, 76, '#cfae7a');
  geminado(g, 100, 130, 56, 96);
  ojiva(g, 116, 56, 24, 44, '#3b2620');
  R(g, 0, 244, T, 12, BLANCO);
});
capa('gir_campanas', (g, rnd) => {
  ladrillos(g, rnd, 0, 0, T, T, '#e6d2a6');
  ojiva(g, 72, 36, 112, 196, BLANCO); ojiva(g, 84, 54, 88, 178, '#3b2620');
  for (const x of [20, 196]) { ojiva(g, x - 4, 86, 48, 146, BLANCO); ojiva(g, x + 4, 100, 32, 132, '#3b2620'); }
  R(g, 112, 112, 32, 34, '#7a6030'); arco(g, 112, 94, 32, 30, '#7a6030');
  for (const x of [44, 212]) { g.fillStyle = BLANCO; g.beginPath(); g.arc(x, 52, 15, 0, 7); g.fill(); g.fillStyle = '#4f7f63'; g.beginPath(); g.arc(x, 52, 8, 0, 7); g.fill(); }
  R(g, 0, 0, T, 14, BLANCO); R(g, 0, 232, T, 24, BLANCO);
});
capa('gir_base_bajo', (g, rnd) => {
  revoco(g, rnd, '#e3d3ae', false); zocalo(g, rnd, '#a3937a', 208);
  ojiva(g, 68, 40, 120, 180, '#a8654a'); arco(g, 86, 80, 84, 140, BLANCO); arco(g, 94, 92, 68, 128, '#3b2620');
  reja(g, 94, 130, 68, 90); ao(g, 40, 0.3);
});
capa('gir_base_piso', (g, rnd) => {
  revoco(g, rnd, '#e3d3ae', false);
  R(g, 36, 40, 184, 196, '#a8654a'); geminado(g, 62, 68, 132, 150);
  R(g, 0, 240, T, 16, BLANCO); sombraAlero(g);
});
capa('gir_portal', (g, rnd) => {
  R(g, 0, 0, T, T, '#e0c690'); grano(g, rnd, 700, 0.1);
  R(g, 0, 0, T, 30, BLANCO); ojiva(g, 40, 50, 176, 206, '#c49a6a'); ojiva(g, 60, 74, 136, 182, BLANCO);
  arco(g, 70, 100, 116, 156, '#2b1c14'); reja(g, 70, 130, 116, 126, '#5c5348');
  R(g, 108, 34, 40, 44, '#b8a070'); R(g, 116, 42, 24, 24, '#8a2f22');
});
// Ajuntament y Les Voltes.
capa('ayto_bajo', (g, rnd) => {
  revoco(g, rnd, '#e8dab6', false); zocalo(g, rnd, '#a89a84', 220);
  arco(g, 44, 30, 168, 226, '#cfc0a0');
  for (let y = 100; y < 250; y += 28) { R(g, 44, y, 28, 2, '#8f8168'); R(g, 184, y, 28, 2, '#8f8168'); }
  arco(g, 70, 56, 116, 200, '#43281a'); R(g, 127, 60, 3, 196, '#1f120a'); R(g, 70, 108, 116, 4, '#2a180d');
  R(g, 108, 34, 40, 20, '#8f8168'); ao(g);
});
capa('ayto_piso', (g, rnd) => {
  revoco(g, rnd, '#e8dab6', false);
  marco(g, 78, 42, 100, 196, '#cfc0a0', 10); cristal(g, 78, 42, 100, 196); R(g, 126, 42, 4, 196, '#e9e2d0');
  persiana(g, 78, 44, 100, 196, '#6b4a30', 0.45 + rnd() * 0.25);
  R(g, 0, 240, T, 16, '#cfc0a0'); R(g, 0, 252, T, 4, 'rgba(0,0,0,0.3)'); sombraAlero(g, 18);
});
capa('voltes', (g, rnd) => { // soportales: arco de piedra y fondo en sombra
  revoco(g, rnd, '#dccba8', false);
  arco(g, 12, 16, 232, 240, '#c9bba0'); arco(g, 34, 40, 188, 216, '#33261c');
  R(g, 84, 120, 60, 136, '#1c130d'); R(g, 90, 128, 48, 128, '#5d3d28');
  R(g, 160, 130, 44, 60, '#6d7f8a'); reja(g, 160, 130, 44, 60);
  R(g, 34, 40, 188, 40, 'rgba(0,0,0,0.3)'); R(g, 34, 234, 188, 22, '#6b5a48');
  R(g, 0, 0, T, 12, '#c9bba0'); ao(g, 40, 0.3);
});
// Hospital modernista: ocre, huecos apuntados recercados de ladrillo.
['hosp_bajo', 'hosp_piso'].forEach((n, k) => capa(n, (g, rnd) => {
  revoco(g, rnd, '#e4cfa6', false);
  for (const x of [36, 156]) {
    ojiva(g, x - 12, 26, 88, 196 - k * 4, '#a8553a'); ojiva(g, x, 50, 64, 168, '#e8d8b8'); ojiva(g, x + 7, 60, 50, 154, '#27323c');
    R(g, x + 30, 80, 4, 134, '#e8d8b8'); R(g, x + 7, 130, 50, 4, '#e8d8b8');
  }
  ladrillos(g, rnd, 0, k ? 232 : 214, T, k ? 24 : 42, '#a8553a');
  for (let x = 0; x < T; x += 32) { R(g, x + 8, 6, 16, 10, '#3f7f70'); }
  if (!k) ao(g, 40, 0.35);
}));
// Torre de Bellesguard: castillo rosa.
['bell_bajo', 'bell_piso'].forEach((n, k) => capa(n, (g, rnd) => {
  revoco(g, rnd, '#cf9a8a', false);
  if (!k) zocalo(g, rnd, '#9d8f82', 196);
  ojiva(g, 76, 44, 104, 160, '#efe0d0'); ojiva(g, 90, 64, 76, 134, '#2b323c');
  R(g, 126, 76, 4, 122, '#efe0d0'); R(g, 90, 136, 76, 4, '#efe0d0'); R(g, 66, 198, 124, 10, '#efe0d0');
  if (!k) { reja(g, 90, 100, 76, 96); ao(g, 40, 0.3); } else R(g, 0, 244, T, 12, '#e8d0c0');
}));
capa('forja', g => { // barandilla (fondo transparente)
  g.clearRect(0, 0, T, T);
  if (!FACHADAS) {
    const c = '#3a3531';
    R(g, 0, 0, T, 20, c); R(g, 0, 232, T, 24, c); R(g, 0, 60, T, 9, c);
    for (let x = 4; x < T; x += 32) R(g, x, 0, 7, T, c);
    return;
  }
  // Barandilla de forja con pasamanos, barrotes y volutas (propuesta de Codex, 28-12).
  const c = '#352f2d';
  R(g, 0, 2, T, 11, c); R(g, 0, 14, T, 3, '#93755a'); R(g, 0, 234, T, 14, c);
  g.strokeStyle = c; g.lineWidth = 5;
  for (let x = 0; x < T; x += 64) {
    R(g, x, 8, 6, 231, c);
    for (const z of [65, 175]) { g.beginPath(); g.ellipse(x + 34, z, 26, 47, 0, 0, Math.PI * 2); g.stroke(); R(g, x + 30, z - 49, 7, 98, c); }
    R(g, x + 4, 115, 60, 8, c);
  }
});
capa('liso', g => R(g, 0, 0, T, T, '#ffffff'));

// ---------- piezas para las fichas de fachada (data/fachadas.json) ----------
// Van en blanco o casi: el color lo pone cada edificio con el color de vértice.
const limpiar = g => g.clearRect(0, 0, T, T);
capa('f_liso', (g, rnd) => {
  R(g, 0, 0, T, T, '#f4f2ee');
  for (let i = 0; i < 22; i++) mancha(g, rnd, rnd() * T, rnd() * T, 14 + rnd() * 30, rnd() > 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(110,90,70,0.05)');
  grano(g, rnd, 900, 0.08);
});
capa('f_viejo', (g, rnd) => {
  R(g, 0, 0, T, T, '#efece6');
  for (let i = 0; i < 16; i++) mancha(g, rnd, rnd() * T, rnd() * T, 10 + rnd() * 34, rnd() > 0.4 ? 'rgba(105,95,85,0.22)' : 'rgba(255,255,255,0.3)');
  for (let i = 0; i < 8; i++) R(g, rnd() * T, 0, 2 + rnd() * 5, 30 + rnd() * 150, 'rgba(70,60,50,0.09)');
  grano(g, rnd, 1300, 0.1);
});
capa('f_piedra', (g, rnd) => { sillares(g, rnd, 0, 0, T, T, '#efece5', 32, 70); grano(g, rnd, 700, 0.08); });
capa('f_mamp', (g, rnd) => {
  R(g, 0, 0, T, T, '#b9b4aa');
  for (let j = 0; j < 9; j++) for (let x = -(j % 2) * 20; x < T;) {
    const a = 26 + rnd() * 34;
    mancha(g, rnd, x + a / 2, j * 30 + 15, a * 0.62, mezcla('#ece7dc', rnd() > 0.5 ? '#ffffff' : '#a9a093', rnd() * 0.5));
    x += a;
  }
});
capa('f_ladrillo', (g, rnd) => ladrillos(g, rnd, 0, 0, T, T, '#f0e2d8'));
capa('f_rayado', (g, rnd) => {
  R(g, 0, 0, T, T, '#f4f1ec'); grano(g, rnd, 800, 0.07);
  for (let y = 0; y < T; y += 26) { R(g, 0, y, T, 3, '#b9b2a6'); R(g, 0, y + 3, T, 2, '#ffffff'); }
});
capa('f_esgrafiado', (g, rnd) => {
  R(g, 0, 0, T, T, '#f2eee6');
  g.strokeStyle = '#c9bfae'; g.lineWidth = 3;
  for (let y = 16; y < T; y += 32) for (let x = 16; x < T; x += 32) {
    g.beginPath(); g.moveTo(x, y - 13); g.lineTo(x + 13, y); g.lineTo(x, y + 13); g.lineTo(x - 13, y); g.closePath(); g.stroke();
    g.beginPath(); g.arc(x, y, 4, 0, 7); g.stroke();
  }
  grano(g, rnd, 500, 0.07);
});
capa('f_azulejo', g => {
  R(g, 0, 0, T, T, '#f4f4f4');
  for (let k = 0; k <= T; k += 32) { R(g, k, 0, 3, T, '#b9b9b9'); R(g, 0, k, T, 3, '#b9b9b9'); }
});
// Vanos.
capa('v_vidrio', g => { // cristal con perfil claro
  R(g, 0, 0, T, T, '#d9d3c4'); cristal(g, 14, 12, 106, 232); cristal(g, 136, 12, 106, 232);
  R(g, 14, 78, 106, 7, '#d9d3c4'); R(g, 136, 78, 106, 7, '#d9d3c4');
});
capa('v_hojas', g => { // carpintería con huecos transparentes
  limpiar(g);
  const c = '#f2efe9';
  R(g, 0, 0, T, 18, c); R(g, 0, T - 16, T, 16, c); R(g, 0, 0, 18, T, c); R(g, T - 18, 0, 18, T, c);
  R(g, 118, 0, 20, T, c); R(g, 0, 76, T, 9, c); R(g, 0, 140, T, 9, c);
  R(g, 18, 180, 220, 64, c); R(g, 34, 190, 72, 44, '#c7c2b8'); R(g, 150, 190, 72, 44, '#c7c2b8');
});
capa('v_mallorquina', g => {
  R(g, 0, 0, T, T, '#ece9e3'); R(g, 0, 0, T, 8, '#fff'); R(g, 124, 0, 8, T, '#8d887f');
  for (let y = 18; y < T - 14; y += 16) { R(g, 14, y, 96, 7, '#9a958b'); R(g, 146, y, 96, 7, '#9a958b'); }
});
capa('v_persiana', g => {
  R(g, 0, 0, T, T, '#e8e5de');
  for (let y = 8; y < T; y += 15) { R(g, 0, y, T, 4, '#98938a'); R(g, 0, y + 4, T, 3, '#ffffff'); }
  R(g, 0, T - 10, T, 10, '#8a857c');
});
const puerta = (g) => {
  R(g, 0, 0, T, T, '#e4ddd0');
  for (const x of [18, 138]) for (const [y, h] of [[24, 62], [100, 62], [176, 62]]) { R(g, x, y, 100, h, '#b7ad9d'); R(g, x + 9, y + 8, 82, h - 16, '#d8d0c1'); }
  R(g, 125, 0, 6, T, '#5c544a'); R(g, 108, 132, 8, 12, '#3a3229'); R(g, 140, 132, 8, 12, '#3a3229');
};
capa('v_puerta', puerta);
capa('v_puerta_arco', g => { limpiar(g); g.save(); g.beginPath(); g.moveTo(0, T); g.lineTo(0, 110); g.quadraticCurveTo(0, 0, 128, 0); g.quadraticCurveTo(T, 0, T, 110); g.lineTo(T, T); g.clip(); puerta(g); g.restore(); });
capa('v_arco', g => { limpiar(g); arco(g, 0, 0, T, T, '#f0ede6'); });
capa('v_arco_vidrio', g => {
  limpiar(g); arco(g, 0, 0, T, T, '#d9d3c4');
  g.save(); g.beginPath(); g.moveTo(14, T); g.lineTo(14, 112); g.quadraticCurveTo(14, 14, 128, 14); g.quadraticCurveTo(242, 14, 242, 112); g.lineTo(242, T); g.clip();
  cristal(g, 14, 14, 228, 242); R(g, 124, 0, 8, T, '#d9d3c4'); R(g, 0, 96, T, 8, '#d9d3c4'); g.restore();
});
capa('v_metal', g => {
  R(g, 0, 0, T, T, '#d4d6d8');
  for (let y = 6; y < T; y += 12) { R(g, 0, y, T, 3, '#8d9093'); R(g, 0, y + 3, T, 2, '#f4f5f6'); }
  R(g, 0, 0, T, 16, '#7b7e82'); R(g, 112, T - 22, 32, 8, '#55585c');
});
capa('v_enrejado', g => { // cancela de tijera
  limpiar(g);
  g.strokeStyle = '#d8d8d4'; g.lineWidth = 7;
  for (let k = -T; k < 2 * T; k += 36) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 150, T); g.stroke(); g.beginPath(); g.moveTo(k, 0); g.lineTo(k - 150, T); g.stroke(); }
  R(g, 0, 0, T, 12, '#d8d8d4'); R(g, 0, T - 12, T, 12, '#d8d8d4');
});
capa('v_escaparate', g => {
  R(g, 0, 0, T, T, '#3a3d40'); cristal(g, 10, 12, 150, 216); cristal(g, 174, 12, 72, 232);
  R(g, 228, 130, 7, 30, '#d8d8d8'); R(g, 10, 62, 236, 6, '#3a3d40'); R(g, 24, 170, 60, 44, '#b59a72'); R(g, 98, 184, 44, 30, '#9c6f5e');
});
capa('v_reja', g => { limpiar(g); for (let x = 10; x < T; x += 38) R(g, x, 0, 8, T, '#2f2b28'); for (let y = 6; y < T; y += 82) R(g, 0, y, T, 9, '#2f2b28'); R(g, 0, T - 9, T, 9, '#2f2b28'); });
capa('v_ojo', g => {
  limpiar(g);
  const c = (r, col) => { g.fillStyle = col; g.beginPath(); g.arc(128, 128, r, 0, 7); g.fill(); };
  c(127, '#ece6d8'); c(92, '#2a3440'); R(g, 123, 36, 10, 184, '#ece6d8'); R(g, 36, 123, 184, 10, '#ece6d8');
});
capa('v_ajimez', g => { // ventana geminada apuntada con recerco de ladrillo
  limpiar(g);
  ojiva(g, 0, 0, T, T, '#b4694a'); ojiva(g, 26, 40, 204, 216, '#ead9bd');
  for (const x of [42, 134]) { ojiva(g, x, 92, 80, 164, '#b4694a'); ojiva(g, x + 9, 106, 62, 150, '#2b323c'); R(g, x + 37, 130, 6, 126, '#d9c9ae'); }
  g.fillStyle = '#2b323c'; g.beginPath(); g.arc(128, 82, 17, 0, 7); g.fill();
  R(g, 122, 112, 12, 144, '#ead9bd'); R(g, 26, 244, 204, 12, '#b4694a');
});
capa('v_herradura', g => { // arco geminado neomudéjar
  limpiar(g);
  R(g, 0, 0, T, T, '#d9bd84'); R(g, 12, 12, 232, 244, '#ecdab0');
  for (const x of [30, 136]) {
    g.fillStyle = '#a9784e'; g.beginPath(); g.arc(x + 45, 100, 52, 0, 7); g.fill(); R(g, x, 110, 90, 146, '#a9784e');
    g.fillStyle = '#2f2a2c'; g.beginPath(); g.arc(x + 45, 100, 40, 0, 7); g.fill(); R(g, x + 10, 112, 70, 144, '#2f2a2c');
    R(g, x + 42, 70, 6, 186, '#8d6f4c'); R(g, x + 10, 150, 70, 6, '#8d6f4c');
  }
  R(g, 122, 110, 12, 146, '#c99a92');
});
capa('v_sebka', (g, rnd) => { // paño de yesería
  R(g, 0, 0, T, T, '#e3c992');
  g.strokeStyle = '#f4e6c2'; g.lineWidth = 5;
  for (let k = -T; k < 2 * T; k += 32) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + T / 2, T); g.stroke(); g.beginPath(); g.moveTo(k, 0); g.lineTo(k - T / 2, T); g.stroke(); }
  for (let y = 16; y < T; y += 32) for (let x = 16; x < T; x += 32) R(g, x - 3, y - 3, 6, 6, '#b8935a');
  grano(g, rnd, 600, 0.1);
});
capa('v_orla', g => { // forja artística (fondo transparente)
  limpiar(g);
  const c = '#2f2b28';
  R(g, 0, 0, T, 18, c); R(g, 0, 236, T, 20, c);
  g.strokeStyle = c; g.lineWidth = 9;
  for (let x = 0; x < T; x += 64) {
    R(g, x + 2, 0, 9, T, c);
    g.beginPath(); g.arc(x + 37, 88, 21, 0, 7); g.stroke(); g.beginPath(); g.arc(x + 37, 164, 21, 0, 7); g.stroke();
    R(g, x + 33, 18, 8, 50, c); R(g, x + 33, 185, 8, 52, c);
  }
});
capa('v_balaustre', g => {
  limpiar(g);
  const c = '#f1eee7';
  R(g, 0, 0, T, 34, c); R(g, 0, 224, T, 32, c);
  for (let x = 6; x < T; x += 42) {
    R(g, x + 9, 34, 12, 190, c); g.fillStyle = c; g.beginPath(); g.ellipse(x + 15, 158, 15, 42, 0, 0, 7); g.fill();
    R(g, x + 3, 40, 24, 10, c); R(g, x + 3, 206, 24, 18, c);
  }
});
capa('v_soportal', g => { // paño con arco rebajado abierto
  R(g, 0, 0, T, T, '#f0ede6');
  g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
  g.beginPath(); g.moveTo(18, T); g.lineTo(18, 112); g.quadraticCurveTo(24, 30, 128, 26); g.quadraticCurveTo(232, 30, 238, 112); g.lineTo(238, T); g.fill();
  g.restore();
  g.strokeStyle = '#bdb6a8'; g.lineWidth = 7;
  g.beginPath(); g.moveTo(14, T); g.lineTo(14, 110); g.quadraticCurveTo(20, 24, 128, 20); g.quadraticCurveTo(236, 24, 242, 110); g.lineTo(242, T); g.stroke();
});

// Hueco genérico sobre fondo transparente: una tira de estos sustituye a los vanos de una planta en el nivel medio.
capa('m_huecos', g => {
  R(g, 70, 28, 116, 210, '#e6dcc6'); R(g, 64, 22, 128, 8, '#f1e9d6'); R(g, 62, 236, 132, 8, '#d8ccb2');
  cristal(g, 82, 42, 92, 190);
  R(g, 126, 42, 4, 190, '#5a3f2b');
  persiana(g, 82, 42, 92, 190, '#7a5a3e', 0.42);
});

// Adornos de fachada (solo donde el perfil los pide, ver `adornos` en carga/perfiles.js): lona rayada y faldón de
// toldo, y jardinera de geranios (fondo transparente). Propuesta de Codex, 28-12.
capa('lona', g => {
  for (let x = 0; x < T; x += 32) { R(g, x, 0, 16, T, '#fff2d6'); R(g, x + 16, 0, 16, T, '#41736a'); }
  R(g, 0, 0, T, 12, 'rgba(57,42,30,.19)');
});
capa('volante', g => {
  g.clearRect(0, 0, T, T);
  for (let i = 0; i < 16; i++) {
    const c = i % 2 ? '#305850' : '#e2cbab';
    R(g, i * 16, 0, 16, 142, c); g.fillStyle = c;
    g.beginPath(); g.ellipse(8 + i * 16, 140, 8, 100, 0, 0, Math.PI * 2); g.fill();
  }
});
capa('geranios', (g, rnd) => {
  g.clearRect(0, 0, T, T);
  R(g, 18, 147, 220, 89, '#a24e35'); R(g, 12, 135, 232, 26, '#d47d50');
  for (let i = 0; i < 112; i++) {
    const x = 18 + rnd() * 220, y = 46 + rnd() * 94 + Math.sin(x * 0.06) * 20;
    g.fillStyle = ['#365530', '#648039', '#8c9b42', '#405d33'][i % 4];
    g.beginPath(); g.ellipse(x, y, 10, 22, rnd() * 3, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 18; i++) {
    const x = 20 + rnd() * 216, y = 36 + rnd() * 73;
    g.fillStyle = i % 3 ? '#d33543' : '#ff7162';
    g.beginPath(); g.arc(x, y, 10 + rnd() * 7, 0, Math.PI * 2); g.fill();
  }
});

/** Rótulos pedidos por las fichas. Se dibujan estrechados para un paño de unos 4:1. */
function registrarRotulos(rotulos) {
  for (const r of rotulos) {
    if (CAPA['rot:' + r.texto] !== undefined) continue;
    capa('rot:' + r.texto, g => {
      R(g, 0, 0, T, T, r.fondo || '#5a2b20'); R(g, 0, 0, T, 14, claro(r.fondo || '#5a2b20', 0.3));
      g.translate(128, 132); g.scale(1, 4.2);
      g.fillStyle = r.color || '#f3e8cc'; g.textAlign = 'center'; g.textBaseline = 'middle';
      let px = 40;
      do { g.font = `bold ${px}px Georgia, serif`; px -= 2; } while (g.measureText(r.texto).width > 236 && px > 10);
      g.fillText(r.texto, 0, 0);
    });
  }
}

// ---------- textura y material ----------
const LINEAL = Float32Array.from({ length: 256 }, (_, v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });

// ---------- Texturas de encargo (hojas dibujadas fuera del juego) ----------
// Cada hoja es una cuadrícula 2×2 de cuatro texturas repetibles; sustituyen a la capa pintada por código del mismo
// nombre. Se cargan de texturas-encargo/<carpeta>/ (por defecto arte/; ?texturas=<carpeta> elige otra y
// ?texturas=codigo ninguna). Una imagen que no llega deja su capa pintada por código. Orden de las celdas: arriba izquierda,
// arriba derecha, abajo izquierda, abajo derecha. ?costuras=0 no retoca los bordes.
export const HOJAS_ENCARGO = {
  'tex-01-paredes-a.png': ['f_liso', 'f_viejo', 'f_piedra', 'f_mamp'],
  'tex-02-paredes-b.png': ['f_ladrillo', 'f_rayado', 'f_esgrafiado', 'f_azulejo'],
  'tex-03-tejados.png': ['teja', 'teja2', 'teja_verde', 'azotea'],
  'tex-04-suelos.png': ['asfalto', 'adoquin', 'losa', 'tierra'],
  'tex-05-piedra-y-chapa.png': ['silleria', 'mamposteria', 'chapa', 'n_muro'],
};
/** Carpetas que traen una imagen suelta por capa (`<capa>.webp`, ya recortada) en vez de hojas 2×2. */
export const SUELTAS_ENCARGO = { arte: 'webp' };
/** Capa del atlas → { img, celda } de la hoja que la sustituye (celda -1: imagen suelta, entera). */
const encargo = new Map();
export const estadoEncargo = { carpeta: null, capas: [], faltan: [] };
/** Carga las hojas pedidas con ?texturas=. Llamar antes de pintar el atlas. Una hoja que no está se salta. */
export async function cargarEncargo(consulta = typeof location === 'undefined' ? '' : location.search) {
  // Por defecto, las 20 texturas dibujadas del autor (carpeta arte/; decisión del 28-12-2026). ?texturas=codigo
  // vuelve a las pintadas por código, igual que ?graficos=0; ?texturas=<otra carpeta> carga otra tanda.
  const q = new URLSearchParams(consulta), pedida = q.get('texturas');
  const carpeta = pedida ?? (q.get('graficos') === '0' ? 'codigo' : 'arte');
  if (carpeta === 'codigo' || !/^[\w-]+$/.test(carpeta) || estadoEncargo.carpeta === carpeta) return estadoEncargo;
  estadoEncargo.carpeta = carpeta; estadoEncargo.costuras = new URLSearchParams(consulta).get('costuras') !== '0';
  // ?sin=teja,asfalto deja esas capas pintadas por código (para descartar una textura que quede peor).
  const sin = new Set((new URLSearchParams(consulta).get('sin') || '').split(',').filter(Boolean));
  const pon = (nombre, img, celda) => { if (nombre in CAPA && !sin.has(nombre)) { encargo.set(CAPA[nombre], { img, celda }); estadoEncargo.capas.push(nombre); } };
  const pedir = (archivo, alLlegar) => new Promise(listo => {
    const img = new Image();
    img.onload = () => { alLlegar(img); listo(); };
    img.onerror = () => { estadoEncargo.faltan.push(archivo); listo(); };
    img.src = `texturas-encargo/${carpeta}/${archivo}`;
  });
  const ext = SUELTAS_ENCARGO[carpeta];
  if (ext) await Promise.all(Object.values(HOJAS_ENCARGO).flat().filter(n => !sin.has(n)).map(n => pedir(`${n}.${ext}`, img => pon(n, img, -1))));
  else await Promise.all(Object.entries(HOJAS_ENCARGO).map(([archivo, capas]) => pedir(archivo, img => capas.forEach((n, celda) => pon(n, img, celda)))));
  return estadoEncargo;
}
/** Dibuja la celda de una hoja a tamaño de capa y, si hace falta, funde sus bordes para que repita sin costura. */
function pintarEncargo(g, lado, { img, celda }, costuras) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.imageSmoothingQuality = 'high';
  if (celda < 0) g.drawImage(img, 0, 0, lado, lado);
  else { const w = img.naturalWidth / 2, h = img.naturalHeight / 2; g.drawImage(img, (celda % 2) * w, (celda >> 1) * h, w, h, 0, 0, lado, lado); }
  if (!costuras) return;
  // Costura: cada borde se mezcla con el de enfrente (hasta la media en el píxel del borde), en una franja estrecha.
  const d = g.getImageData(0, 0, lado, lado), p = d.data, f = Math.max(2, lado >> 4);
  const mezcla = (i, j, a) => { for (let c = 0; c < 3; c++) { const u = p[i + c], v = p[j + c]; p[i + c] = u + (v - u) * a; p[j + c] = v + (u - v) * a; } };
  for (let k = 0; k < f; k++) {
    const a = 0.5 * (1 - k / f);
    for (let t = 0; t < lado; t++) { mezcla((t * lado + k) * 4, (t * lado + lado - 1 - k) * 4, a); }
  }
  for (let k = 0; k < f; k++) {
    const a = 0.5 * (1 - k / f);
    for (let t = 0; t < lado; t++) { mezcla((k * lado + t) * 4, ((lado - 1 - k) * lado + t) * 4, a); }
  }
  g.putImageData(d, 0, 0);
}

/**
 * Pinta el atlas capa a capa (cede el control tras cada una). lado: píxeles por capa (256 o 128).
 * Devuelve { datos, medios }: los píxeles y el color medio lineal de cada capa.
 */
function* pintarAtlas(lado) {
  const n = pintores.length;
  const datos = new Uint8Array(lado * lado * 4 * n), medios = new Float32Array(n * 3);
  // A menor resolución se pinta directamente en pequeño (misma escena, a escala): cuesta la cuarta parte.
  const c = document.createElement('canvas');
  c.width = c.height = lado;
  const g = c.getContext('2d', { willReadFrequently: true }), k = lado / T;
  for (let i = 0; i < n; i++) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, lado, lado);
    g.save();
    g.setTransform(k, 0, 0, k, 0, 0);
    if (encargo.has(i)) pintarEncargo(g, lado, encargo.get(i), estadoEncargo.costuras);
    else pintores[i](g, azar(1000 + i * 77));
    g.restore();
    const px = g.getImageData(0, 0, lado, lado).data;
    datos.set(px, i * lado * lado * 4);
    let r = 0, v = 0, b = 0, m = 0;
    for (let k = 0; k < px.length; k += 4 * 7) if (px[k + 3] > 90) { r += LINEAL[px[k]]; v += LINEAL[px[k + 1]]; b += LINEAL[px[k + 2]]; m++; }
    if (m) { medios[i * 3] = r / m; medios[i * 3 + 1] = v / m; medios[i * 3 + 2] = b / m; }
    yield i / n;
  }
  c.width = c.height = 1;
  return { datos, medios };
}

/**
 * Grano de detalle en coordenadas del mundo, para lo que no se mueve (fachadas, suelos, mobiliario): una textura de
 * ruido pequeña que se repite, multiplicada sobre el color a dos escalas (poro de cerca, manchas de lejos). Rompe los
 * planos lisos sin gastar memoria de textura. granoMundo.value = 0 lo apaga (perfil bajo, ?graficos=0).
 */
export const granoMundo = { value: 0 };
let texGrano = null;
function texturaGrano() {
  if (texGrano) return texGrano;
  const N = 128, rnd = azar(4711), d = new Uint8Array(N * N * 4);
  // Ruido de valores que casa en los bordes: rejilla aleatoria interpolada, sumada a varias escalas.
  const capa = celdas => { const g = Float32Array.from({ length: celdas * celdas }, () => rnd()), o = new Float32Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const fx = x / N * celdas, fy = y / N * celdas, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
      const v = (i, j) => g[(i % celdas) + (j % celdas) * celdas];
      o[x + y * N] = (v(x0, y0) * (1 - sx) + v(x0 + 1, y0) * sx) * (1 - sy) + (v(x0, y0 + 1) * (1 - sx) + v(x0 + 1, y0 + 1) * sx) * sy;
    } return o; };
  const fino = [capa(64), capa(32), capa(16)], manchas = [capa(4), capa(8), capa(16)];
  for (let i = 0; i < N * N; i++) {
    d[i * 4] = 255 * Math.min(1, Math.max(0, 0.5 + (fino[0][i] - 0.5) * 0.6 + (fino[1][i] - 0.5) * 0.45 + (fino[2][i] - 0.5) * 0.3));
    d[i * 4 + 1] = 255 * Math.min(1, Math.max(0, 0.5 + (manchas[0][i] - 0.5) * 0.8 + (manchas[1][i] - 0.5) * 0.4 + (manchas[2][i] - 0.5) * 0.2));
    d[i * 4 + 3] = 255;
  }
  texGrano = new THREE.DataTexture(d, N, N, THREE.RGBAFormat);
  texGrano.wrapS = texGrano.wrapT = THREE.RepeatWrapping;
  texGrano.magFilter = THREE.LinearFilter; texGrano.minFilter = THREE.LinearMipmapLinearFilter; texGrano.generateMipmaps = true;
  texGrano.needsUpdate = true;
  return texGrano;
}
const GRANO_VERT = `
{
  vec4 pm = vec4(transformed, 1.0);
  #ifdef USE_BATCHING
    pm = batchingMatrix * pm;
  #endif
  #ifdef USE_INSTANCING
    pm = instanceMatrix * pm;
  #endif
  vMundo = (modelMatrix * pm).xyz;
}`;
const GRANO_FRAG = `
if (uGranoMundo > 0.0) {
  // Cara horizontal: se proyecta desde arriba; vertical: a lo largo del muro y en altura.
  vec3 nm = normalize(cross(dFdx(vMundo), dFdy(vMundo)));
  vec2 pg = abs(nm.y) > 0.6 ? vMundo.xz : vec2(vMundo.x + vMundo.z, vMundo.y);
  float poro = texture(uGranoTex, pg * 0.37).r - 0.5, mancha = texture(uGranoTex, pg * 0.043).g - 0.5;
  diffuseColor.rgb *= 1.0 + uGranoMundo * (poro * 0.26 + mancha * 0.22);
}`;

function texturaAtlas(datos, lado, anisotropia) {
  const t = new THREE.DataArrayTexture(datos, lado, lado, datos.length / (lado * lado * 4));
  t.format = THREE.RGBAFormat;
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = anisotropia;
  t.needsUpdate = true;
  // Los píxeles solo hacen falta para subirlos: se sueltan (si se pierde el contexto, se repinta).
  t.onUpdate = () => { t.image.data = null; };
  return t;
}

/**
 * Materiales Lambert sobre el mismo atlas. El atlas se pinta después, por trozos, con `pintar()`.
 * crear(opciones, fundido, nieblaMax): fundido es una banda de carga/fundido.js (por defecto, sin corte).
 */
export function crearMateriales(renderer, rotulos = [], lado = T) {
  registrarRotulos(rotulos);
  const uAtlas = { value: null };
  const sinCorte = banda();
  let medios = null;
  const crear = (opciones, fundido = sinCorte, nieblaMax = 1) => {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true, ...opciones });
    m.onBeforeCompile = s => {
      s.uniforms.uAtlas = uAtlas;
      s.uniforms.uGranoMundo = granoMundo; s.uniforms.uGranoTex = { value: texturaGrano() };
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float capa;\nvarying vec3 vAtlas;\nvarying vec3 vMundo;')
        .replace('#include <project_vertex>', '#include <project_vertex>' + GRANO_VERT)
        .replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb *= ' + ESCALA_COLOR.toFixed(7) + ';')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAtlas = vec3(uv, capa);');
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform highp sampler2DArray uAtlas;\nvarying vec3 vAtlas;\nuniform float uGranoMundo;\nuniform sampler2D uGranoTex;\nvarying vec3 vMundo;')
        .replace('#include <map_fragment>', 'vec4 tx = texture(uAtlas, vec3(vAtlas.xy, floor(vAtlas.z + 0.5)));\nif (tx.a < 0.35) discard;\ndiffuseColor.rgb *= tx.rgb;' + GRANO_FRAG);
      inyectarFundido(s, fundido, nieblaMax);
    };
    m.customProgramCacheKey = () => 'atlas';
    return m;
  };
  return {
    crear, capas: pintores.length,
    get atlas() { return uAtlas.value; },
    /** Generador: pinta (o repinta) el atlas y lo deja listo para los materiales. */
    *pintar(nuevoLado = lado) {
      lado = nuevoLado;
      const r = yield* pintarAtlas(lado);
      if (uAtlas.value) uAtlas.value.dispose();
      medios = r.medios;
      uAtlas.value = texturaAtlas(r.datos, lado, Math.min(4, renderer.capabilities.getMaxAnisotropy()));
    },
    /** Al perder el contexto gráfico: el atlas (cuyos píxeles ya se soltaron) se cambia por uno vacío hasta repintarlo. */
    alPerderContexto() {
      if (uAtlas.value) uAtlas.value.dispose();
      uAtlas.value = new THREE.DataArrayTexture(new Uint8Array(4), 1, 1, 1);
      uAtlas.value.needsUpdate = true;
    },
    /** Color medio (lineal) de una capa, para los volúmenes lejanos. */
    medio(capa, f = 1) { return [medios[capa * 3] * f, medios[capa * 3 + 1] * f, medios[capa * 3 + 2] * f]; },
    get lado() { return lado; },
  };
}
