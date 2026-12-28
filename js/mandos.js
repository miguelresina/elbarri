// Distribución de los mandos táctiles como en un mando de consola, menús «Acciones» y «Opciones»
// arriba a la izquierda, acciones del protagonista y luz según la hora del juego.
//
// No cambia cómo funciona ningún botón: recoloca con CSS los que crean los demás sistemas
// (principal, física, sonido, cinemáticas) y lleva a los menús los que eran botones sueltos.
import { partida } from './guardado/estado.js';
import * as gente from './gente.js';
import armas from './armas.js';

const SEG = 'env(safe-area-inset-';
const CSS = `
/* Rombo de cuatro botones a la derecha: arriba, izquierda, derecha y abajo. */
body .boton.m-rombo, body #z-pedales .boton { position: fixed; width: 62px; height: 62px; font-size: 12px; line-height: 1.1; z-index: 3; }
body #b-accion, body.en-vehiculo #b-accion { right: calc(72px + ${SEG}right)); bottom: calc(134px + ${SEG}bottom)); width: 62px; height: 62px; border-color: #5fd08a; background: #1f6f4ac0; }
body.en-vehiculo #b-accion { border-color: #5fd08a; background: #1f6f4ac0; }
body #b-accion b { font-size: 13px; } body #b-accion small { display: none; }
body #b-correr { right: calc(72px + ${SEG}right)); bottom: calc(14px + ${SEG}bottom)); width: 62px; height: 62px; font-size: 13px; border-color: #7fb2ff; }
body #m-pegar { right: calc(132px + ${SEG}right)); bottom: calc(74px + ${SEG}bottom)); border-color: #ff9fd0; }
body #m-nada { display: none; }
body.en-vehiculo #m-pegar { display: none; }
/* En vehículo: gas abajo, freno a la izquierda, freno de mano a la derecha, bajar arriba. */
body.en-vehiculo #z-pedales { display: block; right: calc(8px + ${SEG}right)); bottom: calc(10px + ${SEG}bottom)); width: 190px; height: 132px; padding: 0; gap: 0; }
body #z-pedales #b-gas { right: calc(72px + ${SEG}right)); bottom: calc(14px + ${SEG}bottom)); width: 62px; height: 62px; font-size: 14px; border-color: #7fb2ff; background: #1f4f8ab0; }
body #z-pedales #b-freno { right: calc(132px + ${SEG}right)); bottom: calc(74px + ${SEG}bottom)); width: 62px; height: 62px; font-size: 11px; border-color: #ff9fd0; }
body #f-mano { right: calc(12px + ${SEG}right)); bottom: calc(74px + ${SEG}bottom)); width: 62px; height: 62px; font-size: 12px; border-color: #ff7a6b; z-index: 3; }
/* Seis botones como mucho al conducir: girar (2), gas, freno, claxon y, en el sexto turno,
   «Bajar» con el vehículo casi parado o el freno de mano en marcha. El que se está pisando no se quita. */
body.en-vehiculo:not(.m-parado) #b-accion { display: none !important; }
body.en-vehiculo.m-parado #f-mano:not(.pulsado) { display: none !important; }
body.en-vehiculo #velocidad { pointer-events: none; }
/* Izquierda en vehículo: giro abajo y claxon encima, como un gatillo. */
body #z-giro { left: calc(10px + ${SEG}left)); bottom: calc(10px + ${SEG}bottom)); padding: 4px; gap: 10px; }
body #z-giro .boton { width: 70px; height: 70px; font-size: 26px; }
body #f-claxon, body #t-reparar { left: calc(61px + ${SEG}left)); bottom: calc(92px + ${SEG}bottom)); width: 56px; height: 56px; font-size: 10px; z-index: 3; }
/* En un taller con el vehículo roto y parado, «Reparar» ocupa el sitio del claxon. */
body #t-reparar { border-color: #f39c12; background: #7a4a08d0; }
body #t-reparar small { font-size: 10px; font-weight: 600; }
body.t-en-taller #f-claxon { display: none !important; }
body:not(.en-vehiculo) #t-reparar { display: none !important; }
/* «Acciones» solo sirve a pie. */
body.en-vehiculo #m-b-acciones { display: none; }
/* Fuera: botones sueltos que ahora están en los menús, y el de cambiar la luz. */
body #b-luz, body #cine-b-juego, body #son-ajustes, body #son-radio, body #fps:empty { display: none !important; }
/* Arriba a la izquierda, junto al minimapa: Acciones y Opciones, y sus desplegables. */
#m-barra { position: fixed; left: calc(150px + ${SEG}left)); top: calc(10px + ${SEG}top)); display: flex; gap: 8px; z-index: 9; }
#m-barra button { font: 700 13px system-ui, sans-serif; color: #fff; background: #0008; border: 2px solid #fffc; border-radius: 17px; height: 34px; padding: 0 14px; touch-action: manipulation; }
#m-barra button.abierto { background: #e8a11ccc; }
.m-menu { position: fixed; left: calc(150px + ${SEG}left)); top: calc(50px + ${SEG}top)); z-index: 9; min-width: 190px; max-height: calc(100vh - 60px - ${SEG}bottom)); overflow: auto;
  background: #15171fee; border: 1px solid #fff5; border-radius: 12px; padding: 8px; display: flex; flex-direction: column; gap: 6px; touch-action: pan-y; }
.m-menu button { font: 600 14px system-ui, sans-serif; color: #fff; background: #0006; border: 1px solid #fff7; border-radius: 9px; padding: 9px 12px; text-align: left; touch-action: manipulation; }
.m-menu button small { display: block; font-weight: 400; font-size: 11px; opacity: .7; }
/* Los paneles de los demás sistemas se abren también arriba a la izquierda. */
body #son-caja, body #f-ajustes { left: calc(150px + ${SEG}left)); right: auto; top: calc(50px + ${SEG}top)); z-index: 9; max-height: calc(100vh - 60px - ${SEG}bottom)); }
#m-aviso { position: fixed; left: 50%; top: calc(64px + ${SEG}top)); transform: translateX(-50%); z-index: 9; font: 600 13px system-ui, sans-serif; background: #000b; padding: 6px 14px; border-radius: 14px; pointer-events: none; opacity: 0; transition: opacity .3s; white-space: nowrap; }
/* El aviso de guardado, debajo de la barra de menús (arriba pisaba su tercer botón en pantallas estrechas). */
body #guardando { top: calc(50px + ${SEG}top)) !important; }
#lienzo { transition: filter 2s; }
@media (max-height: 360px) { #m-barra, .m-menu, body #son-caja, body #f-ajustes { left: calc(124px + ${SEG}left)); } }
`;

const $ = id => document.getElementById(id);
const juego = () => window.__juego;
const pulsar = id => { const b = $(id); if (b) b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: false, cancelable: true })); return !!b; };

let tAviso = 0;
function aviso(texto) {
  const a = $('m-aviso');
  a.textContent = texto; a.style.opacity = 1;
  clearTimeout(tAviso);
  tAviso = setTimeout(() => (a.style.opacity = 0), 2200);
}

// ---------- Acciones del protagonista (js/gente.js y js/armas.js) ----------
const emitir = (tipo, datos = {}) => dispatchEvent(new CustomEvent('accion:' + tipo, { detail: datos }));

export const ACCIONES = {
  /** El botón rosa: con tirachinas o petardos, dispara; con puños o palo, golpea (en una pelea, al rival; si no, a la gente). */
  pegar() {
    const J = juego();
    if (J?.conduce) return aviso('Bájate primero');
    const a = armas.usar();
    if (a) { if (a.aviso) aviso(a.aviso); return; }
    if (window.__combate?.golpe?.()) return;   // en una pelea (js/combate/), es el golpe al rival
    const r = gente.pegar();
    if (r.espera) return;
    if (!r.acierto) { emitir('pegar', { acierto: false }); return aviso(armas.actual === 'palo' ? 'Palo al aire: no hay nadie cerca' : 'Puñetazo al aire: no hay nadie cerca'); }
    // A la policía la avisa gente.pegar() (policia:delito): aquí ya no se emite accion:pegar con acierto, para no sumar dos veces.
    aviso(r.frase);
  },
  robar() {
    if (juego()?.conduce) return aviso('Bájate primero');
    const r = gente.robar();
    aviso(r.nadie ? 'No hay a quién robar: acércate a alguien' : r.texto);
  },
  atracar() {
    if (juego()?.conduce) return aviso('Bájate primero');
    const r = gente.atracar();
    aviso(r.nadie ? 'No hay a quién atracar: ponte delante de alguien' : r.texto);
  },
  sigilo() { aviso(gente.sigilo() ? 'Sigilo: agachado y despacio. Roba por la espalda' : 'Te pones de pie'); },
  arma() { armas.cambiar(); const e = armas.estado(); aviso('En la mano: ' + e.nombre + (e.actual === 'tirachinas' ? ` (${e.piedras} piedras)` : e.actual === 'petardos' ? ` (${e.petardos})` : '')); },
  comprar(que) { aviso(armas.comprar(que).texto); },
  fumar() {
    const lienzo = $('lienzo');
    lienzo.style.filter = 'saturate(1.5) hue-rotate(-12deg) blur(0.7px)';
    clearTimeout(ACCIONES._t);
    ACCIONES._t = setTimeout(() => (lienzo.style.filter = ''), 20000);
    emitir('fumar', { segundos: 20 });
    aviso('Te fumas uno… todo va más despacio');
  },
};

// ---------- Menús ----------
let abierto = null, menu = null;
function cerrar() {
  if (menu) menu.remove();
  menu = null; abierto = null;
  for (const b of document.querySelectorAll('#m-barra button')) b.classList.remove('abierto');
}
function abrir(nombre, entradas) {
  const era = abierto;
  cerrar();
  for (const id of ['son-caja']) { const c = $(id); if (c && !c.hidden) c.hidden = true; }
  $('f-ajustes')?.remove();
  if (era === nombre) return;
  abierto = nombre;
  $('m-b-' + nombre).classList.add('abierto');
  menu = document.createElement('div');
  menu.className = 'm-menu';
  for (const ev of ['pointerdown', 'touchmove']) menu.addEventListener(ev, e => e.stopPropagation());
  for (const [texto, nota, fn] of entradas().filter(Boolean)) {
    const b = document.createElement('button');
    b.textContent = texto;
    if (nota) b.appendChild(document.createElement('small')).textContent = nota;
    b.addEventListener('click', () => { cerrar(); fn(); });
    menu.appendChild(b);
  }
  document.body.appendChild(menu);
}

const CALIDADES = { auto: 'automática', bajo: 'baja', medio: 'media', alto: 'alta' };
const opciones = () => {
  const c = window.__carga, enCoche = document.body.classList.contains('en-vehiculo');
  const actual = c ? (c.origen === 'auto' ? 'auto' : c.perfil) : null;
  return [
    ['Sonido y vibración', 'volumen de música, efectos, voces…', () => pulsar('son-ajustes')],
    enCoche && ['Radio: cambiar emisora', '', () => pulsar('son-radio')],
    enCoche && ['Mandos de conducción', 'botones, volante o asistido; ayudas', () => pulsar('velocidad')],
    c && [`Calidad: ${CALIDADES[actual]}`, 'toca para cambiar', () => {
      const orden = Object.keys(CALIDADES), sig = orden[(orden.indexOf(actual) + 1) % orden.length];
      c.ponerPerfil(sig).then(() => aviso('Calidad ' + CALIDADES[sig]));
    }],
    juego()?.guardado?.abrirPartidas && ['Partidas', 'guardar, cargar, exportar', () => juego().guardado.abrirPartidas()],
    $('cine-b-juego') && ['Galería', 'escenas de la historia', () => pulsar('cine-b-juego') || $('cine-b-juego').click()],
  ];
};
const acciones = () => {
  const e = armas.estado(), A = armas.ARMAS;
  return [
    [`Arma: ${e.nombre}`, 'toca para cambiar' + (e.tirachinas ? ` · ${e.piedras} piedras` : '') + (e.petardos ? ` · ${e.petardos} petardos` : ''), ACCIONES.arma],
    ['Robar', gente.pasoSigilo() < 1 ? 'por la espalda no se entera' : 'de un tirón: se entera', ACCIONES.robar],
    ['Atracar', 'al que tengas delante; mejor con un arma', ACCIONES.atracar],
    [gente.pasoSigilo() < 1 ? 'Sigilo: sí' : 'Sigilo: no', 'agachado y despacio', ACCIONES.sigilo],
    !e.tirachinas && ['Comprar tirachinas', `${A.tirachinas.precio} €, con ${A.tirachinas.lote} piedras`, () => ACCIONES.comprar('tirachinas')],
    e.tirachinas && [`Comprar ${A.tirachinas.lote} piedras`, `${A.tirachinas.precioLote} €`, () => ACCIONES.comprar('piedras')],
    [`Comprar ${A.petardos.lote} petardos`, `${A.petardos.precioLote} €`, () => ACCIONES.comprar('petardos')],
    ['Fumarse un porro', '', ACCIONES.fumar],
  ];
};

// ---------- Luz según la hora del juego (un día dura 24 minutos) ----------
function luzPorHora() {
  const m = partida.estado?.mundo;
  if (!m || !juego() || !$('inicio')?.hidden) return;
  const tarde = m.hora >= 1110 || m.hora < 420; // de 18:30 a 7:00
  if (tarde !== (m.luz === 'tarde')) pulsar('b-luz');
}

function montar() {
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: CSS }));
  const barra = Object.assign(document.createElement('div'), { id: 'm-barra' });
  for (const [id, texto, lista] of [['acciones', 'Acciones', acciones], ['opciones', 'Opciones', opciones]]) {
    const b = Object.assign(document.createElement('button'), { id: 'm-b-' + id, textContent: texto });
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); abrir(id, lista); });
    barra.appendChild(b);
  }
  // Botón de pegar en el rombo (a la izquierda), a pie.
  const pegar = Object.assign(document.createElement('button'), { id: 'm-pegar', className: 'boton m-rombo', textContent: 'Pegar' });
  pegar.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); ACCIONES.pegar(); });
  document.body.append(barra, pegar, Object.assign(document.createElement('div'), { id: 'm-aviso' }));
  // Con la portada puesta no se ven; tocar fuera cierra el menú.
  const inicio = $('inicio');
  const ver = () => { barra.hidden = pegar.hidden = !!inicio && !inicio.hidden; };
  if (inicio) new MutationObserver(ver).observe(inicio, { attributes: true });
  ver();
  $('tactil')?.addEventListener('pointerdown', cerrar, true);
  // El botón rosa dice lo que hace con el arma que se lleva.
  addEventListener('armas:cambio', e => { pegar.textContent = e.detail?.boton || 'Pegar'; });
  // Teclado: K golpe o disparo (en una pelea lo lleva js/combate/), X cambia de arma, C sigilo, G robar, T atracar.
  addEventListener('keydown', e => {
    if (e.repeat || !inicio?.hidden || /INPUT|TEXTAREA|SELECT/.test(e.target?.tagName || '')) return;
    if (e.code === 'KeyK' && !window.__combate?.activa) ACCIONES.pegar();
    else if (e.code === 'KeyX') ACCIONES.arma();
    else if (e.code === 'KeyC') ACCIONES.sigilo();
    else if (e.code === 'KeyG') ACCIONES.robar();
    else if (e.code === 'KeyT') ACCIONES.atracar();
  });
  setInterval(luzPorHora, 2000);
  window.__mandos = { acciones: ACCIONES, cerrar };
}
montar();
