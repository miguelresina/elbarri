// Minijuegos de las misiones. Cada uno recibe (caja, datos, fin, ctx) y llama a fin(resultado, extra)
// una sola vez; `extra` puede traer { vars, hacer } que el motor aplica. Devuelve, si quiere,
// { paso(dt) } para animarse con el reloj del juego.
// El trato y la pantalla de género no están aquí: son del dealing (ver dealing.js).

const el = (etiqueta, props = {}, ...hijos) => { const n = Object.assign(document.createElement(etiqueta), props); n.append(...hijos); return n; };
const boton = (texto, accion, clase = '') => {
  const b = el('button', { type: 'button', className: clase, textContent: texto });
  b.addEventListener('pointerdown', e => e.stopPropagation());
  b.addEventListener('click', e => { e.stopPropagation(); accion(b); });
  return b;
};

/** Pintar: mantener el dedo y pasar por los puntos en orden. */
function pintar(caja, datos, fin) {
  const W = 320, H = 170, lienzo = el('canvas', { width: W * 2, height: H * 2, className: 'mi-lienzo' });
  lienzo.style.width = W + 'px'; lienzo.style.height = H + 'px';
  const g = lienzo.getContext('2d');
  g.scale(2, 2);
  // Un trazo de firma: zigzag con remate.
  const nodos = [[38, 120], [84, 44], [128, 118], [176, 46], [224, 116], [286, 60]];
  let hechos = 0, pulsando = false, ultimo = null, t0 = performance.now(), acabado = false;
  const trazo = [];
  const dibujar = () => {
    g.fillStyle = '#cfc3ab'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#bdb096'; for (let i = 0; i < 9; i++) g.fillRect((i * 53) % W, (i * 37) % H, 46, 3);
    g.lineJoin = g.lineCap = 'round';
    if (trazo.length > 1) {
      for (const [ancho, color] of [[13, '#141414'], [8, '#e84393']]) { g.beginPath(); trazo.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.lineWidth = ancho; g.strokeStyle = color; g.stroke(); }
    }
    nodos.forEach(([x, y], i) => {
      g.beginPath(); g.arc(x, y, i === hechos ? 15 : 11, 0, Math.PI * 2);
      g.fillStyle = i < hechos ? '#e84393' : i === hechos ? '#ffd34d' : '#ffffff99'; g.fill();
      g.lineWidth = 2; g.strokeStyle = '#1b1203'; g.stroke();
      g.fillStyle = '#1b1203'; g.font = '700 12px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(i + 1, x, y + 0.5);
    });
    if (acabado && datos.firma !== '') { g.font = 'italic 900 34px "Arial Black", Impact, sans-serif'; g.fillStyle = '#ffd34d'; g.strokeStyle = '#141414'; g.lineWidth = 6; g.strokeText(datos.firma || 'CLAN', W / 2, H - 22); g.fillText(datos.firma || 'CLAN', W / 2, H - 22); }
  };
  const punto = e => { const r = lienzo.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  const mover = e => {
    if (!pulsando || acabado) return;
    const p = punto(e);
    if (hechos > 0) trazo.push(p);
    const n = nodos[hechos];
    if (n && Math.hypot(p[0] - n[0], p[1] - n[1]) < 24) {
      if (!hechos) trazo.push([n[0], n[1]]);
      hechos++;
      window.dispatchEvent(new CustomEvent('accion:espray', { detail: { activo: true } }));
      if (hechos === nodos.length) {
        acabado = true;
        window.dispatchEvent(new CustomEvent('accion:espray', { detail: { activo: false } }));
        const segundos = Math.round((performance.now() - t0) / 100) / 10;
        setTimeout(() => fin({ segundos }, datos.titulo === 'Bolillos' ? { vars: { bolillosRapido: segundos < 8 } } : {}), 700);
      }
    }
    ultimo = p;
    dibujar();
  };
  lienzo.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); pulsando = true; try { lienzo.setPointerCapture(e.pointerId); } catch { /* nada */ } mover(e); });
  lienzo.addEventListener('pointermove', mover);
  for (const ev of ['pointerup', 'pointercancel']) lienzo.addEventListener(ev, () => { pulsando = false; });
  caja.append(el('h3', { textContent: datos.titulo || 'Primera firma' }), el('p', { className: 'mi-nota', textContent: datos.nota || 'Mantén el dedo y pasa por los puntos, del 1 al 6.' }), lienzo);
  dibujar();
  return { estado: () => ({ nodos, hechos }) };
}

/** Batalla de rimas: en cada turno, cuatro toques al compás y elegir el remate. No se pierde: el árbitro sopla. */
function batalla(caja, datos, fin) {
  const BPM = 92, T = 60 / BPM, MARGEN = 0.2;
  let turno = 0, fase = 'rival', reloj = 0, golpes = [], fallosCompas = 0, fallosRemate = 0, sopla = false;
  const titulo = el('h3'), texto = el('p', { className: 'mi-rima' }), zona = el('div', { className: 'mi-zona' }), marcador = el('div', { className: 'mi-marcador' });
  caja.append(titulo, texto, marcador, zona);
  const verso = t => t.split(' / ').join('\n');

  function pintarRival() {
    fase = 'rival';
    const tu = datos.turnos[turno];
    titulo.textContent = `Batalla · turno ${turno + 1} de ${datos.turnos.length}`;
    texto.textContent = verso(tu.rival);
    marcador.textContent = '';
    zona.replaceChildren(boton('Te toca: al compás ▸', () => pintarCompas(), 'mi-primario'));
  }
  function pintarCompas() {
    // Dos golpes de entrada («tres, cuatro») antes del primero que cuenta: da tiempo a llevar el dedo al círculo.
    fase = 'compas'; reloj = -2 * T; golpes = [];
    texto.textContent = 'Toca el círculo en cada golpe.';
    texto.style.minHeight = '0';
    const b = el('button', { type: 'button', className: 'mi-compas', textContent: '●' });
    b.style.width = b.style.height = '72px';   // a 844×390 el círculo de 92 px no cabía en el panel
    b.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation();
      if (fase !== 'compas') return;
      const n = Math.round(reloj / T);
      if (n < 0 || n > 3 || golpes[n] !== undefined) return;
      golpes[n] = Math.abs(reloj - n * T) <= MARGEN;
      pintarMarcador();
    });
    zona.replaceChildren(b);
    pintarMarcador();
  }
  function pintarMarcador() { marcador.textContent = [0, 1, 2, 3].map(i => (golpes[i] === undefined ? '○' : golpes[i] ? '✓' : '✗')).join('  '); }
  function pintarRemates() {
    fase = 'remate'; texto.style.minHeight = '';
    const tu = datos.turnos[turno];
    texto.textContent = sopla ? `${datos.arbitro || 'El árbitro'} te sopla por lo bajo: «El largo, hombre…»` : 'Elige el remate:';
    zona.replaceChildren(...tu.remates.map(r => boton(verso(r.texto), () => {
      if (!r.bueno) { fallosRemate++; sopla = true; pintarRemates(); return; }
      sopla = false;
      turno++;
      if (turno >= datos.turnos.length) {
        fase = 'fin';
        const limpia = fallosCompas === 0;
        fin({ fallosCompas, fallosRemate, limpia }, { vars: { batallaLimpia: limpia } });
      } else pintarRival();
    }, 'mi-remate' + (sopla && r.bueno ? ' mi-soplo' : ''))));
  }
  pintarRival();
  return {
    paso(dt) {
      if (fase !== 'compas') return;
      reloj += dt;
      const b = zona.firstChild, n = reloj / T, cerca = Math.abs(n - Math.round(n)) * T;
      if (b) b.textContent = reloj < -T ? 'tres' : reloj < -MARGEN ? 'cuatro' : '●';
      if (b) { b.style.fontSize = reloj < -MARGEN ? '15px' : ''; b.style.transform = `scale(${1 + Math.max(0, 0.22 - cerca) * 1.6})`; b.dataset.golpe = String(Math.round(n)); b.classList.toggle('mi-ahora', cerca <= MARGEN && n > -0.5 && n < 3.5); }
      window.dispatchEvent(new CustomEvent('ritmo:tiempo', { detail: { fuerte: Math.round(n) % 4 === 0 } }));
      // Un golpe sin tocar cuenta como fallo al pasar su margen.
      for (let i = 0; i < 4; i++) if (golpes[i] === undefined && reloj > i * T + MARGEN) { golpes[i] = false; pintarMarcador(); }
      if (reloj > 3 * T + MARGEN + 0.25) { fallosCompas += golpes.filter(x => !x).length; pintarRemates(); }
    },
    estado: () => ({ fase, turno, reloj, T }),
  };
}

export const MINIJUEGOS = { pintar, batalla };
