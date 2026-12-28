// Paginación común: en un móvil, pocas cosas a la vez. Cuando un menú o una lista pasa de su tope,
// se reparte en páginas con «‹ 1/2 ›». No crea ni cambia botones de juego: solo oculta (clase
// .ui-fuera) los elementos de las otras páginas, así que ids, textos y eventos siguen igual.
// Sistema nuevo: poner data-por-pagina="3" en el contenedor y se paginan sus hijos.

const paginaDe = new WeakMap(); // contenedor → Map(clave → página)

/** Reparto equilibrado: 4 con tope 3 da 2 + 2, no 3 + 1. */
function trozos(elementos, tope) {
  if (elementos.length <= tope) return [elementos];
  const n = Math.ceil(elementos.length / tope), por = Math.ceil(elementos.length / n);
  return Array.from({ length: n }, (_, i) => elementos.slice(i * por, (i + 1) * por));
}

const hijos = (c, sel) => [...c.querySelectorAll(':scope > ' + sel)];

// Cada regla dice qué contenedor mira y devuelve sus páginas (listas de elementos).
const REGLAS = [
  ['.m-menu', c => ({ paginas: trozos(hijos(c, 'button:not(.ui-pag)'), 3) })],
  ['#d-panel', c => {
    const clave = c.querySelector('.d-tabs .activa')?.textContent || '';
    const tabla = c.querySelector('.d-tabla');
    if (tabla) { // precios: una página con lo que se paga y otra con lo que se compra
      const filas = [...tabla.rows].slice(1), corte = filas.findIndex(f => f.querySelector('th'));
      return { clave, paginas: corte > 0 ? [filas.slice(0, corte), filas.slice(corte)] : [filas], nombres: ['Se paga', 'Se compra'] };
    }
    return { clave, paginas: trozos(hijos(c, '.d-fila'), 4) };
  }],
  ['.d-hoja[data-tipo="compra"]', c => ({ paginas: trozos(hijos(c, '.d-fila'), 3), antesDe: c.querySelector(':scope > .d-bot') })],
  ['.d-hoja[data-tipo="zulo"]', c => { // las dos columnas pasan página a la vez
    const [a, b] = [...c.querySelectorAll('.d-col > div')].map(col => trozos(hijos(col, '.d-fila'), 3));
    const n = Math.max(a?.length || 1, b?.length || 1);
    return { paginas: Array.from({ length: n }, (_, i) => [...(a?.[i] || []), ...(b?.[i] || [])]), antesDe: c.querySelector(':scope > .d-bot') };
  }],
  ['#son-caja', c => {
    const volumen = hijos(c, 'label'), vib = c.querySelector(':scope > #son-vib');
    return { paginas: vib && volumen.length ? [volumen, [vib]] : [volumen], nombres: ['Volumen', 'Vibración'], primero: true };
  }],
  ['#partidas .caja', c => { // las ranuras, de tres en tres; exportar e importar, en su propia página
    const ranuras = trozos(hijos(c, '.fila'), 3);
    return { paginas: [...ranuras, hijos(c, ':is(.barra, textarea, p:not(.msg))')], nombres: [...ranuras.map(() => 'Ranuras'), 'Copias'], antesDe: c.querySelector(':scope > .fila') };
  }],
  ['#cine-galeria .caja', c => ({ paginas: trozos([...c.querySelectorAll('li')], innerHeight < 420 ? 3 : 4), antesDe: c.querySelector(':scope > .pie'), titulos: true })],
  ['[data-por-pagina]', c => ({ paginas: trozos(hijos(c, ':not(.ui-pags)'), +c.dataset.porPagina || 3) })],
];

function mostrar(c, r) {
  const clave = r.clave || '';
  let mapa = paginaDe.get(c);
  if (!mapa) paginaDe.set(c, mapa = new Map());
  const total = r.paginas.length, pagina = Math.min(mapa.get(clave) || 0, total - 1);
  r.paginas.forEach((lista, i) => lista.forEach(e => e.classList.toggle('ui-fuera', i !== pagina)));
  // En la galería, los rótulos de apartado sin ninguna fila a la vista sobran.
  if (r.titulos) for (const ul of c.querySelectorAll(':scope > ul')) {
    const vacio = !ul.querySelector('li:not(.ui-fuera)');
    ul.classList.toggle('ui-fuera', vacio);
    if (ul.previousElementSibling?.tagName === 'H4') ul.previousElementSibling.classList.toggle('ui-fuera', vacio);
  }
  let barra = c.querySelector(':scope > .ui-pags');
  if (total < 2) { barra?.remove(); return; }
  if (!barra) {
    barra = document.createElement('div');
    barra.className = 'ui-pags';
    const flecha = (texto, rotulo, d) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'ui-pag'; b.textContent = texto; b.setAttribute('aria-label', rotulo);
      b.addEventListener('pointerdown', e => e.stopPropagation());
      b.addEventListener('click', e => { e.stopPropagation(); barra._ir(d); });
      return b;
    };
    barra.append(flecha('‹', 'Página anterior', -1), document.createElement('span'), flecha('›', 'Página siguiente', 1));
    if (r.primero) c.prepend(barra);
    else if (r.antesDe) c.insertBefore(barra, r.antesDe);
    else c.append(barra);
  }
  // Se da la vuelta: con dos o tres páginas es más cómodo que dejar una flecha muerta.
  barra._ir = d => { mapa.set(clave, (pagina + d + total) % total); mostrar(c, r); };
  const texto = (r.nombres ? r.nombres[pagina] + ' ' : '') + `${pagina + 1}/${total}`;
  const marca = barra.children[1];
  if (marca.textContent !== texto) marca.textContent = texto;
}

const SELECTOR = REGLAS.map(r => r[0]).join(',');
const pendientes = new Set();
function repasar() {
  for (const c of pendientes) {
    if (!c.isConnected) continue;
    const regla = REGLAS.find(([sel]) => c.matches(sel));
    if (regla) mostrar(c, regla[1](c));
  }
  pendientes.clear();
}
function apuntar(nodo) {
  if (nodo?.nodeType !== 1 || nodo.closest('.ui-pags')) return;
  const arriba = nodo.closest(SELECTOR);
  if (arriba) pendientes.add(arriba);
  for (const c of nodo.querySelectorAll(SELECTOR)) pendientes.add(c);
}
new MutationObserver(cambios => {
  const habia = pendientes.size;
  for (const m of cambios) { apuntar(m.target); m.addedNodes.forEach(apuntar); }
  if (!habia && pendientes.size) queueMicrotask(repasar);
}).observe(document.body, { childList: true, subtree: true });
apuntar(document.body);
repasar();
