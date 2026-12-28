// Personajes planos del juego. API en SISTEMAS.md, sección «Personajes planos».
import { crearFiguraPlana } from './figura-plana.js';

/**
 * Viste al jugador con el recortable de Trejo y deja en juego.planos la forma de crear y colocar otros.
 * ?plano=0 lo desactiva; ?plano=smau juega con otro personaje; ?plano=muestra añade a SMAU y Big S de pie.
 */
export function crearPlanos(juego) {
  const parametros = new URLSearchParams(location.search), p = parametros.get('plano');
  const colocados = [];
  const planos = {
    colocados,
    crear: quien => crearFiguraPlana(quien, juego.ambiente),
    /** Deja un personaje de pie en un punto del mapa, mirando a `rumbo` (radianes). */
    async colocar(quien, x, y, rumbo = 0) {
      const f = await planos.crear(quien);
      [x, y] = juego.mapa.puntoLibre(x, y, 0.5);
      f.grupo.position.set(x, juego.mapa.alturaEn(x, y) + 0.05, -y);
      f.grupo.rotation.y = rumbo;
      juego.escena.add(f.grupo);
      colocados.push({ quien, f, x, y });
      return f;
    },
    async vestirJugador(quien) {
      const f = await planos.crear(quien);
      const j = juego.jugador;
      if (j.figura) j.grupo.remove(j.figura.grupo);
      j.vestir(f);
      return f;
    },
  };
  juego.planos = planos;
  // ?npc=01…06 pide jugar con un modelo 3D: manda sobre el recortable salvo que también se pida ?plano=.
  if (p === '0' || (p === null && parametros.get('npc'))) return planos;
  planos.vestirJugador(p && p !== 'muestra' ? p : 'trejo').catch(e => console.warn('plano:', e.message));
  if (p === 'muestra') {
    const j = juego.jugador;
    planos.colocar('smau', j.x + 2.2, j.y + 2.5, -2.2).catch(e => console.warn('plano:', e.message));
    planos.colocar('bigs', j.x + 4, j.y + 0.5, 3).catch(e => console.warn('plano:', e.message));
  }
  return planos;
}
