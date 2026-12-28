// Dinámica arcade de un vehículo y choques. Sin Three.js: solo números, a paso fijo.
import { SUPERFICIES } from './superficies.js';
import { eventos } from './eventos.js';

export const PASO = 1 / 60;
const G = 9.8;
const lim = (v, a, b) => v < a ? a : v > b ? b : v;
const envolver = a => Math.atan2(Math.sin(a), Math.cos(a));

/** Ayudas configurables, comunes a todo vehículo conducido por el jugador. */
export const AYUDAS = { frenada: true, estabilidad: true };
export const SIN_ENTRADA = { giro: 0, gas: false, freno: false, mano: false };

/** Desplazamientos (sobre el eje) de los círculos de colisión. */
export function circulos(t) {
  const fin = Math.max(0, t.largo / 2 - t.radio * 0.75);
  const n = Math.max(2, Math.ceil(fin * 2 / (t.radio * 1.2)) + 1);
  return Array.from({ length: n }, (_, i) => fin - i * 2 * fin / (n - 1));
}

export function iniciarEstado(veh) {
  const t = veh.t;
  veh.s = { x: veh.x, y: veh.y, th: veh.rumbo, psi: veh.rumbo };
  veh.ant = { ...veh.s };
  veh.vx = 0; veh.vy = 0; veh.w = 0;
  veh.offs = circulos(t);
  veh.z = null; veh.vz = 0; veh.aire = false;
  veh.cab = 0; veh.ala = 0; veh.dcab = 0; veh.vcab = 0; veh.dala = 0; veh.vala = 0;
  veh.sup = 'asfalto'; veh.derrapa = 0; veh.rpm = 0; veh.marcha = 1;
  veh.dano = 0; veh.golpes = 0; veh.caido = 0; veh.contacto = 0;
  veh.wpsi = 0;   // giro del remolque sobre el enganche tras un golpe (rad/s)
}

export const velocidad = veh => veh.vx * Math.cos(veh.s.th) + veh.vy * Math.sin(veh.s.th);

/** ¿Hace falta simularlo? */
export const activo = veh => !!veh.entrada || veh.aire || Math.abs(veh.vx) + Math.abs(veh.vy) + Math.abs(veh.w) + Math.abs(veh.wpsi || 0) > 0.03;

/** Masa de un coche del tráfico de la carretera cuando un golpe lo saca de su carril. */
const MASA_TRAFICO = 950;

/** Un paso de h segundos. `ent` = {giro -1..1 (izquierda +), gas, freno, mano}. */
export function avanzar(veh, h, ent, mapa, supEn) {
  const t = veh.t, s = veh.s;
  veh.ant.x = s.x; veh.ant.y = s.y; veh.ant.th = s.th; veh.ant.psi = s.psi;
  const conducido = !!veh.entrada;
  if (veh.caido || veh.dano > 2) ent = SIN_ENTRADA;
  veh.sup = supEn(s.x, s.y);
  const sup = SUPERFICIES[veh.sup];
  veh.fuera = veh.sup === 'campo' || veh.sup === 'vina';

  let c = Math.cos(s.th), sn = Math.sin(s.th);
  let u = veh.vx * c + veh.vy * sn;          // hacia delante
  let lat = -veh.vx * sn + veh.vy * c;       // hacia la izquierda
  const u0 = u;

  const agarre = sup.agarre + (1 - sup.agarre) * t.todo * 0.7;
  const tope = t.max * (1 - (1 - sup.vel) * (1 - t.todo)) * [1, 0.85, 0.55][Math.min(2, veh.dano)];
  const motor = t.acel * [1, 0.85, 0.6][Math.min(2, veh.dano)];

  // Cuesta.
  const d = Math.max(0.8, t.batalla / 2);
  const pendiente = (mapa.alturaEn(s.x + c * d, s.y + sn * d) - mapa.alturaEn(s.x - c * d, s.y - sn * d)) / (2 * d);

  let { gas, freno } = ent;
  const giro = lim(ent.giro, -1, 1);
  // Frenada asistida: si el volante pide una curva que el agarre no da, se levanta el pie o se frena.
  let frenaSola = 0;
  if (conducido && veh.humano && AYUDAS.frenada && !ent.mano && Math.abs(giro) > 0.3 && u > 6) {
    const radio = t.batalla / Math.tan(t.angulo * Math.abs(giro) / (1 + (u / t.vRef) ** 2));
    const segura = Math.sqrt(t.lateral * agarre * G * radio) * 1.05;
    if (u > segura) { gas = false; frenaSola = Math.min(t.freno * 0.45, (u - segura) * 2.5); }
  }

  let a = 0, empuje = 0, sentido = 0;   // empuje: lo que da el motor en este paso; sentido: +1 adelante, -1 atrás
  if (!veh.aire) {
    if (gas) {
      if (u < -0.3) a += t.freno * agarre;
      else { a += empuje = Math.min(motor * lim(1 - (Math.max(0, u) / tope) ** 3, 0, 1), agarre * G); sentido = 1; }
    }
    if (freno) {
      if (u > 0.3) a -= t.freno * agarre;
      // Marcha atrás: la avería no le quita fuerza (con el 60 % no subía de espaldas una calle del casco al 16 %
      // y el coche se quedaba clavado contra la fachada); sigue limitada por la punta t.atras.
      else if (!gas && u > -t.atras) { a -= empuje = Math.max(motor, t.acel) * 0.7; sentido = -1; }
    }
    if (frenaSola) a -= frenaSola;
    if (ent.mano && Math.abs(u) > 0.2) a -= Math.sign(u) * 4.5 * agarre;
    a -= G * pendiente * t.pend;
    // Rozamientos: rodadura, terreno, aire y motor suelto.
    // Terreno blando: frena, pero a paso de persona nunca tanto que el motor no pueda con él. Sin este tope, la grúa
    // y el camión (2,2 y 2,4 m/s²) no se movían ni un metro en una viña y quien entraba con ellos no podía salir.
    let terreno = sup.rod * (1 - t.todo);
    if (empuje > 0 && Math.abs(u) < 3) terreno = Math.min(terreno, Math.max(0, empuje - t.rodadura - 0.7));
    // Primera corta: a paso de persona, un vehículo con motor siempre puede con una cuesta de calle (hasta el 25 %),
    // sano o averiado, de morro o de espaldas. Sin esto el camión y la grúa (2,4 y 2,2 m/s²) no arrancaban parados en
    // una calle del 18 %, y averiados tampoco de morro (28-12-2026, pruebas/t/28-marcha-atras-averia.mjs).
    if (sentido && Math.abs(u) < 3 && t.motor !== 'ninguno') {
      const cuesta = Math.min(G * 0.25, Math.max(0, sentido * G * pendiente * t.pend));
      const falta = cuesta + t.rodadura + terreno + 0.9 - empuje;
      if (falta > 0) a += sentido * falta;
    }
    let roce = t.rodadura + terreno + 0.004 * u * u * (t.dos ? 0.5 : 0.3);
    if (!gas && !freno) roce += 1.2;
    if (veh.caido) roce = 9;
    if (u > tope) roce += Math.min(12, (u - tope) * 2.5);
    if (u < -t.atras) roce += 8;
    const antes = u + a * h;
    u = Math.abs(antes) <= roce * h ? 0 : antes - Math.sign(antes) * roce * h;
    // Parado y sin pisar nada, el freno de estacionamiento lo sujeta.
    if (!gas && !freno && Math.abs(u) < 0.5 && (!conducido || Math.abs(pendiente * t.pend) < 0.25)) u = 0;

    // Guiñada: modelo de bicicleta, limitado por el agarre.
    const angulo = giro * t.angulo / (1 + (u / t.vRef) ** 2);
    let w = u * Math.tan(angulo) / t.batalla;
    const margen = conducido && veh.humano && AYUDAS.estabilidad ? 0.98 : 1.18;
    const wMax = t.lateral * agarre * G * margen / Math.max(2, Math.abs(u));
    w = lim(w, -wMax, wMax);
    // Freno de mano: la zaga se va, pero el giro se agota al cruzarse para no hacer trompos.
    if (ent.mano && Math.abs(u) > 4) w = lim(w * 1.8, -wMax * 2, wMax * 2) * Math.max(0.1, 1 - Math.atan2(Math.abs(lat), Math.abs(u)) / 0.9);
    veh.w += (w - veh.w) * (1 - Math.exp(-t.resp * h));
    if (Math.abs(u) < 0.05 && Math.abs(lat) < 0.05) veh.w *= 0.6;

    // Agarre lateral: lo que no puede sujetar se queda como derrape.
    const trasero = ent.mano ? t.mano : 1;
    // Rozando un muro o un poste las ruedas ceden de lado: así resbala a lo largo en vez de quedarse clavado.
    const roza = veh.contacto > 0 ? 0.3 : 1;
    if (veh.contacto > 0) veh.contacto -= h;
    const dmax = t.lateral * agarre * G * trasero * roza * (veh.caido ? 0.6 : 1) * h;
    const quita = lim(lat, -dmax, dmax);
    // Al recuperar agarre tras un derrape, parte de la velocidad cruzada vuelve hacia delante.
    if (!ent.mano && Math.abs(lat) > 2) u += Math.sign(u || 1) * Math.abs(quita) * 0.4;
    lat -= quita;
    lat *= Math.exp(-(ent.mano || roza < 1 ? 0.4 : conducido && veh.humano && AYUDAS.estabilidad ? 3 : 1.2) * h);
    // En curva se conserva parte del impulso (arcade).
    if (!ent.mano && u > 3 && gas) u += Math.min(Math.abs(quita) * 0.08, motor * h);
  } else veh.w *= Math.exp(-0.5 * h);

  veh.vx = u * c - lat * sn;
  veh.vy = u * sn + lat * c;
  s.th = envolver(s.th + veh.w * h);
  s.x += veh.vx * h;
  s.y += veh.vy * h;

  // Derrape.
  const desliza = veh.aire ? 0 : Math.abs(-veh.vx * Math.sin(s.th) + veh.vy * Math.cos(s.th));
  const fuerte = Math.max(0, desliza - 1.2) / 5 + (freno && u0 > 8 || ent.mano && Math.abs(u) > 4 ? 0.25 : 0);
  const nuevo = lim(fuerte, 0, 1);
  if ((nuevo > 0.1) !== (veh.derrapa > 0.1))
    eventos.emitir('vehiculo:derrape', { vehiculo: veh, activo: nuevo > 0.1, intensidad: nuevo, superficie: veh.sup });
  veh.derrapa = nuevo;

  if (t.remolque) moverRemolque(veh, h, ent, u);
  paredes(veh, mapa, h);

  u = velocidad(veh);
  // Régimen de motor, para el sonido.
  const [r0, r1] = t.rpm, fr = Math.min(1, Math.abs(u) / t.max);
  const tramo = Math.min(t.marchas - 1, Math.floor(fr * t.marchas));
  veh.marcha = u < -0.3 ? -1 : tramo + 1;
  const enTramo = t.marchas > 1 ? fr * t.marchas - tramo : fr;
  const meta = conducido ? r0 + (r1 - r0) * Math.min(1, (tramo ? 0.3 : 0) + enTramo * (tramo ? 0.7 : 1) + (ent.gas ? 0.08 : 0)) : 0;
  veh.rpm += (meta - veh.rpm) * Math.min(1, h * 9);

  suspension(veh, h, mapa, sup, (u - u0) / h, u);
}

/** Orientación del remolque (cinemática de enganche) y corrección de la tijera marcha atrás. */
function moverRemolque(veh, h, ent, u) {
  const s = veh.s, r = veh.t.remolque;
  let g = envolver(s.th - s.psi);
  if (u < -0.05 && veh.entrada && veh.humano && AYUDAS.estabilidad) {
    // Ayuda de maniobra: el volante marca hacia dónde va el remolque y el tractor contravolantea solo.
    // Mismo sentido que un vehículo sin remolque: volante a la izquierda, la zaga del conjunto va a la izquierda del conductor.
    const meta = lim(ent.giro, -1, 1) * 0.55;
    const w = (2.2 * (meta - g) + u / r.lanza * Math.sin(g)) / (1 + r.enganche / r.lanza * Math.cos(g));
    const wMax = Math.abs(u) * Math.tan(veh.t.angulo) / veh.t.batalla;
    const nueva = lim(w, -wMax, wMax);
    s.th = envolver(s.th + (nueva - veh.w) * h);
    veh.w = nueva;
    // La velocidad sigue al morro.
    veh.vx = u * Math.cos(s.th); veh.vy = u * Math.sin(s.th);
    g = envolver(s.th - s.psi);
  }
  const dpsi = (u * Math.sin(g) - r.enganche * veh.w * Math.cos(g)) / r.lanza;
  // Un golpe de lado deja al remolque girando sobre el enganche; el roce de sus ruedas lo para enseguida.
  if (veh.wpsi) { veh.wpsi *= Math.exp(-3.5 * h); if (Math.abs(veh.wpsi) < 0.04) veh.wpsi = 0; }   // por debajo de eso deja de simularse (ver `activo`)
  s.psi = envolver(s.psi + (dpsi + veh.wpsi) * h);
  g = envolver(s.th - s.psi);
  if (Math.abs(g) > 1.35) s.psi = envolver(s.th - Math.sign(g) * 1.35);
}

/** Puntos de colisión del remolque: [x, y, distancia al enganche]. */
export function puntosRemolque(veh) {
  const s = veh.s, r = veh.t.remolque;
  const hx = s.x - Math.cos(s.th) * r.enganche, hy = s.y - Math.sin(s.th) * r.enganche;
  return [r.lanza - 1.1, r.lanza, r.lanza + 1.1].map(l => [hx - Math.cos(s.psi) * l, hy - Math.sin(s.psi) * l, l]);
}

/** Anota un golpe: daño, caída y evento. dv = velocidad de impacto en m/s. */
export function golpe(veh, dv, contra, x, y, nx, ny) {
  const t = veh.t;
  if (dv < 0.8) return;
  if (veh.enfriar > 0 && dv <= veh.ultimoDv) return;
  veh.enfriar = 0.35; veh.ultimoDv = dv;
  eventos.emitir('vehiculo:choque', { vehiculo: veh, intensidad: lim(dv / 18, 0, 1), dv, contra, x, y });
  if (dv > t.dureza) {
    veh.golpes += (dv - t.dureza) * (contra === 'peaton' ? 0 : 1);
    const estado = veh.golpes > 30 ? 2 : veh.golpes > 6 ? 1 : 0;
    const c = Math.cos(veh.s.th), sn = Math.sin(veh.s.th);
    if (estado > veh.dano) {
      veh.dano = estado;
      eventos.emitir('vehiculo:dano', { vehiculo: veh, estado });
    }
    // Lado golpeado en coordenadas locales (normal apunta hacia fuera del obstáculo).
    veh.abolladura = [-(nx * c + ny * sn), -(-nx * sn + ny * c)];
  }
  if (t.dos && veh.entrada && !veh.caido && dv > t.caida) {
    veh.caido = -nx * -Math.sin(veh.s.th) + -ny * Math.cos(veh.s.th) > 0 ? -1 : 1;
    eventos.emitir('vehiculo:caida', { vehiculo: veh, dv });
  }
}

/** Saca el vehículo de edificios y mobiliario: quita la velocidad contra la pared y deja resbalar. */
export function paredes(veh, mapa, h) {
  const s = veh.s, t = veh.t;
  if (veh.enfriar > 0) veh.enfriar -= h;
  let tocando = false;
  for (let vuelta = 0; vuelta < 2; vuelta++) {
    for (const off of veh.offs) {
      const c = Math.cos(s.th), sn = Math.sin(s.th);
      const px = s.x + c * off, py = s.y + sn * off;
      const r = mapa.expulsar(px, py, t.radio);
      if (!r.toca) continue;
      const cx = r.x - px, cy = r.y - py, l = Math.hypot(cx, cy);
      if (l < 1e-5) continue;
      tocando = true;
      const nx = cx / l, ny = cy / l;
      // Parte de la corrección se convierte en giro: el morro se aparta y el coche no se queda clavado.
      const lado = -cx * sn + cy * c;
      s.x += cx; s.y += cy;
      if (Math.abs(off) > 0.3) {
        const dth = lim(lado / off * 0.35, -0.05, 0.05);
        s.th = envolver(s.th + dth);
      }
      const vn = veh.vx * nx + veh.vy * ny;
      if (vn < 0) {
        const antes = Math.hypot(veh.vx, veh.vy);
        veh.vx -= vn * nx * 1.15; veh.vy -= vn * ny * 1.15;
        const roce = 1 - Math.min(0.25, -vn / (antes + 1) * 0.2);
        veh.vx *= roce; veh.vy *= roce;
        // El golpe fuera del centro hace girar: el morro se aparta del obstáculo.
        veh.w = lim(veh.w * 0.6 + off * -vn * (c * ny - sn * nx) / (t.largo * t.largo * 0.2 + 0.5), -2.5, 2.5);
        if (-vn > 0.8) {
          const muro = mapa.edificioEn(r.x - nx * (t.radio + 0.4), r.y - ny * (t.radio + 0.4));
          golpe(veh, -vn, muro ? 'muro' : 'mobiliario', r.x - nx * t.radio, r.y - ny * t.radio, nx, ny);
        }
      }
    }
  }
  if (t.remolque) paredesRemolque(veh, mapa);
  if (tocando) { veh.vx *= 1 - 0.25 * h; veh.vy *= 1 - 0.25 * h; veh.contacto = 0.25; }
  // Red de seguridad: ningún punto del eje puede acabar dentro de un edificio.
  const c = Math.cos(s.th), sn = Math.sin(s.th);
  if (veh.offs.some(o => mapa.edificioEn(s.x + c * o, s.y + sn * o)) || mapa.edificioEn(s.x, s.y)) {
    s.x = veh.ant.x; s.y = veh.ant.y; s.th = veh.ant.th; s.psi = veh.ant.psi;
    veh.vx *= -0.15; veh.vy *= -0.15; veh.w = 0;
  }
}

function paredesRemolque(veh, mapa) {
  const s = veh.s, r = veh.t.remolque;
  for (let i = 0; i < 3; i++) {
    const [px, py, l] = puntosRemolque(veh)[i];
    const e = mapa.expulsar(px, py, r.radio);
    if (!e.toca) continue;
    const cx = e.x - px, cy = e.y - py;
    // Gira sobre el enganche y, lo que no se arregle girando, arrastra al tractor.
    const lado = cx * Math.sin(s.psi) - cy * Math.cos(s.psi);
    s.psi = envolver(s.psi + lim(lado / l, -0.06, 0.06));
    const [qx, qy] = puntosRemolque(veh)[i];
    const e2 = mapa.expulsar(qx, qy, r.radio);
    if (e2.toca) {
      const dx = e2.x - qx, dy = e2.y - qy, d = Math.hypot(dx, dy);
      if (d < 1e-5) continue;
      s.x += dx; s.y += dy;
      const vn = (veh.vx * dx + veh.vy * dy) / d;
      if (vn < 0) {
        veh.vx -= vn * dx / d; veh.vy -= vn * dy / d;
        golpe(veh, -vn, 'muro', qx, qy, dx / d, dy / d);
      }
    }
  }
}

/** Altura, saltos y balanceo de la carrocería sobre el relieve. */
export function suspension(veh, h, mapa, sup, ax, u) {
  const t = veh.t, s = veh.s;
  const c = Math.cos(s.th), sn = Math.sin(s.th), d = t.medio + 0.3, a = t.radio * 0.8;
  const f = mapa.alturaEn(s.x + c * d, s.y + sn * d), k = mapa.alturaEn(s.x - c * d, s.y - sn * d);
  const i = mapa.alturaEn(s.x - sn * a, s.y + c * a), r = mapa.alturaEn(s.x + sn * a, s.y - c * a);
  const suelo = Math.max((f + k + i + r) / 4, mapa.alturaEn(s.x, s.y));
  if (veh.z === null) { veh.z = veh.zAnt = suelo; veh.sueloAnt = suelo; veh.vz = 0; }
  veh.zAnt = veh.z;
  const libre = veh.vz - G * h;
  if (veh.z + libre * h > suelo + 0.015 && Math.abs(u) > 6) {
    if (!veh.aire) { veh.aire = true; eventos.emitir('vehiculo:salto', { vehiculo: veh }); }
    veh.vz = libre; veh.z += libre * h;
    veh.cab -= 0.25 * h;
  } else {
    if (veh.aire) {
      const caida = Math.max(0, -veh.vz + (suelo - veh.sueloAnt) / h);
      veh.aire = false;
      veh.vcab -= caida * 0.12;
      eventos.emitir('vehiculo:aterrizaje', { vehiculo: veh, intensidad: lim(caida / 6, 0, 1) });
    }
    // Saltos pequeños: la rampa da como mucho unos 4 m/s hacia arriba (0,8 m de altura).
    veh.vz = lim((suelo - veh.sueloAnt) / h * 0.7, -8, 4);
    veh.z = suelo;
    const cab = Math.atan2(f - k, d * 2), ala = Math.atan2(i - r, a * 2);
    const q = Math.min(1, h * 14);
    veh.cab += (cab - veh.cab) * q;
    veh.ala += (ala - veh.ala) * q;
  }
  veh.sueloAnt = suelo;
  // Muelle amortiguado para cabeceo (acelerar/frenar) y balanceo (curvas); en dos ruedas, inclinación.
  const metaCab = lim(ax * 0.006 * t.cabeceo, -0.09, 0.07);
  let metaAla = t.dos ? -Math.atan(u * veh.w / G) * 0.8 : lim(u * veh.w * 0.008 * t.cabeceo, -0.11, 0.11);
  if (t.dos) metaAla = lim(metaAla, -0.5, 0.5);
  if (veh.caido) metaAla = veh.caido * 1.35;
  veh.vcab += ((metaCab - veh.dcab) * 90 - veh.vcab * 11) * h;
  veh.dcab += veh.vcab * h;
  veh.vala += ((metaAla - veh.dala) * (t.dos ? 120 : 70) - veh.vala * (t.dos ? 18 : 9)) * h;
  veh.dala += veh.vala * h;
  // Traqueteo según el firme (determinista: depende de la posición).
  veh.vibra = sup.vibra * Math.min(1, Math.abs(u) / 8) * Math.sin(s.x * 7.3) * Math.sin(s.y * 6.1);
}

/** Círculos de colisión de un vehículo de la flota (el cuarto dato marca los del remolque) o de un coche del tráfico. */
function cuerpos(v) {
  if (!v.t) { const c = Math.cos(v.rumbo) * 1.1, s = Math.sin(v.rumbo) * 1.1; return [[v.x + c, v.y + s, 0.95], [v.x - c, v.y - s, 0.95]]; }
  const c = Math.cos(v.s.th), s = Math.sin(v.s.th);
  const l = v.offs.map(o => [v.s.x + c * o, v.s.y + s * o, v.t.radio]);
  if (v.t.remolque) for (const p of puntosRemolque(v)) l.push([p[0], p[1], v.t.remolque.radio, p[2]]);
  return l;
}

/**
 * Inversa de la masa que opone un cuerpo en el punto p y la dirección (nx, ny).
 * Un remolque golpeado de lado gira sobre el enganche y solo pesa él; a lo largo arrastra a todo el conjunto.
 * Un coche del tráfico pesa lo que un utilitario si el golpe es serio o ya está suelto; si no, aguanta en su carril.
 */
function inversa(v, p, nx, ny, serio) {
  if (!v.t) return v.suelto || serio ? 1 / MASA_TRAFICO : 0;
  if (p[3] === undefined) return 1 / v.t.masa;
  const r = v.t.remolque, a = nx * Math.cos(v.s.psi) + ny * Math.sin(v.s.psi);
  return a * a / v.t.masa + (1 - a * a) / (r.masa || v.t.masa);
}

/** Desplaza el cuerpo (dx, dy) en el punto p: el remolque gira lo que sea de lado y solo lo que va a lo largo mueve el conjunto. */
function desplazar(v, p, dx, dy) {
  if (!v.t) { v.x += dx; v.y += dy; return; }
  if (p[3] === undefined) { v.s.x += dx; v.s.y += dy; return; }
  const ax = Math.cos(v.s.psi), ay = Math.sin(v.s.psi), a = dx * ax + dy * ay, lado = -dx * ay + dy * ax;
  v.s.x += ax * a; v.s.y += ay * a;
  v.s.psi = envolver(v.s.psi - lado / p[3]);
}

/** Aplica el impulso j (kg·m/s) en la dirección (nx, ny) sobre el punto p del cuerpo. */
function impulsar(v, p, nx, ny, j) {
  if (!v.t) {
    const s = v.suelto;
    s.vx += nx * j / MASA_TRAFICO; s.vy += ny * j / MASA_TRAFICO;
    // Un golpe fuera del centro lo hace girar.
    s.w += lim(((p[0] - v.x) * ny - (p[1] - v.y) * nx) * j / MASA_TRAFICO / 2.6, -3, 3);
    return;
  }
  if (p[3] === undefined) {
    v.vx += nx * j / v.t.masa; v.vy += ny * j / v.t.masa;
    v.w += lim(((p[0] - v.s.x) * ny - (p[1] - v.s.y) * nx) / (v.t.batalla * v.t.batalla) * j / v.t.masa * 0.5, -1.5, 1.5);
    return;
  }
  const r = v.t.remolque, ax = Math.cos(v.s.psi), ay = Math.sin(v.s.psi), a = nx * ax + ny * ay, lado = -nx * ay + ny * ax;
  v.vx += ax * a * j / v.t.masa; v.vy += ay * a * j / v.t.masa;
  v.wpsi = lim((v.wpsi || 0) - lado * j / (r.masa || v.t.masa) / p[3], -2.5, 2.5);
}

/** Daño de un coche del tráfico (misma escala que la flota): lo anota y avisa a quien lo dibuja con `danoNuevo`. */
function golpeTrafico(c, dv, nx, ny) {
  if (dv < 4) return;
  c.golpes = (c.golpes || 0) + dv - 4;
  // Abollado desde un golpe de unos 25 km/h (antes hacían falta más de 35 y un alcance a 56 km/h podía no marcarlo).
  const estado = c.golpes > 30 ? 2 : c.golpes > 3 ? 1 : 0;
  const co = Math.cos(c.rumbo), sn = Math.sin(c.rumbo);
  c.abolladura = [-(nx * co + ny * sn), -(-nx * sn + ny * co)];
  if (estado > (c.dano || 0)) { c.dano = estado; c.danoNuevo = true; }
}

/**
 * Choque entre dos conjuntos de círculos; reparte empuje e impulso según la masa. b puede ser un coche de tráfico:
 * con un golpe serio (más de 1,5 m/s) deja su carril y pasa a resbalar por su cuenta (`suelto`, lo lleva vida.js).
 */
export function entreVehiculos(a, b) {
  const alcance = a.t.largo / 2 + (a.t.remolque ? 6 : 0) + (b.t ? b.t.largo / 2 + (b.t.remolque ? 6 : 0) : 3);
  if (Math.hypot(a.s.x - (b.s ? b.s.x : b.x), a.s.y - (b.s ? b.s.y : b.y)) > alcance + 1) return false;
  let peor = null, md = 0;
  const cb = cuerpos(b);
  for (const p of cuerpos(a))
    for (const q of cb) {
      const d = Math.hypot(p[0] - q[0], p[1] - q[1]), solape = p[2] + q[2] - d;
      if (solape > md && d > 1e-3) { md = solape; peor = { nx: (p[0] - q[0]) / d, ny: (p[1] - q[1]) / d, x: (p[0] + q[0]) / 2, y: (p[1] + q[1]) / 2, p, q }; }
    }
  if (!peor) return false;
  const { nx, ny, x, y, p, q } = peor;
  // Velocidad de cada uno en la dirección del choque (la del tráfico, la de su carril o la que lleve suelto).
  const va = a.vx * nx + a.vy * ny;
  const vb = b.t ? b.vx * nx + b.vy * ny
    : b.suelto ? b.suelto.vx * nx + b.suelto.vy * ny
      : (Math.cos(b.rumbo) * nx + Math.sin(b.rumbo) * ny) * (b.vel || 0);
  const vn = va - vb;
  if (!b.t && !b.suelto && vn < -1.5) {
    b.suelto = { vx: Math.cos(b.rumbo) * (b.vel || 0), vy: Math.sin(b.rumbo) * (b.vel || 0), w: 0, t: 0 };
    b.vel = 0;
  }
  const ia = inversa(a, p, nx, ny), ib = inversa(b, q, -nx, -ny), suma = ia + ib;
  desplazar(a, p, nx * md * ia / suma, ny * md * ia / suma);
  if (ib) desplazar(b, q, -nx * md * ib / suma, -ny * md * ib / suma);
  if (vn < 0) {
    const j = -1.25 * vn / suma;
    impulsar(a, p, nx, ny, j);
    if (b.t || b.suelto) impulsar(b, q, -nx, -ny, j);
    else b.vel = 0;
    // Cada uno nota el golpe según lo que cambia su velocidad.
    golpe(a, -vn * 1.25 * ia / suma, 'vehiculo', x, y, nx, ny);
    if (b.t) golpe(b, -vn * 1.25 * ib / suma, 'vehiculo', x, y, -nx, -ny);
    else if (b.suelto) golpeTrafico(b, -vn * 1.25 * ib / suma, -nx, -ny);
  }
  return true;
}
