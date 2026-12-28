// Une el motor de misiones con el juego. principal.js solo llama a crearMisiones(window.__juego)
// (después de engancharGuardado) y a juego.misiones.paso(dt) en cada fotograma; hud.js llama a
// juego.misiones.pintarMini() al dibujar el minimapa. API y eventos: LEEME.md.
import { partida } from '../guardado/estado.js';
import { Motor } from './motor.js';
import { REGISTRO, NOMBRES } from './registro.js';
import { crearMundo } from './mundo.js';
import { crearInterfaz } from './interfaz.js';
import { dealing } from './dealing.js';
import ACTIVIDADES from './datos/actividades.js';

export function crearMisiones(juego) {
  const mundo = crearMundo(juego);
  let motor = null;
  const ui = crearInterfaz({ partida, estadoMotor: () => motor.estado(), registro: REGISTRO });
  motor = new Motor({
    partida, mundo, ui, registro: REGISTRO, nombres: NOMBRES, actividades: ACTIVIDADES,
    cargar: r => import(`./${r.archivo}`).then(m => m.default),
    emitir: (nombre, datos) => dispatchEvent(new CustomEvent(nombre, { detail: datos })),
  });
  motor.iniciar();

  const api = {
    motor, mundo, ui, registro: REGISTRO,
    /** Lo llama el bucle del juego, después de mover al jugador y antes de dibujar. */
    paso(dt) {
      try {
        motor.paso(dt);
        const d = motor.destino;
        if (d) { const j = mundo.jugador(); ui.distancia(Math.max(0, Math.hypot(d.x - j.x, d.y - j.y) - (d.radio || 0))); } else ui.distancia(null);
      } catch (e) {
        // Una misión rota no debe parar el juego: se avisa y se suelta.
        console.error('Misiones:', e);
        try { motor._soltar(); } catch { /* nada */ }
      }
    },
    pintarMini: (g, o) => mundo.pintarMini(g, o),
    estado: () => ({ ...motor.estado(), ui: ui.estado(), dealingProvisional: !!dealing().provisional }),
    /** Estado de las 33 misiones para menús: [{ id, titulo, acto, hecha (programada), estado }]. */
    lista: () => REGISTRO.lista.map(r => ({ id: r.id, titulo: r.titulo, acto: r.acto, programada: !!r.archivo, estado: motor.estadoDe(r.id) })),
    /** Para quien escribe misiones: arranca ahora una misión por su archivo, esté o no en el registro: await __juego.misiones.probar('datos/ii01-corredores.js') */
    async probar(archivo) { const def = (await import(`./${archivo}`)).default; motor.ofertas = motor.ofertas.filter(d => d.id !== def.id); motor.empezar(def); return def.id; },
    reintentar: () => motor.reintentar(),
    abandonar: () => motor.abandonar(),
  };
  juego.misiones = api;
  return api;
}
