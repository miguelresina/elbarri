// Quita el fondo liso de una lámina y limpia el contorno. Solo usa canvas: lo ejecuta el recortador
// (herramientas/recortar.mjs) en un navegador sin interfaz; el juego carga ya el atlas hecho.

/** Devuelve un canvas del recuadro [x, y, w, h] de la imagen con el fondo transparente. */
export function quitarFondo(img, [x, y, w, h]) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, x, y, w, h, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h), p = d.data, n = w * h;
  const vecinos = (i, f) => { const cx = i % w; if (cx > 0) f(i - 1); if (cx < w - 1) f(i + 1); if (i >= w) f(i - w); if (i < n - w) f(i + w); };
  // Si la imagen ya viene separada del fondo (herramientas/sujeto.swift), manda su transparencia.
  let transparentes = 0;
  for (let i = 0; i < n; i += 5) if (p[i * 4 + 3] < 128) transparentes++;
  let m = transparentes > n / 50 ? Uint8Array.from({ length: n }, (_, i) => (p[i * 4 + 3] > 128 ? 1 : 0)) : porColor(p, w, h, n, vecinos);
  // El filo del dibujo está mezclado con el gris del fondo (halo claro): fuera 2 píxeles.
  for (let paso = 0; paso < 2; paso++) {
    const sig = m.slice();
    for (let i = 0; i < n; i++) if (m[i]) vecinos(i, j => { if (!m[j]) sig[i] = 0; });
    m = sig;
  }
  // El color de la figura se extiende hacia fuera para que, al filtrar la textura, no vuelva el gris.
  const color = m.slice();
  for (let paso = 0; paso < 6; paso++) {
    const nuevos = [];
    for (let i = 0; i < n; i++) {
      if (color[i]) continue;
      let r = 0, v = 0, b = 0, k = 0;
      vecinos(i, j => { if (color[j]) { r += p[j * 4]; v += p[j * 4 + 1]; b += p[j * 4 + 2]; k++; } });
      if (k) { p[i * 4] = r / k; p[i * 4 + 1] = v / k; p[i * 4 + 2] = b / k; nuevos.push(i); }
    }
    for (const i of nuevos) color[i] = 1;
  }
  // Borde suave: el último píxel de la figura y el primero de fuera, semitransparentes.
  for (let i = 0; i < n; i++) {
    let fuera = 0, dentro = 0;
    vecinos(i, j => { if (m[j]) dentro++; else fuera++; });
    p[i * 4 + 3] = m[i] ? (fuera ? 185 : 255) : dentro ? 80 : 0;
  }
  g.putImageData(d, 0, 0);
  return { canvas: c, mascara: m };
}

/**
 * Separa las figuras de un canvas ya sin fondo, de izquierda a derecha. Trabaja por manchas
 * conectadas (dos figuras pueden solaparse en horizontal sin tocarse); lo suelto y pequeño (un
 * palillo, un objeto en la mano separado por un píxel) se une a la figura con la que más se solapa.
 * Devuelve [{ canvas, caja: [x0, y0, x1, y1] }], cada canvas con solo su figura.
 */
export function figuras({ canvas, mascara }) {
  const w = canvas.width, h = canvas.height, n = w * h, et = new Int32Array(n), manchas = [];
  for (let i = 0; i < n; i++) {
    if (!mascara[i] || et[i]) continue;
    const id = manchas.length + 1, pila = [i], c = { id, x0: w, y0: h, x1: 0, y1: 0, area: 0 };
    et[i] = id;
    while (pila.length) {
      const k = pila.pop(), x = k % w, y = (k / w) | 0;
      c.area++;
      if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x; if (y < c.y0) c.y0 = y; if (y > c.y1) c.y1 = y;
      for (const v of [k - 1, k + 1, k - w, k + w, k - w - 1, k - w + 1, k + w - 1, k + w + 1]) {
        if (v < 0 || v >= n || et[v] || !mascara[v] || Math.abs((v % w) - x) > 1) continue;
        et[v] = id; pila.push(v);
      }
    }
    manchas.push(c);
  }
  if (!manchas.length) return [];
  const alto = c => c.y1 - c.y0, mayor = Math.max(...manchas.map(alto));
  const grandes = manchas.filter(c => alto(c) > mayor * 0.4).sort((a, b) => a.x0 - b.x0);
  const grupo = new Map(grandes.map(c => [c.id, c]));
  for (const c of manchas) {
    if (grupo.has(c.id) || c.area < 30) continue;
    // A la figura grande con la que más se solapa en horizontal, si está cerca.
    let mejor = null, sol = -Infinity;
    for (const g of grandes) { const s = Math.min(c.x1, g.x1) - Math.max(c.x0, g.x0); if (s > sol) { sol = s; mejor = g; } }
    if (mejor && sol > -12 && c.y1 > mejor.y0 - 12 && c.y0 < mejor.y1 + 4) grupo.set(c.id, mejor);
  }
  for (const [id, g] of grupo) { const c = manchas[id - 1]; g.x0 = Math.min(g.x0, c.x0); g.x1 = Math.max(g.x1, c.x1); g.y0 = Math.min(g.y0, c.y0); g.y1 = Math.max(g.y1, c.y1); }
  const origen = canvas.getContext('2d').getImageData(0, 0, w, h);
  return grandes.map(g => {
    const cw = g.x1 - g.x0 + 5, ch = g.y1 - g.y0 + 5, x0 = Math.max(0, g.x0 - 2), y0 = Math.max(0, g.y0 - 2);
    const c = document.createElement('canvas');
    c.width = cw; c.height = ch;
    const d = c.getContext('2d').createImageData(cw, ch);
    for (let y = 0; y < ch && y0 + y < h; y++) for (let x = 0; x < cw && x0 + x < w; x++) {
      const k = (y0 + y) * w + x0 + x;
      // De cada figura, sus píxeles y el borde suave de alrededor (transparente o de ella), no los de la vecina.
      let suyo = grupo.get(et[k]) === g;
      if (!suyo && !et[k]) for (const v of [k - 1, k + 1, k - w, k + w]) if (v >= 0 && v < n && grupo.get(et[v]) === g) { suyo = true; break; }
      if (!suyo) continue;
      const o = (y * cw + x) * 4;
      d.data[o] = origen.data[k * 4]; d.data[o + 1] = origen.data[k * 4 + 1]; d.data[o + 2] = origen.data[k * 4 + 2]; d.data[o + 3] = origen.data[k * 4 + 3];
    }
    c.getContext('2d').putImageData(d, 0, 0);
    return { canvas: c, caja: [g.x0, g.y0, g.x1, g.y1] };
  });
}

/**
 * Máscara por color, para cuando no hay separador de sujeto (fuera de macOS). Falla con la ropa
 * blanca o gris clara, casi del color del fondo.
 */
function porColor(p, w, h, n, vecinos) {
  // Color de fondo: el más repetido (algunas láminas traen además un marco blanco en el borde).
  const cuenta = new Map();
  for (let i = 0; i < n; i += 7) { const k = (p[i * 4] >> 3) << 10 | (p[i * 4 + 1] >> 3) << 5 | p[i * 4 + 2] >> 3; cuenta.set(k, (cuenta.get(k) || 0) + 1); }
  const moda = [...cuenta].reduce((a, b) => (b[1] > a[1] ? b : a))[0];
  const fondo = [(moda >> 10) * 8 + 4, (moda >> 5 & 31) * 8 + 4, (moda & 31) * 8 + 4], marco = [p[0], p[1], p[2]];
  const a = (i, c) => Math.abs(p[i * 4] - c[0]) + Math.abs(p[i * 4 + 1] - c[1]) + Math.abs(p[i * 4 + 2] - c[2]);
  const visto = new Uint8Array(n);
  // pasa(i, desde): `desde` es el píxel vecino ya aceptado (o -1 en las semillas).
  const inundar = (semillas, pasa) => {
    const cola = [];
    const meter = (i, desde) => { if (!visto[i] && pasa(i, desde)) { visto[i] = 1; cola.push(i); } };
    semillas.forEach(i => meter(i, -1));
    while (cola.length) { const j = cola.pop(); vecinos(j, i => meter(i, j)); }
  };
  const salto = (i, j) => Math.abs(p[i * 4] - p[j * 4]) + Math.abs(p[i * 4 + 1] - p[j * 4 + 1]) + Math.abs(p[i * 4 + 2] - p[j * 4 + 2]);
  const borde = [];
  for (let i = 0; i < w; i++) borde.push(i, (h - 1) * w + i);
  for (let j = 0; j < h; j++) borde.push(j * w, j * w + w - 1);
  // 1) El marco del borde, si lo hay (solo su color: así no se cuela en la ropa blanca).
  inundar(borde, i => a(i, marco) < 30);
  // 2) Desde el marco y los bordes, el fondo. La sombra del suelo (gris neutro algo más oscuro que
  //    el fondo) también se va, pero solo en la franja de abajo, para no comerse la ropa gris.
  const luz = fondo[0] + fondo[1] + fondo[2];
  const sombra = i => { if (i < n * 0.72) return false; const r = p[i * 4], v = p[i * 4 + 1], b = p[i * 4 + 2], l = r + v + b; return Math.abs(r - v) < 9 && Math.abs(v - b) < 11 && l > luz - 120 && l < luz - 8; };   // más oscura que el fondo: la ropa blanca no entra
  const semillas = [...borde];
  for (let i = 0; i < n; i++) if (visto[i]) vecinos(i, k => { if (!visto[k]) semillas.push(k); });
  // El fondo se sigue por su suavidad: vale lo que es casi el color de fondo o lo que, pareciéndose,
  // cambia muy poco respecto al píxel de al lado. Así se para en el contorno de la ropa blanca.
  inundar(semillas, (i, j) => a(i, fondo) < 14 || (j >= 0 && a(i, fondo) < 75 && salto(i, j) <= 6) || sombra(i));
  // 3) El fondo encerrado (entre las piernas, bajo el brazo), con margen estrecho.
  const m = new Uint8Array(n);
  for (let i = 0; i < n; i++) m[i] = visto[i] || a(i, fondo) < 12 ? 0 : 1;
  return m;
}
