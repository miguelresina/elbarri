// Policía: la capa caliente de Radio Patio (docs/03-jugabilidad.md §6). Calor de 0 a 5 campanas que sube con
// el riesgo del dealing y con lo que emitan las misiones, agentes que te buscan, detención y vuelta a jugar.
// Se carga con una etiqueta <script type="module"> en index.html. API en window.__policia y eventos `policia:*`,
// documentados en SISTEMAS.md («Policía»). `?policia=0` no carga el sistema.
import { partida } from '../guardado/estado.js';
import * as L from './logica.js';
import { crearMundo } from './mundo.js';

const $ = id => document.getElementById(id);
const emitir = (nombre, detail = {}) => dispatchEvent(new CustomEvent(nombre, { detail }));
const SEG = 'env(safe-area-inset-';
const CALABOZO = { x: -28, y: -39 };   // dependencias del Ajuntament (misiones/CANON.md, detalle 27)
const CSS = `
#p-marca { position: fixed; left: calc(150px + ${SEG}left)); top: calc(54px + ${SEG}top)); z-index: 3; display: flex; align-items: center; gap: 6px; padding: 3px 9px; pointer-events: none;
  font: 700 12px var(--letra, system-ui, sans-serif); color: var(--crema, #fff); background: var(--noche, #000b); border: 1.5px solid var(--crema, #fffc); border-radius: 8px; box-shadow: 0 0 0 1.5px var(--tinta, #000); }
#p-marca i { width: 11px; height: 11px; border-radius: 50%; border: 1.5px solid var(--crema, #fff); display: inline-block; }
#p-marca i.on { background: var(--mostaza, #e8a11c); }
#p-marca.visto { background: var(--rojo, #b3261e); }
#p-marca.visto i.on { background: var(--crema, #fff); }
#p-hoja { position: fixed; left: 50%; top: 50%; transform: translate(-50%, -50%); z-index: 9; width: min(420px, calc(100vw - 40px)); padding: 12px 14px; font: 500 13px var(--letra, system-ui, sans-serif); }
#p-hoja:not(.ui-panel) { background: #15171ff2; color: #fff; border: 1px solid #fff5; border-radius: 12px; }
#p-hoja h3 { font-size: 15px; margin-bottom: 4px; } #p-hoja p { padding: 4px 0; border-top: 1px solid #0002; }
#p-hoja button { width: 100%; margin-top: 8px; min-height: 38px; font: 700 14px var(--letra, system-ui, sans-serif); touch-action: manipulation; }
#p-negro { position: fixed; inset: 0; background: #000; z-index: 8; opacity: 0; pointer-events: none; transition: opacity .35s; }
@media (max-height: 360px) { #p-marca { left: calc(124px + ${SEG}left)); } }
`;

L.registrarAcciones(partida);

function montar(juego) {
  const e = () => partida.estado;
  const api = { logica: L, manual: false, azar: Math.random };
  const mundo = crearMundo({ juego, azar: () => api.azar(), sprite: new URLSearchParams(location.search).get('agente') || undefined });

  // ---------- Interfaz: marcador de campanas y hoja de detención ----------
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: CSS }));
  const marca = Object.assign(document.createElement('div'), { id: 'p-marca', hidden: true });
  const bolas = Array.from({ length: L.CFG.max }, () => marca.appendChild(document.createElement('i')));
  const texto = marca.appendChild(document.createElement('span'));
  const negro = Object.assign(document.createElement('div'), { id: 'p-negro' });
  document.body.append(marca, negro);
  const avisar = t => (window.__dealing?.ui?.aviso ? window.__dealing.ui.aviso(t) : console.info('Policía:', t));
  let hoja = null;
  function cerrarHoja() { hoja?.remove(); hoja = null; }
  function hojaDetencion(r) {
    cerrarHoja();
    hoja = Object.assign(document.createElement('div'), { id: 'p-hoja', className: 'ui-panel' });
    for (const ev of ['pointerdown', 'touchmove', 'touchstart']) hoja.addEventListener(ev, x => x.stopPropagation());
    const linea = t => Object.assign(document.createElement('p'), { textContent: t });
    hoja.append(Object.assign(document.createElement('h3'), { textContent: 'Detenido' }),
      linea(r.perdido.length ? `Te quitan ${r.perdido.map(l => `${l.cantidad} de ${l.producto}`).join(', ')}.` : 'No llevabas nada encima.'),
      linea(r.multa ? `Multa: ${r.multa} €.` : 'No llevabas dinero: sin multa.'),
      linea(`${r.horas} horas de calabozo en el Ajuntament. Sales a la calle.`));
    const b = Object.assign(document.createElement('button'), { className: 'ui-boton activo', textContent: 'Seguir' });
    b.addEventListener('click', cerrarHoja);
    hoja.appendChild(b);
    document.body.appendChild(hoja);
  }

  // ---------- Calor ----------
  let calor = L.propio(e()).calor, sinVer = 99, visto = false, persecucion = false, tNota = 0;
  if (L.nivel(calor) !== e().alarma.campanas) calor = e().alarma.campanas;
  const nivel = () => L.nivel(calor);
  /** Parada: lo pide una misión (`pausar`) o hay una misión en curso que no ha dado permiso. */
  let permiso = false;
  const parada = () => L.propio(e()).pausado || (!!e().misiones.activa && !permiso);

  function escribir(antes, motivo) {
    const n = nivel();
    partida.hacer('policiaNivel', { calor });
    if (n === antes) return;
    emitir('policia:nivel', { nivel: n, antes, motivo });
    emitir('alarma:cambio', { nivel: n });
    if (n > antes) avisar(n >= 2 ? `${n} campanas: te buscan` : 'Una campana: los vecinos avisan');
    else if (n === 0) { avisar('Te han perdido la pista'); emitir('policia:perdido', {}); }
  }
  function poner(nuevo, motivo, donde) {
    const antes = nivel(), subia = nuevo > calor;
    calor = nuevo;
    if (subia) { sinVer = 0; const o = juego.conduce || juego.jugador; mundo.marcarVista(donde?.x ?? o.x, donde?.y ?? o.y); }
    if (nivel() !== antes) escribir(antes, motivo);
  }
  /** Suma calor: subir(0.5, { motivo, x, y, tope }). En juego libre no pasa de 4 campanas. */
  api.subir = (delta, { motivo = 'delito', x, y, tope } = {}) => {
    if (parada() && !permiso) return nivel();
    poner(L.subir(calor, delta, tope ?? L.CFG.maxLibre), motivo, x === undefined ? null : { x, y });
    emitir('policia:delito-visto', { motivo, delta, nivel: nivel() });
    return nivel();
  };
  /** Pone las campanas exactas (0-5), saltándose el tope: para misiones. */
  api.fijar = (n, { motivo = 'mision' } = {}) => { poner(Math.max(0, Math.min(L.CFG.max, n)) + (n > 0 ? 0.5 : 0), motivo); if (n <= 0) mundo.limpiar(); return nivel(); };
  api.limpiar = (motivo = 'limpiar') => { poner(0, motivo); mundo.limpiar(); visto = false; };
  /** Para o reanuda la policía libre (queda guardado). Con una misión en curso está parada sola salvo `permitirEnMision(true)`. */
  api.pausar = (valor = true) => { partida.hacer('policiaPausa', { valor }); if (valor) mundo.limpiar(); };
  api.permitirEnMision = (valor = true) => { permiso = !!valor; };

  /** Detención: pierdes el género (lo resuelve el dealing), multa, calabozo y vuelta a la calle. */
  api.detener = ({ silencio = false } = {}) => {
    const n = Math.max(1, nivel()), d = window.__dealing;
    let rd = null;
    if (d) { const m = juego.conduce && d.maletero(); rd = d.pillar('detencion', { silencio: true, maletero: m?.id ?? null }); }
    partida.hacer('policiaDetener', { nivel: n, calabozo: !!rd?.calabozo, sinMulta: !!rd?.multa });
    const r = { ...L.propio(e()).ultimo, perdido: rd?.perdido || [], multa: (L.propio(e()).ultimo.multa || 0) + (rd?.multa || 0) };
    calor = 0; visto = false; sinVer = 99;
    mundo.limpiar();
    negro.style.opacity = 1; setTimeout(() => (negro.style.opacity = 0), 700);
    if (juego.conduce) { juego.conduce.v = 0; juego.accion(); }
    const [x, y] = juego.mapa.puntoLibre(CALABOZO.x, CALABOZO.y, 0.6);
    Object.assign(juego.jugador, { x, y, vel: 0 });
    juego.jugador.colocar();
    window.__carga?.prepararZona?.(x, y);
    emitir('policia:nivel', { nivel: 0, antes: n, motivo: 'detencion' }); emitir('alarma:cambio', { nivel: 0 });
    emitir('policia:detenido', r);
    if (!silencio) hojaDetencion(r);
    return r;
  };

  api.estado = () => ({ nivel: nivel(), calor, visto, persecucion, parada: parada(), agentes: mundo.agentes.length, coche: !!mundo.coche, ropa: mundo.ropa.join(',') || 'uniforme', ...(({ detenciones, multas }) => ({ detenciones, multas }))(L.propio(e())) });
  api.agentes = () => mundo.agentes.map(a => ({ x: a.x, y: a.y, llegado: a.llegado }));
  /** Lleva a un punto al primer agente que haya, o pone uno si no hay (misiones y pruebas). El número lo manda el nivel. */
  api.ponerAgente = (x, y, i = 0) => { const a = mundo.agentes[i] || mundo.agentes[0] || mundo.ponerAgente(x, y); a.x = x; a.y = y; a.ronda = null; a.cerca = Infinity; return { x, y }; };
  /** El coche patrulla, si ha salido: { x, y }. Con (x, y, rumbo) lo lleva a ese punto (misiones y pruebas). */
  api.coche = (x, y, rumbo) => { const c = mundo.coche; if (!c) return null; if (x !== undefined) { c.x = x; c.y = y; if (rumbo !== undefined) c.rumbo = rumbo; c.v = 0; } return { x: c.x, y: c.y }; };
  api.marcas = () => (juego.cine?.activa ? [] : mundo.marcas());
  api.cerrarHoja = cerrarHoja;
  /** Viste a los agentes con el recortable de sprites/<nombre>/ (null vuelve al muñeco de uniforme). */
  api.vestir = nombre => mundo.vestir(nombre);
  Object.defineProperty(api, 'nivel', { get: nivel });

  // ---------- De dónde viene el calor ----------
  const D = L.DELITOS;
  addEventListener('dealing:venta', ev => { const t = Math.min(3, ev.detail.testigos || 0); if (t) api.subir(D.venta_vista * t, { motivo: 'venta_vista' }); });
  addEventListener('dealing:sospecha', ev => api.subir(D.sospecha, { motivo: 'sospecha', x: ev.detail.x, y: ev.detail.y }));
  addEventListener('dealing:pillado', ev => { if (ev.detail.motivo !== 'detencion') api.limpiar('pillado'); });
  addEventListener('accion:robar', ev => api.subir(D.robo, { motivo: 'robo', x: ev.detail.x, y: ev.detail.y }));
  addEventListener('accion:pegar', ev => { if (ev.detail.acierto) api.subir(D.agresion, { motivo: 'agresion', x: ev.detail.x, y: ev.detail.y }); });
  addEventListener('vehiculo:peaton', ev => api.subir(D.atropello, { motivo: 'atropello', x: ev.detail.x, y: ev.detail.y }));
  // Para misiones y otros sistemas: dispatchEvent(new CustomEvent('policia:delito', { detail: { gravedad: 1, motivo, x, y } }))
  addEventListener('policia:delito', ev => api.subir(ev.detail?.gravedad ?? 1, { ...ev.detail, tope: ev.detail?.tope }));
  addEventListener('cine:inicio', () => { mundo.ocultar(true); cerrarHoja(); });
  addEventListener('cine:fin', () => mundo.ocultar(false));

  // ---------- Cada fotograma ----------
  function pintar(activo) {
    const n = nivel();
    marca.hidden = !activo || (calor < 0.05 && !mundo.agentes.length);
    if (marca.hidden) return;
    bolas.forEach((b, i) => b.classList.toggle('on', i < n));
    marca.classList.toggle('visto', visto);
    const t = visto ? 'Te han visto' : n >= 2 ? 'Te buscan' : n === 1 ? 'Vecinos avisan' : 'Se enfría';
    if (texto.textContent !== t) texto.textContent = t;
  }
  api.paso = (dt = 1 / 60) => {
    const activo = !!$('inicio')?.hidden && !juego.cine?.activa;
    if (!activo) return pintar(false);
    if (parada()) { if (mundo.agentes.length || mundo.coche) mundo.limpiar(); visto = false; marca.hidden = true; return; }
    // Otro sistema ha movido las campanas (el dealing al saltarse un control, una misión): se adopta.
    const c = e().alarma.campanas;
    if (c !== nivel()) { const antes = nivel(); calor = c + (c > 0 ? 0.5 : 0); sinVer = 0; emitir('policia:nivel', { nivel: c, antes, motivo: 'externo' }); }
    const r = mundo.paso(dt, nivel());
    visto = r.visto;
    sinVer = visto ? 0 : sinVer + dt;
    const antes = nivel();
    calor = L.enfriar(calor, dt, { sinVer, fuera: r.fuera, llegando: r.llegando });
    if (nivel() !== antes) escribir(antes, 'enfriar');
    const ahora = nivel() >= 2;
    if (ahora !== persecucion) { persecucion = ahora; emitir('policia:persecucion', { activa: ahora }); }
    if (visto) { tNota -= dt; if (tNota <= 0) { tNota = 3; emitir('policia:visto', { nivel: nivel() }); } } else tNota = 0;
    // El calor continuo se apunta sin avisar a nadie (se guarda con el siguiente guardado).
    partida.anotar(est => { (est.sistemas.policia ||= {}).calor = Math.round(calor * 100) / 100; });
    if (r.pillado) api.detener();
    pintar(true);
  };

  let t0 = performance.now();
  (function bucle(ahora) {
    requestAnimationFrame(bucle);
    const dt = Math.min(0.05, Math.max(0, (ahora - t0) / 1000));
    t0 = ahora;
    if (!api.manual) { try { api.paso(dt); } catch (err) { console.error('Policía:', err); } }
  })(t0);

  window.__policia = juego.policia = api;
  emitir('policia:listo', {});
  return api;
}

if (new URLSearchParams(location.search).get('policia') !== '0') {
  const t = setInterval(() => {
    const J = window.__juego, b = $('b-jugar');
    if (!J || !(J.guardado || (b && !b.disabled))) return;
    clearInterval(t);
    try { montar(J); } catch (err) { console.error('Policía: no ha podido arrancar', err); }
  }, 100);
}
