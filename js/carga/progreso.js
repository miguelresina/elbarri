// Barra de progreso de la pantalla de inicio y reparto del trabajo de carga en trozos cortos.
// Cada etapa informa de su avance real (archivos recibidos, capas pintadas, celdas construidas).

const PESOS = { datos: 0.15, mapa: 0.1, atlas: 0.3, terreno: 0.05, zona: 0.4 };
const hecho = {};
let barra = null, relleno = null, t0 = typeof performance !== 'undefined' ? performance.now() : 0;
const marcas = [];

function montar() {
  if (barra || typeof document === 'undefined') return;
  const boton = document.getElementById('b-jugar');
  if (!boton) return;
  barra = document.createElement('div');
  barra.id = 'carga-barra';
  barra.setAttribute('role', 'progressbar');
  barra.style.cssText = 'width:min(260px,60vw);height:6px;border-radius:3px;background:#0005;overflow:hidden';
  relleno = document.createElement('div');
  relleno.style.cssText = 'width:0;height:100%;background:#ffd34d;transition:width .12s linear';
  barra.appendChild(relleno);
  boton.insertAdjacentElement('afterend', barra);
}

export const progreso = {
  /** Fracción hecha (0-1) de una etapa: datos, mapa, atlas, terreno o zona. */
  poner(etapa, fraccion) {
    hecho[etapa] = Math.max(0, Math.min(1, fraccion));
    if (fraccion >= 1 && !marcas.some(m => m[0] === etapa)) marcas.push([etapa, Math.round(performance.now() - t0)]);
    montar();
    const total = this.total;
    if (relleno) relleno.style.width = (total * 100).toFixed(1) + '%';
    if (barra) barra.setAttribute('aria-valuenow', Math.round(total * 100));
    const boton = typeof document !== 'undefined' && document.getElementById('b-jugar');
    if (boton && boton.disabled) boton.textContent = `Cargando… ${Math.round(total * 100)} %`;
  },
  get total() { let s = 0; for (const k in PESOS) s += PESOS[k] * (hecho[k] || 0); return s; },
  /** Quita la barra: ya se puede jugar. */
  terminar() { if (barra) { barra.remove(); barra = relleno = null; } },
  /** Milisegundos desde que empezó la carga hasta que acabó cada etapa. */
  get marcas() { return marcas.slice(); },
};

let canal = null;
const espera = [];
/** Cede el control al navegador (pinta, atiende toques) sin el retraso de setTimeout en segundo plano. */
export function pausa() {
  if (typeof MessageChannel === 'undefined') return new Promise(r => setTimeout(r, 0));
  if (!canal) { canal = new MessageChannel(); canal.port1.onmessage = () => { const r = espera.shift(); if (r) r(); }; }
  return new Promise(r => { espera.push(r); canal.port2.postMessage(0); });
}

/** Ejecuta un generador en trozos de `ms` milisegundos. alAvanzar recibe lo que el generador va cediendo. */
export async function correr(generador, alAvanzar, ms = 10) {
  let t = performance.now();
  for (;;) {
    const r = generador.next();
    if (r.done) return r.value;
    if (performance.now() - t >= ms) {
      if (alAvanzar) alAvanzar(r.value);
      await pausa();
      t = performance.now();
    }
  }
}
