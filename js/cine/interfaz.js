// DOM de las cinemáticas: barras, subtítulos, saltar/pausa, galería y panel de autor.
const MANTENER = 0.8;          // segundos pulsando «Saltar»
const PREF = 'carretillada.cine.traduccion';

const el = (etiqueta, props = {}, ...hijos) => {
  const n = Object.assign(document.createElement(etiqueta), props);
  n.append(...hijos);
  return n;
};
// Los toques sobre la interfaz no deben llegar a los controles del juego.
const boton = (texto, accion, props = {}) => {
  const b = el('button', { textContent: texto, type: 'button', ...props });
  b.addEventListener('pointerdown', e => e.stopPropagation());
  b.addEventListener('click', e => { e.stopPropagation(); b.blur(); accion(); });
  return b;
};

export class Interfaz {
  constructor(cine) {
    this.cine = cine;
    document.head.append(el('link', { rel: 'stylesheet', href: new URL('cine.css', import.meta.url).href }));
    let trad = false;
    try { trad = localStorage.getItem(PREF) === '1'; } catch { /* nada */ }
    this.traducir = trad;

    this.fundido = el('div', { id: 'cine-fundido' });
    this.barras = [el('div', { className: 'cine-barra arriba' }), el('div', { className: 'cine-barra abajo' })];
    this.titulo = el('div', { id: 'cine-titulo' });
    this.rotulo = el('div', { id: 'cine-rotulo', className: 'ui-aviso' });
    this.quien = el('b');
    this.texto = el('span');
    this.trad = el('small');
    this.sub = el('div', { id: 'cine-sub', hidden: true }, el('p', {}, this.quien, this.texto), this.trad);

    this.anillo = el('i');
    this.bSaltar = el('button', { type: 'button', id: 'cine-saltar', className: 'ui-boton' }, this.anillo, el('span', { textContent: 'Mantén para saltar' }));
    this.pulsando = 0;
    this.bSaltar.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation();
      try { this.bSaltar.setPointerCapture(e.pointerId); } catch { /* nada */ }
      this.pulsando = 1;
    });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) this.bSaltar.addEventListener(ev, () => this.soltar());
    this.bPausa = boton('❚❚', () => cine.pausar(), { id: 'cine-pausa', className: 'ui-boton', ariaLabel: 'Pausa' });
    this.bTrad = boton('Traducción', () => this.alternarTraduccion(), { id: 'cine-trad', className: 'ui-boton' });
    this.velo = el('div', { id: 'cine-velo', hidden: true, textContent: 'En pausa' });
    this.panel = el('div', { id: 'cine-autor', hidden: true });
    this.raiz = el('div', { id: 'cine', hidden: true }, ...this.barras, this.fundido, this.titulo, this.rotulo, this.velo, this.sub,
      this.bSaltar, this.bPausa, this.bTrad, this.panel);
    this.raiz.addEventListener('pointerdown', e => e.stopPropagation());
    this.galeria = el('div', { id: 'cine-galeria', hidden: true });
    this.galeria.addEventListener('pointerdown', e => e.stopPropagation());
    // Accesos a la galería: en la pantalla de inicio y en la partida (botón pequeño).
    const inicio = document.getElementById('inicio');
    document.getElementById('b-jugar')?.after(boton('Galería', () => this.abrirGaleria(), { id: 'cine-b-inicio' }));
    const bJuego = boton('🎬', () => this.abrirGaleria(), { id: 'cine-b-juego', className: 'boton', ariaLabel: 'Galería de cinemáticas', hidden: !!inicio && !inicio.hidden });
    if (inicio) new MutationObserver(() => (bJuego.hidden = !inicio.hidden)).observe(inicio, { attributes: true });
    document.body.append(bJuego, this.raiz, this.galeria);
  }

  // ---------- Entrar y salir ----------

  entrar(a) {
    this.a = a;
    this.soltar();
    this.galeria.hidden = true;
    const inicio = document.getElementById('inicio');
    this.inicioVisible = inicio && !inicio.hidden;
    if (inicio) inicio.hidden = true;
    document.body.classList.add('en-cine');
    this.raiz.hidden = false;
    this.bTrad.hidden = !a.linea.lineas.some(l => l.trad);
    this.bTrad.classList.toggle('activo', this.traducir);
    this.panel.hidden = !a.editor;
    this.raiz.classList.toggle('autor', !!a.editor);
    if (a.editor) this._montarEditor(a);
    this.estadoPausa(a.pausa);
  }

  salir(a) {
    this.soltar();
    this.raiz.hidden = true;
    this.sub.hidden = true;
    this.panel.replaceChildren();
    document.body.classList.remove('en-cine');
    const inicio = document.getElementById('inicio');
    if (inicio && this.inicioVisible) inicio.hidden = false;
    if (a.modo === 'galeria') this.abrirGaleria();
  }

  estadoPausa(si) {
    this.bPausa.textContent = si ? '▶' : '❚❚';
    this.velo.hidden = !si || !!this.a?.editor;
  }

  soltar() {
    this.pulsando = 0;
    this.carga = 0;
    this.anillo.style.width = '0';
  }

  paso(dt) {
    if (!this.pulsando) return;
    this.carga = (this.carga || 0) + dt;
    this.anillo.style.width = `${Math.min(100, this.carga / MANTENER * 100)}%`;
    if (this.carga >= MANTENER) { this.soltar(); this.cine.saltar(); }
  }

  tecla(e) {
    const a = this.cine.actual;
    if (!a) return;
    if (e.code === 'Space' && !e.repeat) this.cine.pausar();
    else if (e.code === 'Escape' || e.code === 'Enter') this.pulsando = 1;
    else if (a.editor && (e.code === 'ArrowRight' || e.code === 'ArrowLeft')) {
      this.cine.pausar(true);
      this.cine.buscar(a.t + (e.code === 'ArrowRight' ? 1 : -1) * (e.shiftKey ? 1 : 1 / 30));
    } else if (a.editor && (e.code === 'KeyN' || e.code === 'KeyP')) this._saltarPlano(e.code === 'KeyN' ? 1 : -1);
  }

  teclaSoltada(e) { if (e.code === 'Escape' || e.code === 'Enter') this.soltar(); }

  // ---------- Subtítulos y efectos ----------

  alternarTraduccion() {
    this.traducir = !this.traducir;
    this.bTrad.classList.toggle('activo', this.traducir);
    try { localStorage.setItem(PREF, this.traducir ? '1' : '0'); } catch { /* nada */ }
    if (this.ultima) this.subtitulo(...this.ultima);
  }

  subtitulo(linea, quien) {
    this.ultima = linea ? [linea, quien] : null;
    this.sub.hidden = !linea;
    if (!linea) return;
    this.quien.textContent = quien.nombre;
    this.quien.style.color = quien.color;
    this.texto.textContent = linea.texto;
    this.texto.lang = linea.idioma || 'es';
    const t = this.traducir && linea.trad?.es;
    this.trad.hidden = !t;
    this.trad.textContent = t || '';
  }

  efectos({ negro, color, titulo, rotulo, barras }) {
    this.fundido.style.opacity = negro;
    this.fundido.style.background = color;
    for (const b of this.barras) b.style.transform = `scaleY(${barras})`;
    this.titulo.style.opacity = titulo ? titulo.alfa : 0;
    if (titulo) {
      const clave = titulo.texto + (titulo.sub || '');
      if (this.titulo.dataset.clave !== clave) {
        this.titulo.dataset.clave = clave;
        this.titulo.replaceChildren(el('strong', { textContent: titulo.texto }), el('span', { textContent: titulo.sub || '' }));
      }
    }
    this.rotulo.hidden = !rotulo;
    if (rotulo) this.rotulo.textContent = rotulo.texto;
  }

  // ---------- Galería ----------

  abrirGaleria() {
    const vistas = new Set(this.cine.vistas());
    const todas = this.cine.lista(), previas = this.cine.retiradas().filter(c => c.lista);
    const ver = (c, variantes) => () => {
      this.galeria.hidden = true;
      this.cine.reproducir(c.id, { modo: 'galeria', variantes }).catch(e => console.error('cine:', e));
    };
    // Una fila por cinemática; si tiene versiones, un botón por cada versión ya vista.
    const fila = c => {
      const versiones = c.variantes ? [...vistas].filter(v => v.startsWith(c.id + '#')).map(v => Object.fromEntries(v.slice(c.id.length + 1).split(',').map(x => x.split('=')))) : [];
      const botones = versiones.length
        ? versiones.map(v => boton(`${c.n}. ${c.titulo} · ${Object.values(v).join(' · ')}`, ver(c, v)))
        : [boton(`${c.n}. ${c.titulo}`, ver(c, {}))];
      return el('li', {}, el('span', {}, ...botones), el('small', { textContent: c.cuando }));
    };
    const vistasL = todas.filter(c => c.lista && vistas.has(c.id));
    const demo = todas.filter(c => c.lista && !vistas.has(c.id) && c.demo);
    this.galeria.replaceChildren(el('div', { className: 'caja' },
      el('header', {}, el('h3', { textContent: 'Galería' }), boton('Cerrar', () => (this.galeria.hidden = true))),
      vistasL.length ? el('ul', {}, ...vistasL.map(fila)) : el('p', { textContent: 'Todavía no has visto ninguna cinemática.' }),
      ...(demo.length ? [el('h4', { textContent: 'Por ver (aún no han salido en la partida)' }), el('ul', {}, ...demo.map(fila))] : []),
      ...(previas.length ? [el('h4', { textContent: 'Previsualizaciones (ya no son cinemática)' }), el('ul', {}, ...previas.map(c => fila({ ...c, n: '·' })))] : []),
      el('p', { className: 'pie', textContent: `${vistasL.length} de ${todas.length} vistas` })));
    this.galeria.hidden = false;
  }

  // ---------- Panel de autor ----------

  _montarEditor(a) {
    this.info = el('pre');
    this.barra = el('input', { type: 'range', min: 0, max: a.linea.dur, step: 1 / 30, value: 0 });
    this.barra.addEventListener('pointerdown', e => e.stopPropagation());
    this.barra.addEventListener('input', () => { this.cine.pausar(true); this.cine.buscar(+this.barra.value); });
    const paso = d => { this.cine.pausar(true); this.cine.buscar(this.cine.actual.t + d); };
    this.panel.replaceChildren(this.info, this.barra, el('div', {},
      boton('⏮ plano', () => this._saltarPlano(-1)), boton('−1 s', () => paso(-1)), boton('−1 f', () => paso(-1 / 30)),
      boton('▶/❚❚', () => this.cine.pausar()), boton('+1 f', () => paso(1 / 30)), boton('+1 s', () => paso(1)),
      boton('plano ⏭', () => this._saltarPlano(1)), boton('Salir', () => this.cine.saltar())));
  }

  _saltarPlano(d) {
    const a = this.cine.actual, planos = a.linea.planos;
    const i = a.r.planoEn(a.t + 1e-3);
    const j = d < 0 && a.t - planos[i].t > 0.3 ? i : Math.max(0, Math.min(planos.length - 1, i + d));
    this.cine.pausar(true);
    this.cine.buscar(planos[j].t + 1e-3);
  }

  editor(a, i) {
    if (!a.editor || !this.info) return;
    const p = a.linea.planos[i], r = a.r, c = r.camara.position;
    const bloque = a.linea.bloques.filter(b => b.t <= a.t).at(-1);
    const l = r.lugar(p.lugar), dx = c.x - l.x, dy = -c.z - l.y;
    const u = dx * l.cos + dy * l.sin, v = -dx * l.sin + dy * l.cos;
    const linea = a.lineaVista;
    this.info.textContent = `t ${a.t.toFixed(2)} / ${a.linea.dur.toFixed(1)} s · fotograma ${Math.round(a.t * 30)}\n`
      + `bloque «${bloque.nombre}» · plano ${i + 1}/${a.linea.planos.length} (${p.tipo || 'libre'}, ${(a.t - p.t).toFixed(2)} de ${(p.fin - p.t).toFixed(2)} s)\n`
      + `lugar «${p.lugar || 'origen'}» · cámara [u ${u.toFixed(2)}, v ${v.toFixed(2)}, h ${(c.y - l.h0).toFixed(2)}] · ${r.focal.toFixed(0)} mm${linea ? ` · línea ${linea.n}` : ''}`
      + r.avisos().map(x => `\n⚠ ${x}`).join('');
    this.barra.value = a.t;
  }
}
