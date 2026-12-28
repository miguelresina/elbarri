// Arranque y bucle principal.
import * as THREE from '../vendor/three.module.js';
import { cargarMapa } from './mapa.js';
import { construirMundo } from './mundo.js';
import { iniciarCarga } from './carga/carga.js';
import { elegirPerfil } from './carga/perfiles.js';
import { Jugador, RADIO_PIE } from './jugador.js';
import { aparcarVehiculos } from './vehiculos.js';
import { crearFisica } from './fisica/sistema.js';
import { Vida } from './vida.js';
import { Camara } from './camara.js';
import { Controles } from './controles.js';
import { Hud } from './hud.js';
import { Ambiente, SombrasBlandas } from './ambiente.js';
import { crearNPCs } from './npc.js';
import { engancharGuardado } from './guardado/enganche.js';
import { crearCine } from './cine/cine.js';
import { crearPlanos } from './plano/planos.js';
import { crearMisiones } from './misiones/enganche.js';
import { crearTaller } from './taller.js';
import { crearCombate } from './combate/index.js';

// Para el vigilante del arranque de index.html: todos los módulos de arriba han llegado.
if (window.__arranque) window.__arranque.modulos = true;

const $ = id => document.getElementById(id);

async function arrancar() {
  const mapa = await cargarMapa('data/');
  const parametros = new URLSearchParams(location.search);

  // Mejora gráfica (luz con curva de tono, cielo, bordes suavizados, grano de detalle): ?graficos=0 lo deja como antes.
  const mejoras = parametros.get('graficos') !== '0';
  // Bordes suavizados: se decide al crear el lienzo. Antes solo en pantallas de densidad 1; ahora también en móviles
  // salvo en el perfil bajo (se dibuja a 1-1,5 de densidad y sin suavizado los bordes salen en sierra). ?suave=0|1 manda.
  const perfilPrevisto = elegirPerfil(parametros, 0).nombre;
  const suave = parametros.has('suave') ? parametros.get('suave') !== '0' : (devicePixelRatio || 1) < 2 || (mejoras && perfilPrevisto !== 'bajo');
  const renderer = new THREE.WebGLRenderer({ canvas: $('lienzo'), antialias: suave, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const escena = new THREE.Scene();
  const camara3 = new THREE.PerspectiveCamera(62, 1, 0.6, 2200);
  // Sombras: desactivables con ?sombras=0; apagadas por defecto en móviles modestos.
  const modesto = matchMedia('(pointer: coarse)').matches && ((navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4);
  const sombras = parametros.has('sombras') ? parametros.get('sombras') !== '0' : !modesto;
  const ambiente = new Ambiente(escena, renderer, sombras, mejoras);

  const medir = () => {
    renderer.setSize(innerWidth, innerHeight, false);
    camara3.aspect = innerWidth / innerHeight;
    camara3.updateProjectionMatrix();
  };
  addEventListener('resize', medir);
  medir();

  const mundo = construirMundo(escena, mapa, renderer);
  const jugador = new Jugador(escena, mapa, mundo.material, 32, 36);
  const vehiculos = aparcarVehiculos(escena, mundo.material, mapa);
  const vida = new Vida(escena, mundo.material, mapa);
  const camara = new Camara(camara3, mapa);
  // Vista inicial hacia la Giralda.
  camara.yaw = jugador.rumbo = Math.atan2(127.4 - jugador.y, 3.9 - jugador.x);
  jugador.colocar();
  // Si el modelo no carga, el juego sigue con los muñecos de piezas.
  const npcs = await crearNPCs({ escena, mapa, vida, jugador, rumbo: camara.yaw, parametros })
    .catch(e => (console.error('NPC:', e), null));
  // Carga del mundo por zonas y calidad adaptable: espera a que la zona del jugador esté construida.
  const carga = await iniciarCarga({ renderer, escena, camara3, mundo, ambiente, vida, jugador, parametros });
  const hud = new Hud(mapa);

  let conduce = null, jugando = false, atardecer = false, parado = false, taller = null, juego = null;

  // Qué pide la misión en curso (vehículo y destino): se lee como mucho cada 0,2 s, no en cada fotograma.
  let pideMision = null, tPide = -1e9, deQuien = null;
  const pedidoPorMision = () => {
    const ahora = performance.now(), mis = juego?.misiones;
    if (ahora - tPide > 200 || mis !== deQuien) { tPide = ahora; deQuien = mis; try { pideMision = mis?.estado?.() || null; } catch { pideMision = null; } }
    return pideMision;
  };
  const vehiculoCercano = () => {
    // De los que están a mano (3,2 m del costado), el que el jugador tiene delante: con una bici pegada a un coche
    // se sube a la que se mira, no siempre al coche por ser más grande.
    // Si la misión pide subir a uno concreto (`misiones.estado().vehiculo`, p. ej. «mision:bici»), ese manda: se le
    // alcanza desde algo más lejos (4,5 m) y, mientras esté a menos de 10 m, no se ofrece ningún otro («Sube al
    // utilitario» no te monta en el patinete de al lado). Uno marcado con `sinSubir = true` no se puede coger.
    const pide = pedidoPorMision();
    const pedido = pide?.vehiculo ? vehiculos.find(v => v.id === pide.vehiculo && !v.sinSubir) : null;
    if (pedido) {
      const d = Math.hypot(pedido.x - jugador.x, pedido.y - jugador.y) - pedido.t.radio;
      if (d < 4.5) return pedido;
      if (d < 10) return null;
    }
    let mejor = null, mp = Infinity;
    for (const v of vehiculos) {
      if (v.sinSubir) continue;
      const dx = v.x - jugador.x, dy = v.y - jugador.y, d = Math.hypot(dx, dy) - v.t.radio;
      if (d >= 3.2) continue;
      let p = d + (1 - Math.cos(Math.atan2(dy, dx) - jugador.rumbo)) * 1.5;
      // Sin vehículo pedido por su nombre, vale como pedido el de misión que está en el destino del paso.
      if (pide && pide.vehiculo === undefined && v.id?.startsWith?.('mision:') && pide.destino && Math.hypot(pide.destino.x - v.x, pide.destino.y - v.y) < 3) p -= 100;
      if (p < mp) { mp = p; mejor = v; }
    }
    return mejor;
  };

  const bajar = () => {
    const v = conduce, c = Math.cos(v.rumbo), s = Math.sin(v.rumbo);
    const lado = v.t.radio + RADIO_PIE + 0.4, largo = v.t.medio + v.t.radio + RADIO_PIE + 0.4;
    const opciones = [[-s * lado, c * lado], [s * lado, -c * lado], [-c * largo, -s * largo], [c * largo, s * largo]]
      .map(([dx, dy]) => [v.x + dx, v.y + dy]);
    const sitio = opciones.find(p => mapa.libre(p[0], p[1], RADIO_PIE)) || mapa.puntoLibre(v.x, v.y, RADIO_PIE + 0.3);
    [jugador.x, jugador.y] = sitio;
    jugador.rumbo = v.rumbo;
    jugador.vel = 0;
    v.v = 0;
    conduce = null;
    jugador.grupo.visible = true;
    jugador.figura?.poner(jugador.quieto, 0);
    jugador.colocar();
    controles.modo(false);
  };

  const accion = () => {
    if (!jugando) return;
    if (conduce) return bajar();
    const v = vehiculoCercano();
    if (!v) return;
    window.__gente?.sigilo?.(false);
    conduce = v;
    jugador.grupo.visible = false;
    camara.yaw = v.rumbo;
    camara.reposo = 10;
    controles.modo(true);
  };

  const controles = new Controles((dx, dy) => camara.arrastrar(dx, dy), accion);
  const fisica = crearFisica({ escena, mapa, vehiculos, vida, npcs, controles }); // física de vehículos (js/fisica/)

  $('b-luz').addEventListener('pointerdown', e => {
    e.preventDefault(); e.stopPropagation();
    atardecer = !atardecer;
    ambiente.luz(atardecer);
  });

  const sombrasBlandas = new SombrasBlandas(escena, mapa, 64);

  // El botón sigue en «Cargando…» y desactivado hasta que el guardado ha leído la partida (final de arrancar):
  // así nunca dice «Jugar» sin poder pulsarse.
  const boton = $('b-jugar');
  boton.addEventListener('click', () => {
    $('inicio').hidden = true;
    jugando = true;
    // Pantalla completa y bloqueo horizontal cuando el navegador lo permite.
    if (matchMedia('(pointer: coarse)').matches && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen({ navigationUI: 'hide' })
        .then(() => screen.orientation?.lock?.('landscape')).catch(() => {});
    }
  });

  const verFps = parametros.has('fps');
  let antes = performance.now(), marcos = 0, tFps = 0;

  function paso(dt) {
    if (juego?.cine?.paso(dt)) return;   // cinemática en curso: el mundo se congela
    const vertical = matchMedia('(orientation: portrait) and (pointer: coarse)').matches;
    if (jugando && !vertical) {
      if (conduce) {
        const m = controles.volante;
        const obst = [];
        for (const v of vehiculos) if (v !== conduce && Math.hypot(v.x - conduce.x, v.y - conduce.y) < 12) obst.push({ x: v.x, y: v.y, r: v.t.radio });
        for (const c of vida.coches) if (Math.hypot(c.x - conduce.x, c.y - conduce.y) < 12) obst.push(c);
        conduce.conducir(dt, mapa, m.giro, m.gas, m.freno, obst);
        jugador.x = conduce.x; jugador.y = conduce.y;
      } else {
        const m = controles.pie;
        const c = Math.cos(camara.yaw), s = Math.sin(camara.yaw);
        const obst = [];
        for (const v of vehiculos) if (Math.hypot(v.x - jugador.x, v.y - jugador.y) < 6) for (const p of v.puntos()) obst.push({ x: p[0], y: p[1], r: v.t.radio * 0.85 });
        for (const k of vida.coches) if (Math.hypot(k.x - jugador.x, k.y - jugador.y) < 6) obst.push(k);
        const k = window.__gente?.pasoSigilo?.() ?? 1;   // en sigilo, agachado y despacio (js/gente.js)
        jugador.mover(dt, (c * m.y + s * m.x) * k, (s * m.y - c * m.x) * k, m.correr && k === 1, obst);
      }
      // Ante qué frena el tráfico: el jugador (o lo que conduce), la flota y los agentes y el coche patrulla.
      const frente = conduce ? [conduce, ...vehiculos] : [jugador, ...vehiculos];
      const agentes = window.__policia?.marcas?.(); if (agentes?.length) frente.push(...agentes);
      vida.actualizar(dt, jugador.x, jugador.y, frente);
      if (fisica.actualizar(dt, conduce, jugador) === 'caida') bajar();
    }

    npcs?.actualizar(dt, jugando && !vertical);

    const estado = conduce
      ? { x: conduce.x, y: conduce.y, rumbo: conduce.rumbo, v: conduce.v, vehiculo: conduce, dist: conduce.t.camara, alto: 1.9 }
      : { x: jugador.x, y: jugador.y, rumbo: jugador.rumbo, v: 0, vehiculo: null, dist: 6.5, alto: 1.6 };
    camara.actualizar(dt, estado);
    mundo.actualizar(estado.x, estado.y);
    ambiente.seguir(camara3, estado.x, estado.y, mapa.alturaEn(estado.x, estado.y));
    sombrasBlandas.actualizar(estado.x, estado.y, jugador, conduce, vehiculos, vida, npcs?.lista);
    camara3.updateMatrixWorld();
    hud.actualizar(dt, camara3, estado, vehiculos);
    taller?.actualizar(conduce, estado.x, estado.y);

    window.__armas?.paso(dt);    // armas (js/armas.js): piedras y petardos en vuelo
    juego?.combate?.paso(dt);    // combate (js/combate/): rivales, golpes y vida
    juego?.misiones?.paso(dt);   // misiones (js/misiones/): después de mover, antes de dibujar

    const cerca = !conduce && vehiculoCercano();
    const b = $('b-accion');
    b.hidden = !(conduce || cerca);
    // Al conducir solo hay seis botones: parado sale «Bajar» y en marcha, en su turno, el freno de mano (mandos.js).
    parado = !!conduce && Math.abs(conduce.v) < (parado ? 4 : 2.5);
    document.body.classList.toggle('m-parado', parado);
    const verbo = conduce ? 'Bajar' : 'Subir';
    if (b.dataset.verbo !== verbo) { b.dataset.verbo = verbo; b.querySelector('b').textContent = verbo; }
    // Con el contexto gráfico perdido no se dibuja (Three falla al compilar sombreadores sin contexto); carga.js lo recupera.
    if (!renderer.getContext().isContextLost()) renderer.render(escena, camara3);
  }

  function bucle(ahora) {
    requestAnimationFrame(bucle);
    const dt = Math.min(0.05, Math.max(0, (ahora - antes) / 1000));
    antes = ahora;
    paso(dt);
    if (verFps) {
      marcos++; tFps += dt;
      if (tFps >= 0.5) {
        $('fps').textContent = carga.contador(Math.round(marcos / tFps));
        marcos = tFps = 0;
      }
    }
  }
  requestAnimationFrame(bucle);

  // Acceso para los demás sistemas y para pruebas desde la consola. window.__juego se publica al final, con el
  // guardado ya enganchado y el botón de jugar activo (lo hace engancharGuardado justo antes de «partida:cargada»).
  juego = { escena, camara3, mundo, ambiente, mapa, jugador, vehiculos, vida, camara, controles, renderer, npcs, paso, accion, fisica, hud, get conduce() { return conduce; } };
  try { taller = juego.taller = crearTaller(juego); } catch (e) { console.error('Taller:', e); }
  crearCine(juego, { sombrasBlandas });
  crearPlanos(juego);
  try { crearCombate(juego); } catch (e) { console.error('Combate:', e); }
  await engancharGuardado(juego);
  // Si el guardado no ha podido arrancar, se juega igual (sin guardar).
  if (!/^(Jugar|Continuar)/.test(boton.textContent)) boton.textContent = 'Jugar';
  boton.disabled = false;
  window.__arranque?.listo();
  window.__juego ??= juego;
  // Misiones, con la partida ya cargada. ?misiones=0 no las arranca (pruebas y medidas de los demás sistemas:
  // una partida nueva empieza con la primera misión y su cinemática, y hasta que acaba no se puede andar).
  if (parametros.get('misiones') !== '0') try { crearMisiones(juego); } catch (e) { console.error('Misiones:', e); }
}

arrancar().catch(e => {
  console.error(e);
  $('b-jugar').textContent = 'Error al cargar';
  $('error').textContent = String(e.message || e);
  // Datos que no llegan (mapa, zonas): el vigilante de index.html reintenta y, si no, ofrece «Toca para reintentar».
  window.__arranque?.fallo(e.message || e);
});
