// Une el guardado con el motor: restaura al arrancar, autoguarda y lleva el reloj del mundo.
// principal.js solo llama a engancharGuardado(window.__juego).
import { partida } from './estado.js';
import { abrirRepositorio } from './almacen.js';
import { Gestor } from './gestor.js';
import { montarPantalla } from './pantalla.js';
import { distritoEn } from '../distritos.js';
import { RADIO_PIE } from '../jugador.js';
import { volcarVehiculo, leerDano } from './vehiculos.js';

const idVehiculo = (v, i) => v.id ?? `v${i}`;
const sitio = p => p && Number.isFinite(p.x) && Number.isFinite(p.y);
const redondear = n => Math.round(n * 100) / 100;

export async function engancharGuardado(juego) {
  const boton = document.getElementById('b-jugar');
  boton.disabled = true;
  try { return await enganchar(juego, boton); }
  catch (e) {
    console.error('Guardado:', e);
    document.getElementById('error').textContent = 'El guardado no ha podido arrancar: esta sesión no se guardará.';
  }
  finally { boton.disabled = false; }
}

async function enganchar(juego, boton) {
  const { jugador, vehiculos, camara, mapa } = juego;
  const lugarDe = estado => {
    const { x, y } = estado.jugador;
    return [mapa.calleCercana(x, y) || 'Camp obert', distritoEn(x, y, mapa.contexto(x, y))].join(' · ');
  };
  const repo = await abrirRepositorio();
  const gestor = new Gestor(partida, repo, { lugarDe });
  const carga = await gestor.iniciar();

  let activo = false, subirA = null, avisoDibujo;

  // ---- Restaurar lo que el motor ya tiene: sitio, vehículos, cámara y luz ----
  if (carga.estado) {
    const e = partida.estado;
    vehiculos.forEach((v, i) => {
      const p = e.vehiculos.posiciones[idVehiculo(v, i)];
      if (!sitio(p) || p.tipo !== v.tipo) return;
      v.x = p.x; v.y = p.y; v.rumbo = p.rumbo; v.v = 0;
      v.colocar();
      // Daño y caídas (campos opcionales: una partida anterior no los trae y el vehículo queda sano).
      const d = leerDano(p);
      if (d.dano || d.golpes || d.caido) juego.fisica?.ponerDano?.(v, d);
    });
    const i = vehiculos.findIndex((v, j) => idVehiculo(v, j) === e.vehiculos.actual);
    if (i >= 0) subirA = vehiculos[i];
    let { x, y } = e.jugador;
    if (subirA) ({ x, y } = subirA);
    else if (mapa.edificioEn(x, y) || !mapa.libre(x, y, RADIO_PIE - 0.05)) [x, y] = mapa.puntoLibre(x, y, RADIO_PIE + 0.1);
    jugador.x = x; jugador.y = y;
    if (Number.isFinite(e.jugador.rumbo)) jugador.rumbo = e.jugador.rumbo;
    if (Number.isFinite(e.jugador.camara)) camara.yaw = e.jugador.camara;
    jugador.colocar();
  }
  const bLuz = document.getElementById('b-luz');
  if (partida.estado.mundo.luz === 'tarde') bLuz.dispatchEvent(new PointerEvent('pointerdown', { cancelable: true }));
  bLuz.addEventListener('pointerdown', () => {
    partida.anotar(e => { e.mundo.luz = e.mundo.luz === 'tarde' ? 'dia' : 'tarde'; });
    pronto();
  });

  // ---- Volcar el motor al estado justo antes de cada guardado ----
  partida.registrar('motor', {
    exportar() {
      // Antes de pulsar Jugar el motor aún no refleja la partida (p. ej. no se ha vuelto a subir al vehículo).
      if (!activo) return;
      partida.anotar(e => {
        const c = juego.conduce;
        e.jugador.x = redondear(c ? c.x : jugador.x);
        e.jugador.y = redondear(c ? c.y : jugador.y);
        e.jugador.rumbo = redondear(c ? c.rumbo : jugador.rumbo);
        e.jugador.camara = redondear(camara.yaw);
        e.vehiculos.actual = null;
        vehiculos.forEach((v, i) => {
          e.vehiculos.posiciones[idVehiculo(v, i)] = volcarVehiculo(v, juego.fisica?.dano?.(v));
          if (v === c) e.vehiculos.actual = idVehiculo(v, i);
        });
      });
    },
  });

  // ---- Indicador y autoguardado ----
  const aviso = document.createElement('div');
  aviso.id = 'guardando';
  aviso.hidden = true;
  aviso.style.cssText = 'position:fixed;left:50%;top:calc(8px + env(safe-area-inset-top));transform:translateX(-50%);z-index:25;font-size:11px;padding:3px 10px;border-radius:10px;background:#0008;color:#fff;pointer-events:none';
  document.body.appendChild(aviso);
  const mostrar = (texto, fijo) => {
    clearTimeout(avisoDibujo);
    aviso.textContent = texto;
    aviso.style.background = fijo ? '#8a2f2fe0' : '#0008';
    aviso.hidden = false;
    if (!fijo) avisoDibujo = setTimeout(() => { aviso.hidden = true; }, 900);
  };

  let tCorto = null, tMax = null;
  function guardarYa() {
    clearTimeout(tCorto); clearTimeout(tMax); tCorto = tMax = null;
    if (!activo) return null;
    let escrito;
    try { escrito = gestor.guardar('auto'); }
    catch (e) { console.warn('Guardado:', e); mostrar('⚠ No se puede guardar', true); return null; }
    if (!escrito) return null;
    mostrar('● Guardando');
    return escrito.then(r => {
      if (!r.bien.length) mostrar('⚠ No se puede guardar: exporta la partida', true);
      else dispatchEvent(new CustomEvent('partida:guardada', { detail: r }));
      if (r.errores.length) console.warn('Guardado parcial:', r.errores.join('; '));
      return r;
    });
  }
  /** Antirrebote: 1,5 s después del último cambio, y como mucho 8 s después del primero. */
  function pronto() {
    clearTimeout(tCorto);
    tCorto = setTimeout(guardarYa, 1500);
    tMax ??= setTimeout(guardarYa, 8000);
  }
  partida.suscribir(({ accion }) => { if (accion !== 'cargar') pronto(); });
  addEventListener('partida:guardar', pronto);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') guardarYa(); });
  addEventListener('pagehide', guardarYa);
  addEventListener('blur', guardarYa);
  document.addEventListener('freeze', guardarYa);

  // ---- Reloj del mundo (un día = 24 minutos) y autoguardado periódico ----
  let segundos = 0, conducia = null;
  setInterval(() => {
    if (!activo || document.visibilityState === 'hidden') return;
    partida.anotar(e => {
      e.jugadoSegundos++;
      if (++e.mundo.hora >= 1440) { e.mundo.hora -= 1440; e.mundo.dia++; }
    });
    const cambioVehiculo = juego.conduce !== conducia;
    conducia = juego.conduce;
    if (cambioVehiculo || ++segundos >= 10) { segundos = 0; guardarYa(); }
  }, 1000);

  const persistencia = { concedida: null };
  navigator.storage?.persisted?.().then(v => { persistencia.concedida = v; }).catch(() => {});

  boton.addEventListener('click', () => {
    if (subirA) {
      jugador.x = subirA.x; jugador.y = subirA.y;
      const yaw = partida.estado.jugador.camara;
      juego.accion();
      if (Number.isFinite(yaw)) camara.yaw = yaw;
      subirA = null;
    }
    activo = true;
    conducia = juego.conduce;
    // Con el gesto del usuario: pide que el navegador no borre los datos.
    navigator.storage?.persist?.().then(v => { persistencia.concedida = v; }).catch(() => {});
    guardarYa();
  });

  const pantalla = montarPantalla({ gestor, carga, boton, persistencia, jugando: () => activo });
  const api = { partida, gestor, guardarYa, pronto, abrirPartidas: pantalla.abrir };
  juego.guardado = api;
  // Ya se puede jugar: ahora (y no antes) el botón dice «Jugar» o «Continuar», se activa y el juego se publica.
  boton.textContent = carga.estado ? 'Continuar' : 'Jugar';
  boton.disabled = false;
  window.__juego = juego;
  dispatchEvent(new CustomEvent('partida:cargada', { detail: { estado: partida.estado, nueva: !carga.estado } }));
  return api;
}
