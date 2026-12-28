// Botón de sonido (ajustes por bus) y botón de radio al conducir. DOM propio.
const NOMBRES = { general: 'General', musica: 'Música', efectos: 'Efectos', ambiente: 'Ambiente', voces: 'Voces', interfaz: 'Interfaz' };

const CSS = `
.son-b { position: fixed; right: calc(10px + env(safe-area-inset-right)); width: 38px; height: 38px; border-radius: 50%; background: #0006; border: 2px solid #fffc; color: #fff; font-size: 16px; cursor: pointer; touch-action: manipulation; }
#son-ajustes { top: calc(114px + env(safe-area-inset-top)); }
#son-radio { display: none; }
#son-radio { top: calc(158px + env(safe-area-inset-top)); }
.en-vehiculo #son-radio { display: block; }
#son-caja { position: fixed; right: calc(56px + env(safe-area-inset-right)); top: calc(114px + env(safe-area-inset-top)); z-index: 8; background: #15171fee; border-radius: 12px; padding: 10px 12px; font-size: 12px; max-height: calc(100vh - 124px - env(safe-area-inset-bottom)); overflow: auto; touch-action: pan-y; }
#son-caja label { display: flex; align-items: center; gap: 8px; margin: 5px 0; }
#son-caja label span { width: 62px; } #son-caja input[type=range] { width: 120px; }
#son-vib { border-top: 1px solid #fff3; margin-top: 8px; padding-top: 6px; } #son-vib label span, #son-vib em { width: auto; font-style: normal; }
#son-nombre { position: fixed; left: 50%; top: calc(46px + env(safe-area-inset-top)); transform: translateX(-50%); font-size: 13px; background: #000a; padding: 4px 12px; border-radius: 12px; pointer-events: none; opacity: 0; transition: opacity .4s; white-space: nowrap; }`;

import { vibracion } from '../vibracion.js';

export function crearAjustes(sonido) {
  const estilo = document.createElement('style');
  estilo.textContent = CSS;
  document.head.append(estilo);
  const el = (tag, props = {}, padre = document.body) => padre.appendChild(Object.assign(document.createElement(tag), props));
  const boton = (id, texto, etiqueta, fn) => {
    const b = el('button', { id, className: 'son-b', textContent: texto });
    b.setAttribute('aria-label', etiqueta);
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); sonido.desbloquear(); fn(); });
    return b;
  };
  const rotulo = el('div', { id: 'son-nombre' });
  const caja = el('div', { id: 'son-caja', hidden: true });
  for (const [bus, nombre] of Object.entries(NOMBRES)) {
    const l = el('label', {}, caja);
    el('span', { textContent: nombre }, l);
    const r = el('input', { type: 'range', min: 0, max: 100 }, l);
    const c = el('input', { type: 'checkbox', title: 'Activado' }, l);
    r.dataset.bus = c.dataset.bus = bus;
    r.addEventListener('input', () => sonido.volumen(bus, r.value / 100));
    c.addEventListener('change', () => sonido.silenciar(bus, !c.checked));
  }
  const refrescarVib = vibracion?.pintar(el('div', { id: 'son-vib' }, caja));
  // El juego anula el desplazamiento táctil de toda la página; los deslizadores lo necesitan.
  for (const ev of ['touchmove', 'pointerdown']) caja.addEventListener(ev, e => e.stopPropagation());
  const refrescar = () => caja.querySelectorAll('input[data-bus]').forEach(i => {
    if (i.type === 'range') i.value = sonido.ajustes.volumen[i.dataset.bus] * 100;
    else i.checked = !sonido.ajustes.silencio[i.dataset.bus];
  });
  boton('son-ajustes', '🔊', 'Ajustes de sonido y vibración', () => { caja.hidden = !caja.hidden; refrescar(); refrescarVib?.(); });
  boton('son-radio', '📻', 'Cambiar emisora (R)', () => sonido.siguienteEmisora());
  let t;
  addEventListener('sonido:emisora', e => {
    rotulo.textContent = e.detail.nombre;
    rotulo.style.opacity = 1;
    clearTimeout(t);
    t = setTimeout(() => (rotulo.style.opacity = 0), 2000);
  });
}
