// Entrada táctil (pointer events), ratón y teclado.
const $ = id => document.getElementById(id);

export class Controles {
  constructor(onArrastre, onAccion) {
    this.joy = { x: 0, y: 0 };
    this.tGiro = 0; this.tGas = false; this.tFreno = false;
    this.correr = false;
    this.enVehiculo = false;
    this.teclas = new Set();
    this.onArrastre = onArrastre;
    this.onAccion = onAccion;
    this._capa();
    this._botones();
    this._teclado();
    for (const ev of ['gesturestart', 'gesturechange', 'contextmenu', 'dblclick', 'selectstart'])
      document.addEventListener(ev, e => e.preventDefault());
    document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
    addEventListener('blur', () => this.soltarTodo());
    document.addEventListener('visibilitychange', () => this.soltarTodo());
  }

  _capa() {
    const capa = $('tactil'), base = $('joy-base'), palanca = $('joy-palanca');
    const RADIO = 56;
    let joyId = null, ox = 0, oy = 0;
    const camaras = new Map();
    const fin = e => {
      if (e.pointerId === joyId) {
        joyId = null; this.joy.x = this.joy.y = 0;
        base.style.display = 'none';
      }
      camaras.delete(e.pointerId);
    };
    capa.addEventListener('pointerdown', e => {
      e.preventDefault();
      try { capa.setPointerCapture(e.pointerId); } catch {}
      if (e.pointerType !== 'mouse' && e.clientX < innerWidth / 2 && !this.enVehiculo && joyId === null) {
        joyId = e.pointerId; ox = e.clientX; oy = e.clientY;
        base.style.display = 'block';
        base.style.left = ox + 'px'; base.style.top = oy + 'px';
        palanca.style.transform = 'translate(-50%,-50%)';
      } else camaras.set(e.pointerId, [e.clientX, e.clientY]);
    });
    capa.addEventListener('pointermove', e => {
      if (e.pointerId === joyId) {
        let dx = e.clientX - ox, dy = e.clientY - oy;
        const d = Math.hypot(dx, dy);
        if (d > RADIO) { dx *= RADIO / d; dy *= RADIO / d; }
        this.joy.x = dx / RADIO; this.joy.y = -dy / RADIO;
        palanca.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      } else if (camaras.has(e.pointerId)) {
        const p = camaras.get(e.pointerId);
        this.onArrastre(e.clientX - p[0], e.clientY - p[1]);
        p[0] = e.clientX; p[1] = e.clientY;
      }
    });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) capa.addEventListener(ev, fin);
    this._soltarCapa = () => { joyId = null; camaras.clear(); this.joy.x = this.joy.y = 0; base.style.display = 'none'; };
  }

  /** Zona con uno o dos botones: el dedo puede deslizarse de uno a otro. */
  _zona(el, botones, aplicar) {
    const dedos = new Map();
    const refrescar = () => {
      const activos = new Set(dedos.values());
      botones.forEach((b, i) => b.classList.toggle('pulsado', activos.has(i)));
      aplicar(activos);
    };
    const cual = e => {
      let mejor = 0, md = Infinity;
      botones.forEach((b, i) => {
        const r = b.getBoundingClientRect();
        const d = Math.abs(e.clientX - (r.left + r.width / 2));
        if (d < md) { md = d; mejor = i; }
      });
      return mejor;
    };
    el.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation();
      try { el.setPointerCapture(e.pointerId); } catch {}
      dedos.set(e.pointerId, cual(e)); refrescar();
    });
    el.addEventListener('pointermove', e => { if (dedos.has(e.pointerId)) { dedos.set(e.pointerId, cual(e)); refrescar(); } });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture'])
      el.addEventListener(ev, e => { if (dedos.delete(e.pointerId)) refrescar(); });
    return () => { dedos.clear(); refrescar(); };
  }

  _botones() {
    this._resets = [
      this._zona($('z-giro'), [$('b-izq'), $('b-der')], a => { this.tGiro = (a.has(0) ? 1 : 0) - (a.has(1) ? 1 : 0); }),
      this._zona($('z-pedales'), [$('b-freno'), $('b-gas')], a => { this.tFreno = a.has(0); this.tGas = a.has(1); }),
    ];
    const tocar = (id, fn) => $(id).addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); fn(); });
    tocar('b-accion', () => this.onAccion());
    tocar('b-correr', () => { this.correr = !this.correr; $('b-correr').classList.toggle('pulsado', this.correr); });
  }

  _teclado() {
    addEventListener('keydown', e => {
      if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
      this.teclas.add(e.code);
      if (e.code === 'KeyE' && !e.repeat) this.onAccion();
    });
    addEventListener('keyup', e => this.teclas.delete(e.code));
  }

  soltarTodo() {
    this.teclas.clear();
    this._soltarCapa();
    this._resets.forEach(f => f());
  }

  modo(enVehiculo) {
    this.enVehiculo = enVehiculo;
    this.soltarTodo();
    document.body.classList.toggle('en-vehiculo', enVehiculo);
  }

  _t(...c) { return c.some(k => this.teclas.has(k)); }
  get pie() {
    const x = this.joy.x + (this._t('KeyD', 'ArrowRight') ? 1 : 0) - (this._t('KeyA', 'ArrowLeft') ? 1 : 0);
    const y = this.joy.y + (this._t('KeyW', 'ArrowUp') ? 1 : 0) - (this._t('KeyS', 'ArrowDown') ? 1 : 0);
    return { x, y, correr: this.correr || this._t('ShiftLeft', 'ShiftRight') };
  }
  get volante() {
    const giro = this.tGiro + (this._t('KeyA', 'ArrowLeft') ? 1 : 0) - (this._t('KeyD', 'ArrowRight') ? 1 : 0);
    return {
      giro: Math.max(-1, Math.min(1, giro)),
      gas: this.tGas || this._t('KeyW', 'ArrowUp'),
      freno: this.tFreno || this._t('KeyS', 'ArrowDown', 'Space'),
    };
  }
}
