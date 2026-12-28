// Enganche de la carga por zonas con el juego: calidad adaptable (perfiles, resolución dinámica,
// sombras), contador ?fps ampliado y robustez de móvil (contexto perdido, página oculta).
// Un único punto de entrada: `await iniciarCarga({...})` antes de dejar jugar.
import { PERFILES, NOMBRES, calidad, elegirPerfil, recordarPerfil, esMovil } from './perfiles.js';
import { granoMundo } from '../texturas.js';

const avisar = (nombre, detalle) => dispatchEvent(new CustomEvent(nombre, { detail: detalle }));

/** Mensaje a pantalla completa (gráficos perdidos, dispositivo que no puede). */
function cartel() {
  let el = null;
  return {
    poner(texto, recargar = false) {
      if (!el) {
        el = document.createElement('div');
        el.id = 'carga-aviso';
        el.style.cssText = 'position:fixed;inset:0;z-index:40;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;'
          + 'padding:24px;text-align:center;background:#1b1d24e6;color:#fff;font:600 16px system-ui,sans-serif';
        document.body.appendChild(el);
      }
      el.textContent = texto;
      if (recargar) {
        const b = document.createElement('button');
        b.textContent = 'Recargar';
        b.style.cssText = 'font:700 16px system-ui;padding:10px 28px;border-radius:24px;border:0;background:#ffd34d;color:#2a1c05';
        b.onclick = () => location.reload();
        el.appendChild(b);
      }
    },
    quitar() { if (el) { el.remove(); el = null; } },
  };
}

/** Reduce o repone peatones y coches de `vida` según el perfil, sin tocar su código. */
function ajustarVida(vida, p) {
  if (!vida || !Array.isArray(vida.peatones) || !Array.isArray(vida.coches) || !vida.torsos || !vida.cabezas || !vida.piernas) return;
  const todos = vida.__peatonesCarga || (vida.__peatonesCarga = vida.peatones.slice());
  const coches = vida.__cochesCarga || (vida.__cochesCarga = vida.coches.slice());
  const np = Math.min(p.peatones, todos.length), nc = Math.min(p.coches, coches.length);
  vida.peatones.length = 0; vida.peatones.push(...todos.slice(0, np));
  vida.torsos.count = vida.cabezas.count = np; vida.piernas.count = np * 2;
  vida.coches.length = 0; vida.coches.push(...coches.slice(0, nc));
  coches.forEach((c, i) => { if (c.malla) c.malla.visible = i < nc; });
}

export async function iniciarCarga({ renderer, escena, camara3, mundo, ambiente, vida, jugador, parametros }) {
  const lienzo = renderer.domElement, aviso = cartel();
  const dprPantalla = () => Math.min(devicePixelRatio || 1, 3);
  let dpr = 1, techoDpr = Infinity, bloqueoSubida = 0;
  const sombrasPosibles = !!(ambiente && ambiente.sombras);
  let previo = 0, suma = 0, n = 0, peorVentana = 0, peorAnterior = 0, tVentana = 0, lentas = 0, ultimoCambio = 0, subidaEn = 0, dprAntesDeSubir = 0, ventanas = 0, sobrado = 0;

  // La Giralda y la iglesia se ven desde todo el término: hace falta más fondo de cámara.
  camara3.far = 3300;
  camara3.updateProjectionMatrix();

  function ponerDpr(v) {
    const p = calidad.perfil, max = Math.min(dprPantalla(), p.dprMax, techoDpr), min = Math.min(p.dprMin, max);
    v = Math.max(min, Math.min(max, v));
    if (Math.abs(v - dpr) < 0.01) return false;
    dpr = v;
    renderer.setPixelRatio(dpr);
    return true;
  }

  function aplicar() {
    const p = calidad.perfil;
    // Sombras: ?sombras= manda; si no, solo en el perfil alto y nunca por defecto en táctiles.
    const quiere = parametros.has('sombras') ? parametros.get('sombras') !== '0' : p.sombras && !esMovil();
    const con = quiere && sombrasPosibles;
    renderer.shadowMap.enabled = con;
    if (ambiente && ambiente.sol) ambiente.sol.castShadow = con;
    // Mejora gráfica por perfil: nubes del cielo y grano de detalle de fachadas y suelos (?graficos=0 los apaga).
    ambiente?.calidad?.(p);
    granoMundo.value = ambiente?.mejoras ? p.grano || 0 : 0;
    techoDpr = Infinity;
    dpr = -1;
    ponerDpr(Math.min(dprPantalla(), p.dprMax));
    ajustarVida(vida, p);
    return mundo.aplicarPerfil();
  }

  const api = {
    PERFILES,
    get perfil() { return calidad.nombre; },
    get origen() { return calidad.origen; },
    get motivo() { return calidad.motivo; },
    get ajustes() { return calidad.perfil; },
    get resolucion() { return dpr; },
    pausado: false,
    peorMs: 0, medioMs: 0,
    /** Cambia de perfil. recordar: lo guarda como elección manual para las próximas veces. */
    ponerPerfil(nombre, recordar = true) {
      if (nombre === 'auto') {
        recordarPerfil(null);
        const sinUrl = new URLSearchParams(parametros); sinUrl.delete('perfil');
        const e = elegirPerfil(sinUrl, calidad.msMapa || 0);
        calidad.poner(e.nombre, 'auto', e.motivo);
      } else if (NOMBRES.includes(nombre)) {
        calidad.poner(nombre, recordar ? 'manual' : calidad.origen, recordar ? 'elegido a mano' : calidad.motivo);
        if (recordar) recordarPerfil(nombre);
      } else return Promise.resolve(false);
      if (selector) selector.value = calidad.origen === 'auto' ? 'auto' : calidad.nombre;
      avisar('carga:perfil', { perfil: calidad.nombre, origen: calidad.origen });
      return aplicar().then(() => true);
    },
    /** Espera a que la zona de (x, y) esté construida (tras cargar partida o un salto lejano). */
    prepararZona: (x, y) => mundo.preparar(x, y),
    estado: () => ({ ...mundo.estado(), resolucion: +dpr.toFixed(2), origen: calidad.origen, motivo: calidad.motivo, sombras: renderer.shadowMap.enabled,
      peorMs: Math.round(api.peorMs), medioMs: +api.medioMs.toFixed(1), contextosPerdidos: perdidas }),
    /** Texto del contador ?fps. */
    contador(fps) {
      const i = renderer.info, e = mundo.estado(), mem = performance.memory;
      return `${fps} fps · ${i.render.calls} dibujos · ${Math.round(i.render.triangles / 1000)}k tri · peor ${Math.round(api.peorMs)} ms\n`
        + `geom ${i.memory.geometries} · tex ${i.memory.textures}${mem ? ' · JS ' + Math.round(mem.usedJSHeapSize / 1048576) + ' MB' : ''} · mundo ${e.MB} MB\n`
        + `celdas ${e.capas.completo}+${e.capas.plano}${e.pendientes ? ' (' + e.pendientes + ' en cola)' : ''} · ${calidad.nombre}${calidad.origen === 'auto' ? ' (auto)' : ''} ×${dpr.toFixed(2)}`;
    },
  };

  // ---- Robustez: contexto perdido y página oculta ----
  let perdidas = 0, recuperando = null;
  lienzo.addEventListener('webglcontextlost', e => {
    e.preventDefault(); // sin esto el navegador no devuelve el contexto
    perdidas++;
    api.pausado = true;
    mundo.alPerderContexto();
    aviso.poner('Se han perdido los gráficos. Recuperando…');
    avisar('juego:pausa', { motivo: 'contexto' });
    clearTimeout(recuperando);
    recuperando = setTimeout(() => aviso.poner('No se han podido recuperar los gráficos. Cierra otras aplicaciones y recarga.', true), 12000);
  });
  lienzo.addEventListener('webglcontextrestored', async () => {
    clearTimeout(recuperando);
    try {
      // A la segunda pérdida, el dispositivo va justo de memoria: se baja un perfil.
      if (perdidas >= 2 && calidad.origen !== 'url' && calidad.nombre !== 'bajo') {
        calidad.poner(NOMBRES[NOMBRES.indexOf(calidad.nombre) - 1], calidad.origen, 'bajado tras perder los gráficos');
        await aplicar();
      }
      await mundo.restaurar();
      aviso.quitar();
    } catch (err) {
      console.error(err);
      aviso.poner('No se han podido recuperar los gráficos. Recarga la página.', true);
    }
    api.pausado = false;
    reiniciarMedida();
    avisar('juego:reanuda', { motivo: 'contexto' });
  });
  const oculta = () => {
    const o = document.visibilityState === 'hidden';
    if (o === api.pausado) return;
    api.pausado = o;
    reiniciarMedida();
    avisar(o ? 'juego:pausa' : 'juego:reanuda', { motivo: 'oculta' });
  };
  document.addEventListener('visibilitychange', oculta);
  addEventListener('pagehide', oculta);

  // ---- Selector de calidad en la pantalla de inicio ----
  let selector = null;
  const inicio = document.getElementById('inicio');
  if (inicio) {
    const caja = document.createElement('label');
    caja.id = 'carga-calidad';
    // En la esquina inferior izquierda: no ocupa sitio en la columna de la portada, que en un móvil apaisado va justa.
    caja.style.cssText = 'position:absolute;left:calc(12px + env(safe-area-inset-left));bottom:calc(14px + env(safe-area-inset-bottom));font-size:12px;opacity:.9;display:flex;gap:8px;align-items:center';
    caja.append('Calidad');
    selector = document.createElement('select');
    selector.style.cssText = 'font:inherit;padding:3px 6px;border-radius:6px;border:0;background:#fff;color:#222';
    for (const [v, t] of [['auto', 'Automática'], ['bajo', 'Baja'], ['medio', 'Media'], ['alto', 'Alta']]) {
      const o = document.createElement('option'); o.value = v; o.textContent = t; selector.appendChild(o);
    }
    selector.value = calidad.origen === 'auto' ? 'auto' : calidad.nombre;
    selector.addEventListener('change', () => api.ponerPerfil(selector.value));
    for (const ev of ['pointerdown', 'touchstart', 'click']) caja.addEventListener(ev, e => e.stopPropagation());
    caja.appendChild(selector);
    inicio.appendChild(caja);
  }

  await aplicar();
  await mundo.preparar(jugador.x, jugador.y);

  // ---- Medida continua: peor fotograma, resolución dinámica y bajada automática de perfil ----
  function reiniciarMedida() { previo = 0; suma = n = 0; peorVentana = 0; lentas = 0; ventanas = 1; }
  function medir(t) {
    requestAnimationFrame(medir);
    const dt = previo ? t - previo : 0;
    previo = t;
    if (api.pausado || !dt || dt > 400) return; // un parón largo es un cambio de pestaña, no un fotograma
    suma += dt; n++;
    if (dt > peorVentana) peorVentana = dt;
    if (t - tVentana < 1000) return;
    const medio = suma / n;
    api.medioMs = medio;
    api.peorMs = Math.max(peorVentana, peorAnterior); // peor de los dos últimos segundos
    peorAnterior = peorVentana; peorVentana = 0; suma = n = 0; tVentana = t;
    // La pantalla marca el ritmo (60 Hz → 16,7 ms; 120 Hz → 8,3 ms). Lento = por debajo de unos 48 fps.
    if (ventanas++ < 2) return; // los dos primeros segundos son de arranque: no cuentan
    // Si lo imprescindible ya no cabe en el techo de memoria del perfil, en automático se baja uno.
    sobrado = mundo.estado().sobreTecho ? sobrado + 1 : 0;
    if (sobrado >= 5 && calidad.origen === 'auto' && calidad.nombre !== 'bajo') {
      calidad.poner(NOMBRES[NOMBRES.indexOf(calidad.nombre) - 1], 'auto', 'bajado: la geometría no cabía en el techo de memoria');
      avisar('carga:perfil', { perfil: calidad.nombre, origen: 'auto' });
      aplicar();
      sobrado = 0;
    }
    if (medio > 21) {
      lentas++;
      // Si acababa de subir la resolución, ese era el techo: no volver a intentarlo en un rato.
      if (t - subidaEn < 5000 && dprAntesDeSubir) { techoDpr = dprAntesDeSubir; bloqueoSubida = t + 30000; }
      if (lentas >= 2 && t - ultimoCambio > 1500 && ponerDpr(dpr * (medio > 30 ? 0.8 : 0.9))) ultimoCambio = t;
      else if (lentas >= 4 && calidad.origen === 'auto' && calidad.nombre !== 'bajo' && dpr <= Math.min(calidad.perfil.dprMin, dprPantalla()) + 0.01) {
        // Ya en la resolución mínima y sigue lento: un perfil menos.
        calidad.poner(NOMBRES[NOMBRES.indexOf(calidad.nombre) - 1], 'auto', `bajado: ${medio.toFixed(0)} ms por fotograma`);
        avisar('carga:perfil', { perfil: calidad.nombre, origen: 'auto' });
        aplicar();
        lentas = 0; ultimoCambio = t;
      }
    } else {
      lentas = 0;
      if (medio < 17.6 && t - ultimoCambio > 4000 && t > bloqueoSubida) {
        dprAntesDeSubir = dpr;
        if (ponerDpr(dpr * 1.1)) { ultimoCambio = subidaEn = t; }
      }
    }
  }
  requestAnimationFrame(medir);

  const fps = document.getElementById('fps');
  if (fps) fps.style.whiteSpace = 'pre';
  window.__carga = api;
  return api;
}
