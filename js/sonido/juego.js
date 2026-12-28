// Puente con el juego: escucha los eventos de otros sistemas y, si no existen, deduce lo
// necesario mirando window.__juego. No modifica nada del juego.
import { distritoEn } from '../distritos.js';
import { zonaDe } from './ambientes.js';
import { familia, rpmEstimada } from './motores.js';
import { BANCO } from './banco.js';

const SEG_POR_HORA = 60; // día de 24 minutos

export class Puente {
  constructor(sonido) {
    this.s = sonido;
    this.hora = 10.9;
    this.clima = 'sol';
    this.alarma = 0;
    this.persecucion = false;
    this.ev = {};      // qué eventos han llegado ya (dejan de deducirse)
    this.ultimoChoque = 0; this.enCine = false;
    this.prev = {};
    this.lento = 0; this.tTren = 45; this.tSilbido = 20; this.derrape = 0; this.tChoque = 0;
    this._escuchar();
  }

  _escuchar() {
    const s = this.s, on = (n, f) => addEventListener(n, e => { this.ev[n] = true; f(e.detail || {}); });
    const mio = d => !d.vehiculo || d.vehiculo === window.__juego?.conduce;
    const sitio = d => !mio(d) && { x: d.vehiculo.x, y: d.vehiculo.y };
    // Física de vehículos (js/fisica/eventos.js).
    on('vehiculo:choque', d => {
      const i = d.intensidad ?? 0.5;
      if (i < 0.05 || performance.now() - this.ultimoChoque < 250) return;
      this.ultimoChoque = performance.now();
      s.choque(i, mio(d) ? null : d.x != null ? d : sitio(d));
    });
    on('vehiculo:claxon', d => s.claxon(d.vehiculo?.tipo || d.tipo || this.tipoVeh, sitio(d) || null));
    on('vehiculo:aterrizaje', d => { if (mio(d) && d.intensidad > 0.15) s.choque(d.intensidad * 0.4); });
    on('vehiculo:caida', d => { if (mio(d)) s.choque(0.7); });
    // Eventos que se esperan de sistemas aún sin escribir.
    on('jugador:paso', d => s.paso(d.superficie || 'asfalto', d.correr));
    on('mundo:hora', d => this.ponerHora(d.hora));
    on('mundo:distrito', d => { this.distritoEv = d.distrito || d.nombre; });
    on('mundo:clima', d => { this.clima = d.tipo || 'sol'; });
    on('mundo:tren', () => s.tren());
    on('alarma:cambio', d => this.ponerAlarma(d.nivel));
    on('policia:persecucion', d => { this.persecucion = !!d.activa; });
    on('juego:dinero', () => s.ui('dinero'));
    on('juego:aviso', () => s.ui('aviso'));
    on('mision:cumplida', () => s.mision());
    on('accion:espray', d => s.efecto('espray', d));
    on('accion:bolillos', d => s.efecto('bolillos', d));
    on('accion:petardo', d => s.efecto('petardo.' + Math.floor(Math.random() * 3), d));
    on('accion:traca', d => s.efecto('traca', d));
    on('accion:silbido', d => s.efecto('silbido', d));
    // Cinemáticas (js/cine/cine.js): el archivo de voz lo reproduce cine; aquí se atenúa lo demás.
    const sueltos = new Set();
    const callar = () => { clearTimeout(this.tVoz); s.voces?.detener(); s.voces?.atenuar(false); };
    on('cine:inicio', () => { this.enCine = true; });
    on('cine:linea', callar);
    on('cine:voz', d => {
      if (d.url || d.archivo) return s.voces?.reproducir(d.url || d.archivo);
      callar();
      s.voces?.atenuar(true);
      this.tVoz = setTimeout(() => s.voces?.atenuar(false), ((d.dur || 3) + 0.2) * 1000);
    });
    on('cine:sonido', d => {
      if (d.accion === 'parar' && !d.clave) { sueltos.forEach(v => v.parar(0.3)); return sueltos.clear(); }
      if (d.accion === 'parar') return sueltos.forEach(v => { if (v.nombre === d.clave) v.parar(0.3); });
      if (d.clave === 'campanas') return s.campanadas(3);
      const v = BANCO[d.clave] && s.efecto(d.clave, null, { vol: d.volumen ?? 1, prioridad: 88 });
      if (v) sueltos.add(v);
    });
    on('cine:fin', () => { this.enCine = false; callar(); });
    addEventListener('keydown', e => { if (!e.repeat && this.prev.veh && e.code === 'KeyR') s.siguienteEmisora(); });
    // Toque de interfaz en los botones de la portada y del HUD (no en los de conducir).
    addEventListener('pointerdown', e => { if (e.isTrusted && e.target.closest?.('#b-jugar, #b-luz, #b-accion, #minimapa')) s.ui('toque'); }, true);
  }

  /** Sigue a la partida (js/guardado/): hora, clima, Alarma, dinero, misiones y volúmenes. */
  seguirPartida(partida) {
    this.partida = partida;
    const total = () => Object.values(partida.estado.jugador.dinero).reduce((a, b) => a + b, 0);
    let dinero = total();
    partida.suscribir(({ accion, datos }) => {
      const ahora = total();
      if (accion === 'cargar') this.prev.hora = undefined; // sin campanadas al cargar
      else if (ahora > dinero) this.s.ui('dinero');
      dinero = ahora;
      if (accion === 'mision' && datos.estado === 'completada') this.s.mision();
      if (accion === 'coleccionar') this.s.ui('aviso');
      if (accion === 'ajuste' || accion === 'cargar') this.s.aplicarAjustesPartida();
    });
  }

  get tipoVeh() { return this.prev.veh?.tipo || 'utilitario'; }

  ponerHora(h) { this.hora = ((h % 24) + 24) % 24; this.prev.hora = Math.floor(this.hora); }
  ponerAlarma(n) {
    if (n > this.alarma) this.s.ui('alarma');
    this.alarma = n;
  }

  superficie(j, x, y) {
    if (!this.areas) {
      const de = k => j.mapa.datos.areas.filter(a => k.includes(a.kind)).map(a => {
        const xs = a.pts.map(p => p[0]), ys = a.pts.map(p => p[1]);
        return { pts: a.pts, kind: a.kind, c: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
      });
      this.areas = de(['park', 'garden', 'grass', 'meadow', 'forest', 'wood', 'scrub', 'vineyard', 'farmland', 'orchard', 'greenfield', 'brownfield', 'farmyard', 'cemetery', 'pitch', 'pedestrian', 'parking', 'platform']);
    }
    const casco = Math.hypot(x, y) < 220;
    const via = j.mapa.viaCercana(x, y, null, 8);
    if (via && via.dist < via.s.w / 2 + 0.3) {
      if (['track', 'path'].includes(via.s.kind)) return 'tierra';
      return casco || ['pedestrian', 'living_street', 'footway', 'steps'].includes(via.s.kind) ? 'adoquin' : 'asfalto';
    }
    const a = this.areaEn(x, y)?.kind;
    if (a === 'pedestrian') return 'adoquin';
    if (a === 'parking' || a === 'platform') return 'asfalto';
    if (['park', 'garden', 'grass', 'meadow', 'scrub', 'pitch'].includes(a)) return 'hierba';
    if (a) return 'tierra';
    return casco ? 'adoquin' : 'tierra';
  }
  areaEn(x, y) {
    // De la más pequeña a la más grande (vienen ordenadas al revés).
    for (let i = this.areas.length - 1; i >= 0; i--) {
      const a = this.areas[i];
      if (x < a.c[0] || y < a.c[1] || x > a.c[2] || y > a.c[3]) continue;
      let dentro = false;
      for (let k = 0, m = a.pts.length - 1; k < a.pts.length; m = k++) {
        const p = a.pts[k], q = a.pts[m];
        if ((p[1] > y) !== (q[1] > y) && x < (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]) + p[0]) dentro = !dentro;
      }
      if (dentro) return a;
    }
    return null;
  }

  actualizar(dt) {
    const j = window.__juego, s = this.s;
    const jugando = !!j && document.getElementById('inicio')?.hidden !== false;
    if (!jugando) return false;
    const conduce = j.conduce, jug = j.jugador, p = this.prev;
    const x = conduce ? conduce.x : jug.x, y = conduce ? conduce.y : jug.y;

    if (!s.m.oclusion) {
      s.m.oclusion = (sx, sy, ox, oy) => {
        const d = Math.hypot(ox - sx, oy - sy), n = Math.min(30, Math.floor(d / 4));
        for (let i = 1; i < n; i++) if (j.mapa.edificioEn(sx + (ox - sx) * i / n, sy + (oy - sy) * i / n)) return true;
        return false;
      };
    }

    // Hora, clima y Alarma: los de la partida; sin ella, reloj propio.
    const mundo = this.partida?.estado.mundo;
    if (!this.ev['mundo:hora']) this.hora = mundo ? mundo.hora / 60 : (this.hora + dt / SEG_POR_HORA) % 24;
    if (mundo && !this.ev['mundo:clima'] && mundo.clima !== p.climaPartida) this.clima = p.climaPartida = mundo.clima;
    const campanas = this.partida?.estado.alarma.campanas;
    if (campanas !== undefined && campanas !== p.campanas) { this.ponerAlarma(campanas); p.campanas = campanas; }
    const h = Math.floor(this.hora);
    if (p.hora !== undefined && h !== p.hora && !this.enCine) {
      s.campanadas(h % 12 || 12);
      if (h === 10 || h === 18) s.megafonia();
    }
    p.hora = h;

    // En una cinemática el mundo está congelado: ni motores, ni pasos, ni radio.
    if (this.enCine) {
      s.motores.miVehiculo(null); s.motores.derrapar(0); s.motores.ajenos([]);
      p.obj = conduce; p.veh = null;
      s.musica.actualizar('silencio', false);
      return true;
    }

    // ── Vehículo ──
    let veh = null;
    const fam = conduce && familia(conduce.tipo);
    if (conduce) {
      const t = conduce.t, v = conduce.v, mando = j.controles.volante;
      const gas = conduce.entrada ? conduce.entrada.gas || (conduce.entrada.freno && v < -0.3) : mando.gas || (mando.freno && v < -0.3);
      // La física da las rpm reales y el ralentí/corte de cada tipo; sin ella, se estiman.
      const rpm = t.rpm && t.rpm[1] > t.rpm[0] && Number.isFinite(conduce.rpm)
        ? Math.max(0, Math.min(1, (conduce.rpm - t.rpm[0]) / (t.rpm[1] - t.rpm[0])))
        : rpmEstimada(fam, v, t.max, gas);
      if (fam) veh = { tipo: conduce.tipo, rpm, carga: gas ? 1 : 0.15 };
      if (p.obj !== conduce) s.efecto('puerta');
      else if (dt > 0 && !window.__fisica) { // sin la física: golpe = pérdida brusca de velocidad
        const caida = Math.abs(p.v) - Math.abs(v);
        this.tChoque -= dt;
        if (caida > (t.freno || 15) * dt + 1.2 && this.tChoque <= 0) { this.tChoque = 0.35; s.choque(Math.min(1, caida / 14)); }
      }
      let fuerza = 0;
      if (typeof conduce.derrapa === 'number') fuerza = conduce.derrapa;
      else if (dt > 0 && p.obj === conduce) {
        const giro = Math.atan2(Math.sin(conduce.rumbo - p.rumbo), Math.cos(conduce.rumbo - p.rumbo)) / dt;
        fuerza = Math.max(0, Math.min(1, (Math.abs(giro * v) - 13) / 12), mando.freno && v > 9 ? Math.min(0.8, v / 25) : 0);
      }
      this.derrape += (fuerza - this.derrape) * Math.min(1, dt * 12);
      this.derrapeTierra = conduce.sup ? !['asfalto', 'adoquin'].includes(conduce.sup) : conduce.fuera;
      p.v = v; p.rumbo = conduce.rumbo;
    } else {
      if (p.obj) s.efecto('puerta');
      this.derrape = 0;
      // ── Pasos: uno cada media zancada de la animación ──
      if (!this.ev['jugador:paso']) {
        const n = Math.floor(jug.fase / Math.PI);
        if (p.paso !== undefined && n !== p.paso && jug.vel > 0.6) s.paso(this.superficie(j, x, y), jug.vel > 4);
        p.paso = n;
      }
    }
    p.obj = conduce; p.veh = veh || (conduce && { tipo: conduce.tipo });
    s.motores.miVehiculo(veh, dt);
    s.motores.derrapar(conduce ? this.derrape : 0, this.derrapeTierra);

    // ── Lo que no hace falta mirar en cada fotograma ──
    if ((this.lento -= dt) > 0) return true;
    this.lento = 0.1;
    s.m.actualizar({ x, y, yaw: j.camara.yaw });
    s.motores.ajenos(j.vida.coches.map((c, i) => ({ clave: i, x: c.x, y: c.y, v: c.vel, tipo: c.tipo || 'utilitario' })));

    const distrito = this.distritoEv || distritoEn(x, y, j.mapa.contexto(x, y));
    this.superficie(j, x, y);
    const a = this.areaEn(x, y)?.kind;
    s.ambientes.actualizar(0.1, { zona: s.zonaForzada || zonaDe(distrito, a === 'forest' || a === 'wood'), hora: this.hora, clima: this.clima });

    const capa = this.persecucion || this.alarma >= 3 ? 'persecucion' : this.alarma >= 1 ? 'tension' : 'calma';
    s.musica.actualizar(capa, !!conduce);

    // Sirena: desde 2 campanas, rondando al jugador.
    const hay = this.alarma >= 2 || this.persecucion;
    if (hay) {
      this.angSirena = (this.angSirena || 0) + 0.025;
      const r = 90 - Math.min(5, this.alarma) * 12, pos = { x: x + Math.cos(this.angSirena) * r, y: y + Math.sin(this.angSirena) * r };
      if (!this.sirena?.viva) this.sirena = s.m.tocar('sirena', { prioridad: 70, pos, rango: 250, vol: 0.9 });
      this.sirena?.mover(pos.x, pos.y);
    } else if (this.sirena) { this.sirena.parar(1); this.sirena = null; }

    if ((this.tTren -= 0.1) <= 0) { this.tTren = 150 + Math.random() * 150; s.tren(); }
    if ((this.tSilbido -= 0.1) <= 0) {
      this.tSilbido = 25 + Math.random() * 40;
      if (Math.hypot(x + 328, y - 364) < 150) s.efecto('silbido', { x: -328 + Math.random() * 30, y: 364 + Math.random() * 30 });
    }
    return true;
  }
}
