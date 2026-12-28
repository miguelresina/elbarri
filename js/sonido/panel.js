// Panel de pruebas: ?sonido=panel
import { NOMBRES_ZONA } from './ambientes.js';
import { EMISORAS } from './composicion.js';
import { PASOS, MOTORES } from './sintesis.js';

export function crearPanel(sonido) {
  const raiz = document.body.appendChild(document.createElement('div'));
  raiz.style.cssText = 'position:fixed;left:8px;top:150px;bottom:8px;width:330px;overflow:auto;z-index:15;background:#15171fee;border-radius:10px;padding:8px;font:11px system-ui;touch-action:pan-y';
  for (const ev of ['touchmove', 'pointerdown']) raiz.addEventListener(ev, e => e.stopPropagation());
  const cuenta = raiz.appendChild(document.createElement('div'));
  cuenta.style.cssText = 'font:12px monospace;margin-bottom:6px;position:sticky;top:-8px;background:#15171f;padding:4px 0';
  const grupo = (titulo, botones) => {
    const d = raiz.appendChild(document.createElement('div'));
    d.style.marginBottom = '7px';
    d.appendChild(document.createElement('b')).textContent = titulo;
    d.appendChild(document.createElement('br'));
    for (const [texto, fn] of botones) {
      const b = d.appendChild(document.createElement('button'));
      b.textContent = texto;
      b.style.cssText = 'margin:2px;padding:4px 7px;font-size:11px';
      b.addEventListener('click', () => { sonido.desbloquear(); fn(); });
    }
  };
  let prueba = null;
  const motor = tipo => {
    prueba?.parar(0.1);
    if (!tipo) return (prueba = null);
    const v = prueba = sonido.m.tocar('motor.' + tipo, { prioridad: 90, vol: 0.6, ritmo: 0.7 });
    if (!v) return;
    v.fuente.playbackRate.setValueAtTime(0.7, sonido.m.ctx.currentTime);
    v.fuente.playbackRate.linearRampToValueAtTime(2.1, sonido.m.ctx.currentTime + 2.5);
    v.fuente.playbackRate.linearRampToValueAtTime(0.8, sonido.m.ctx.currentTime + 4);
    setTimeout(() => v.parar(0.3), 4500);
  };
  grupo('Motores', Object.keys(MOTORES).map(t => [t, () => motor(t)]));
  grupo('Claxon', Object.keys(MOTORES).map(t => [t, () => sonido.claxon(t)]));
  grupo('Choque y derrape', [
    ['roce', () => sonido.choque(0.1)], ['golpe', () => sonido.choque(0.5)], ['hostión', () => sonido.choque(1)],
    ...['asfalto', 'tierra'].map(s => ['derrape ' + s, () => { const v = sonido.m.tocar('derrape.' + s, { vol: 0.8 }); setTimeout(() => v?.parar(0.2), 1200); }]),
  ]);
  grupo('Pasos', Object.keys(PASOS).map(s => [s, () => [0, 1, 2, 3].forEach(i => setTimeout(() => sonido.paso(s), i * 380))]));
  grupo('Acciones', [...['espray', 'bolillos', 'traca', 'puerta', 'silbido'].map(n => [n, () => sonido.efecto(n)]), ['petardo', () => sonido.efecto('petardo.0')]]);
  grupo('Pueblo', [['campanas (3)', () => sonido.campanadas(3)], ['megafonía', () => sonido.megafonia()], ['tren', () => sonido.tren()],
    ['trueno', () => sonido.efecto('suceso.trueno')], ['golondrina', () => sonido.efecto('suceso.golondrina')], ['persiana', () => sonido.efecto('suceso.persiana')]]);
  grupo('Interfaz', [...['toque', 'aviso', 'dinero', 'alarma'].map(n => [n, () => sonido.ui(n)]), ['misión cumplida', () => sonido.mision()]]);
  grupo('Ambiente forzado', [['auto', () => (sonido.zonaForzada = null)], ...NOMBRES_ZONA.map(z => [z, () => (sonido.zonaForzada = z)])]);
  grupo('Hora', [8, 11, 15, 19, 23].map(h => [h + ' h', () => sonido.puente.ponerHora(h)]));
  grupo('Clima', ['sol', 'viento', 'tormenta', 'niebla'].map(c => [c, () => (sonido.puente.clima = c)]));
  grupo('Capa de música', [['auto', () => sonido.musica.forzar(null)], ...['calma', 'tension', 'persecucion', 'silencio'].map(c => [c, () => sonido.musica.forzar(c)])]);
  grupo('Alarma', [0, 1, 2, 3].map(n => [String(n), () => sonido.puente.ponerAlarma(n)]));
  grupo('Radio (en vehículo)', [['apagar', () => sonido.musica.ponerEmisora(-1)], ...EMISORAS.map((e, i) => [e.nombre, () => sonido.musica.ponerEmisora(i)])]);
  grupo('Voz de prueba (ducking)', [['reproducir pitido 3 s', () => {
    const b = sonido.m.ctx.createBuffer(1, 66150, 22050);
    b.getChannelData(0).forEach((_, i, a) => (a[i] = 0.15 * Math.sin(i * 0.2) * (i % 5000 < 3500)));
    sonido.voces.reproducir(b);
  }]]);
  setInterval(() => {
    const e = sonido.estado();
    cuenta.textContent = e.contexto === 'sin crear' ? 'Toca cualquier botón para activar el audio'
      : `voces ${e.activas}/${e.max} (pico ${e.pico}) · ${e.contexto} · ${e.zona || '—'} · ${e.capa} · ${e.hora.toFixed(1)} h`;
    cuenta.title = (e.nombres || []).join(', ');
  }, 300);
}
