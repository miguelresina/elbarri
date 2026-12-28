// Pantallas de trato «de guion» que usan las misiones (P4): la pantalla de género y el trato en dos
// toques con sus dos momentos escritos (una clienta regatea → Labia; otro pide fiado → decisión).
// Son del motor de misiones porque el módulo de dealing aún no tiene Labia ni fiado a clientes; el
// género y el dinero se mueven a través de dealing.js (el módulo de verdad si está cargado).
// Firma de las dos: (caja, datos, fin, ctx) — ver minijuegos.js.
import { dealing } from './dealing.js';

const el = (etiqueta, props = {}, ...hijos) => { const n = Object.assign(document.createElement(etiqueta), props); n.append(...hijos); return n; };
const boton = (texto, accion, clase = '', nota = '') => {
  const b = el('button', { type: 'button', className: clase, textContent: texto });
  if (nota) b.append(el('small', { textContent: nota }));
  b.addEventListener('pointerdown', e => e.stopPropagation());
  b.addEventListener('click', e => { e.stopPropagation(); accion(b); });
  return b;
};
const NOMBRE = { hierba: 'Hierba' };
const estrellas = n => '★'.repeat(n) + '☆'.repeat(Math.max(0, 5 - n));

/** «Pantalla de género»: cantidad y calidad de lo que te fían. datos: { de, fiado, lote } */
export function genero(caja, datos, fin, ctx) {
  const l = datos.lote, d = dealing();
  caja.append(
    el('h3', { textContent: `Género · te lo fía ${datos.de || 'el proveedor'}` }),
    el('div', { className: 'mi-ficha' },
      el('div', {}, el('small', { textContent: 'Producto' }), el('b', { textContent: NOMBRE[l.producto] || l.producto })),
      el('div', {}, el('small', { textContent: 'Cantidad' }), el('b', { textContent: `${l.cantidad} u` })),
      el('div', {}, el('small', { textContent: 'Calidad' }), el('b', { textContent: estrellas(l.calidad) }))),
    el('p', { className: 'mi-nota', textContent: `Fiado: le debes ${datos.fiado} € al Porró, vendas o no. Va aparte de la deuda con la nave.` }),
    boton('A la mochila', () => {
      d.dar(ctx.partida, l);
      fin({ lote: l }, { hacer: [['deudaPorron', { delta: datos.fiado || 0 }]] });
    }, 'mi-primario'));
}

/**
 * Trato en dos toques. datos: { cliente, nombre, punto (o puntoVar + puntos), producto, cantidad, regatea, fiado, vars }
 * Deja en las variables de la misión: vendidas, cobrado, fio (si fió) y sinGenero (si no llevaba).
 */
export function trato(caja, datos, fin, ctx) {
  const d = dealing(), estado = ctx.partida.estado;
  const lote = estado.dealing.encima.filter(x => x.producto === datos.producto).sort((a, b) => b.cantidad - a.cantidad)[0];
  const titulo = el('h3', { textContent: `Trato · ${datos.nombre}` }), dice = el('p', { className: 'mi-rima' }), zona = el('div', { className: 'mi-zona' });
  caja.append(titulo, dice, zona);
  if (!lote || lote.cantidad < datos.cantidad) {
    dice.textContent = 'No llevas género suficiente encima.';
    zona.replaceChildren(boton('Vale', () => fin({ sinGenero: true }, { vars: { sinGenero: true } }), 'mi-primario'));
    return;
  }
  const n = datos.cantidad, v = datos.vars || {}, punto = datos.punto ?? datos.puntos?.[v[datos.puntoVar]] ?? null;
  const precios = d.precios(ctx.partida, punto, datos.producto, lote.calidad);
  let precio = null;

  const cerrar = (porUnidad, extra = {}) => {
    const bien = d.vender(ctx.partida, { punto, cliente: datos.cliente, producto: lote.producto, calidad: lote.calidad, origen: lote.origen, cantidad: n, precio: porUnidad });
    const cobrado = bien ? porUnidad * n : 0;
    fin({ precio: porUnidad, cobrado, ...extra }, { vars: { vendidas: (v.vendidas || 0) + 1, cobrado: (v.cobrado || 0) + cobrado, ...(extra.fio ? { fio: true } : {}) } });
  };
  function pasoPrecio() {
    dice.textContent = `«¿A cuánto?»  Llevas ${lote.cantidad} u de ${(NOMBRE[lote.producto] || lote.producto).toLowerCase()} ${estrellas(lote.calidad)}.`;
    zona.replaceChildren(...[['barato', 'Barato'], ['normal', 'Normal'], ['caro', 'Caro']].map(([k, nombre]) =>
      boton(`${precios[k]} €/u`, () => { precio = precios[k]; pasoCantidad(); }, 'mi-precio', nombre)));
  }
  function pasoCantidad() {
    dice.textContent = `A ${precio} € la unidad. «¿Cuánto me das?»`;
    zona.replaceChildren(
      boton(`${n} u · ${precio * n} €`, () => (datos.regatea ? pasoRegateo() : datos.fiado ? pasoFiado() : cerrar(precio)), 'mi-primario', 'Lo que pide'),
      Object.assign(boton(`${n * 2} u`, () => {}, '', 'No quiere tanto'), { disabled: true }));
  }
  function pasoRegateo() {
    const rebaja = precios.barato;
    titulo.textContent = 'Labia';
    dice.textContent = precio > rebaja ? `«¿${precio}? Te doy ${rebaja} y vas que chutas.»` : '«Eso está mejor. Pero rebájame algo, anda.»';
    zona.replaceChildren(
      boton('«Bueno… venga, vale.»', () => cerrar(rebaja, { regateo: 'mal' }), 'mi-remate'),
      boton('«Esta no es la del parque: pruébala y, si no vale, vuelves.»', () => cerrar(precio, { regateo: 'bien' }), 'mi-remate'),
      boton('«Es lo que hay. O lo tomas o lo dejas.»', () => cerrar(rebaja, { regateo: 'mal' }), 'mi-remate'));
  }
  function pasoFiado() {
    titulo.textContent = 'Decisión';
    dice.textContent = '«Tío, hoy voy pelado. Apúntamelo y el viernes te lo doy.»';
    zona.replaceChildren(
      boton('No fiar', () => { dice.textContent = '«Vale, vale… toma.» Paga a regañadientes.'; zona.replaceChildren(boton('Cobrar ▸', () => cerrar(precio, { fio: false }), 'mi-primario')); }, 'mi-primario', 'Norma del Porró'),
      boton('Fiar', () => cerrar(0, { fio: true }), '', 'Hoy no cobras; te debe una'));
  }
  pasoPrecio();
}
