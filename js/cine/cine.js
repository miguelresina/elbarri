// Sistema de cinemáticas: arranca y termina escenas, congela el juego mientras duran
// y devuelve el control. API y eventos en SISTEMAS.md.
import { compilar, Reproduccion, suave } from './reproductor.js';
import { cargarVoces } from './voces.js';
import { brilloFiguras } from './figuras.js';
import { crearAudiosMovil } from './movil.js';
import { avanzar, volumenVoces as volumen } from './reloj.js';
import { Interfaz } from './interfaz.js';
import { LISTA, RETIRADAS, cargarEscena, elegirVariantes } from './escenas/indice.js';

const CLAVE = 'carretillada.cine.vistas';
/** Volumen del bus de voces del sistema de sonido (js/sonido/), si está cargado. Se lee en cada fotograma. */
const volumenVoces = () => volumen(window.__sonido?.ajustes);
const emitir = (nombre, detail) => dispatchEvent(new CustomEvent(nombre, { detail }));

/** juego: el objeto window.__juego. extras: { sombrasBlandas } (opcional). */
export function crearCine(juego, extras = {}) {
  const cine = new Cine(juego, extras);
  juego.cine = cine;
  // Audios del móvil del juego (notas de voz de SMAU, cinta de Nome): los llama el panel del móvil de misiones.
  window.__audioMovil = cine.audiosMovil = crearAudiosMovil(cine);
  const parametros = new URLSearchParams(location.search);
  const id = parametros.get('cine');
  // Versión: los demás parámetros de la dirección (?cine=finales&final=reinar&remate=clan).
  if (id) cine.reproducir(id, { modo: 'autor', editor: parametros.get('editor') === '1', variantes: Object.fromEntries(parametros) })
    .catch(e => console.error('cine:', e));
  return cine;
}

class Cine {
  constructor(juego, extras) {
    this.juego = juego;
    this.extras = extras;
    // Recordar la luz del juego para devolverla al terminar.
    this.luzJuego = [false];
    const luz = juego.ambiente.luz.bind(juego.ambiente);
    juego.ambiente.luz = (...args) => { if (!this.actual) this.luzJuego = args; return luz(...args); };
    this.actual = null;
    this.cargando = false;
    this.ui = new Interfaz(this);
    this.partida = null;
    import('../guardado/estado.js').then(m => (this.partida = m.partida)).catch(() => {});
    // Con una escena en marcha el teclado es solo del reproductor.
    addEventListener('keydown', e => {
      if (!this.actual && !this.cargando) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      this.ui.tecla(e);
    }, true);
    addEventListener('keyup', e => this.actual && this.ui.teclaSoltada(e), true);
  }

  get activa() { return !!this.actual || this.cargando; }
  lista() { return LISTA; }
  retiradas() { return RETIRADAS; }
  /** Las vistas viven en la partida (sistema de guardado); sin él, en localStorage. */
  vistas() {
    if (this.partida) return [...this.partida.estado.cine.vistas];
    try { return JSON.parse(localStorage.getItem(CLAVE)) || []; } catch { return []; }
  }
  marcarVista(id) {
    const v = this.vistas();
    if (v.includes(id)) return;
    if (this.partida) this.partida.hacer('cinematicaVista', { id });
    else try { localStorage.setItem(CLAVE, JSON.stringify([...v, id])); } catch { /* sin almacenamiento */ }
    emitir('cine:vista', { id });
  }

  /**
   * modo: 'historia' (aplica alTerminar y marca vista), 'galeria' o 'autor' (no tocan el juego).
   * Devuelve una promesa que se resuelve al terminar o saltar: {id, saltada}.
   */
  async reproducir(id, { modo = 'historia', editor = false, variantes = {} } = {}) {
    if (this.activa) return null;
    this.cargando = true;
    try {
      const escena = await cargarEscena(id);
      id = escena.id;   // se admite el alias («c02», «2»): desde aquí, siempre el id completo
      const voces = await cargarVoces(id);
      // Versión (los tres finales, la sentencia del juicio): la pedida o la que diga la partida.
      const elegidas = elegirVariantes(escena.variantes, this.partida?.estado, variantes);
      const linea = compilar(escena, n => voces.get(n)?.duration, elegidas);
      for (const l of linea.lineas) l.env = voces.get(l.n)?.env || null;
      const r = new Reproduccion(escena, linea, this.juego);
      await r.montar();
      return await new Promise(resolver => this._empezar({ id, escena, r, linea, voces, modo, editor, resolver, variantes: elegidas }));
    } finally {
      this.cargando = false;
    }
  }

  _empezar(a) {
    const j = this.juego;
    this.actual = a;
    a.t = 0;
    a.pausa = a.editor;
    a.voz = null;
    a.reloj = null;
    a.lineaVista = undefined;
    a.sonidoHasta = -1;
    a.tarde = this.luzJuego[0] ? 'tarde' : 'dia';
    a.luz = a.tarde;
    // El mundo que no participa se congela (no se le llama) y la gente ambiental se oculta.
    const ocultar = [j.jugador.grupo, j.vida.torsos, j.vida.cabezas, j.vida.piernas,
      ...j.vida.coches.map(c => c.malla), ...(j.npcs?.lista || []).map(n => n.f.grupo)].filter(Boolean);
    a.visibles = ocultar.map(o => [o, o.visible]);
    for (const o of ocultar) o.visible = false;
    j.controles.soltarTodo();
    this.ui.entrar(a);
    emitir('cine:inicio', { id: a.id, modo: a.modo, duracion: a.linea.dur, variantes: a.variantes });
    this._dibujar(0);
  }

  /** Lo llama el bucle del juego. Devuelve true si la cinemática se ha quedado el fotograma. */
  paso(dt) {
    if (this.cargando && !this.actual) return false;
    const a = this.actual;
    if (!a) return false;
    const vertical = matchMedia('(orientation: portrait) and (pointer: coarse)').matches;
    // El tiempo de la escena es el del reloj, no el paso recortado del bucle, y mientras suena una línea manda
    // su audio (reloj.js): con pocos fotogramas por segundo la voz no se adelanta a la imagen.
    const ahora = performance.now(), quieta = a.pausa || vertical;
    const real = quieta || a.reloj === null ? null : (ahora - a.reloj) / 1000;
    a.reloj = quieta ? null : ahora;
    if (!quieta) {
      const l = a.lineaVista, v = a.voz;
      const voz = v && l && !v.paused && !v.ended ? { inicio: l.t, pos: v.currentTime, dur: v.duration } : null;
      a.t = Math.min(a.linea.dur, avanzar(a.t, dt, real, voz));
    }
    if (vertical) a.voz?.pause();
    else if (!a.pausa && a.voz?.paused && !a.voz.ended && a.lineaVista) {
      // La voz no ha podido arrancar (audio aún sin desbloquear) o viene de una pausa: entra por donde va la imagen.
      const p = a.t - a.lineaVista.t;
      if (p < a.voz.duration - 0.05) { a.voz.currentTime = Math.max(0, p); a.voz.play().catch(() => {}); }
    }
    // El volumen se lee en cada fotograma: cambiarlo o silenciar a media frase hace efecto al momento.
    if (a.voz) { const vol = volumenVoces(); if (a.voz.volume !== vol) a.voz.volume = vol; }
    this.ui.paso(dt);
    if (this.actual !== a) return false;  // se ha saltado en este fotograma
    this._dibujar(dt);
    if (a.t >= a.linea.dur && !a.editor) this.terminar(false);
    return true;
  }

  pausar(si = !this.actual?.pausa) {
    const a = this.actual;
    if (!a) return;
    a.pausa = si;
    if (si) a.voz?.pause(); else if (a.voz && !a.voz.ended) a.voz.play().catch(() => {});
    this.ui.estadoPausa(si);
  }

  /** Para el editor y las pruebas: ir a un instante concreto. */
  buscar(t) {
    const a = this.actual;
    if (!a) return;
    a.voz?.pause();
    a.voz = null;
    a.lineaVista = undefined;
    a.reloj = null;
    a.t = Math.max(0, Math.min(a.linea.dur, t));
    a.sonidoHasta = a.t - 1e-3;
    this._dibujar(0);
  }

  _dibujar() {
    const a = this.actual, j = this.juego, r = a.r, t = a.t;
    const i = r.evaluar(t, innerWidth / innerHeight);

    const linea = r.lineaEn(t);
    if (linea !== a.lineaVista) {
      a.lineaVista = linea;
      this.ui.subtitulo(linea, linea && r.nombreDe(linea.quien));
      a.voz?.pause();
      a.voz = null;
      if (linea) {
        const audio = a.voces.get(linea.n);
        emitir('cine:linea', { id: a.id, n: linea.n, quien: linea.quien, texto: linea.texto });
        if (audio && !a.pausa) {
          a.voz = audio;
          audio.volume = volumenVoces();
          audio.currentTime = Math.max(0, t - linea.t);
          audio.play().catch(() => {});
          emitir('cine:voz', { id: a.id, n: linea.n, dur: audio.duration });
        }
      }
    }
    if (!a.pausa) {
      for (const s of a.linea.sonidos) if (s.t > a.sonidoHasta && s.t <= t) emitir('cine:sonido', { id: a.id, clave: s.clave, accion: s.accion || 'tocar', volumen: s.volumen });
      a.sonidoHasta = t;
    }

    // Efectos de pantalla y luz, calculados desde cero en cada instante.
    let negro = 0, color = '#000', titulo = null, rotulo = null, barras = 1, tarde = a.tarde;
    const ver = new Map();
    for (const e of a.linea.efectos) {
      if (e.t > t) break;
      const k = e.dur ? (t - e.t) / e.dur : 1;
      if (e.tipo === 'fundido') { negro = e.de + (e.a - e.de) * suave(k); color = e.color || '#000'; }
      else if (e.tipo === 'titulo' && k < 1) titulo = { ...e, alfa: Math.min(1, (t - e.t) / 0.6, (e.t + e.dur - t) / 0.6) };
      else if (e.tipo === 'rotulo' && k < 1) rotulo = e;
      else if (e.tipo === 'barras') barras = e.a;
      else if (e.tipo === 'luz') tarde = e.luz;
      else if (e.tipo === 'decorado') ver.set(e.id, e.ver !== false);
    }
    this.ui.efectos({ negro, color, titulo, rotulo, barras });
    for (const m of r.decorados) if (m.name) m.visible = ver.get(m.name) ?? !m.userData.oculto;
    if (tarde !== a.luz) { this._luz(tarde); a.luz = tarde; }

    const x = r.mira.x, y = -r.mira.z;
    j.mundo.actualizar(x, y);
    j.ambiente.seguir(r.camara, x, y, j.mapa.alturaEn(x, y));
    const actores = [...r.actores.values()].filter(c => c.visible);
    this.extras.sombrasBlandas?.actualizar(x, y, j.jugador, true, [...j.vehiculos, ...[...r.vehiculos.values()].map(v => ({ ...v, t: { medio: 1, radio: 0.9 } }))], { coches: [], peatones: [] }, actores);
    this.ui.editor(a, i);
    j.renderer.render(j.escena, r.camara);
  }

  /**
   * Para el autor: plano de texto de lo que hay alrededor de un lugar, en sus coordenadas locales
   * (u hacia la derecha, v hacia arriba). Letras = altura del tejado sobre el origen (a = 0 m,
   * k = 10 m…), ^ soportal, x obstáculo, . libre, O origen. Uso: console.log(__juego.cine.plano({x, y, rumbo}))
   */
  plano({ x, y, rumbo = 0 }, u0 = -16, u1 = 22, v0 = -12, v1 = 12) {
    const m = this.juego.mapa, a = rumbo * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), h0 = m.alturaEn(x, y);
    let texto = '';
    for (let v = v1; v >= v0; v--) {
      let fila = String(v).padStart(4) + ' ';
      for (let u = u0; u <= u1; u++) {
        const X = x + c * u - s * v, Y = y + s * u + c * v, e = m.edificioEn(X, Y);
        fila += e ? String.fromCharCode(97 + Math.max(0, Math.min(25, Math.round(e.techo - h0))))
          : m.porcheEn(X, Y) ? '^' : u === 0 && v === 0 ? 'O' : m.libre(X, Y, 0.45) ? '.' : 'x';
      }
      texto += fila + '\n';
    }
    return `${texto}     u de ${u0} a ${u1}`;
  }

  /** Luz de la escena: 'dia', 'tarde', 'noche' o 'interior' (noche fuera y luz dentro). Las dos últimas son solo de las cinemáticas: el juego no las tiene. */
  _luz(cual) {
    const amb = this.juego.ambiente;
    amb.luz(cual !== 'dia');
    brilloFiguras(cual === 'noche' ? 0.74 : cual === 'interior' ? 0.94 : 1);
    if (cual !== 'noche' && cual !== 'interior') return;
    amb.niebla.color.set('#0c1226');
    amb.escena.background.set('#0c1226');
    amb.sol.color.set('#8ea4ff'); amb.sol.intensity = 0.55;
    amb.hemi.intensity = cual === 'interior' ? 1.05 : 0.5;
    amb.uniformes.cenit.value.set('#04060f');
    amb.uniformes.horizonte.value.set('#18203c');
    amb.uniformes.colorSol.value.set('#30385a');
  }

  saltar() { this.terminar(true); }

  /** Acabar y saltar pasan por aquí: el estado que queda es el mismo. */
  terminar(saltada) {
    const a = this.actual;
    if (!a) return;
    this.actual = null;
    const j = this.juego;
    a.voz?.pause();
    a.r.desmontar();
    for (const [o, v] of a.visibles) o.visible = v;
    brilloFiguras(1);
    j.ambiente.luz(...this.luzJuego);
    const fin = a.escena.alTerminar;
    if (a.modo === 'historia') {
      this.marcarVista(a.id);
      // Cada versión vista se apunta aparte («finales#final=reinar,remate=clan») para la galería.
      const v = Object.entries(a.variantes).map(([k, o]) => `${k}=${o}`).join(',');
      if (v) this.marcarVista(`${a.id}#${v}`);
      if (fin?.jugador) {
        // Si el jugador iba en un vehículo, que se baje antes de recolocarlo.
        if (j.conduce) j.accion();
        const p = fin.jugador, [x, y] = j.mapa.puntoLibre(...a.r.aMapa(p.en[0], p.en[1], p.lugar), 0.55);
        const g = j.jugador;
        g.x = x; g.y = y; g.vel = 0;
        g.rumbo = a.r.lugar(p.lugar).a + (p.rumbo || 0) * Math.PI / 180;
        g.figura?.poner(g.quieto, 0);
        g.colocar();
        Object.assign(j.camara, { yaw: g.rumbo, pitch: 0.3, reposo: 10, g: undefined, pitchReal: undefined });
      }
    }
    j.controles.soltarTodo();
    j.mundo.actualizar(j.jugador.x, j.jugador.y);
    this.ui.salir(a);
    emitir('cine:sonido', { id: a.id, clave: null, accion: 'parar' });
    if (a.modo === 'historia') for (const e of fin?.eventos || []) emitir('cine:evento', { id: a.id, ...e });
    emitir('cine:fin', { id: a.id, saltada, modo: a.modo, variantes: a.variantes });
    a.resolver({ id: a.id, saltada, variantes: a.variantes });
  }
}
