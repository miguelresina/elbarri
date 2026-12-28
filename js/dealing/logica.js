// Reglas del dealing: economía y riesgo. Sin DOM ni Three.js; se prueba con node.
// Todo cambia el estado de la partida con acciones (`partida.hacer('dealingVender', …)`): cada trato es
// atómico y se guarda con las reglas del guardado. Lo que el esquema ya tiene (`estado.dealing`, dinero,
// Radio Patio, Investigación) se usa tal cual; lo propio va en `estado.sistemas.dealing`.
import { PRODUCTOS, PROVEEDORES, ZULOS, PUNTOS, NEGOCIOS, CAP_ENCIMA } from './datos.js';

const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
const r2 = v => Math.round(v * 100) / 100;

/** Para pruebas y para `?dealing=todo`: abre todos los productos, proveedores, zulos y negocios sin tocar la partida. */
export const ajustes = { todo: false };

const PROPIO = () => ({
  abierto: { productos: {}, proveedores: {}, zulos: {}, negocios: {} },
  cifras: { compras: 0, ventas: 0, ingresos: 0, gastado: 0, blanqueado: 0, pillado: 0, perdido: 0 },
  avisos: {}, diaVenta: 0, dia: 0, bloqueado: false, ultimo: null,
});
/** Lo propio del sistema, para leer (no crea nada en el estado). */
export function propio(e) {
  const p = e.sistemas?.dealing, d = PROPIO();
  if (!p) return d;
  return { ...d, ...p, abierto: { ...d.abierto, ...p.abierto }, cifras: { ...d.cifras, ...p.cifras } };
}
/** Lo mismo sobre el borrador de una acción: lo deja escrito en el estado. */
const mio = e => (e.sistemas.dealing = propio(e));

// ---------- Consultas ----------
export const bulto = lista => r2((lista || []).reduce((s, l) => s + l.cantidad * (PRODUCTOS[l.producto]?.bulto ?? 1), 0));
export const bultoEncima = e => bulto(e.dealing.encima);
export function franja(hora) { return hora >= 420 && hora < 840 ? 'manana' : hora >= 840 && hora < 1020 ? 'siesta' : hora >= 1020 && hora < 1320 ? 'tarde' : 'noche'; }

function abierto(e, tipo, id, porDefecto) {
  if (ajustes.todo) return true;
  const v = propio(e).abierto[tipo]?.[id];
  return typeof v === 'boolean' ? v : porDefecto;
}
const enActo = (e, d) => e.historia.acto >= (d.actoMin ?? 0) && e.historia.acto <= (d.actoMax ?? 99);
export const productoAbierto = (e, id) => !!PRODUCTOS[id] && abierto(e, 'productos', id, e.historia.acto >= PRODUCTOS[id].acto);
export const proveedorAbierto = (e, id) => !!PROVEEDORES[id] && abierto(e, 'proveedores', id, enActo(e, PROVEEDORES[id]));
export const zuloAbierto = (e, id) => !ZULOS[id] || abierto(e, 'zulos', id, enActo(e, ZULOS[id]));
export const negocioAbierto = (e, id) => !!NEGOCIOS[id] && abierto(e, 'negocios', id, NEGOCIOS[id].abierto);

export function capacidadZulo(e, id, dada) { return e.dealing.zulos[id]?.capacidad ?? ZULOS[id]?.capacidad ?? dada ?? 0; }
export function existencias(e, id) { return id ? e.dealing.zulos[id]?.existencias || [] : e.dealing.encima; }
/** Bulto libre en un sitio (null = encima). */
export function hueco(e, id, capacidadDada) {
  return r2((id ? capacidadZulo(e, id, capacidadDada) : CAP_ENCIMA) - bulto(existencias(e, id)));
}

const semilla = (...v) => { let h = 2166136261; for (const c of v.join('|')) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0); };
/** La calidad de lo que trae un proveedor cambia cada día (1-5 estrellas). */
export function calidadDelDia(e, proveedor, producto) {
  const p = PROVEEDORES[proveedor];
  return limitar(p.calidad + semilla(e.mundo.dia, proveedor, producto) % 3 - 1, 1, 5);
}
export const confianza = (e, proveedor) => e.dealing.proveedores[proveedor]?.confianza || 0;
export const fiado = (e, proveedor) => e.dealing.proveedores[proveedor]?.fiado || 0;
export function precioCompra(e, proveedor, producto) {
  const p = PROVEEDORES[proveedor], cal = calidadDelDia(e, proveedor, producto);
  const rebaja = p.confianza ? 1 - 0.06 * confianza(e, proveedor) : 1;
  return Math.max(1, Math.round(PRODUCTOS[producto].compra * p.recargo * rebaja * (0.7 + 0.1 * cal)));
}

/** ¿Se puede comprar? Devuelve el desglose o el motivo. destino: null = encima, o id de zulo. */
export function cotizarCompra(e, { proveedor, producto, cantidad, destino = null, capacidad }) {
  const p = PROVEEDORES[proveedor], no = motivo => ({ ok: false, motivo });
  if (!p || !PRODUCTOS[producto] || !p.productos.includes(producto)) return no('Aquí no hay de eso');
  if (!proveedorAbierto(e, proveedor)) return no('Este proveedor todavía no trata contigo');
  if (!productoAbierto(e, producto)) return no('Todavía no mueves eso');
  if (!Number.isInteger(cantidad) || cantidad <= 0) return no('Cantidad no válida');
  if (cantidad * PRODUCTOS[producto].bulto > hueco(e, destino, capacidad) + 1e-9) return no(destino ? 'No cabe en el zulo' : 'No te cabe encima');
  const precio = precioCompra(e, proveedor, producto), total = precio * cantidad, d = e.jugador.dinero;
  const deSucio = Math.min(d.sucio, total), deLimpio = Math.min(d.limpio, total - deSucio), aFiar = total - deSucio - deLimpio;
  if (aFiar > Math.max(0, p.fia - fiado(e, proveedor))) return no(p.fia ? 'No te fía tanto' : 'No te llega el dinero');
  return { ok: true, precio, total, calidad: calidadDelDia(e, proveedor, producto), deSucio, deLimpio, fiado: aFiar };
}
/** Lo máximo que se puede comprar ahora mismo (0 si nada). */
export function maxCompra(e, datos) {
  if (!PROVEEDORES[datos.proveedor]?.productos.includes(datos.producto)) return 0;
  const p = PROVEEDORES[datos.proveedor], d = e.jugador.dinero;
  const dinero = d.sucio + d.limpio + Math.max(0, p.fia - fiado(e, datos.proveedor));
  let n = Math.floor(Math.min(dinero / precioCompra(e, datos.proveedor, datos.producto), (hueco(e, datos.destino ?? null, datos.capacidad) + 1e-9) / PRODUCTOS[datos.producto].bulto));
  return n > 0 && cotizarCompra(e, { ...datos, cantidad: n }).ok ? n : 0;
}

const mercado = (e, distrito, producto) => e.dealing.precios[distrito]?.[producto] ?? 1;
/** € por unidad que se paga ahora en un punto de venta (sin punto: precio de referencia). */
export function precioVenta(e, punto, producto, calidad = 3) {
  const p = PUNTOS[punto], pr = PRODUCTOS[producto];
  const k = p ? (p.demanda[producto] ?? 1) * (p.horas[franja(e.mundo.hora)] ?? 1) * mercado(e, p.distrito, producto) : 1;
  return Math.max(1, Math.round(pr.venta * k * (0.7 + 0.1 * calidad)));
}

export function cotizarBlanqueo(e, negocio) {
  const n = NEGOCIOS[negocio], no = motivo => ({ ok: false, motivo, resto: 0, max: 0 });
  if (!n) return no('No existe ese negocio');
  if (!negocioAbierto(e, negocio)) return no('Todavía no es tuyo ni te deben el favor');
  const b = e.dealing.blanqueo[negocio], usado = b && b.dia === e.mundo.dia ? b.usado : 0, resto = Math.max(0, n.capacidad - usado);
  const h = e.mundo.hora, enHoras = n.horas[0] <= n.horas[1] ? h >= n.horas[0] && h < n.horas[1] : h >= n.horas[0] || h < n.horas[1];
  const hm = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
  if (!enHoras) return { ...no(`Cerrado: abre de ${hm(n.horas[0])} a ${hm(n.horas[1])}`), resto };
  if (!resto) return no('Hoy ya no puede meter más en la caja');
  const max = Math.min(resto, Math.floor(e.jugador.dinero.sucio));
  if (max <= 0) return { ...no('No llevas dinero sucio'), resto };
  return { ok: true, resto, max, comision: n.comision };
}

/** Resumen para la interfaz y para las misiones. */
export function resumen(e) {
  return {
    dinero: { ...e.jugador.dinero }, encima: e.dealing.encima.map(l => ({ ...l })), bulto: bultoEncima(e), capacidad: CAP_ENCIMA,
    zulos: Object.fromEntries(Object.entries(e.dealing.zulos).map(([id, z]) => [id, { capacidad: capacidadZulo(e, id), bulto: bulto(z.existencias), existencias: (z.existencias || []).map(l => ({ ...l })) }])),
    investigacion: e.investigacion.valor, cifras: { ...propio(e).cifras }, bloqueado: propio(e).bloqueado,
  };
}

// ---------- Acciones ----------
function meter(lista, { producto, cantidad, calidad = 1, origen = null }) {
  const i = lista.findIndex(l => l.producto === producto && l.calidad === calidad && l.origen === origen);
  if ((i < 0 ? 0 : lista[i].cantidad) + cantidad < 0) return false;
  if (i < 0) { if (cantidad) lista.push({ producto, cantidad, calidad, origen }); return true; }
  lista[i].cantidad += cantidad;
  if (!lista[i].cantidad) lista.splice(i, 1);
  return true;
}
function zulo(e, id, capacidadDada) {
  const z = (e.dealing.zulos[id] ||= {});
  z.capacidad ??= ZULOS[id]?.capacidad ?? capacidadDada ?? 0;
  z.discrecion ??= ZULOS[id]?.discrecion ?? 2;
  z.existencias ||= [];
  return z;
}
const lista = (e, id, capacidadDada) => (id ? zulo(e, id, capacidadDada).existencias : e.dealing.encima);
function cobrar(e, total) {
  const d = e.jugador.dinero, deSucio = Math.min(d.sucio, total), deLimpio = Math.min(d.limpio, total - deSucio);
  d.sucio -= deSucio; d.limpio -= deLimpio;
  return total - deSucio - deLimpio;
}
const sumarHora = (e, minutos) => { const h = e.mundo.hora + minutos; e.mundo.dia += Math.floor(h / 1440); e.mundo.hora = ((h % 1440) + 1440) % 1440; };

export const ACCIONES = {
  /** {proveedor, producto, cantidad, destino?, capacidad?} */
  Comprar(e, datos) {
    const c = cotizarCompra(e, datos);
    if (!c.ok) return false;
    const m = mio(e), pr = (e.dealing.proveedores[datos.proveedor] ||= {});
    pr.fiado = (pr.fiado || 0) + cobrar(e, c.total);
    pr.confianza = limitar((pr.confianza || 0) + c.total / 150, 0, 5);
    meter(lista(e, datos.destino, datos.capacidad), { producto: datos.producto, cantidad: datos.cantidad, calidad: c.calidad, origen: datos.proveedor });
    m.cifras.compras++; m.cifras.gastado += c.total;
    m.ultimo = { tipo: 'compra', ...datos, ...c };
  },
  /** {proveedor}: paga lo que se pueda de lo fiado. */
  PagarFiado(e, { proveedor }) {
    const pr = e.dealing.proveedores[proveedor], d = e.jugador.dinero;
    if (!pr?.fiado || d.sucio + d.limpio <= 0) return false;
    const paga = Math.min(pr.fiado, d.sucio + d.limpio);
    cobrar(e, paga); pr.fiado -= paga;
    mio(e).ultimo = { tipo: 'fiado', proveedor, pagado: paga, queda: pr.fiado };
  },
  /** {de, a, producto, calidad, origen, cantidad, capacidad?}: de/a = null (encima) o id de zulo. */
  Mover(e, { de = null, a = null, producto, calidad = 1, origen = null, cantidad, capacidad }) {
    if (de === a || !PRODUCTOS[producto] || !Number.isInteger(cantidad) || cantidad <= 0) return false;
    if ((de && !zuloAbierto(e, de)) || (a && !zuloAbierto(e, a))) return false;
    const destino = lista(e, a, capacidad);
    if (cantidad * PRODUCTOS[producto].bulto > hueco(e, a, capacidad) + 1e-9) return false;
    if (!meter(lista(e, de, capacidad), { producto, calidad, origen, cantidad: -cantidad })) return false;
    meter(destino, { producto, calidad, origen, cantidad });
    mio(e).ultimo = { tipo: 'mover', de, a, producto, calidad, origen, cantidad };
  },
  /** {punto, distrito?, cliente?, producto, calidad, origen, cantidad, precio, testigos?} */
  Vender(e, { punto = null, distrito, cliente = null, producto, calidad = 1, origen = null, cantidad, precio, testigos = 0 }) {
    const pr = PRODUCTOS[producto];
    if (!pr || !Number.isInteger(cantidad) || cantidad <= 0 || !(precio >= 0)) return false;
    if (!meter(e.dealing.encima, { producto, calidad, origen, cantidad: -cantidad })) return false;
    const m = mio(e), d = PUNTOS[punto]?.distrito ?? distrito ?? 'D1', total = Math.round(precio * cantidad);
    const ref = precioVenta(e, punto, producto, calidad);
    e.jugador.dinero.sucio += total;
    // Mercado vivo: inundar una zona baja el precio.
    (e.dealing.precios[d] ||= {})[producto] = r2(limitar(mercado(e, d, producto) - 0.02 * cantidad, 0.5, 1));
    if (cliente) {
      const c = (e.dealing.clientes[cliente] ||= { fidelidad: 0, deuda: 0 });
      const delta = (calidad >= 4 ? 0.5 : calidad <= 2 ? -0.5 : 0.25) + (precio < ref * 0.9 ? 0.25 : precio > ref * 1.1 ? -0.25 : 0);
      c.fidelidad = r2(limitar((c.fidelidad || 0) + delta, 0, 5));
    }
    if (testigos > 0 && e.radioPatio[d] !== undefined) e.radioPatio[d] = limitar(e.radioPatio[d] + Math.min(3, testigos) * 1.5, 0, 100);
    e.investigacion.valor = r2(limitar(e.investigacion.valor + total * pr.calor * 0.004, 0, 100));
    // Vender en la esquina de una banda género que no es suyo: aviso y pierdes respeto con ella.
    const dueno = PUNTOS[punto]?.dueno, banda = PROVEEDORES[origen]?.banda ?? null;
    let aviso = null;
    if (dueno && banda !== dueno) {
      m.avisos[dueno] = (m.avisos[dueno] || 0) + 1;
      e.respeto.bandas[dueno] = limitar((e.respeto.bandas[dueno] || 0) - 0.1, 0, 5);
      aviso = dueno;
    }
    m.cifras.ventas++; m.cifras.ingresos += total; m.diaVenta = e.mundo.dia;
    m.ultimo = { tipo: 'venta', punto, distrito: d, cliente, producto, calidad, origen, cantidad, precio, total, testigos, aviso };
  },
  /** {negocio, cantidad} */
  Blanquear(e, { negocio, cantidad }) {
    const c = cotizarBlanqueo(e, negocio);
    if (!c.ok || !Number.isInteger(cantidad) || cantidad <= 0 || cantidad > c.max) return false;
    const limpio = Math.round(cantidad * (1 - c.comision)), m = mio(e);
    e.jugador.dinero.sucio -= cantidad; e.jugador.dinero.limpio += limpio;
    const b = e.dealing.blanqueo[negocio];
    e.dealing.blanqueo[negocio] = { dia: e.mundo.dia, usado: (b && b.dia === e.mundo.dia ? b.usado : 0) + cantidad };
    m.cifras.blanqueado += cantidad;
    m.ultimo = { tipo: 'blanqueo', negocio, cantidad, limpio, comision: cantidad - limpio };
  },
  /** {motivo: 'secreta'|'patrulla'|'control'|…, distrito?, maletero?}: pierdes lo que llevas, multa o calabozo. */
  Pillado(e, { motivo = 'patrulla', distrito = 'D1', maletero = null }) {
    const m = mio(e), perdido = e.dealing.encima.map(l => ({ ...l }));
    if (maletero && e.dealing.zulos[maletero]) { perdido.push(...e.dealing.zulos[maletero].existencias.map(l => ({ ...l }))); e.dealing.zulos[maletero].existencias = []; }
    e.dealing.encima = [];
    const b = bulto(perdido), d = e.jugador.dinero;
    const limpio = !perdido.length;
    const multa = limpio ? 0 : Math.min(d.sucio + d.limpio, 30 + Math.round(2 * b));
    cobrar(e, multa);
    const calabozo = !limpio && (b >= 20 || motivo === 'secreta');
    if (!limpio) {
      const calor = Math.max(...perdido.map(l => PRODUCTOS[l.producto]?.calor ?? 1));
      if (e.radioPatio[distrito] !== undefined) e.radioPatio[distrito] = limitar(e.radioPatio[distrito] + 12, 0, 100);
      e.investigacion.valor = r2(limitar(e.investigacion.valor + 4 + 2 * calor, 0, 100));
      m.cifras.pillado++; m.cifras.perdido += b;
    }
    if (calabozo) { sumarHora(e, 480); e.alarma.campanas = 0; }
    m.ultimo = { tipo: 'pillado', motivo, distrito, limpio, perdido, bulto: b, multa, calabozo };
  },
  /** {horas, azar?}: el mercado se recupera; al cambiar de día baja la Investigación si no has vendido y puede haber registros. */
  Tic(e, { horas = 1, azar = Math.random }) {
    const m = mio(e);
    for (const d of Object.keys(e.dealing.precios)) for (const p of Object.keys(e.dealing.precios[d])) {
      const v = r2(Math.min(1, e.dealing.precios[d][p] + 0.05 * horas));
      if (v >= 1) delete e.dealing.precios[d][p]; else e.dealing.precios[d][p] = v;
    }
    const registros = [];
    if (m.dia !== e.mundo.dia) {
      if (m.dia && m.diaVenta < m.dia) e.investigacion.valor = r2(limitar(e.investigacion.valor - 4, 0, 100));
      if (m.dia && e.investigacion.valor >= 60) for (const [id, z] of Object.entries(e.dealing.zulos)) {
        if (!z.existencias?.length) continue;
        if (azar() < (e.investigacion.valor - 50) / 100 * (6 - (z.discrecion ?? 2)) / 5) { registros.push({ zulo: id, perdido: z.existencias }); z.existencias = []; }
      }
      m.dia = e.mundo.dia;
    }
    m.ultimo = { tipo: 'tic', registros };
  },
  /** {tipo: 'productos'|'proveedores'|'zulos'|'negocios', id, valor} */
  Abrir(e, { tipo, id, valor = true }) {
    const m = mio(e);
    if (!m.abierto[tipo]) return false;
    m.abierto[tipo][id] = !!valor;
  },
  /** {valor}: las misiones pueden parar el menudeo libre. */
  Bloquear(e, { valor = true }) { mio(e).bloqueado = !!valor; },
};

/** Da de alta las acciones en la partida: `dealingComprar`, `dealingVender`… */
export function registrarAcciones(partida) {
  for (const [nombre, fn] of Object.entries(ACCIONES)) {
    try { partida.definirAccion('dealing' + nombre, fn); } catch { /* ya estaban */ }
  }
}
/** Resultado de la última acción del dealing (lo que devolvería si `hacer` devolviese algo). */
export const ultimo = partida => propio(partida.estado).ultimo;
