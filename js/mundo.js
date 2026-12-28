// El mundo estático por zonas: terreno, calles, edificios en cuatro niveles de detalle, hitos,
// vegetación y mobiliario. Al arrancar solo se decide lo que afecta a las colisiones; la geometría
// se construye por celdas alrededor del jugador (js/carga/zonas.js) y se libera al alejarse.
import * as THREE from '../vendor/three.module.js';
import { MallaC, MallaV } from './carga/malla.js';
import { banda, materialConFundido, SIN_CERCA, SIN_LEJOS } from './carga/fundido.js';
import { Zonas } from './carga/zonas.js';
import { calidad, FRANJA } from './carga/perfiles.js';
import { progreso, pausa, correr } from './carga/progreso.js';
import { crearMateriales, cargarEncargo } from './texturas.js';
import { crearTerreno, crearCalles } from './suelo.js';
import { construirEdificio, construirEdificioMedio, construirEdificioLejos, alturaTecho } from './edificios.js';
import { construirHitos } from './hitos.js';
import { crearVegetacion } from './vegetacion.js';
import { amueblar } from './mobiliario.js';

export const LADO = 250;          // celda de edificios, calles, árboles y mobiliario
export const LADO_VOLUMEN = 500;  // celda de los niveles plano y volumen
const MARGEN = 30;                // metros de más al cargar: la cámara va por detrás del jugador
const AJUSTE = 16;                // metros de más al decidir qué malla se dibuja
const ZONA_INICIAL = 200;         // radio que debe estar construido antes de dejar jugar
const NIEBLA_SILUETA = 0.86, NIEBLA_HITOS = 0.72;
const DISTANCIA_SILUETA = 700;   // más lejos, los volúmenes van en celdas de 1 km

/** Rótulos (inventados) que piden las fichas de fachada: una capa del atlas por cada uno. */
function rotulosDe(mapa) {
  const lista = new Map();
  for (const p of mapa.edificios)
    for (const m of p.muros) {
      const r = m.cara && m.cara.spec.rotulo;
      if (r) lista.set(r.texto, r);
    }
  return [...lista.values()];
}

export function construirMundo(escena, mapa, renderer) {
  const P = () => calidad.perfil;
  const mats = crearMateriales(renderer, rotulosDe(mapa), P().atlas);
  const figuras = new THREE.MeshLambertMaterial({ vertexColors: true });
  const terreno = crearTerreno(mapa, renderer);
  const calles = crearCalles(mapa);

  // ---- Bandas de distancia de cada nivel (se reajustan al cambiar de perfil) ----
  const B = {};
  for (const k of ['completo', 'detalle', 'plano', 'planoSolo', 'volumen', 'suelo', 'mobiliario', 'arbolesLejosSolo']) B[k] = banda();
  const M = {
    completo: mats.crear({}, B.completo),
    detalle: mats.crear({}, B.detalle),
    plano: mats.crear({}, B.plano), planoSolo: mats.crear({}, B.planoSolo),
    volumen: mats.crear({}, B.volumen, NIEBLA_SILUETA), volumenSolo: mats.crear({}, banda(), NIEBLA_SILUETA),
    hitos: mats.crear({}, banda(), NIEBLA_HITOS),
    suelo: mats.crear({ polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }, B.suelo),
    mobiliario: mats.crear({}, B.mobiliario),
  };

  // ---- Lo que afecta a las colisiones y a la cámara se decide ya, en el mismo orden de siempre ----
  const porCelda = new Map(), porVolumen = new Map();
  const meter = (m, k, p) => { let l = m.get(k); if (!l) m.set(k, l = []); l.push(p); };
  for (const p of mapa.edificios) {
    if (p.marca === 'iglesia' || p.marca === 'giralda') continue;
    p.techo = alturaTecho(p);
    meter(porCelda, Math.floor(p.cx / LADO) + ',' + Math.floor(p.cy / LADO), p);
    meter(porVolumen, Math.floor(p.cx / LADO_VOLUMEN) + ',' + Math.floor(p.cy / LADO_VOLUMEN), p);
  }
  const hitos = new MallaC(16384);
  construirHitos(hitos, mapa);
  const mallaHitos = new THREE.Mesh(hitos.geometria(false), M.hitos);
  mallaHitos.castShadow = mallaHitos.receiveShadow = true;
  mallaHitos.matrixAutoUpdate = false;
  escena.add(mallaHitos);

  const vegetacion = crearVegetacion(escena, mapa, P);
  M.arboles = vegetacion.materiales.cerca; M.arbolesLejos = vegetacion.materiales.lejos;
  M.arbolesLejosSolo = materialConFundido(B.arbolesLejosSolo);
  // Mobiliario y coches aparcados de cada celda, guardados desde el arranque (son pocos).
  const mob = new Map(), aparcados = new Map();
  const deCelda = (mapaCeldas, crear) => (x, y) => {
    const k = Math.floor(x / LADO) + ',' + Math.floor(y / LADO);
    let m = mapaCeldas.get(k);
    if (!m) mapaCeldas.set(k, m = crear());
    return m;
  };
  // Los coches, en cuatro mallas por celda: solo se dibujan los cuadrantes cercanos.
  const cochesDe = (x, y) => deCelda(aparcados, () => [0, 1, 2, 3].map(() => new MallaV(1024)))(x, y)[(x - Math.floor(x / LADO) * LADO >= LADO / 2 ? 1 : 0) + (y - Math.floor(y / LADO) * LADO >= LADO / 2 ? 2 : 0)];
  amueblar(mapa, deCelda(mob, () => new MallaC(1024)), vegetacion, (x, y, geo, matriz) => cochesDe(x, y).copiarGeometria(geo, matriz));
  M.aparcados = materialConFundido(B.mobiliario);

  function ajustarBandas() {
    const p = P(), f = 1 - FRANJA;
    B.completo.set(SIN_CERCA, SIN_CERCA, p.completo * f, p.completo);
    B.detalle.set(SIN_CERCA, SIN_CERCA, p.detalle * f, p.detalle);
    B.plano.set(p.completo * f, p.completo, p.plano * f, p.plano);
    B.planoSolo.set(SIN_CERCA, SIN_CERCA, p.plano * f, p.plano);
    B.volumen.set(p.plano * f, p.plano, SIN_LEJOS, SIN_LEJOS);
    B.suelo.set(SIN_CERCA, SIN_CERCA, p.suelo * f, p.suelo);
    B.mobiliario.set(SIN_CERCA, SIN_CERCA, p.mobiliario * f, p.mobiliario);
    vegetacion.fundidos.cerca.set(SIN_CERCA, SIN_CERCA, p.arboles * f, p.arboles);
    vegetacion.fundidos.lejos.set(p.arboles * f, p.arboles, p.arbolesLejos * f, p.arbolesLejos);
    B.arbolesLejosSolo.set(SIN_CERCA, SIN_CERCA, p.arbolesLejos * f, p.arbolesLejos);
  }
  ajustarBandas();

  let ux = 32, uy = 36, listo = false, perdido = false, aplicado = { ...P() }, conSombras = false;

  // ---- Capas por zonas ----
  const zonas = new Zonas(escena, { presupuesto: () => P().presupuestoMs, techoMB: () => P().techoMB });
  const ij = k => k.split(',').map(Number);
  const f = 1 - FRANJA;
  // Cuando cambia un nivel, el vecino pasa de cubrir toda la celda («solo») a relevarlo, o al revés.
  const relevo = (capa, i, j, material) => {
    const r = zonas.registro(capa, i, j);
    if (r && r.estado === 'lista') for (const m of r.mallas) m.material = material;
    zonas.revisar(capa, i, j);
  };
  const fallidos = new Set();
  const fallo = (p, e) => {
    if (fallidos.has(p.semilla)) return;
    fallidos.add(p.semilla);
    console.error(`Edificio ${p.semilla} (${Math.round(p.cx)}, ${Math.round(p.cy)}): no se pudo construir su fachada; queda en versión simple.`, e);
  };
  const edificios = (lista, hacer) => function* () {
    const m = new MallaC(8192);
    let n = 0;
    for (const p of lista) { hacer(m, p); if (++n % 6 === 0) yield; }
    return m;
  };

  // Terreno: 40 m siempre y en todas partes (nunca hay vacío); 20 m y 10 m al acercarse.
  const trozos = [];
  for (let i = 0; terreno.existe(i, 0); i++) for (let j = 0; terreno.existe(i, j); j++) trozos.push([i, j]);
  const capaTerreno = (nombre, nivel, radio, visible, orden) => zonas.capa({
    nombre, lado: terreno.lado, origen: terreno.origen, radio, orden, existe: terreno.existe, celdas: () => trozos, visible,
    *construir(i, j) { return [{ geometria: terreno.trozo(i, j, nivel), material: terreno.material, recibe: true }]; },
    alCambiar(i, j) { for (const n of ['t0', 't1', 't2']) if (n !== nombre) zonas.revisar(n, i, j); },
  });
  capaTerreno('t2', 2, () => Infinity, (r, d) => d < 1800 && !zonas.cargada('t1', r.i, r.j) && !zonas.cargada('t0', r.i, r.j), -3e6);
  capaTerreno('t1', 1, () => P().terreno[1], r => !zonas.cargada('t0', r.i, r.j), 2);
  capaTerreno('t0', 0, () => P().terreno[0], () => true, 6);
  for (const g of terreno.faldones()) {
    const m = new THREE.Mesh(g, terreno.material);
    m.receiveShadow = true; m.matrixAutoUpdate = false;
    escena.add(m);
  }

  // Edificios. Volumen: celdas de 500 m, todas y siempre (un dibujo cada una); de lejos, con la bruma
  // limitada, es la silueta del pueblo. Plano: las mismas celdas, en cuatro mallas de 250 m.
  // Completo: celdas de 250 m en cuatro mallas de 125 m.
  const celdasVolumen = [...porVolumen.keys()].map(ij);
  const cuadrante = (i, j, lado, x, y) => (x >= (i + 0.5) * lado ? 1 : 0) + (y >= (j + 0.5) * lado ? 2 : 0);
  // Silueta: los mismos volúmenes en celdas de 1 km (un dibujo cada una). Sustituye a sus cuatro celdas de
  // volumen cuando toda ella queda a más de 700 m; con 40 m de histéresis para que no baile.
  const porSilueta = new Map();
  for (const [k, lista] of porVolumen) { const [i, j] = ij(k); meter(porSilueta, Math.floor(i / 2) + ',' + Math.floor(j / 2), lista); }
  const celdasSilueta = [...porSilueta.keys()].map(ij);
  zonas.capa({
    nombre: 'silueta', lado: LADO_VOLUMEN * 2, radio: () => Infinity, orden: -5e5, esencial: false, celdas: () => celdasSilueta,
    visible: (r, dmin) => (r.activa = dmin > DISTANCIA_SILUETA + (r.activa ? 0 : 40)),
    *construir(i, j) {
      const m = yield* edificios(porSilueta.get(i + ',' + j).flat(), (m, p) => construirEdificioLejos(m, p, mats.medio))();
      return m.vacia ? [] : [{ geometria: m.geometria(false), material: M.volumenSolo }];
    },
    alCambiar(i, j) { for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) zonas.revisar('volumen', i * 2 + a, j * 2 + b); },
  });
  const enSilueta = (i, j) => { const r = zonas.registro('silueta', Math.floor(i / 2), Math.floor(j / 2)); return !!r && r.estado === 'lista' && !!r.activa; };
  zonas.capa({
    nombre: 'volumen', lado: LADO_VOLUMEN, radio: () => Infinity, orden: -1e6, celdas: () => celdasVolumen,
    visible: (r, dmin, dmax) => !enSilueta(r.i, r.j) && !zonas.cargada('volumenCerca', r.i, r.j) && (dmax > P().plano * f - MARGEN || !zonas.cargada('plano', r.i, r.j)),
    *construir(i, j) {
      const m = yield* edificios(porVolumen.get(i + ',' + j), (m, p) => construirEdificioLejos(m, p, mats.medio))();
      return m.vacia ? [] : [{ geometria: m.geometria(false), material: zonas.cargada('plano', i, j) ? M.volumen : M.volumenSolo }];
    },
  });
  // Cerca, el mismo volumen partido en cuatro mallas de 250 m: no se dibujan las que el nivel plano cubre enteras.
  zonas.capa({
    nombre: 'volumenCerca', lado: LADO_VOLUMEN, radio: () => P().plano + 80, orden: 30, existe: (i, j) => porVolumen.has(i + ',' + j),
    cerca: r => zonas.cargada('plano', r.i, r.j) ? P().plano * f - MARGEN : 0,
    *construir(i, j) {
      const ms = [0, 1, 2, 3].map(() => new MallaC(2048));
      let n = 0;
      for (const p of porVolumen.get(i + ',' + j)) { construirEdificioLejos(ms[cuadrante(i, j, LADO_VOLUMEN, p.cx, p.cy)], p, mats.medio); if (++n % 8 === 0) yield; }
      return ms.map(m => m.vacia ? null : { geometria: m.geometria(), material: zonas.cargada('plano', i, j) ? M.volumen : M.volumenSolo });
    },
    alCambiar(i, j) { zonas.revisar('volumen', i, j); },
  });
  zonas.capa({
    nombre: 'plano', lado: LADO_VOLUMEN, radio: () => P().plano + MARGEN, orden: 0, existe: (i, j) => porVolumen.has(i + ',' + j),
    visible: (r, dmin) => dmin < P().plano + MARGEN, corte: () => P().plano + AJUSTE,
    *construir(i, j) {
      const ms = [0, 1, 2, 3].map(() => new MallaC(4096));
      let n = 0;
      for (const p of porVolumen.get(i + ',' + j)) {
        const m = ms[cuadrante(i, j, LADO_VOLUMEN, p.cx, p.cy)], nv = m.nv;
        try { construirEdificioMedio(m, p, mapa.terreno); } catch (e) { m.nv = nv; fallo(p, e); }
        if (++n % 6 === 0) yield;
      }
      // Cada malla coincide con una celda de «completo»: si está cargada, la releva; si no, cubre toda la celda.
      return ms.map((m, q) => m.vacia ? null : { geometria: m.geometria(), etiqueta: q,
        material: zonas.cargada('completo', i * 2 + (q & 1), j * 2 + (q >> 1)) ? M.plano : M.planoSolo });
    },
    alCambiar(i, j, cargada) { for (const n of ['volumen', 'volumenCerca']) relevo(n, i, j, cargada ? M.volumen : M.volumenSolo); },
  });
  zonas.capa({
    nombre: 'completo', lado: LADO, radio: () => P().completo + MARGEN, orden: 10, existe: (i, j) => porCelda.has(i + ',' + j),
    visible: (r, dmin) => dmin < P().completo + MARGEN, corte: () => P().completo + AJUSTE,
    *construir(i, j) {
      // Los relieves van en mallas aparte: tienen su propia distancia y no proyectan sombra.
      const sombras = conSombras = renderer.shadowMap.enabled;
      const vol = [0, 1, 2, 3].map(() => new MallaC(8192)), det = [0, 1, 2, 3].map(() => new MallaC(4096));
      let n = 0;
      for (const p of porCelda.get(i + ',' + j)) {
        const q = cuadrante(i, j, LADO, p.cx, p.cy), nv = vol[q].nv, nd = det[q].nv;
        try { construirEdificio(vol[q], det[q], p, mapa.terreno); } catch (e) {
          // Un edificio que falla (una ficha mal escrita, por ejemplo) se deja en su versión plana y se avisa una vez.
          vol[q].nv = nv; det[q].nv = nd;
          fallo(p, e);
          try { construirEdificioMedio(vol[q], p, mapa.terreno); } catch { vol[q].nv = nv; }
        }
        if (++n % 3 === 0) yield;
      }
      const piezas = [];
      for (const m of vol) if (!m.vacia) piezas.push({ geometria: m.geometria(), material: M.completo, sombra: sombras, recibe: true });
      for (const m of det) if (!m.vacia) piezas.push({ geometria: m.geometria(), material: M.detalle, recibe: true, corte: () => P().detalle + AJUSTE });
      return piezas;
    },
    alCambiar(i, j, cargada) {
      const r = zonas.registro('plano', Math.floor(i / 2), Math.floor(j / 2)), q = (i & 1) + (j & 1) * 2;
      if (r && r.estado === 'lista') for (const m of r.mallas) if (m.userData.etiqueta === q) m.material = cargada ? M.plano : M.planoSolo;
    },
  });
  zonas.capa({
    nombre: 'suelo', lado: calles.lado, radio: () => P().suelo + MARGEN, orden: 5, existe: calles.existe,
    visible: (r, dmin) => dmin < P().suelo + MARGEN, corte: () => P().suelo + AJUSTE,
    *construir(i, j) {
      const mallas = yield* calles.construir(i, j);
      return mallas.filter(m => !m.vacia).map(m => ({ geometria: m.geometria(), material: M.suelo, recibe: true }));
    },
  });
  zonas.capa({
    nombre: 'mobiliario', lado: LADO, radio: () => P().mobiliario + MARGEN, orden: 20, existe: (i, j) => mob.has(i + ',' + j) || aparcados.has(i + ',' + j),
    visible: (r, dmin) => dmin < P().mobiliario + MARGEN,
    *construir(i, j) {
      const m = mob.get(i + ',' + j), c = aparcados.get(i + ',' + j);
      return [
        m && !m.vacia ? { geometria: m.geometria(false), material: M.mobiliario, recibe: true } : null,
        ...(c || []).map(q => q.vacia ? null : { geometria: q.geometria(false), material: M.aparcados, sombra: true, corte: () => P().mobiliario + AJUSTE }),
      ];
    },
  });
  zonas.capa({
    nombre: 'arboles', lado: vegetacion.lado, radio: () => P().arboles + MARGEN, orden: 15, existe: vegetacion.existe,
    visible: (r, dmin) => dmin < P().arboles + MARGEN,
    *construir(i, j) {
      const m = yield* vegetacion.construir(i, j, false, P().densidadArboles);
      return m.vacia ? [] : [{ geometria: m.geometria(), material: M.arboles, sombra: true }];
    },
    alCambiar(i, j, cargada) { relevo('arbolesLejos', i, j, cargada ? M.arbolesLejos : M.arbolesLejosSolo); },
  });
  zonas.capa({
    nombre: 'arbolesLejos', lado: vegetacion.lado, radio: () => P().arbolesLejos + MARGEN, orden: 40, existe: vegetacion.existe,
    visible: (r, dmin, dmax) => dmin < P().arbolesLejos + MARGEN && (dmax > P().arboles * f - MARGEN || !zonas.cargada('arboles', r.i, r.j)),
    *construir(i, j) {
      const m = yield* vegetacion.construir(i, j, true, P().densidadArbolesLejos);
      return m.vacia ? [] : [{ geometria: m.geometria(), material: zonas.cargada('arboles', i, j) ? M.arbolesLejos : M.arbolesLejosSolo }];
    },
  });



  /** Construye lo imprescindible alrededor de (x, y): lo que se ve siempre y la zona cercana. */
  async function zonaLista(x, y, alAvanzar) {
    zonas.planificar(x, y);
    const total = Math.max(1, zonas.pendientesCerca(ZONA_INICIAL));
    for (;;) {
      const quedan = zonas.pendientesCerca(ZONA_INICIAL);
      if (alAvanzar) alAvanzar(1 - quedan / total);
      if (!quedan) break;
      zonas.avanzar(10);
      await pausa();
    }
  }

  // Las texturas y la zona de salida empiezan a prepararse ya, mientras el resto del juego termina de arrancar.
  let calentamiento = null;
  const calentar = () => calentamiento || (calentamiento = (async () => {
    await pausa();
    await cargarEncargo();   // hojas de texturas de encargo, solo con ?texturas=<carpeta> (js/texturas.js)
    await correr(mats.pintar(P().atlas), v => progreso.poner('atlas', v));
    progreso.poner('atlas', 1);
    await pausa();
    terreno.pintar(P().texSuelo);
    progreso.poner('terreno', 1);
    await pausa();
    await zonaLista(ux, uy, v => progreso.poner('zona', v * 0.6));
  })());
  calentar().catch(() => {}); // el error, si lo hay, sale por preparar()

  return {
    material: figuras,
    zonas,
    vegetacion,
    materiales: M, // para las pruebas: qué material lleva cada nivel

    /**
     * Pinta las texturas y construye la zona de (x, y). Hay que esperarla antes de dejar jugar.
     * También sirve tras un salto lejano (cargar partida): la zona nueva queda lista al resolverse.
     */
    async preparar(x, y) {
      ux = x; uy = y;
      if (!listo) await calentar();
      await zonaLista(x, y, v => { if (!listo) progreso.poner('zona', 0.6 + v * 0.35); });
      if (!listo) {
        // Sube el atlas y compila los sombreadores ahora (sin bloquear) y no en el primer fotograma de juego.
        try {
          renderer.initTexture(mats.atlas);
          await pausa();
          await Promise.race([renderer.compileAsync(escena, new THREE.PerspectiveCamera()), new Promise(r => setTimeout(r, 4000))]);
        } catch (e) { console.warn('Sombreadores:', e); }
        progreso.poner('zona', 1);
        progreso.terminar();
        listo = true;
      }
    },

    /** Cada fotograma, con la posición del jugador (o del vehículo). */
    actualizar(x, y) {
      ux = x; uy = y;
      if (!listo || perdido) return;
      zonas.actualizar(x, y);
      vegetacion.actualizar(x, y);
    },

    /** Aplica el perfil vigente (carga/perfiles.js → calidad): distancias, densidades y texturas. */
    async aplicarPerfil() {
      const p = P(), antes = aplicado;
      aplicado = { ...p };
      ajustarBandas();
      if (antes.densidadArboles !== p.densidadArboles) zonas.invalidar('arboles');
      if (antes.densidadArbolesLejos !== p.densidadArbolesLejos) zonas.invalidar('arbolesLejos');
      if (conSombras !== renderer.shadowMap.enabled) zonas.invalidar('completo');
      zonas.t = 0;
      if (!listo || perdido) return;
      if (antes.texSuelo !== p.texSuelo) terreno.pintar(p.texSuelo);
      if (antes.atlas !== p.atlas) await correr(mats.pintar(p.atlas), null, 4);
    },

    /**
     * Al perder el contexto gráfico (en el mismo instante): se sueltan las celdas, cuya copia en memoria
     * ya no existe, para que Three no intente volver a subirlas.
     */
    alPerderContexto() {
      perdido = true;
      zonas.vaciar();
      mats.alPerderContexto();
    },

    /** Tras recuperar el contexto gráfico: repinta las texturas y reconstruye las celdas. */
    async restaurar() {
      zonas.vaciar();
      terreno.pintar(P().texSuelo);
      await correr(mats.pintar(P().atlas), null, 8);
      perdido = false;
      await zonaLista(ux, uy);
    },

    /** Estado para el contador y las pruebas. */
    estado() {
      const e = zonas.estado();
      e.perfil = calidad.nombre;
      e.listo = listo;
      e.arboles = vegetacion.total;
      e.edificiosFallidos = fallidos.size;
      return e;
    },
  };
}
