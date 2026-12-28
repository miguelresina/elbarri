// Interfaz táctil del dealing, en horizontal y solo con texto: botón «Negocio» junto a «Acciones» y «Opciones»
// (la app «Notas» del móvil del juego), botón contextual en el rombo, hojas de trato y avisos.
// No cambia los menús de mandos.js: añade su botón a la misma barra y usa su mismo aspecto.
import * as THREE from '../../vendor/three.module.js';
import { partida } from '../guardado/estado.js';
import * as L from './logica.js';
import { PRODUCTOS, PROVEEDORES, ZULOS, PUNTOS, NEGOCIOS, CAP_ENCIMA, BANDAS_NOMBRE } from './datos.js';

const SEG = 'env(safe-area-inset-';
const CSS = `
#d-chip { position: fixed; right: calc(10px + ${SEG}right)); top: calc(10px + ${SEG}top)); z-index: 3; font: 600 12px system-ui, sans-serif; line-height: 1.4; text-align: right; background: #0008; border-radius: 12px; padding: 5px 10px; pointer-events: none; font-variant-numeric: tabular-nums; transition: background .4s; }
body.en-vehiculo #d-chip { top: calc(66px + ${SEG}top)); }
#d-chip .l { color: #a6e8b0; } #d-chip .s { color: #ffc08f; } #d-chip small { display: block; font-weight: 500; opacity: .85; }
#d-chip.pulso { background: #e8a11ccc; }
#d-ojo { position: fixed; right: calc(10px + ${SEG}right)); top: calc(58px + ${SEG}top)); z-index: 3; width: 142px; font: 700 11px system-ui, sans-serif; text-align: center; background: #000a; border-radius: 10px; padding: 4px 9px 6px; pointer-events: none; }
body.en-vehiculo #d-ojo { top: calc(114px + ${SEG}top)); }
#d-ojo i { display: block; height: 6px; margin-top: 3px; border-radius: 3px; background: #fff3; overflow: hidden; }
#d-ojo b { display: block; height: 100%; width: 0; background: #ff5a4d; }
body #d-ctx { right: calc(12px + ${SEG}right)); bottom: calc(74px + ${SEG}bottom)); border-color: #ffd34d; background: #7a5a10c0; font-size: 11px; }
body.en-vehiculo #d-ctx { display: none; }
#d-aviso { position: fixed; left: 50%; bottom: calc(46px + ${SEG}bottom)); transform: translateX(-50%); z-index: 9; max-width: 62vw; font: 600 13px system-ui, sans-serif; text-align: center; background: #000c; padding: 7px 14px; border-radius: 14px; pointer-events: none; opacity: 0; transition: opacity .3s; }
#d-rotulos { position: fixed; inset: 0; pointer-events: none; overflow: hidden; z-index: 1; }
.d-rot { position: absolute; left: 0; top: 0; white-space: nowrap; font: 600 11px system-ui, sans-serif; padding: 2px 7px; border-radius: 9px; background: #000a; border: 1px solid var(--c, #fff8); }
.d-rot.punto { border-style: dashed; opacity: .85; }
.d-rot.cli { border-radius: 50%; padding: 0; width: 10px; height: 10px; background: var(--c); border: 1px solid #0008; }
.d-rot.cli.cerca { width: auto; height: auto; padding: 2px 7px; border-radius: 9px; background: #000b; border-color: var(--c); }
#d-panel, .d-hoja { position: fixed; z-index: 9; background: #15171ff2; border: 1px solid #fff5; border-radius: 12px; color: #fff; font: 500 13px system-ui, sans-serif; touch-action: pan-y; overflow: auto; }
#d-panel { left: calc(150px + ${SEG}left)); top: calc(50px + ${SEG}top)); width: min(440px, calc(100vw - 170px - ${SEG}left) - ${SEG}right))); max-height: calc(100vh - 60px - ${SEG}bottom)); padding: 8px; }
.d-hoja { left: 50%; top: 50%; transform: translate(-50%, -50%); width: min(440px, calc(100vw - 40px)); max-height: calc(100vh - 20px - ${SEG}bottom)); padding: 10px 12px; }
#d-panel h3, .d-hoja h3 { font-size: 14px; margin-bottom: 2px; } .d-sub { font-size: 11px; opacity: .7; margin-bottom: 6px; }
.d-tabs { display: flex; gap: 6px; margin: 6px 0; }
.d-tabs button { flex: 1; }
#d-panel button, .d-hoja button { font: 600 13px system-ui, sans-serif; color: #fff; background: #0006; border: 1px solid #fff7; border-radius: 9px; padding: 8px 10px; min-height: 36px; touch-action: manipulation; }
#d-panel button.activa, .d-hoja button.fuerte { background: #e8a11ccc; border-color: #ffd98a; }
#d-panel button:disabled, .d-hoja button:disabled { opacity: .4; }
.d-hoja button small, #d-panel button small { display: block; font-weight: 400; font-size: 10px; opacity: .75; }
.d-fila { display: flex; align-items: center; gap: 6px; padding: 4px 0; border-top: 1px solid #fff2; }
.d-fila > span { flex: 1; min-width: 0; } .d-fila small { opacity: .7; }
.d-bot { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 8px; } .d-bot button { flex: 1; }
.d-col { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; } .d-col h4 { font-size: 12px; opacity: .8; margin-bottom: 2px; }
.d-tabla { width: 100%; border-collapse: collapse; font-variant-numeric: tabular-nums; } .d-tabla td, .d-tabla th { padding: 3px 4px; text-align: right; border-top: 1px solid #fff2; font-size: 12px; } .d-tabla td:first-child, .d-tabla th:first-child { text-align: left; }
.d-baja { color: #ff9f8f; } .d-nota { font-size: 11px; opacity: .75; margin-top: 6px; } .d-cita { font-style: italic; margin: 4px 0; }
#d-negro { position: fixed; inset: 0; background: #000; z-index: 8; opacity: 0; pointer-events: none; transition: opacity .35s; }
@media (max-height: 360px) { #d-panel { left: calc(124px + ${SEG}left)); } }
`;

const $ = id => document.getElementById(id);
function h(tag, props = {}, ...hijos) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'on') for (const [ev, fn] of Object.entries(v)) el.addEventListener(ev, fn);
    else if (k === 'cls') el.className = v;
    else if (k === 'txt') el.textContent = v;
    else el[k] = v;
  }
  for (const c of hijos.flat()) if (c !== null && c !== undefined && c !== false) el.append(c);
  return el;
}
const estrellas = n => '★'.repeat(n) + '☆'.repeat(5 - n);
const euros = n => `${Math.round(n)} €`;
const nombreLote = l => `${PRODUCTOS[l.producto].nombre} ${estrellas(l.calidad)}`;
const deQuien = o => (PROVEEDORES[o] ? (PROVEEDORES[o].banda ? 'de ' + BANDAS_NOMBRE[PROVEEDORES[o].banda] : o === 'porron' ? 'del Porró' : 'del intermediario') : 'sin dueño');
const aislar = el => { for (const ev of ['pointerdown', 'touchmove', 'touchstart']) el.addEventListener(ev, e => e.stopPropagation()); return el; };

export function crearInterfaz({ api, mundo, juego }) {
  const e = () => partida.estado;
  document.head.appendChild(h('style', { txt: CSS }));
  const chip = h('div', { id: 'd-chip' });
  const ojo = h('div', { id: 'd-ojo', hidden: true }, 'Te miran', h('i', {}, h('b')));
  const avisoEl = h('div', { id: 'd-aviso' });
  const rotulos = h('div', { id: 'd-rotulos' });
  const negro = h('div', { id: 'd-negro' });
  const ctx = h('button', { id: 'd-ctx', cls: 'boton m-rombo', hidden: true });
  ctx.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); contexto(); });
  document.body.append(rotulos, chip, ojo, ctx, negro, avisoEl);

  // ---------- Avisos ----------
  let tAviso = 0;
  function aviso(texto, ms = 2600) {
    avisoEl.textContent = texto; avisoEl.style.opacity = 1;
    clearTimeout(tAviso);
    tAviso = setTimeout(() => (avisoEl.style.opacity = 0), ms);
    dispatchEvent(new Event('juego:aviso'));
  }
  function pulso() { chip.classList.add('pulso'); setTimeout(() => chip.classList.remove('pulso'), 500); }

  // ---------- Dinero y carga, siempre a la vista ----------
  function pintarChip() {
    const est = e(), d = est.jugador.dinero, m = juego.conduce && mundo.maleteroDe(juego.conduce);
    chip.replaceChildren(
      h('span', { cls: 'l', txt: euros(d.limpio) + ' limpio' }), ' · ', h('span', { cls: 's', txt: euros(d.sucio) + ' sucio' }),
      h('small', { txt: `Encima ${L.bultoEncima(est)}/${CAP_ENCIMA}` + (m ? ` · Maletero ${L.bulto(L.existencias(est, m.id))}/${m.capacidad}` : '') }));
  }

  // ---------- Panel «Negocio» ----------
  let panel = null, pestana = 'llevo', botonNegocio = null;
  const PESTANAS = [['llevo', 'Llevo'], ['zulos', 'Zulos'], ['precios', 'Precios'], ['dinero', 'Dinero']];
  function cerrarPanel() { panel?.remove(); panel = null; botonNegocio?.classList.remove('abierto'); }
  function abrirPanel(cual = pestana) {
    pestana = cual;
    window.__mandos?.cerrar?.();
    cerrarHoja();
    if (!panel) { panel = aislar(h('div', { id: 'd-panel' })); document.body.appendChild(panel); }
    botonNegocio?.classList.add('abierto');
    pintarPanel();
  }
  const filaLote = l => h('div', { cls: 'd-fila' }, h('span', {}, nombreLote(l), ' × ', String(l.cantidad), ' ', h('small', { txt: deQuien(l.origen) })));
  function pintarPanel() {
    if (!panel) return;
    const est = e(), cuerpo = [];
    if (pestana === 'llevo') {
      cuerpo.push(h('div', { cls: 'd-sub', txt: `Bulto encima: ${L.bultoEncima(est)} de ${CAP_ENCIMA}` + (L.bultoEncima(est) > 20 ? ' · se te nota' : '') }));
      if (!est.dealing.encima.length) cuerpo.push(h('div', { cls: 'd-fila', txt: 'No llevas nada encima.' }));
      cuerpo.push(est.dealing.encima.map(filaLote));
      const m = mundo.maleteroCerca();
      if (m) cuerpo.push(h('div', { cls: 'd-bot' }, h('button', { on: { click: () => hojaZulo(m.id, m.nombre, m.capacidad) } }, 'Abrir ' + m.nombre.toLowerCase(), h('small', { txt: `${L.bulto(L.existencias(est, m.id))}/${m.capacidad} de bulto` }))));
    } else if (pestana === 'zulos') {
      const ids = [...new Set([...Object.keys(ZULOS).filter(id => L.zuloAbierto(est, id)), ...Object.keys(est.dealing.zulos).filter(id => est.dealing.zulos[id].existencias?.length)])];
      for (const id of ids) {
        const z = ZULOS[id], l = z && mundo.lugar('zulo', id), ex = L.existencias(est, id);
        const veh = !z && juego.vehiculos.find(v => mundo.maleteroDe(v)?.id === id);
        const donde = l || veh;
        cuerpo.push(h('div', { cls: 'd-fila' }, h('span', {}, h('b', { txt: z ? z.nombre : 'Maletero' + (veh ? ' · ' + veh.t.nombre : '') }), ' ',
          h('small', { txt: `${L.bulto(ex)}/${L.capacidadZulo(est, id)} de bulto` + (z ? ` · discreción ${estrellas(z.discrecion)}` : '') + (donde ? ` · a ${Math.round(Math.hypot(donde.x - juego.jugador.x, donde.y - juego.jugador.y))} m` : '') }))));
        cuerpo.push(ex.map(filaLote));
      }
      if (!ids.length) cuerpo.push(h('div', { cls: 'd-fila', txt: 'Todavía no tienes dónde guardar.' }));
    } else if (pestana === 'precios') {
      const prods = Object.keys(PRODUCTOS).filter(p => L.productoAbierto(est, p));
      const t = h('table', { cls: 'd-tabla' }, h('tr', {}, h('th', { txt: 'Se paga (€/u)' }), prods.map(p => h('th', { txt: PRODUCTOS[p].nombre }))));
      for (const [id, p] of Object.entries(PUNTOS)) t.append(h('tr', {}, h('td', {}, p.nombre, p.dueno ? h('small', { txt: ' · ' + BANDAS_NOMBRE[p.dueno] }) : null),
        prods.map(k => h('td', { cls: (est.dealing.precios[p.distrito]?.[k] ?? 1) < 1 ? 'd-baja' : '', txt: L.precioVenta(est, id, k, 3) + ((est.dealing.precios[p.distrito]?.[k] ?? 1) < 1 ? ' ▼' : '') }))));
      t.append(h('tr', {}, h('th', { txt: 'Se compra (€/u)' }), prods.map(() => h('th'))));
      for (const [id, p] of Object.entries(PROVEEDORES)) if (L.proveedorAbierto(est, id)) t.append(h('tr', {}, h('td', { txt: p.nombre }),
        prods.map(k => h('td', { txt: p.productos.includes(k) ? `${L.precioCompra(est, id, k)} ${'★'.repeat(L.calidadDelDia(est, id, k))}` : '—' }))));
      cuerpo.push(t, h('div', { cls: 'd-nota', txt: 'Precios para calidad media (★★★). ▼ = zona inundada: baja y se recupera con las horas.' }));
    } else {
      const d = est.jugador.dinero, dist = mundo.distritoDe(juego.jugador.x, juego.jugador.y), c = L.propio(est).cifras;
      cuerpo.push(
        h('div', { cls: 'd-fila' }, h('span', { txt: 'Dinero limpio' }), h('b', { txt: euros(d.limpio) })),
        h('div', { cls: 'd-fila' }, h('span', {}, 'Dinero sucio ', h('small', { txt: 'no sirve para propiedades ni mejoras' })), h('b', { txt: euros(d.sucio) })),
        h('div', { cls: 'd-fila' }, h('span', { txt: 'Investigación' }), h('b', { txt: `${Math.round(est.investigacion.valor)} / 100` })),
        h('div', { cls: 'd-fila' }, h('span', { txt: 'Radio Patio aquí' }), h('b', { txt: `${Math.round(est.radioPatio[dist] ?? 0)} / 100` })));
      for (const [id, n] of Object.entries(NEGOCIOS)) {
        const q = L.cotizarBlanqueo(est, id), abierto = L.negocioAbierto(est, id);
        cuerpo.push(h('div', { cls: 'd-fila' }, h('span', {}, n.nombre, ' ', h('small', { txt: abierto ? `se queda el ${Math.round(n.comision * 100)} % · de ${hora(n.horas[0])} a ${hora(n.horas[1])}` : 'todavía no' })),
          h('b', { txt: abierto ? `hoy ${euros(q.resto)}` : '—' })));
      }
      for (const [id, p] of Object.entries(PROVEEDORES)) if (L.fiado(est, id) > 0) cuerpo.push(h('div', { cls: 'd-fila' }, h('span', { txt: `Debes a ${p.nombre}` }), h('b', { txt: euros(L.fiado(est, id)) })));
      cuerpo.push(h('div', { cls: 'd-nota', txt: `${c.ventas} ventas · ${euros(c.ingresos)} ingresados · ${euros(c.blanqueado)} blanqueados · pillado ${c.pillado} veces` }));
    }
    panel.replaceChildren(h('h3', { txt: 'Notas · lista de la compra' }),
      h('div', { cls: 'd-tabs' }, PESTANAS.map(([id, t]) => h('button', { cls: id === pestana ? 'activa' : '', txt: t, on: { click: () => { pestana = id; pintarPanel(); } } }))), ...cuerpo.flat());
  }
  const hora = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;

  // ---------- Hojas (compra, zulo, trato, blanqueo, pillado) ----------
  let hoja = null, ancla = null, tipoHoja = null, repintar = null;
  function cerrarHoja() { hoja?.remove(); hoja = null; ancla = null; tipoHoja = null; repintar = null; }
  function abrirHoja(tipo, punto, pintar) {
    cerrarHoja(); cerrarPanel(); window.__mandos?.cerrar?.();
    hoja = aislar(h('div', { cls: 'd-hoja' }));
    hoja.dataset.tipo = tipo;
    document.body.appendChild(hoja);
    tipoHoja = tipo; ancla = punto; repintar = pintar;
    pintar();
  }
  const poner = (...hijos) => hoja?.replaceChildren(...hijos.flat().filter(Boolean));
  const pie = (...botones) => h('div', { cls: 'd-bot' }, botones);
  const cerrarBoton = (texto = 'Cerrar') => h('button', { txt: texto, on: { click: cerrarHoja } });

  function hojaCompra(id) {
    const p = PROVEEDORES[id], l = mundo.lugar('proveedor', id);
    abrirHoja('compra', l, () => {
      const est = e(), d = est.jugador.dinero, debe = L.fiado(est, id), filas = [];
      for (const prod of p.productos) {
        if (!L.productoAbierto(est, prod)) continue;
        const precio = L.precioCompra(est, id, prod), max = L.maxCompra(est, { proveedor: id, producto: prod });
        const comprar = n => () => { const r = api.comprar({ proveedor: id, producto: prod, cantidad: n }); if (!r.ok) aviso(r.motivo); };
        filas.push(h('div', { cls: 'd-fila' }, h('span', {}, nombreLote({ producto: prod, calidad: L.calidadDelDia(est, id, prod) }), h('small', { txt: ` · ${precio} €/u · bulto ${PRODUCTOS[prod].bulto}` })),
          [1, 5].map(n => h('button', { txt: '×' + n, disabled: max < n, on: { click: comprar(n) } })),
          h('button', { cls: 'fuerte', disabled: !max, on: { click: comprar(max) } }, 'Máx ×' + max, h('small', { txt: euros(precio * max) }))));
      }
      poner(h('h3', { txt: p.nombre }),
        h('div', { cls: 'd-sub', txt: `Llevas ${euros(d.sucio + d.limpio)} (${euros(d.sucio)} sucio) · te cabe ${L.hueco(est, null)} de bulto` + (p.fia ? ` · te fía hasta ${euros(Math.max(0, p.fia - debe))}` : '') }),
        filas.length ? filas : h('div', { cls: 'd-fila', txt: 'Hoy no tiene nada para ti.' }),
        pie(debe > 0 && h('button', { disabled: d.sucio + d.limpio <= 0, on: { click: () => api.pagarFiado(id) } }, `Pagar lo fiado: ${euros(debe)}`), cerrarBoton()));
    });
  }

  function hojaZulo(id, nombre, capacidad) {
    const l = ZULOS[id] ? mundo.lugar('zulo', id) : null;
    abrirHoja('zulo', l, () => {
      const est = e();
      const columna = (titulo, de, a) => {
        const lotes = L.existencias(est, de);
        return h('div', {}, h('h4', { txt: titulo }), lotes.length ? lotes.map(lo => {
          const cabe = Math.min(lo.cantidad, Math.floor((L.hueco(est, a, capacidad) + 1e-9) / PRODUCTOS[lo.producto].bulto));
          const mover = n => () => { const r = api.mover({ ...lo, de, a, cantidad: n, capacidad }); if (!r.ok) aviso(r.motivo); };
          return h('div', { cls: 'd-fila' }, h('span', {}, nombreLote(lo), ' × ', String(lo.cantidad)),
            lo.cantidad > 1 && h('button', { txt: '½', disabled: cabe < Math.ceil(lo.cantidad / 2), on: { click: mover(Math.ceil(lo.cantidad / 2)) } }),
            h('button', { cls: 'fuerte', txt: de ? 'Sacar' : 'Guardar', disabled: !cabe, on: { click: mover(cabe) } }));
        }) : h('div', { cls: 'd-fila', txt: 'Nada.' }));
      };
      poner(h('h3', { txt: nombre }),
        h('div', { cls: 'd-sub', txt: `Dentro: ${L.bulto(L.existencias(est, id))}/${L.capacidadZulo(est, id, capacidad)} de bulto · encima: ${L.bultoEncima(est)}/${CAP_ENCIMA}` + (ZULOS[id] ? ` · discreción ${estrellas(ZULOS[id].discrecion)}` : '') }),
        h('div', { cls: 'd-col' }, columna('Encima', null, id), columna('Dentro', id, null)), pie(cerrarBoton()));
    });
  }

  function hojaBlanqueo(id) {
    const n = NEGOCIOS[id];
    abrirHoja('blanqueo', mundo.lugar('negocio', id), () => {
      const est = e(), q = L.cotizarBlanqueo(est, id);
      const meter = c => () => { const r = api.blanquear(id, c); if (!r.ok) aviso(r.motivo); };
      const opciones = q.ok ? [...new Set([50, 100, q.max].filter(c => c <= q.max))] : [];
      poner(h('h3', { txt: n.nombre }),
        h('div', { cls: 'd-sub', txt: `Se queda el ${Math.round(n.comision * 100)} % · hoy admite ${euros(q.resto)} · llevas ${euros(est.jugador.dinero.sucio)} sucios` }),
        q.ok ? h('div', { cls: 'd-bot' }, opciones.map(c => h('button', { cls: c === q.max ? 'fuerte' : '', on: { click: meter(c) } }, `Meter ${euros(c)}`, h('small', { txt: `salen ${euros(Math.round(c * (1 - n.comision)))} limpios` }))))
          : h('div', { cls: 'd-fila', txt: q.motivo + '.' }),
        pie(cerrarBoton()));
    });
  }

  function hojaTrato(c) {
    let fase = 'precio', opcion = null, contra = null;
    abrirHoja('trato', c, () => {
      if (!mundo.clientes.includes(c)) return cerrarHoja();
      const t = api.trato(c), pr = PRODUCTOS[c.producto].nombre.toLowerCase();
      const cab = [h('h3', { txt: c.nombre }), h('div', { cls: 'd-cita', txt: `«¿Tienes? Quiero ${c.cantidad} de ${pr}.»` }),
        c.pista && h('div', { cls: 'd-nota d-baja', txt: 'Algo no cuadra: pregunta demasiado y mira a los lados.' })];
      const pasar = h('button', { txt: 'Pasar', on: { click: () => { cerrarHoja(); mundo.quitarCliente(c, 'rechazado'); } } });
      if (!t.lote) return poner(cab, h('div', { cls: 'd-fila', txt: `No llevas ${pr} encima.` }), pie(cerrarBoton('Vale')));
      const sub = h('div', { cls: 'd-sub', txt: `Llevas ${nombreLote(t.lote)} × ${t.lote.cantidad}` + (t.fidelidad >= 1 ? ' · cliente de confianza' : '') });
      const cerrarTrato = (op, n) => {
        const r = api.ofrecer(c, op, n);
        if (r.secreta) return;   // ya está puesta la hoja de «te han pillado»
        if (r.ok) return cerrarHoja();
        if (r.regatea) { contra = r.precio; fase = 'contra'; return repintar(); }
        cerrarHoja();
        aviso(r.seVa ? `${c.nombre} se va: «A ese precio, ni loco.»` : r.motivo);
      };
      if (fase === 'precio') poner(cab, sub, h('div', { cls: 'd-bot' },
        [['barato', 'Barato'], ['normal', 'Normal'], ['caro', 'Caro']].map(([k, n]) => h('button', { cls: k === 'normal' ? 'fuerte' : '', on: { click: () => { opcion = k; fase = 'cantidad'; repintar(); } } }, `${n}: ${t.precios[k]} €/u`, h('small', { txt: k === 'barato' ? 'se queda contento' : k === 'caro' ? 'puede regatear o irse' : 'lo que se paga aquí' })))), pie(pasar));
      else if (fase === 'cantidad') poner(cab, sub, h('div', { cls: 'd-bot' },
        [...new Set([1, Math.ceil(t.max / 2), t.max])].map(n => h('button', { cls: n === t.max ? 'fuerte' : '', on: { click: () => cerrarTrato(opcion, n) } }, `× ${n}`, h('small', { txt: euros(n * t.precios[opcion]) })))), pie(pasar));
      else poner(cab, h('div', { cls: 'd-cita', txt: `«Por eso no. Te doy ${contra} la unidad.»` }),
        h('div', { cls: 'd-bot' }, h('button', { cls: 'fuerte', on: { click: () => cerrarTrato('contra', t.max) } }, `Vale: ${contra} €/u × ${t.max}`, h('small', { txt: euros(contra * t.max) }))), pie(pasar));
    });
  }

  function hojaPillado(r) {
    const que = r.perdido.map(l => `${l.cantidad} de ${PRODUCTOS[l.producto].nombre.toLowerCase()}`).join(', ');
    const quien = { secreta: 'Era un secreta.', patrulla: '«¡Alto! Vacía los bolsillos.»', control: 'Control: te hacen abrir el maletero.' }[r.motivo] || 'Te han pillado.';
    abrirHoja('pillado', null, () => poner(h('h3', { txt: quien }),
      h('div', { cls: 'd-fila', txt: `Pierdes ${que}.` }),
      h('div', { cls: 'd-fila', txt: r.multa ? `Multa: ${euros(r.multa)}.` : 'No llevabas dinero: sin multa.' }),
      r.calabozo && h('div', { cls: 'd-fila', txt: 'Ocho horas de calabozo en el Ajuntament. El pueblo ya lo comenta.' }),
      pie(h('button', { cls: 'fuerte', txt: 'Seguir', on: { click: cerrarHoja } }))));
  }

  /** Lo que hace el botón contextual. */
  function contexto() {
    const c = mundo.cercano();
    if (!c) return;
    if (c.tipo === 'cliente') hojaTrato(c.cliente);
    else if (c.tipo === 'proveedor') hojaCompra(c.id);
    else if (c.tipo === 'zulo') hojaZulo(c.id, c.nombre, ZULOS[c.id].capacidad);
    else if (c.tipo === 'negocio') hojaBlanqueo(c.id);
    else if (c.tipo === 'maletero') hojaZulo(c.maletero.id, c.maletero.nombre, c.maletero.capacidad);
  }

  // ---------- Botón «Negocio» en la barra de mandos.js ----------
  function engancharBarra() {
    const barra = $('m-barra');
    if (!barra || botonNegocio) return;
    botonNegocio = h('button', { id: 'm-b-negocio', txt: 'Negocio' });
    botonNegocio.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); panel ? cerrarPanel() : abrirPanel(); });
    barra.appendChild(botonNegocio);
    // Al abrir «Acciones» u «Opciones» se cierra lo nuestro.
    barra.addEventListener('pointerdown', ev => { if (ev.target !== botonNegocio) { cerrarPanel(); cerrarHoja(); } }, true);
    $('tactil')?.addEventListener('pointerdown', cerrarPanel, true);
  }
  addEventListener('keydown', ev => {
    if (ev.repeat || !$('inicio')?.hidden || juego.cine?.activa) return;
    if (ev.code === 'KeyF') contexto();
    else if (ev.code === 'KeyN') panel ? cerrarPanel() : abrirPanel();
    else if (ev.code === 'Escape') { cerrarHoja(); cerrarPanel(); }
  });

  // ---------- Rótulos sobre el mundo ----------
  const v3 = new THREE.Vector3();
  const etiquetas = new Map();
  function rotulo(clave, x, y, z, texto, color, cls) {
    let el = etiquetas.get(clave);
    v3.set(x, juego.mapa.alturaEn(x, y) + z, -y).project(juego.camara3);
    const px = (v3.x + 1) / 2 * innerWidth, py = (1 - v3.y) / 2 * innerHeight;
    if (v3.z > 1 || Math.abs(v3.x) > 0.97 || Math.abs(v3.y) > 0.97 || (px < 170 && py < 150)) { if (el) el.style.display = 'none'; return; }
    if (!el) { el = h('div'); rotulos.appendChild(el); etiquetas.set(clave, el); }
    if (el.textContent !== texto) el.textContent = texto;
    el.className = 'd-rot ' + cls;
    el.style.setProperty('--c', color);
    el.style.display = 'block';
    el.style.transform = `translate(-50%,-50%) translate(${px.toFixed(1)}px,${py.toFixed(1)}px)`;
    el.dataset.v = marca;
  }
  let marca = 0;
  function pintarRotulos() {
    marca++;
    const j = juego.jugador, d = o => Math.hypot(o.x - j.x, o.y - j.y);
    for (const l of mundo.lugares) {
      if (!l.activo() || d(l) > (l.tipo === 'punto' ? 60 : 80)) continue;
      rotulo(l.tipo + l.id, l.x, l.y, l.tipo === 'punto' ? 3.2 : 2.6, l.nombre, l.color, l.tipo === 'punto' ? 'punto' : '');
    }
    for (const c of mundo.clientes) {
      const dc = d(c);
      if (dc > 90) continue;
      rotulo('c' + c.id, c.x, c.y, 2.15, dc < 12 ? `${c.nombre}: ${c.cantidad} de ${PRODUCTOS[c.producto].nombre.toLowerCase()}` : '', mundo.COLOR.cliente, dc < 12 ? 'cli cerca' : 'cli');
    }
    if (mundo.patrulla.activa && d(mundo.patrulla) < 45) rotulo('patrulla', mundo.patrulla.x, mundo.patrulla.y, 2.2, 'Municipal', mundo.COLOR.patrulla, '');
    for (const c of Object.values(mundo.controles)) if (c.activo && d(c) < 220) rotulo('k' + c.id, c.x, c.y, 3, 'Control', mundo.COLOR.control, '');
    for (const [k, el] of etiquetas) if (+el.dataset.v !== marca) { if (k[0] === 'c') { el.remove(); etiquetas.delete(k); } else el.style.display = 'none'; }
  }

  // ---------- Cada fotograma ----------
  let tLento = 1, verboCtx = '';
  function paso(dt, activo) {
    engancharBarra();
    const portada = !$('inicio')?.hidden;
    chip.hidden = portada; rotulos.hidden = portada || !activo;
    if (botonNegocio) botonNegocio.hidden = false;
    if (portada || !activo) { ctx.hidden = true; ojo.hidden = true; return; }
    pintarRotulos();
    const c = mundo.cercano();
    // Panel o diálogo de misión abierto: nuestro botón no se le pone encima.
    const tapa = document.querySelector('#mi .mi-panel:not([hidden]), #mi-velo:not([hidden])');
    ctx.hidden = !c || !!tapa;
    if (c && c.verbo !== verboCtx) { verboCtx = c.verbo; ctx.textContent = c.verbo; }
    const s = mundo.sospecha;
    ojo.hidden = s < 0.03;
    if (!ojo.hidden) ojo.querySelector('b').style.width = Math.min(100, s * 100) + '%';
    // La hoja se cierra si te alejas de con quién tratabas.
    if (hoja && ancla && Math.hypot(ancla.x - juego.jugador.x, ancla.y - juego.jugador.y) > 7) cerrarHoja();
    if (hoja && tipoHoja === 'trato' && !mundo.clientes.includes(ancla)) cerrarHoja();
    tLento += dt;
    if (tLento > 0.5) { tLento = 0; pintarChip(); }
  }
  partida.suscribir(() => { pintarChip(); if (panel) pintarPanel(); if (hoja && tipoHoja !== 'pillado' && tipoHoja !== 'trato') repintar?.(); });
  pintarChip();

  return {
    aviso, pulso, paso, abrirPanel, cerrarPanel, cerrarHoja, contexto, hojaPillado, hojaCompra, hojaZulo, hojaBlanqueo, hojaTrato,
    tratando: () => tipoHoja === 'trato',
    get hoja() { return tipoHoja; }, get panel() { return panel ? pestana : null; },
    fundido(ms = 700) { negro.style.opacity = 1; setTimeout(() => (negro.style.opacity = 0), ms); },
  };
}
