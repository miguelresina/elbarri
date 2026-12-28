// Combate mínimo a puños: rivales que se acercan y pegan, golpe y esquiva, vida y caída con vuelta al punto de control.
// Las reglas están en logica.js (sin DOM); aquí van las figuras, los botones, la barra de vida y la API.
// Documentado en SISTEMAS.md («Combate»). principal.js llama a crearCombate(juego) y a juego.combate.paso(dt).
import * as THREE from '../../vendor/three.module.js';
import { partida } from '../guardado/estado.js';
import { AJUSTES, crearPelea, crearRival, golpear, herir, esquivar, avanzar, regenerar, subirHabilidad, enPie } from './logica.js';

const SEG = 'env(safe-area-inset-';
// Solo posición y tamaño: el color, la letra y el borde los pone interfaz/interfaz.css (clases ui-ficha y ui-panel).
const CSS = `
#c-esquivar { position: fixed; right: calc(12px + ${SEG}right)); bottom: calc(74px + ${SEG}bottom)); width: 62px; height: 62px; font-size: 11px; z-index: 3; }
body.en-vehiculo #c-esquivar, body.en-cine #c-esquivar { display: none !important; }
/* Durante una pelea, el hueco derecho del rombo es para esquivar. */
body.en-combate #d-ctx { display: none !important; }
#c-vida { position: fixed; left: 50%; top: calc(8px + ${SEG}top)); transform: translateX(-50%); width: 150px; height: 16px; padding: 2px; z-index: 4; pointer-events: none; border-radius: 9px; background: #000a; border: 2px solid #fffc; box-sizing: border-box; }
#c-vida i { display: block; height: 100%; width: 100%; border-radius: 6px; background: #5fd08a; transition: width .15s, background .3s; }
#c-vida.baja i { background: #ff7a6b; }
/* Pantalla estrecha: centrada en el hueco entre la barra de iconos y el marcador de dinero, no en la pantalla. */
@media (max-width: 760px) { #c-vida { left: calc(50% + 64px); } }
#c-barras { position: fixed; inset: 0; pointer-events: none; overflow: hidden; z-index: 1; }
.c-barra { position: absolute; left: 0; top: 0; width: 46px; height: 7px; border-radius: 4px; background: #000a; border: 1px solid #fffc; box-sizing: border-box; }
.c-barra i { display: block; height: 100%; border-radius: 3px; background: #ff7a6b; }
.c-barra b { position: absolute; left: 50%; top: -17px; transform: translateX(-50%); font: 900 15px system-ui, sans-serif; color: #ffd34d; text-shadow: 0 0 3px #000, 0 1px 2px #000; }
#c-fundido { position: fixed; inset: 0; background: #000; opacity: 0; pointer-events: none; transition: opacity .5s; z-index: 8; }
`;

const emitir = (tipo, detalle = {}) => dispatchEvent(new CustomEvent(tipo, { detail: detalle }));
const BLANCO = new THREE.Color('#ffffff'), ROJO = new THREE.Color('#ff5a4a');

export function crearCombate(juego) {
  const { mapa, escena, jugador } = juego;
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: CSS }));
  const el = (tag, props, padre = document.body) => padre.appendChild(Object.assign(document.createElement(tag), props));
  const vida = el('div', { id: 'c-vida', className: 'ui-panel', hidden: true }); const vidaI = el('i', {}, vida);
  const barras = el('div', { id: 'c-barras' });
  const fundido = el('div', { id: 'c-fundido' });
  const bEsquivar = el('button', { id: 'c-esquivar', className: 'boton m-rombo ui-ficha azul', textContent: 'Esquivar', hidden: true });

  let pelea = null, resolver = null, opciones = null;
  let vistas = new Map();       // id del rival → { f (figura), grupo, barra, caido }
  let control = null;           // último punto de control: {x, y}
  let caida = 0;                // > 0: el jugador está en el suelo (segundos que faltan para volver)
  let sinGolpes = 99, tRegenera = 0, tPose = 0;
  const cifras = { ganadas: 0, caidas: 0, fuera: 0 };
  const v3 = new THREE.Vector3();

  try {
    partida.definirAccion('combateFuera', e => { e.jugador.habilidades.pegar = subirHabilidad(e.jugador.habilidades.pegar); });
    partida.registrar('combate', {
      exportar: () => ({ control, cifras: { ...cifras } }),
      importar: d => {
        if (d && d.control && Number.isFinite(d.control.x) && Number.isFinite(d.control.y)) control = { x: d.control.x, y: d.control.y };
        if (d && d.cifras) for (const k of Object.keys(cifras)) if (Number.isFinite(d.cifras[k])) cifras[k] = d.cifras[k];
      },
    });
  } catch (e) { console.warn('Combate: sin guardado', e); }

  const salud = () => partida.estado?.jugador?.salud ?? 100;
  const ponerSalud = (valor, callado = false) => {
    valor = Math.max(0, Math.min(100, valor));
    try { callado ? partida.anotar(e => { e.jugador.salud = valor; }) : partida.hacer('salud', { valor }); } catch { /* sin guardado */ }
    pintarVida();
    if (!callado) emitir('jugador:salud', { salud: valor });
  };
  function pintarVida() {
    const s = salud();
    vida.hidden = !(pelea || caida > 0 || s < 100) || !document.getElementById('inicio')?.hidden;
    vidaI.style.width = Math.round(s) + '%';
    vida.classList.toggle('baja', s < 35);
  }
  const nivelPegar = () => partida.estado?.jugador?.habilidades?.pegar?.nivel || 0;
  const expulsar = (x, y, r) => mapa.expulsar(x, y, r);
  /** ¿Se puede andar en línea recta de a a b? (muestras cada 0,4 m) */
  function lineaLibre(ax, ay, bx, by) {
    const d = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(d / 0.4));
    for (let i = 1; i < n; i++) { const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n; if (mapa.edificioEn(x, y) || !mapa.libre(x, y, 0.3)) return false; }
    return true;
  }
  /**
   * Último recurso contra el atasco: un rival con turno que lleva AJUSTES.rodeo.atasco segundos sin acercarse y sin
   * línea libre hasta el jugador (ni rodeando lo consigue) se recoloca en un punto con paso libre, a 3-5 m.
   */
  function desatascar(j) {
    for (const r of pelea.rivales) {
      if (r.estado !== 'acerca' || !(r.atasco > AJUSTES.rodeo.atasco)) continue;
      r.atasco = 0; r.mejor = Infinity; r.intentos = 0; r.rodeo = 0;
      if (lineaLibre(r.x, r.y, j.x, j.y)) continue;
      const base = Math.atan2(r.y - j.y, r.x - j.x);
      busca: for (const dist of [4, 3, 5, 2.2]) for (let k = 0; k < 12; k++) {
        const a = base + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 6, x = j.x + Math.cos(a) * dist, y = j.y + Math.sin(a) * dist;
        if (mapa.edificioEn(x, y) || !mapa.libre(x, y, 0.5) || !lineaLibre(x, y, j.x, j.y)) continue;
        if (pelea.rivales.some(o => o !== r && o.estado !== 'ko' && Math.hypot(o.x - x, o.y - y) < 0.9)) continue;
        r.x = x; r.y = y; emitir('combate:recolocado', { id: r.id, x, y });
        break busca;
      }
    }
  }

  // ---------- Figuras de los rivales ----------
  function generico() {
    const g = new THREE.Group();
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.7, 0.6), new THREE.MeshLambertMaterial({ color: '#5a4a6a' }));
    m.position.y = 0.85; g.add(m);
    return { grupo: g, material: m.material, generico: true, segunVelocidad() {}, animar() {} };
  }
  function vestir(r) {
    const v = { f: null, grupo: new THREE.Group(), barra: el('div', { className: 'c-barra' }, barras), tumbo: 0, golpe: 0 };
    v.barraI = el('i', {}, v.barra); v.aviso = el('b', { textContent: '' }, v.barra);
    escena.add(v.grupo);
    vistas.set(r.id, v);
    const poner = f => { if (!vistas.has(r.id) || vistas.get(r.id) !== v) return; v.f = f; if (f.plana) f.ambiente = null; v.grupo.add(f.grupo); };
    const crear = quien => juego.planos?.crear ? juego.planos.crear(quien) : Promise.reject(new Error('sin figuras'));
    crear(r.quien || 'silbido-tipo').catch(() => crear('silbido-tipo')).then(poner, () => poner(generico()));
    return v;
  }
  function quitarVistas() {
    for (const v of vistas.values()) { escena.remove(v.grupo); v.barra.remove(); }
    vistas = new Map();
  }

  function pintarRivales(dt) {
    const sol = juego.ambiente?.sol?.color, cam = juego.camara3;
    for (const r of pelea ? pelea.rivales : []) {
      const v = vistas.get(r.id);
      if (!v) continue;
      const ko = r.estado === 'ko';
      v.tumbo += ((ko ? 1 : 0) - v.tumbo) * Math.min(1, dt * 9);
      v.golpe = Math.max(0, v.golpe - dt);
      const suelo = mapa.alturaEn(r.x, r.y) + 0.05;
      // Al preparar el golpe se echa atrás y al soltarlo se lanza; al recibir, se encoge un instante.
      const prepara = r.estado === 'prepara' ? 1 - r.t / AJUSTES.rival.prepara : 0;
      const lanza = r.estado === 'recupera' ? Math.max(0, 1 - (AJUSTES.rival.recupera - r.t) / 0.18) : 0;
      const avance = lanza * 0.45 - prepara * 0.18;
      v.grupo.position.set(r.x + Math.cos(r.rumbo) * avance, suelo + v.tumbo * 0.18, -(r.y + Math.sin(r.rumbo) * avance));
      v.grupo.rotation.set(0, r.rumbo, v.tumbo * Math.PI / 2 - prepara * 0.12 + lanza * 0.2);
      const k = 1 - 0.12 * Math.min(1, v.golpe / 0.15);
      v.grupo.scale.set(1, k, 1);
      if (v.f) {
        v.f.segunVelocidad?.(ko || r.estado !== 'acerca' ? 0 : r.anda || 0);
        v.f.animar?.(dt);
        if (v.f.material && sol && !v.f.generico) {
          v.f.material.color.copy(sol).lerp(BLANCO, 0.45).multiplyScalar(0.9).lerp(ROJO, Math.max(prepara * 0.55, v.golpe > 0 ? 0.6 : 0));
        }
      }
      // Barra de vida sobre la cabeza y «!» mientras prepara el golpe.
      v3.set(r.x, suelo + 2.05, -r.y).project(cam);
      const visible = !ko && v3.z < 1 && Math.abs(v3.x) < 1.05 && Math.abs(v3.y) < 1.05;
      v.barra.style.display = visible ? 'block' : 'none';
      if (visible) {
        v.barra.style.transform = `translate(-50%,-50%) translate(${(v3.x + 1) / 2 * innerWidth}px,${(1 - v3.y) / 2 * innerHeight}px)`;
        v.barraI.style.width = Math.round(r.salud / r.saludMax * 100) + '%';
        v.aviso.textContent = r.estado === 'prepara' ? '!' : '';
      }
    }
  }

  // ---------- Acciones del jugador ----------
  const yo = () => ({ x: jugador.x, y: jugador.y, rumbo: jugador.rumbo, salud: salud(), enVehiculo: !!juego.conduce });
  function procesar(eventos) {
    for (const e of eventos) {
      if (e.tipo === 'golpe') {
        emitir('combate:golpe', { id: pelea?.id ?? null, de: e.de, a: e.a, dano: e.dano, acierto: e.acierto, x: e.x, y: e.y });
        if (e.acierto) {
          emitir('combate:impacto', { intensidad: e.a === 'jugador' ? 0.8 : 0.5 });
          window.__sonido?.choque?.(e.a === 'jugador' ? 0.45 : 0.3, { x: e.x, y: e.y });
          if (e.a === 'jugador') { sinGolpes = 0; ponerSalud(salud() - e.dano); } else { const v = vistas.get(e.a); if (v) v.golpe = 0.15; }
        }
      } else if (e.tipo === 'ko') {
        cifras.fuera++;
        try { partida.hacer('combateFuera', {}); } catch { /* sin guardado */ }
        emitir('combate:rival-ko', { id: pelea?.id ?? null, rival: e.id, quedan: e.quedan });
      } else if (e.tipo === 'aviso') emitir('combate:aviso', { id: pelea?.id ?? null, rival: e.id });
      else if (e.tipo === 'caido') caer();
      else if (e.tipo === 'fin') terminar({ ganada: e.ganada, huida: !!e.huida });
    }
  }

  /** Puñetazo. Devuelve true si hay pelea (aunque el golpe no llegue), false si no la hay: entonces «Pegar» hace lo de siempre. */
  function golpe() {
    if (!pelea || pelea.fin || caida > 0 || juego.conduce) return !!pelea;
    // Se encara al rival más cercano si lo tiene a mano: con el pulgar no se apunta.
    let mejor = null, md = 2.6;
    for (const r of enPie(pelea)) { const d = Math.hypot(r.x - jugador.x, r.y - jugador.y); if (d < md) { md = d; mejor = r; } }
    if (mejor) { jugador.rumbo = Math.atan2(mejor.y - jugador.y, mejor.x - jugador.x); jugador.colocar(); }
    const ev = golpear(pelea, yo(), nivelPegar(), window.__armas?.cuerpo?.() || null);
    if (ev.length) {
      tPose = 0.22;
      if (jugador.figura?.plana && jugador.figura.vistas.punetazo) jugador.figura.forzada = 'punetazo';
      navigator.vibrate?.(ev[0].acierto ? 30 : 10);
    }
    procesar(ev);
    return true;
  }

  /** Esquiva hacia donde se esté empujando el joystick (o hacia atrás). */
  function esquiva() {
    if (!pelea || pelea.fin || caida > 0 || juego.conduce) return false;
    const m = juego.controles?.pie || { x: 0, y: 0 }, c = Math.cos(juego.camara.yaw), s = Math.sin(juego.camara.yaw);
    const hecho = esquivar(pelea, yo(), c * m.y + s * m.x, s * m.y - c * m.x);
    if (hecho) emitir('combate:esquiva', { id: pelea.id });
    return hecho;
  }

  // ---------- Caer y volver ----------
  function caer() {
    cifras.caidas++;
    caida = 1.6;
    const donde = { x: jugador.x, y: jugador.y };
    emitir('combate:caido', { id: pelea?.id ?? null, x: donde.x, y: donde.y, control: control && { ...control } });
    fundido.style.opacity = 1;
    caer.donde = donde;
  }
  function volver() {
    const modo = opciones?.alCaer || 'control';
    // Vuelve al último punto de control con media vida. Con alCaer: 'mision' no se mueve: lo recoloca quien llamó.
    if (modo !== 'mision') {
      const c = control || opciones?.inicio || caer.donde;
      const [x, y] = mapa.puntoLibre(c.x, c.y, 0.6);
      jugador.x = x; jugador.y = y; jugador.vel = 0; jugador.colocar();
      window.__carga?.prepararZona?.(x, y);
    }
    jugador.grupo.rotation.z = 0;
    ponerSalud(Math.max(50, opciones?.saludAlVolver ?? 50));
    fundido.style.opacity = 0;
    terminar({ ganada: false, caido: true });
  }

  function terminar(resultado) {
    if (!pelea) return;
    const r = { id: pelea.id, ganada: !!resultado.ganada, caido: !!resultado.caido, huida: !!resultado.huida, cancelada: !!resultado.cancelada, fuera: pelea.rivales.filter(x => x.estado === 'ko').length };
    if (r.ganada) cifras.ganadas++;
    const res = resolver;
    // Los rivales que han caído se quedan un momento en el suelo; los demás se van.
    const restos = vistas; vistas = new Map();
    for (const [id, v] of restos) { v.barra.remove(); if (!r.ganada) escena.remove(v.grupo); }
    if (r.ganada) setTimeout(() => { for (const v of restos.values()) escena.remove(v.grupo); }, 6000);
    pelea = null; resolver = null; opciones = null;
    document.body.classList.remove('en-combate');
    bEsquivar.hidden = true;
    if (jugador.figura?.plana) jugador.figura.forzada = null;
    pintarVida();
    emitir('combate:fin', r);
    dispatchEvent(new Event('partida:guardar'));
    res?.(r);
  }

  // ---------- API ----------
  const api = {
    AJUSTES,
    /** true mientras hay rivales en pie. */
    get activa() { return !!pelea && !pelea.fin; },
    /**
     * Empieza una pelea. rivales: [{ id, quien (recortable de sprites/), nombre, x, y, salud, dano, v }].
     * opciones: id; control: [x, y] (dónde se vuelve al caer; si no, el último punto de control o donde empezó);
     * alCaer: 'control' (por defecto) | 'mision' (no recoloca: lo hace quien llama); saludAlVolver.
     * Devuelve una promesa con { id, ganada, caido, huida, cancelada, fuera }.
     */
    pelea(rivales, o = {}) {
      if (pelea) terminar({ ganada: false, cancelada: true });
      if (o.control) control = { x: o.control[0], y: o.control[1] };
      opciones = { ...o, inicio: { x: jugador.x, y: jugador.y } };
      const lista = (rivales || []).map((r, i) => {
        // Cada rival sale en un punto libre, nunca dentro de un edificio.
        const [x, y] = mapa.puntoLibre(r.x ?? jugador.x + 6 + i, r.y ?? jugador.y, 0.5);
        return { ...r, x, y };
      });
      pelea = crearPelea(lista, { id: o.id ?? null });
      for (const r of pelea.rivales) vestir(r);
      document.body.classList.add('en-combate');
      bEsquivar.hidden = false;
      pintarVida();
      emitir('combate:inicio', { id: pelea.id, rivales: pelea.rivales.map(r => ({ id: r.id, quien: r.quien, x: r.x, y: r.y })) });
      if (!pelea.rivales.length) { const p = new Promise(res => { resolver = res; }); terminar({ ganada: true }); return p; }
      return new Promise(res => { resolver = res; });
    },
    /** Añade un rival a la pelea en curso (refuerzos). */
    anadir(r) {
      if (!pelea || pelea.fin) return null;
      const [x, y] = mapa.puntoLibre(r.x, r.y, 0.5);
      const nuevo = crearRival({ ...r, x, y, id: r.id ?? 'r' + pelea.rivales.length }, pelea.rivales.length);
      pelea.rivales.push(nuevo); vestir(nuevo);
      return nuevo.id;
    },
    /** Daño a un rival desde lejos (pedrada, petardo: js/armas.js). Devuelve si le ha dado. */
    herir(id, dano) { if (!pelea || pelea.fin) return false; const ev = herir(pelea, id, dano, yo()); procesar(ev); return ev.length > 0; },
    /** Corta la pelea sin resultado (cambio de escena, misión abandonada). */
    terminar: () => terminar({ ganada: false, cancelada: true }),
    golpe, esquivar: esquiva,
    /** Fija el punto al que se vuelve al caer. */
    puntoDeControl(x, y) { control = { x, y }; dispatchEvent(new Event('partida:guardar')); },
    /** Quita salud al jugador desde otro sistema (una caída, un atropello de guion). Con pelea en curso puede tumbarlo. */
    danar(n) { sinGolpes = 0; ponerSalud(salud() - n); if (salud() <= 0 && caida <= 0) { if (pelea) pelea.fin = { ganada: false, caido: true }; caer(); } },
    curar(n) { ponerSalud(salud() + n); },
    rivales: () => (pelea ? pelea.rivales.map(r => ({ id: r.id, quien: r.quien, nombre: r.nombre, x: r.x, y: r.y, salud: r.salud, saludMax: r.saludMax, estado: r.estado })) : []),
    estado: () => ({ activa: api.activa, id: pelea?.id ?? null, salud: salud(), caido: caida > 0, control: control && { ...control }, rivales: api.rivales(), cifras: { ...cifras }, nivel: nivelPegar() }),

    /** Lo llama el bucle del juego en cada fotograma, después de mover al jugador. */
    paso(dt) {
      sinGolpes += dt;
      if (tPose > 0 && (tPose -= dt) <= 0 && jugador.figura?.plana) jugador.figura.forzada = null;
      if (caida > 0) {
        // En el suelo: no se mueve; al acabar el fundido, vuelve.
        const d = caer.donde; jugador.x = d.x; jugador.y = d.y; jugador.vel = 0; jugador.colocar();
        jugador.grupo.rotation.z = Math.min(1, (1.6 - caida) * 5) * Math.PI / 2;
        if ((caida -= dt) <= 0) { caida = 0; volver(); }
        return;
      }
      if (pelea && !pelea.fin) {
        const j = yo(), x0 = j.x, y0 = j.y;
        const ev = avanzar(pelea, dt, j, expulsar);
        if (j.x !== x0 || j.y !== y0) { jugador.x = j.x; jugador.y = j.y; jugador.colocar(); }
        procesar(ev);
        if (pelea && !pelea.fin) desatascar(j);
      } else if (!pelea && (tRegenera += dt) > 0.5) {
        // Fuera de combate la salud vuelve sola hasta un tercio.
        const s = salud(), n = regenerar(s, tRegenera, sinGolpes);
        tRegenera = 0;
        if (n !== s) ponerSalud(n, true);
      }
      pintarRivales(dt);
    },
  };

  // ---------- Entradas ----------
  bEsquivar.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); esquiva(); });
  addEventListener('keydown', e => {
    if (e.repeat || !pelea) return;
    if (e.code === 'KeyK') (window.__mandos?.acciones?.pegar || golpe)();   // con arma a distancia, dispara (js/armas.js)
    else if (e.code === 'KeyL' || (e.code === 'Space' && !juego.conduce)) esquiva();
  });
  // Una cinemática o una carga de partida cortan la pelea.
  addEventListener('cine:inicio', () => { if (pelea) terminar({ ganada: false, cancelada: true }); });
  addEventListener('partida:cargada', pintarVida);
  const inicio = document.getElementById('inicio');
  if (inicio) new MutationObserver(pintarVida).observe(inicio, { attributes: true });
  pintarVida();

  juego.combate = api;
  window.__combate = api;
  emitir('combate:listo');
  // ?combate=prueba: dos rivales junto a la salida, para probar sin misiones.
  const prueba = new URLSearchParams(location.search).get('combate');
  if (prueba === 'prueba') document.getElementById('b-jugar')?.addEventListener('click', () => setTimeout(() => {
    api.pelea([{ quien: 'silbido-tipo', x: jugador.x + 7, y: jugador.y + 2 }, { quien: 'nave-tipo', x: jugador.x + 9, y: jugador.y - 2 }], { id: 'prueba' });
  }, 800));
  return api;
}
