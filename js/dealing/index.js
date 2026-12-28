// Dealing: conseguir, guardar, mover, vender y blanquear (docs/04-dealing.md). Primera versión jugable.
// Se carga con una etiqueta <script type="module"> en index.html. API en window.__dealing y eventos
// `dealing:*` en window, documentados en SISTEMAS.md («Dealing»). `?dealing=todo` abre todos los escalones,
// proveedores, zulos y negocios sin tocar la partida; `?dealing=0` no carga el sistema.
import { partida } from '../guardado/estado.js';
import * as L from './logica.js';
import * as D from './datos.js';
import { crearMundo } from './mundo.js';
import { crearInterfaz } from './interfaz.js';

const $ = id => document.getElementById(id);
const emitir = (tipo, detail = {}) => dispatchEvent(new CustomEvent('dealing:' + tipo, { detail }));
const senal = nombre => dispatchEvent(new Event(nombre));
const no = motivo => ({ ok: false, motivo });

L.registrarAcciones(partida);

function montar(juego) {
  const e = () => partida.estado;
  const hacer = (accion, datos) => (partida.hacer('dealing' + accion, datos) ? L.ultimo(partida) : null);
  let mundo, ui;
  const avisar = texto => ui?.aviso(texto);

  const api = {
    datos: D, logica: L, partida,
    /** Si es true, nadie llama a paso(): lo hace quien prueba. */
    manual: false,
    /** Azar del regateo (las pruebas lo fijan). */
    azar: Math.random,

    // ---------- Consultas ----------
    /** {dinero, encima, bulto, capacidad, zulos, investigacion, cifras, bloqueado} */
    estado: () => L.resumen(e()),
    /** € por unidad que se paga ahora en cada punto y lo que cobra cada proveedor abierto. */
    precios(calidad = 3) {
      const est = e(), abiertos = Object.keys(D.PRODUCTOS).filter(p => L.productoAbierto(est, p));
      return {
        venta: Object.fromEntries(Object.keys(D.PUNTOS).map(id => [id, Object.fromEntries(abiertos.map(p => [p, L.precioVenta(est, id, p, calidad)]))])),
        compra: Object.fromEntries(Object.keys(D.PROVEEDORES).filter(id => L.proveedorAbierto(est, id)).map(id => [id, Object.fromEntries(D.PROVEEDORES[id].productos.filter(p => abiertos.includes(p)).map(p => [p, { precio: L.precioCompra(est, id, p), calidad: L.calidadDelDia(est, id, p) }]))])),
      };
    },
    lugares: () => mundo.lugares.map(({ tipo, id, nombre, x, y, activo }) => ({ tipo, id, nombre, x, y, abierto: activo() })),
    cercano: () => { const c = mundo.cercano(); return c && { tipo: c.tipo, id: c.id, nombre: c.nombre, verbo: c.verbo }; },
    clientes: () => mundo.clientes.map(({ id, nombre, punto, x, y, producto, cantidad, secreta, guion, figura }) => ({ id, nombre, punto, x, y, producto, cantidad, secreta, guion, figura: figura || 'muñeco' })),
    maletero: () => { const m = mundo.maleteroCerca(); return m && { id: m.id, capacidad: m.capacidad, nombre: m.nombre }; },
    marcas: (x, y, zoom) => (juego.cine?.activa ? [] : mundo.marcas(x, y, zoom)),
    get sospecha() { return mundo.sospecha; },

    // ---------- Órdenes (las mismas que usa la interfaz) ----------
    /** {proveedor, producto, cantidad, destino?, capacidad?} → {ok, precio, total, calidad, fiado…} o {ok: false, motivo} */
    comprar(datos) {
      const c = L.cotizarCompra(e(), datos);
      if (!c.ok) return c;
      const r = hacer('Comprar', datos);
      if (!r) return no('No se ha podido comprar');
      emitir('compra', r); senal('juego:dinero'); senal('juego:trato');
      ui.pulso();
      avisar(`Compras ${r.cantidad} de ${D.PRODUCTOS[r.producto].nombre.toLowerCase()} por ${r.total} €` + (r.fiado ? ` (${r.fiado} € fiados)` : ''));
      return { ok: true, ...r };
    },
    pagarFiado(proveedor) {
      const r = hacer('PagarFiado', { proveedor });
      if (!r) return no('No hay nada que pagar o no llevas dinero');
      emitir('fiado', r); senal('juego:dinero');
      avisar(`Pagas ${r.pagado} € a ${D.PROVEEDORES[proveedor].nombre}` + (r.queda ? `; le debes ${r.queda} €` : ': en paz'));
      return { ok: true, ...r };
    },
    /** {de, a, producto, calidad, origen, cantidad, capacidad?}: null = encima; id de zulo o `maletero:<id de vehículo>`. */
    mover(datos) {
      const r = hacer('Mover', datos);
      if (!r) return no('No cabe o no hay tanto');
      emitir('zulo', r);
      return { ok: true, ...r };
    },
    /** Venta directa, sin cliente en la calle: {punto?, distrito?, cliente?, producto, calidad, origen, cantidad, precio, testigos?} */
    vender(datos) {
      const r = hacer('Vender', datos);
      if (!r) return no('No llevas eso encima');
      emitir('venta', r); senal('juego:dinero'); senal('juego:trato');
      ui.pulso();
      if (r.aviso) {
        const veces = L.propio(e()).avisos[r.aviso];
        emitir('aviso-banda', { banda: r.aviso, punto: r.punto, veces });
        avisar(`Vendido: ${r.cantidad} de ${D.PRODUCTOS[r.producto].nombre.toLowerCase()}, +${r.total} € sucios. Ojo: esta esquina es de ${D.BANDAS_NOMBRE[r.aviso]}`);
      } else avisar(`Vendido: ${r.cantidad} de ${D.PRODUCTOS[r.producto].nombre.toLowerCase()}, +${r.total} € sucios` + (r.testigos ? ` · ${r.testigos} ${r.testigos === 1 ? 'vecino lo ha visto' : 'vecinos lo han visto'}` : ''));
      return { ok: true, ...r };
    },
    blanquear(negocio, cantidad) {
      const q = L.cotizarBlanqueo(e(), negocio);
      if (!q.ok) return q;
      cantidad = Math.min(Math.floor(cantidad ?? q.max), q.max);
      const r = hacer('Blanquear', { negocio, cantidad });
      if (!r) return no('No se ha podido blanquear');
      emitir('blanqueo', r); senal('juego:dinero');
      ui.pulso();
      avisar(`${D.NEGOCIOS[negocio].nombre}: entran ${r.cantidad} € sucios, salen ${r.limpio} € limpios`);
      return { ok: true, ...r };
    },
    /** Te pillan: pierdes lo que llevas (y el maletero si se pasa), multa y, con bulto o secreta, calabozo. */
    pillar(motivo = 'patrulla', { distrito, maletero = null, silencio = false } = {}) {
      distrito ??= mundo.distritoDe(juego.jugador.x, juego.jugador.y);
      const r = hacer('Pillado', { motivo, distrito, maletero });
      if (!r) return no('No se ha podido');
      mundo.sospecha = 0;
      if (r.limpio) { avisar('Te registran: vas limpio. «Circule.»'); emitir('registro-limpio', r); return { ok: true, ...r }; }
      mundo.quitarClientes();
      if (r.calabozo) {
        ui.fundido();
        if (juego.conduce) juego.accion();
        const [x, y] = juego.mapa.puntoLibre(D.CALABOZO.x, D.CALABOZO.y, 0.6);
        Object.assign(juego.jugador, { x, y, vel: 0 });
        juego.jugador.colocar();
        window.__carga?.prepararZona?.(x, y);
      }
      emitir('pillado', r); senal('juego:dinero');
      // Con una misión en curso la hoja no sale (la misión pone su propio panel): queda el aviso corto.
      if (!silencio) { if (partida.estado.misiones?.activa) avisar(`Te cachean: pierdes el género${r.multa ? ` y ${r.multa} € de multa` : ''}`); else ui.hojaPillado(r); }
      return { ok: true, ...r };
    },
    /** Género regalado o quitado por una misión, sin mirar capacidad: lote {producto, cantidad ±, calidad, origen}; zulo opcional. */
    dar(lote, zulo = null) {
      const bien = partida.hacer('genero', { zulo, lote });
      if (bien) emitir('genero', { zulo, lote });
      return bien;
    },
    quitar: (lote, zulo = null) => api.dar({ ...lote, cantidad: -Math.abs(lote.cantidad) }, zulo),
    /** Abre o cierra un escalón, proveedor, zulo o negocio: abrir('negocios', 'bar'). */
    abrir(tipo, id, valor = true) { const bien = partida.hacer('dealingAbrir', { tipo, id, valor }); if (bien) emitir('abierto', { tipo, id, valor }); return bien; },
    /** Para el menudeo libre mientras una misión lo necesite (los clientes de guion siguen funcionando). */
    bloquear(valor = true) { partida.hacer('dealingBloquear', { valor }); if (valor) mundo.clientes.filter(c => !c.guion).forEach(c => mundo.quitarCliente(c)); },

    // ---------- Clientes de la calle ----------
    /** Pone un cliente: {punto | x, y, producto, cantidad, secreta, id, nombre, paciencia}. Devuelve su id. */
    pedirCliente(datos = {}) { return mundo.pedirCliente(datos)?.id ?? null; },
    quitarClientes: () => mundo.quitarClientes(),
    /** Lo que se le puede ofrecer a un cliente: {lote, ref, precios{barato,normal,caro}, max, fidelidad} */
    trato(c) {
      if (typeof c === 'string') c = mundo.clientes.find(k => k.id === c);
      if (!c) return null;
      const est = e(), lote = est.dealing.encima.filter(l => l.producto === c.producto).sort((a, b) => b.calidad - a.calidad)[0] || null;
      const fidelidad = est.dealing.clientes[c.id]?.fidelidad || 0;
      const ref = lote ? Math.max(1, Math.round(L.precioVenta(est, c.punto, c.producto, lote.calidad) * (1 + 0.03 * fidelidad))) : 0;
      return { cliente: c.id, lote, ref, fidelidad, max: lote ? Math.min(c.cantidad, lote.cantidad) : 0, precios: lote ? { barato: Math.max(1, Math.round(ref * 0.8)), normal: ref, caro: Math.max(ref + 1, Math.round(ref * 1.25)) } : null };
    },
    /** Cierra el trato: opcion 'barato' | 'normal' | 'caro' | 'contra' (aceptar su contraoferta). */
    ofrecer(c, opcion = 'normal', cantidad) {
      if (typeof c === 'string') c = mundo.clientes.find(k => k.id === c);
      if (!c || !mundo.clientes.includes(c)) return no('Ya no está');
      const t = api.trato(c);
      if (!t.lote) return no('No llevas lo que pide');
      cantidad = Math.max(1, Math.min(t.max, Math.floor(cantidad ?? t.max)));
      if (c.secreta) {
        mundo.quitarCliente(c, 'secreta');
        api.pillar('secreta', { distrito: c.punto ? D.PUNTOS[c.punto].distrito : undefined });
        return { ok: false, secreta: true, motivo: 'Era un secreta' };
      }
      let precio = t.precios[opcion];
      if (opcion === 'contra') { if (c.regateo === null) return no('No ha hecho contraoferta'); precio = c.regateo; }
      else if (opcion === 'caro' && api.azar() > 0.35 + 0.1 * t.fidelidad + (t.lote.calidad - 3) * 0.1) {
        if (c.regateo === null) { c.regateo = Math.max(t.ref, Math.round(t.ref * 1.1)); emitir('cliente', { estado: 'regatea', id: c.id, punto: c.punto, precio: c.regateo }); return { ok: false, regatea: true, precio: c.regateo }; }
        mundo.quitarCliente(c, 'rechaza');
        return { ok: false, seVa: true, motivo: 'Se va sin comprar' };
      }
      if (!(precio > 0)) return no('Precio no válido');
      const { producto, calidad, origen } = t.lote;
      const r = api.vender({ punto: c.punto, distrito: c.punto ? undefined : mundo.distritoDe(c.x, c.y), cliente: c.id, producto, calidad, origen, cantidad, precio, testigos: mundo.testigos() });
      if (!r.ok) return r;
      mundo.quitarCliente(c, 'servido');
      if (calidad <= 2) setTimeout(() => avisar(`${c.nombre}: «Esto es paja. La próxima, mejor o no vuelvo.»`), 2700);
      // Vender delante de la patrulla: te ha visto.
      const p = mundo.patrulla;
      if (p.activa && Math.hypot(p.x - juego.jugador.x, p.y - juego.jugador.y) < 22) mundo.sospecha = 1;
      return { ...r, queja: calidad <= 2 };
    },

    // ---------- Riesgo ----------
    /** Fuerza un control de carretera: ponerControl('este', true | false); null lo devuelve a su regla. */
    ponerControl: (id, si = true) => mundo.ponerControl(id, si),
    controles: () => [...mundo.controlesActivos()],
    patrulla: () => ({ activa: mundo.patrulla.activa, x: mundo.patrulla.x, y: mundo.patrulla.y }),
    /** Mueve la patrulla (misiones y pruebas). */
    ponerPatrulla(x, y) { const p = mundo.patrulla; if (!p.activa) return false; let a = p.a; for (const n of juego.vida.nodosPie) if (Math.hypot(n.x - x, n.y - y) < Math.hypot(a.x - x, a.y - y)) a = n; Object.assign(p, { a, b: a.sal[0].n, s: 0, x: a.x, y: a.y }); return true; },

    // ---------- Interfaz ----------
    ui: null,
    /** Avanza el sistema; lo llama su propio bucle salvo que `manual` sea true. */
    paso(dt = 1 / 60) {
      const activo = !!$('inicio')?.hidden && !juego.cine?.activa;
      if (activo) { mundo.paso(dt, { tratando: ui.tratando() }); reloj(); }
      ui.paso(dt, activo);
    },
  };

  mundo = crearMundo({ juego, api, emitir, avisar });
  ui = api.ui = crearInterfaz({ api, mundo, juego });

  // El mercado se mueve con las horas del juego; al cambiar de día puede haber registros de zulos.
  let sello = null;
  function reloj() {
    const est = e(), ahora = est.mundo.dia * 24 + Math.floor(est.mundo.hora / 60);
    if (sello === null) { sello = ahora; return; }
    if (ahora === sello) return;
    const horas = Math.max(1, Math.min(24, ahora - sello));
    sello = ahora;
    const r = hacer('Tic', { horas, azar: Math.random });
    for (const reg of r?.registros || []) {
      emitir('registro', reg);
      avisar(`Han registrado ${D.ZULOS[reg.zulo]?.nombre || 'el maletero'}: lo pierdes todo`);
    }
  }

  // Avisa de un cliente nuevo si llevas lo que pide.
  addEventListener('dealing:cliente', ev => {
    const d = ev.detail;
    if (d.estado !== 'llega' || ui.hoja || !e().dealing.encima.some(l => l.producto === d.producto)) return;
    avisar(`Cliente${d.punto ? ' · ' + D.PUNTOS[d.punto].nombre : ''}: quiere ${D.PRODUCTOS[d.producto].nombre.toLowerCase()}`);
  });
  // En una cinemática no salen ni clientes ni marcas.
  addEventListener('cine:inicio', () => {
    mundo.quitarClientes(); ui.cerrarHoja(); ui.cerrarPanel();
    if (mundo.patrulla.grupo) mundo.patrulla.grupo.visible = false;
    for (const l of mundo.lugares) if (l.malla) l.malla.visible = false;
    for (const c of Object.values(mundo.controles)) c.grupo.visible = false;
  });
  addEventListener('cine:fin', () => { if (mundo.patrulla.grupo) mundo.patrulla.grupo.visible = true; });

  let antes = performance.now();
  function bucle(ahora) {
    requestAnimationFrame(bucle);
    const dt = Math.min(0.05, Math.max(0, (ahora - antes) / 1000));
    antes = ahora;
    if (!api.manual) { try { api.paso(dt); } catch (err) { console.error('Dealing:', err); } }
  }
  requestAnimationFrame(bucle);

  window.__dealing = api;
  juego.dealing = api;
  emitir('listo', {});
  return api;
}

const modo = new URLSearchParams(location.search).get('dealing');
if (modo === 'todo') L.ajustes.todo = true;
if (modo !== '0') {
  // Espera a que el motor y el guardado estén: principal.js publica window.__juego al final del arranque.
  const t = setInterval(() => {
    const J = window.__juego, b = $('b-jugar');
    if (!J || !(J.guardado || (b && !b.disabled))) return;
    clearInterval(t);
    try { montar(J); } catch (err) { console.error('Dealing: no ha podido arrancar', err); }
  }, 100);
}
