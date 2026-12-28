// La policía en el mapa: agentes a pie que te buscan y un coche patrulla cuando vas en vehículo.
// IA mínima: van en línea recta hacia donde te ven (o donde te vieron) y rodean lo que les para.
import * as THREE from '../../vendor/three.module.js';
import { modeloTorso, modeloPierna, modeloVehiculo } from '../modelos.js';
import { CFG, agentesPara } from './logica.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function crearMundo({ juego, azar }) {
  const { mapa, escena, jugador } = juego;
  const material = juego.mundo.material;
  const geos = {};
  const geo = (k, fn) => (geos[k] ||= fn());
  const agentes = [];
  let coche = null;
  const vista = { x: jugador.x, y: jugador.y };   // dónde te vieron por última vez
  const objetivo = () => juego.conduce || jugador;

  function figura() {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(geo('t', () => modeloTorso('#1f2f55', '#16203a')), material));
    for (const z of [-0.14, 0.14]) { const p = new THREE.Mesh(geo('p', () => modeloPierna('#1b2238')), material); p.position.set(0, 0.86, z); g.add(p); g.userData[z < 0 ? 'a' : 'b'] = p; }
    escena.add(g);
    return g;
  }
  const colocar = (o, alto = 0.07) => { o.grupo.position.set(o.x, mapa.alturaEn(o.x, o.y) + alto, -o.y); o.grupo.rotation.y = o.rumbo; };

  /** ¿Hay un edificio entre los dos puntos? */
  function seVen(a, b) {
    const d = dist(a, b), n = Math.max(1, Math.ceil(d / 2.5));
    for (let i = 1; i < n; i++) if (mapa.edificioEn(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n)) return false;
    return true;
  }
  const ve = a => { const o = objetivo(), d = dist(a, o); return d < CFG.oido || (d < CFG.vision && seVen(a, o)); };

  /** Un sitio libre a unos `r` metros de un punto, mejor si desde allí no se ve al jugador. */
  function sitio(cx, cy, r, radio, aLaVista = false, minimo = 18) {
    let mejor = null;
    for (let i = 0; i < 10; i++) {
      const a = azar() * Math.PI * 2, [x, y] = mapa.puntoLibre(cx + Math.cos(a) * r, cy + Math.sin(a) * r, radio);
      if (mapa.edificioEn(x, y)) continue;
      const p = { x, y };
      if (dist(p, objetivo()) < minimo) continue;
      if (seVen(p, objetivo()) === aLaVista) return p;
      mejor ||= p;
    }
    return mejor || { x: cx + r, y: cy };
  }
  function ponerAgente(x, y) {
    const p = x === undefined ? sitio(vista.x, vista.y, CFG.nacer[0] + azar() * (CFG.nacer[1] - CFG.nacer[0]), 0.6) : { x, y };
    const a = { x: p.x, y: p.y, rumbo: 0, rodeo: 0, lado: 1, fase: azar() * 6, ronda: null, tRonda: 0, llegado: false, cerca: Infinity, tAtasco: 0, grupo: figura() };
    colocar(a);
    agentes.push(a);
    return a;
  }
  function quitar(o) { escena.remove(o.grupo); }
  function limpiar() { for (const a of agentes.splice(0)) quitar(a); if (coche) { quitar(coche); coche = null; } }

  /** Avanza hacia (tx, ty); si algo le para, lo rodea un rato. Devuelve lo que ha avanzado. */
  function mover(o, tx, ty, v, dt, radio) {
    let ang = Math.atan2(ty - o.y, tx - o.x);
    if (o.rodeo > 0) { o.rodeo -= dt; ang += o.lado * 1.35; }
    const paso = v * dt, r = mapa.expulsar(o.x + Math.cos(ang) * paso, o.y + Math.sin(ang) * paso, radio);
    if (mapa.edificioEn(r.x, r.y)) { o.rodeo = 0.9; o.lado = -o.lado; return 0; }
    const hecho = Math.hypot(r.x - o.x, r.y - o.y);
    if (hecho < paso * 0.45 && o.rodeo <= 0) { o.rodeo = 1.1; o.lado = azar() < 0.5 ? -1 : 1; }
    if (hecho > 1e-4) { const rm = Math.atan2(r.y - o.y, r.x - o.x); o.rumbo += Math.atan2(Math.sin(rm - o.rumbo), Math.cos(rm - o.rumbo)) * Math.min(1, dt * 10); }
    o.x = r.x; o.y = r.y;
    return hecho;
  }

  /** Un paso. Devuelve {visto, pillado}. */
  function paso(dt, nivel) {
    const o = objetivo(), enCoche = !!juego.conduce;
    const quiero = agentesPara(nivel);
    while (agentes.length < quiero) ponerAgente();
    while (agentes.length > quiero) quitar(agentes.pop());
    // Coche patrulla: sale si vas en vehículo con bastantes campanas; si te bajas, se queda donde esté.
    if (enCoche && nivel >= CFG.cocheDesde && !coche) {
      const p = sitio(o.x, o.y, 70, 1.6), g = new THREE.Group();
      g.add(new THREE.Mesh(geo('c', () => modeloVehiculo('utilitario', '#f4f6f7')), material));
      const luz = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 1.1), new THREE.MeshBasicMaterial({ color: '#3b6cff' }));
      luz.position.set(-0.5, 1.68, 0); g.add(luz); escena.add(g);
      coche = { x: p.x, y: p.y, rumbo: Math.atan2(o.y - p.y, o.x - p.x), v: 0, rodeo: 0, lado: 1, grupo: g, luz };
    }
    if (coche && nivel < CFG.cocheDesde) { quitar(coche); coche = null; }

    let visto = false, pillado = false;
    for (const a of agentes) {
      const loVe = ve(a);
      if (loVe) visto = true;
      let tx = vista.x, ty = vista.y;
      if (loVe) { tx = o.x; ty = o.y; a.ronda = null; a.llegado = true; }
      else if (dist(a, vista) < 6 || a.ronda) {
        a.llegado = true;
        // Llegó a donde te vieron: da vueltas por la zona.
        a.tRonda -= dt;
        if (!a.ronda || a.tRonda <= 0 || dist(a, a.ronda) < 2) { const g = azar() * 6.28, r = 4 + azar() * 16; a.ronda = { x: vista.x + Math.cos(g) * r, y: vista.y + Math.sin(g) * r }; a.tRonda = 5; }
        tx = a.ronda.x; ty = a.ronda.y;
      }
      const hecho = mover(a, tx, ty, loVe ? CFG.vAgente : CFG.vAgente * 0.7, dt, 0.4);
      // Atascado contra las casas sin acercarse: busca otro camino y reaparece por un lado desde el que se llega.
      // Vale igual si te está viendo y no consigue llegar (una tapia, un patio): entonces sale más cerca de ti.
      if (!a.ronda) {
        const dv = Math.hypot(tx - a.x, ty - a.y);
        if (dv < a.cerca - 1.5 || dv < 1.5) { a.cerca = dv; a.tAtasco = 0; }
        else if ((a.tAtasco += dt) > CFG.atasco) {
          const p = loVe ? sitio(tx, ty, Math.max(3, dv * 0.6), 0.6, true, 2) : sitio(tx, ty, Math.max(20, Math.min(CFG.nacer[0], dv - 6)), 0.6, true);
          a.x = p.x; a.y = p.y; a.cerca = Infinity; a.tAtasco = 0; a.rodeo = 0;
        }
      } else { a.cerca = Infinity; a.tAtasco = 0; }
      a.fase += hecho * 3.2;
      a.grupo.userData.a.rotation.z = Math.sin(a.fase) * 0.5; a.grupo.userData.b.rotation.z = -Math.sin(a.fase) * 0.5;
      colocar(a);
      const d = dist(a, o);
      if (enCoche ? d < 2.6 + o.t.radio && Math.abs(o.v) < 2 : d < 1.5) pillado = true;
    }
    if (coche) {
      const loVe = ve(coche);
      if (loVe) visto = true;
      const sigue = enCoche || loVe;
      coche.v = sigue ? Math.min(CFG.vCoche, coche.v + 7 * dt) : Math.max(0, coche.v - 12 * dt);
      const d = dist(coche, o);
      if (d < 7) coche.v = Math.min(coche.v, 4);
      if (coche.v > 0.1) mover(coche, loVe ? o.x : vista.x, loVe ? o.y : vista.y, coche.v, dt, 1.3);
      colocar(coche, 0.05);
      coche.luz.material.color.set(Math.floor(performance.now() / 180) % 2 ? '#3b6cff' : '#ff3b3b');
      if (enCoche && d < 4.2 + o.t.radio && Math.abs(o.v) < 4) pillado = true;
    }
    if (visto) { vista.x = o.x; vista.y = o.y; }
    return { visto, pillado, fuera: dist(o, vista) > CFG.area, llegando: agentes.length > 0 && !agentes.some(a => a.llegado) };
  }

  return {
    agentes, vista, paso, limpiar, ponerAgente, seVen,
    get coche() { return coche; },
    marcarVista(x, y) { vista.x = x; vista.y = y; },
    ocultar(si) { for (const a of agentes) a.grupo.visible = !si; if (coche) coche.grupo.visible = !si; },
    marcas: () => [...agentes, ...(coche ? [coche] : [])].map(a => ({ x: a.x, y: a.y, color: '#3b6cff' })),
  };
}
