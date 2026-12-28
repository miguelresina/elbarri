// Mandos de conducción: los tres esquemas, freno de mano, claxon y ayudas. Crea sus propios elementos.
import { AYUDAS } from './nucleo.js';

export const ESQUEMAS = { botones: 'Botones', volante: 'Volante deslizante', asistido: 'Asistido (acelera solo)' };
const CLAVE = 'fisica.ajustes';

const CSS = `
#f-mano, #f-claxon { display: none; width: 60px; height: 60px; font-size: 12px; bottom: calc(132px + env(safe-area-inset-bottom)); }
#f-mano { right: calc(120px + env(safe-area-inset-right)); }
#f-claxon { left: calc(24px + env(safe-area-inset-left)); }
.en-vehiculo #f-mano, .en-vehiculo #f-claxon { display: flex; }
.en-vehiculo #velocidad { pointer-events: auto; cursor: pointer; }
#f-volante { position: fixed; display: none; left: 0; bottom: 0; width: 42%; height: 55%; touch-action: none; }
#f-volante i { position: absolute; left: 18%; bottom: 22%; width: 150px; height: 44px; border: 2px solid #fffa; border-radius: 22px; background: #0004; }
#f-volante b { position: absolute; left: 53px; top: 0; width: 40px; height: 40px; border-radius: 50%; background: #fffc; }
.en-vehiculo.f-esq-volante #f-volante { display: block; }
.en-vehiculo.f-esq-volante #z-giro { display: none; }
.en-vehiculo.f-esq-asistido #b-gas { display: none; }
#f-ajustes { position: fixed; right: 12px; top: 60px; z-index: 6; background: #1b1d24ee; border: 1px solid #fff6; border-radius: 12px; padding: 10px; font-size: 13px; display: flex; flex-direction: column; gap: 6px; }
#f-ajustes button { font: inherit; color: #fff; background: #0006; border: 1px solid #fff8; border-radius: 8px; padding: 7px 10px; text-align: left; }
`;

export class Entrada {
  constructor(controles, alClaxon) {
    this.controles = controles;
    this.alClaxon = alClaxon;
    this.mano = false; this.claxon = false; this.volante = 0;
    this.esquema = 'botones';
    try {
      const g = JSON.parse(localStorage.getItem(CLAVE) || '{}');
      if (ESQUEMAS[g.esquema]) this.esquema = g.esquema;
      Object.assign(AYUDAS, g.ayudas || {});
    } catch {}
    this._dom();
    this.ponerEsquema(this.esquema);
    // Si existe el guardado, los ajustes viven en la partida (ajustes.esquemaConduccion, frenadaAsistida, estabilidad).
    const leer = a => {
      if (!a) return;
      if (ESQUEMAS[a.esquemaConduccion]) this.ponerEsquema(a.esquemaConduccion, false);
      if (typeof a.frenadaAsistida === 'boolean') AYUDAS.frenada = a.frenadaAsistida;
      if (typeof a.estabilidad === 'boolean') AYUDAS.estabilidad = a.estabilidad;
    };
    import('../guardado/estado.js').then(m => { this.partida = m.partida; }).catch(() => {});
    addEventListener('partida:cargada', e => leer(e.detail?.estado?.ajustes));
    addEventListener('keydown', e => {
      if (e.repeat) return;
      if (e.code === 'KeyH' && controles.enVehiculo) this.alClaxon();
      if (e.code === 'KeyV') {
        const k = Object.keys(ESQUEMAS);
        this.ponerEsquema(k[(k.indexOf(this.esquema) + 1) % k.length]);
      }
    });
    addEventListener('blur', () => { this.mano = false; this.volante = 0; });
  }

  _dom() {
    const estilo = document.createElement('style');
    estilo.textContent = CSS;
    document.head.appendChild(estilo);
    const antes = document.getElementById('minimapa');
    const crear = (tag, id, html, clase) => {
      const el = document.createElement(tag);
      el.id = id; el.innerHTML = html;
      if (clase) el.className = clase;
      antes.parentNode.insertBefore(el, antes);
      return el;
    };
    const vol = crear('div', 'f-volante', '<i><b></b></i>');
    const mano = crear('div', 'f-mano', 'FRENO MANO', 'boton');
    const claxon = crear('div', 'f-claxon', 'CLAXON', 'boton');
    const pulsar = (el, si, no) => {
      el.addEventListener('pointerdown', e => {
        e.preventDefault(); e.stopPropagation();
        try { el.setPointerCapture(e.pointerId); } catch {}
        el.classList.add('pulsado'); si(e);
      });
      for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture'])
        el.addEventListener(ev, () => { el.classList.remove('pulsado'); no(); });
    };
    pulsar(mano, () => this.mano = true, () => this.mano = false);
    pulsar(claxon, () => this.alClaxon(), () => {});
    let x0 = 0, dedo = null;
    const pomo = vol.querySelector('b');
    const mover = v => { this.volante = v; pomo.style.transform = `translateX(${-v * 53}px)`; };
    vol.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation();
      try { vol.setPointerCapture(e.pointerId); } catch {}
      dedo = e.pointerId; x0 = e.clientX;
    });
    vol.addEventListener('pointermove', e => { if (e.pointerId === dedo) mover(Math.max(-1, Math.min(1, -(e.clientX - x0) / 70))); });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) vol.addEventListener(ev, () => { dedo = null; mover(0); });
    document.getElementById('velocidad').addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation();
      this.ajustes();
    });
  }

  ponerEsquema(nombre, guardar = true) {
    this.esquema = nombre;
    for (const k of Object.keys(ESQUEMAS)) document.body.classList.toggle('f-esq-' + k, k === nombre);
    if (guardar) this._guardar();
  }

  _guardar() {
    try { localStorage.setItem(CLAVE, JSON.stringify({ esquema: this.esquema, ayudas: AYUDAS })); } catch {}
    try { this.partida?.hacer('ajuste', { esquemaConduccion: this.esquema, frenadaAsistida: AYUDAS.frenada, estabilidad: AYUDAS.estabilidad }); } catch {}
  }

  /** Abre o cierra el panel (tocando el velocímetro). */
  ajustes() {
    if (this.panel) { this.panel.remove(); this.panel = null; return; }
    const p = this.panel = document.createElement('div');
    p.id = 'f-ajustes';
    const pintar = () => {
      p.innerHTML = '';
      const boton = (texto, fn) => {
        const b = document.createElement('button');
        b.textContent = texto;
        b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); fn(); });
        p.appendChild(b);
      };
      boton('Mandos: ' + ESQUEMAS[this.esquema], () => {
        const k = Object.keys(ESQUEMAS);
        this.ponerEsquema(k[(k.indexOf(this.esquema) + 1) % k.length]); pintar();
      });
      boton('Frenada asistida: ' + (AYUDAS.frenada ? 'sí' : 'no'), () => { AYUDAS.frenada = !AYUDAS.frenada; this._guardar(); pintar(); });
      boton('Estabilidad: ' + (AYUDAS.estabilidad ? 'sí' : 'no'), () => { AYUDAS.estabilidad = !AYUDAS.estabilidad; this._guardar(); pintar(); });
      boton('Cerrar', () => this.ajustes());
    };
    pintar();
    document.body.appendChild(p);
  }

  /** Estado de los mandos en este fotograma. */
  leer() {
    const c = this.controles, t = k => c.teclas.has(k);
    const freno = c.tFreno || t('KeyS') || t('ArrowDown');
    const mano = this.mano || t('Space');
    let giro = c.volante.giro;
    if (this.esquema === 'volante' && this.volante) giro = this.volante;
    let gas = c.volante.gas;
    if (this.esquema === 'asistido') gas = !freno && !mano;
    return { giro, gas, freno, mano };
  }
}
