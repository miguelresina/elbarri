// Pantalla de las misiones: objetivo, bocadillos de texto, elecciones, botón contextual, minijuegos,
// fundidos, fallo y reintento, misión cumplida, contadores y el móvil del juego.
// Todo cuelga de #mi, hijo directo de <body>: durante una cinemática desaparece solo (cine.css).
import { MINIJUEGOS } from './minijuegos.js';
import { genero, trato } from './trato.js';

const SEG = 'env(safe-area-inset-';
const CSS = `
#mi { position: fixed; inset: 0; z-index: 8; pointer-events: none; font-family: system-ui, -apple-system, sans-serif; color: #fff; }
#mi > * { pointer-events: auto; }
#mi [hidden] { display: none !important; }
#mi button { font: inherit; color: inherit; touch-action: manipulation; cursor: pointer; }
#mi-obj { position: absolute; left: calc(150px + ${SEG}left)); top: calc(50px + ${SEG}top)); width: min(310px, 44vw); background: #101318d9; border: 1px solid #fff3; border-left: 4px solid #ffd34d; border-radius: 10px; padding: 5px 9px 6px; pointer-events: none; display: flex; gap: 8px; align-items: flex-start; }
#mi-obj .t { flex: 1; min-width: 0; }
#mi-obj small { display: block; font-size: 10px; letter-spacing: .08em; text-transform: uppercase; opacity: .75; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#mi-obj b { display: block; font-size: 13px; line-height: 1.22; font-weight: 600; }
#mi-obj i { font-style: normal; font-size: 11px; opacity: .85; font-variant-numeric: tabular-nums; }
#mi-b-movil { pointer-events: auto; flex: none; width: 36px; height: 36px; border-radius: 9px; border: 1px solid #fff7; background: #0008; font-size: 18px; padding: 0; }
#mi-cont { position: absolute; left: calc(12px + ${SEG}left)); top: calc(146px + ${SEG}top)); display: flex; flex-direction: column; align-items: flex-start; gap: 4px; pointer-events: none; }
#mi-cont span { font-size: 11px; font-weight: 600; background: #000a; border-radius: 9px; padding: 2px 8px; white-space: nowrap; }
#mi-cont span.alerta { background: #8a2f2fe6; }
#mi-ayuda { position: absolute; right: calc(12px + ${SEG}right)); top: calc(56px + ${SEG}top)); width: max-content; max-width: min(42vw, 360px); background: #1f4f8ae6; border-radius: 10px; padding: 6px 12px; font-size: 13px; line-height: 1.25; text-align: center; pointer-events: none; }
body.en-vehiculo #mi-ayuda { top: calc(70px + ${SEG}top)); }
#mi-msg { position: absolute; right: calc(12px + ${SEG}right)); top: calc(108px + ${SEG}top)); max-width: 250px; background: #101318f2; border: 1px solid #fff4; border-left: 4px solid #6fd27a; border-radius: 10px; padding: 7px 11px; font-size: 13px; pointer-events: none; }
#mi-msg b { display: block; font-size: 11px; opacity: .8; }
#mi-velo { position: absolute; inset: 0; background: transparent; }
#mi-boca { position: absolute; left: 50%; bottom: calc(46px + ${SEG}bottom)); transform: translateX(-50%); width: min(56vw, 520px); background: #101318f2; border: 1px solid #fff4; border-radius: 12px; padding: 8px 14px 9px; text-align: left; }
#mi-boca b { display: block; font-size: 12px; color: #ffd34d; letter-spacing: .04em; margin-bottom: 1px; }
#mi-boca p { font-size: 15px; line-height: 1.28; text-wrap: pretty; }
#mi-boca p.narra { font-style: italic; opacity: .92; }
#mi-boca small { display: block; font-size: 12px; opacity: .75; font-style: italic; margin-top: 2px; }
#mi-boca em { position: absolute; right: 10px; bottom: 4px; font-style: normal; font-size: 11px; opacity: .6; }
.mi-panel { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: min(74vw, 540px); max-height: calc(100vh - 24px); overflow: auto; background: #15171ff5; border: 1px solid #fff5; border-radius: 14px; padding: 12px 14px; text-align: center; touch-action: pan-y; }
.mi-panel h3 { font-size: 12px; letter-spacing: .1em; text-transform: uppercase; color: #ffd34d; margin-bottom: 5px; }
.mi-panel p { font-size: 15px; line-height: 1.3; margin-bottom: 8px; }
.mi-panel .mi-nota { font-size: 12px; opacity: .8; }
.mi-panel .mi-rima { white-space: pre-line; font-size: 15px; min-height: 2.6em; }
.mi-ops, .mi-zona { display: flex; flex-direction: column; gap: 7px; align-items: stretch; }
.mi-zona { align-items: center; }
.mi-ops.mi-muchas { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; }
.mi-ops.mi-muchas button { font-size: 12px !important; padding: 4px 8px !important; line-height: 1.2; min-height: 0 !important; }
#mi-elegir:has(.mi-muchas) { width: min(92vw, 760px); }
#mi-elegir:has(.mi-muchas) p { font-size: 13px; margin-bottom: 5px; }
.mi-panel button { background: #0007; border: 1px solid #fff8; border-radius: 10px; padding: 9px 12px; font-size: 14px; font-weight: 600; white-space: pre-line; }
.mi-panel button small { display: block; font-weight: 400; font-size: 11px; opacity: .75; }
.mi-panel button:disabled { opacity: .4; }
.mi-panel button.mi-primario { background: #ffd34d; color: #2a1c05; border-color: #ffd34d; }
.mi-panel button.mi-remate { text-align: left; font-weight: 500; width: 100%; }
.mi-panel button.mi-soplo { border-color: #ffd34d; box-shadow: 0 0 0 2px #ffd34d88; }
.mi-panel button.mi-precio { display: inline-block; min-width: 86px; }
.mi-zona:has(.mi-precio) { flex-direction: row; justify-content: center; }
.mi-compas { width: 92px; height: 92px; border-radius: 50% !important; font-size: 30px !important; background: #7a1f33 !important; }
.mi-compas.mi-ahora { background: #e8a11c !important; }
.mi-marcador { font-size: 18px; letter-spacing: .1em; min-height: 1.3em; margin-bottom: 6px; }
.mi-lienzo { border-radius: 8px; touch-action: none; display: block; margin: 0 auto; }
.mi-ficha { display: flex; justify-content: center; gap: 22px; margin: 6px 0 10px; }
.mi-ficha small { display: block; font-size: 10px; text-transform: uppercase; letter-spacing: .08em; opacity: .7; }
.mi-ficha b { font-size: 17px; }
#mi-fundido { position: absolute; inset: 0; background: #000; display: flex; align-items: center; justify-content: center; font-size: 22px; font-weight: 700; letter-spacing: .04em; text-align: center; padding: 0 12vw; }
#mi-titulo { position: absolute; inset: 0; background: #000c; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; text-shadow: 0 2px 12px #000; }
#mi-titulo strong { font-size: clamp(34px, 15vh, 70px); letter-spacing: .08em; }
#mi-titulo span { font-size: 15px; opacity: .9; }
#mi-fallo h3 { color: #ff8a7a; }
#mi-fin { position: absolute; inset: 0; background: #0b0c10f2; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; text-align: center; padding: 0 10vw; }
#mi-fin strong { font-size: clamp(34px, 15vh, 70px); letter-spacing: .08em; line-height: 1; }
#mi-fin .f { font-size: 18px; letter-spacing: .5em; opacity: .9; }
#mi-fin .final { font-size: 15px; color: #ffd34d; }
#mi-fin .dedicatoria { font-size: 15px; font-style: italic; line-height: 1.4; max-width: 560px; margin-top: 4px; }
#mi-fin button { margin-top: 10px; font-size: 15px; font-weight: 700; padding: 10px 22px; border-radius: 24px; border: 0; background: #ffd34d; color: #2a1c05; }
#mi-cumplida { position: absolute; left: 50%; top: calc(150px + ${SEG}top)); transform: translateX(-50%); width: max-content; max-width: min(64vw, 520px); background: #1f6f4af2; border: 1px solid #fff6; border-radius: 12px; padding: 8px 16px; text-align: center; pointer-events: none; }
#mi-cumplida small { display: block; font-size: 10px; letter-spacing: .12em; text-transform: uppercase; opacity: .85; }
#mi-cumplida b { display: block; font-size: 17px; }
#mi-cumplida p { font-size: 12px; line-height: 1.35; opacity: .95; }
#mi-boton { position: absolute; right: calc(12px + ${SEG}right)); bottom: calc(142px + ${SEG}bottom)); width: 62px; height: 62px; border-radius: 50%; background: #c8930ad9; border: 2px solid #ffe9a6; font-size: 12px; font-weight: 800; line-height: 1.05; padding: 0; z-index: 2; }
#mi-movil { text-align: left; width: min(60vw, 380px); }
#mi-movil dl { display: grid; grid-template-columns: auto 1fr; gap: 3px 12px; font-size: 13px; margin-bottom: 8px; }
#mi-movil dt { opacity: .7; } #mi-movil dd { font-weight: 600; }
#mi-movil h4 { font-size: 11px; letter-spacing: .1em; text-transform: uppercase; opacity: .7; margin: 6px 0 3px; }
@media (max-height: 360px) { #mi-obj { left: calc(124px + ${SEG}left)); } #mi-cont { top: calc(120px + ${SEG}top)); } }
`;

const el = (etiqueta, props = {}, ...hijos) => { const n = Object.assign(document.createElement(etiqueta), props); n.append(...hijos); return n; };

export function crearInterfaz({ partida, estadoMotor = () => ({}), registro = null } = {}) {
  document.head.append(el('style', { textContent: CSS }));
  const raiz = el('div', { id: 'mi' });
  for (const ev of ['pointerdown', 'pointermove', 'touchmove']) raiz.addEventListener(ev, e => { if (e.target !== raiz) e.stopPropagation(); });

  // ---------- Piezas ----------
  const cab = el('small'), obj = el('b'), metros = el('i');
  const bMovil = el('button', { id: 'mi-b-movil', type: 'button', textContent: '📱', hidden: true, ariaLabel: 'Móvil del juego' });
  const panelObj = el('div', { id: 'mi-obj', hidden: true }, el('div', { className: 't' }, cab, obj, metros), bMovil);
  const cont = el('div', { id: 'mi-cont' });
  const ayuda = el('div', { id: 'mi-ayuda', hidden: true });
  const msg = el('div', { id: 'mi-msg', hidden: true });
  const velo = el('div', { id: 'mi-velo', hidden: true });
  const bocaN = el('b'), bocaT = el('p'), bocaS = el('small'), bocaM = el('em', { textContent: 'toca ▸' });
  const boca = el('div', { id: 'mi-boca', hidden: true }, bocaN, bocaT, bocaS, bocaM);
  const panel = el('div', { className: 'mi-panel', hidden: true });
  const fundido = el('div', { id: 'mi-fundido', hidden: true });
  const titulo = el('div', { id: 'mi-titulo', hidden: true });
  const cumplida = el('div', { id: 'mi-cumplida', hidden: true });
  const finP = el('div', { id: 'mi-fin', hidden: true });
  const bCtx = el('button', { id: 'mi-boton', type: 'button', hidden: true });
  raiz.append(panelObj, cont, ayuda, msg, cumplida, bCtx, velo, boca, panel, fundido, titulo, finP);
  document.body.append(raiz);

  // ---------- Estado ----------
  let dialogo = null, eleccion = null, juego = null, fund = null, tit = null, fallo = null, movil = false, fin = null;
  let tAyuda = 0, tMsg = 0, tCumplida = 0, pulsado = false, tLinea = 0;

  const ui = {
    get bloqueado() { return !!(dialogo?.bloquea || eleccion || juego || fund || tit || fallo || movil || fin); },

    // Sin objetivo (bocadillos, minijuegos, fallo) el panel se esconde entero: una barra vacía no dice nada.
    cabecera(def) { cab.textContent = def ? `${def.libre ? 'Siguiente · ' : ''}${def.id} · ${def.titulo}` : ''; panelObj.hidden = !obj.textContent; },
    objetivo(texto) { obj.textContent = texto || ''; panelObj.hidden = !texto; },
    distancia(m) { metros.textContent = m == null ? '' : m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`; },

    /** Bocadillos. Con bloquea se pasan tocando la pantalla; sin él avanzan solos y no paran el juego. */
    decir(lineas, { bloquea = true } = {}) {
      const h = { hecho: !lineas.length, lineas, i: 0, bloquea, t: 0 };
      if (h.hecho) return h;
      if (dialogo) dialogo.hecho = true;
      dialogo = h;
      pintarLinea();
      return h;
    },
    elegir(cabeza, opciones) {
      const h = { hecho: false, valor: null };
      eleccion = h;
      panel.id = 'mi-elegir';
      // Con muchas opciones (los remates de III-7 son seis), dos columnas y letra más prieta para que quepan a 844×390.
      const ops = el('div', { className: 'mi-ops' + (opciones.length > 4 ? ' mi-muchas' : '') });
      opciones.forEach((o, i) => {
        const b = el('button', { type: 'button', textContent: o.texto });
        if (o.nota) b.append(el('small', { textContent: o.nota }));
        b.dataset.opcion = String(i);
        b.addEventListener('click', () => { h.valor = i; h.hecho = true; eleccion = null; cerrarPanel(); });
        ops.append(b);
      });
      panel.replaceChildren(...[cabeza.titulo && el('h3', { textContent: cabeza.titulo }), el('p', { textContent: (cabeza.quien ? cabeza.quien + ': ' : '') + cabeza.pregunta }), ops].filter(Boolean));
      abrirPanel();
      return h;
    },
    minijuego(nombre, datos) {
      const h = { hecho: false, resultado: null, nombre };
      const fn = MINIJUEGOS[nombre] || { genero, trato }[nombre];
      if (!fn) { console.error(`Misiones: no existe el minijuego «${nombre}»`); h.hecho = true; return h; }
      panel.id = 'mi-juego';
      panel.dataset.juego = nombre;
      panel.replaceChildren();
      const fin = (resultado, extra = {}) => { if (h.hecho) return; h.resultado = resultado; h.vars = extra.vars; h.hacer = extra.hacer; h.hecho = true; juego = null; cerrarPanel(); };
      const j = fn(panel, datos, fin, { partida }) || {};
      juego = { h, j };
      h.estado = () => j.estado?.();
      abrirPanel();
      return h;
    },
    fundido(texto, segundos = 2.2) { const h = { hecho: false, medio: false, t: 0, dur: Math.max(1.2, segundos), texto }; fund = h; fundido.textContent = texto; fundido.style.opacity = 0; fundido.hidden = false; return h; },
    titulo(texto, sub, segundos = 3.5) { const h = { hecho: false, t: 0, dur: segundos }; tit = h; titulo.replaceChildren(el('strong', { textContent: texto }), el('span', { textContent: sub })); titulo.style.opacity = 0; titulo.hidden = false; return h; },
    fallo({ titulo: nombre, texto }) {
      const h = { hecho: false };
      fallo = h;
      panel.id = 'mi-fallo';
      const b = el('button', { type: 'button', className: 'mi-primario', textContent: 'Reintentar desde el último control' });
      b.addEventListener('click', () => { h.hecho = true; fallo = null; cerrarPanel(); });
      panel.replaceChildren(el('h3', { textContent: `Misión fallida · ${nombre}` }), el('p', { textContent: texto }), b);
      abrirPanel();
      return h;
    },
    /** Pantalla de FIN: título, final conseguido, dedicatoria (si la hay) y «Seguir en el pueblo». */
    fin({ final, dedicatoria = [] }) {
      const h = { hecho: false };
      fin = h;
      const b = el('button', { type: 'button', textContent: 'Seguir en el pueblo' });
      const t0 = performance.now();
      b.addEventListener('click', () => { if (performance.now() - t0 < 600) return; h.hecho = true; fin = null; finP.hidden = true; });
      finP.replaceChildren(el('strong', { textContent: "L'ARBRONX" }), el('span', { className: 'f', textContent: 'FIN' }),
        ...(final ? [el('span', { className: 'final', textContent: `Final: ${final}` })] : []),
        ...(dedicatoria.length ? [el('p', { className: 'dedicatoria' }, ...dedicatoria.flatMap((l, i) => (i ? [el('br'), l] : [l])))] : []), b);
      finP.hidden = false; cumplida.hidden = true; tCumplida = 0;
      return h;
    },
    cumplida({ id, titulo: nombre, medallas, todas, recompensa }) {
      cumplida.replaceChildren(el('small', { textContent: `Misión cumplida · ${id}` }), el('b', { textContent: nombre }),
        el('p', { textContent: [...recompensa, todas ? `Medallas: ${medallas.length} de ${todas}${medallas.length ? ' (' + medallas.join(' · ') + ')' : ''}` : ''].filter(Boolean).join('  ·  ') }));
      cumplida.hidden = false; tCumplida = 6;
    },
    ayuda(texto, segundos = 7) { ayuda.textContent = texto; ayuda.hidden = false; tAyuda = segundos; },
    /** Varios mensajes seguidos se apilan (hasta tres) en vez de pisarse. */
    mensaje({ de, texto }) {
      if (msg.hidden) msg.replaceChildren();
      while (msg.childNodes.length >= 6) { msg.firstChild.remove(); msg.firstChild.remove(); }
      msg.append(el('b', { textContent: `📱 ${de || 'Mensaje'}` }), el('span', { textContent: texto, style: 'display:block' }));
      msg.hidden = false; tMsg = 9;
    },
    boton(texto) { bCtx.hidden = !texto; if (texto) bCtx.textContent = texto; pulsado = false; },
    /** ¿Se ha pulsado el botón contextual desde la última vez que se preguntó? */
    pulsado() { const p = pulsado; pulsado = false; return p; },

    contadores(e) {
      const b = e.historia.banderas, chips = [];
      if (b['hud.alarma'] && e.alarma.campanas > 0) chips.push(['🔔'.repeat(e.alarma.campanas) + ' Alarma', true]);
      if (b['hud.tinta']) chips.push([`Tinta ${Math.round(e.jugador.tinta)}`]);
      const genero = e.dealing.encima.reduce((s, x) => s + x.cantidad, 0);
      if (b['hud.genero'] && genero) chips.push([`Bolsa ${genero}`]);
      // El dinero no va aquí: ya lo enseña el contador del HUD (arriba a la derecha).
      if (b['hud.radioPatio']) chips.push([`Radio Patio ${Math.round(e.radioPatio.D1)}`]);
      if (b['hud.fama']) chips.push([`Fama ${Math.round(e.jugador.fama)}`]);
      if (b['hud.investigacion']) chips.push([`Investigación ${Math.round(e.investigacion.valor)}`]);
      const firma = chips.map(c => c[0]).join('|');
      if (firma !== cont.dataset.firma) { cont.dataset.firma = firma; cont.replaceChildren(...chips.map(([t, alerta]) => el('span', { textContent: t, className: alerta ? 'alerta' : '' }))); }
      bMovil.hidden = !b.movil;
    },

    /** Quita lo de la misión en curso (no la «misión cumplida» ni los avisos). */
    limpiar() {
      if (dialogo) dialogo.hecho = true;
      dialogo = eleccion = juego = fallo = null;
      boca.hidden = true; cerrarPanel();
      ui.boton(null); ui.distancia(null);
      ui.cabecera(null); ui.objetivo(null);
    },

    paso(dt) {
      if (tAyuda > 0 && (tAyuda -= dt) <= 0) ayuda.hidden = true;
      if (tMsg > 0 && (tMsg -= dt) <= 0) msg.hidden = true;
      if (tCumplida > 0 && (tCumplida -= dt) <= 0) cumplida.hidden = true;
      tLinea += dt;
      if (dialogo && !dialogo.bloquea) { dialogo.t += dt; if (dialogo.t > Math.max(3, dialogo.lineas[dialogo.i].texto.length * 0.07)) avanzar(true); }
      juego?.j.paso?.(dt);
      for (const [h, nodo] of [[fund, fundido], [tit, titulo]]) {
        if (!h) continue;
        h.t += dt;
        nodo.style.opacity = Math.max(0, Math.min(1, h.t / 0.5, (h.dur - h.t) / 0.5));
        if (h.t >= h.dur / 2) h.medio = true;
        if (h.t >= h.dur) { h.hecho = true; nodo.hidden = true; if (h === fund) fund = null; else tit = null; }
      }
      velo.hidden = !(dialogo?.bloquea);
    },

    /** Para las pruebas: qué hay en pantalla. */
    estado: () => ({
      dialogo: dialogo && !dialogo.hecho ? { i: dialogo.i, de: dialogo.lineas.length, bloquea: dialogo.bloquea, texto: dialogo.lineas[dialogo.i].texto } : null,
      eleccion: !!eleccion, minijuego: juego ? { nombre: juego.h.nombre, ...(juego.j.estado?.() || {}) } : null, fundido: !!fund, titulo: !!tit, fallo: !!fallo,
      movil, fin: !!fin, boton: bCtx.hidden ? null : bCtx.textContent, bloqueado: ui.bloqueado,
    }),
  };

  // Un panel recién abierto no acepta pulsaciones durante un instante: el toque que cierra el último bocadillo
  // (se avanza al apoyar el dedo) llegaba como `click` al panel que se abría debajo y elegía una opción sin querer.
  let tPanel = 0;
  function abrirPanel() { panel.hidden = false; tPanel = performance.now(); }
  panel.addEventListener('click', e => { if (performance.now() - tPanel < 350) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  function cerrarPanel() { panel.hidden = true; panel.replaceChildren(); panel.removeAttribute('data-juego'); movil = false; }
  function pintarLinea() {
    const l = dialogo.lineas[dialogo.i];
    bocaN.textContent = l.nombre || ''; bocaN.hidden = !l.nombre;
    bocaT.textContent = l.texto; bocaT.className = l.nombre ? '' : 'narra';
    bocaS.textContent = l.trad || ''; bocaS.hidden = !l.trad;
    bocaM.hidden = !dialogo.bloquea;
    boca.hidden = false;
    dialogo.t = 0; tLinea = 0;
  }
  function avanzar(solo = false) {
    if (!dialogo || dialogo.hecho) return;
    if (!solo && tLinea < 0.25) return;   // un toque doble no se salta dos líneas
    if (++dialogo.i >= dialogo.lineas.length) { dialogo.hecho = true; dialogo = null; boca.hidden = true; velo.hidden = true; return; }
    pintarLinea();
  }

  // ---------- Entrada ----------
  for (const n of [velo, boca]) n.addEventListener('pointerdown', e => { e.preventDefault(); if (dialogo?.bloquea) avanzar(); });
  bCtx.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); pulsado = true; });
  addEventListener('keydown', e => {
    if (e.repeat || !raiz.isConnected || document.body.classList.contains('en-cine')) return;
    if (dialogo?.bloquea && ['Enter', 'Space', 'KeyQ'].includes(e.code)) { e.preventDefault(); avanzar(); }
    else if (!bCtx.hidden && !ui.bloqueado && ['KeyQ', 'Enter'].includes(e.code)) pulsado = true;
    else if (eleccion && /^Digit[1-9]$/.test(e.code)) panel.querySelector(`[data-opcion="${+e.code.slice(5) - 1}"]`)?.click();
  });

  // ---------- Móvil del juego (mínimo: misión, contadores, contactos) ----------
  const CONTACTOS = { 'contacto.bigs': 'Big S · rebaja multas' };
  bMovil.addEventListener('pointerdown', e => {
    e.preventDefault(); e.stopPropagation();
    if (ui.bloqueado) return;
    const e0 = partida.estado, h = e0.historia, m = estadoMotor(), dl = el('dl');
    const fila = (a, b) => dl.append(el('dt', { textContent: a }), el('dd', { textContent: b }));
    fila('Misión', m.titulo ? `${m.activa} · ${m.titulo}` : 'Ninguna en curso');
    if (m.objetivo) fila('Nota', m.objetivo);
    if (h.desalojoDias != null) fila('Desalojo de Lemuria', `${h.desalojoDias} días`);
    if (h.deuda.nave) fila('Deuda con la nave', `${h.deuda.nave} €`);
    if (h.deuda.proximoVencimiento) fila('Próximo plazo', `${h.deuda.proximoVencimiento.cantidad} € · día ${h.deuda.proximoVencimiento.dia}`);
    if (h.deuda.porron) fila('Le debes al Porró', `${h.deuda.porron} €`);
    if (registro) fila('Historia', `${registro.lista.filter(r => e0.misiones.estados[r.id]?.estado === 'completada').length} de ${registro.lista.length} misiones`);
    const contactos = Object.entries(CONTACTOS).filter(([k]) => h.banderas[k]).map(([, v]) => v);
    const cerrar = el('button', { type: 'button', className: 'mi-primario', textContent: 'Cerrar' });
    cerrar.addEventListener('click', () => cerrarPanel());
    panel.id = 'mi-movil';
    panel.replaceChildren(el('h3', { textContent: 'Móvil' }), dl, el('h4', { textContent: 'Contactos' }), el('p', { className: 'mi-nota', textContent: contactos.join(' · ') || 'Ninguno' }), cerrar);
    movil = true;
    abrirPanel();
  });

  return ui;
}
