// Paneles de «Opciones» (menú, sonido y mandos de conducción): una X grande al lado y cierre al tocar fuera.
// La X es un botón aparte, así que no altera los hijos de cada panel (ni su paginación ni sus repintados).
const $ = id => document.getElementById(id);
const x = Object.assign(document.createElement('button'), { id: 'ui-x', type: 'button', textContent: '✕', hidden: true });
x.setAttribute('aria-label', 'Cerrar panel');
document.body.appendChild(x);

const abierto = () => {
  const caja = $('son-caja');
  return document.querySelector('.m-menu') || $('f-ajustes') || (caja && !caja.hidden ? caja : null);
};

function cerrar(p) {
  if (p.id === 'son-caja') p.hidden = true;
  else if (p.id === 'f-ajustes') // su propio «Cerrar» deja el estado interno de los mandos en orden
    [...p.querySelectorAll('button')].find(b => b.textContent === 'Cerrar')?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
  else window.__mandos?.cerrar();
  colocar();
}

function colocar() {
  const p = abierto();
  // Solo se escribe lo que cambia: el observador vigila todo el documento, la propia X incluida.
  if (x.hidden !== !p) x.hidden = !p;
  if (!p) return;
  const r = p.getBoundingClientRect();
  const izq = (r.right + 50 <= innerWidth ? r.right + 4 : r.left - 48) + 'px', arr = r.top + 'px';
  if (x.style.left !== izq) x.style.left = izq;
  if (x.style.top !== arr) x.style.top = arr;
}

x.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); const p = abierto(); if (p) cerrar(p); });
// En captura, porque los paneles paran sus eventos. No se corta el evento: lo tocado fuera sigue funcionando.
addEventListener('pointerdown', e => {
  const p = abierto();
  // La barra y el velocímetro abren y cierran por su cuenta.
  if (p && !p.contains(e.target) && !e.target.closest?.('#ui-x, #m-barra, #velocidad')) cerrar(p);
}, true);

new MutationObserver(() => requestAnimationFrame(colocar))
  .observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
addEventListener('resize', colocar);
