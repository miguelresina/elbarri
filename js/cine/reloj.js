// Reloj y volumen de una cinemática, sin DOM (los prueba node: pruebas/pruebas.mjs).

/**
 * Instante siguiente de la escena.
 *   t      instante actual
 *   dt     paso que da el bucle del juego (viene recortado a 0,05 s: por debajo de 20 fps se queda corto)
 *   real   segundos de reloj desde el fotograma anterior (null si no se sabe: primer fotograma, tras una pausa o un salto)
 *   voz    si suena el audio de una línea: { inicio: instante en que empieza la línea, pos: segundos ya sonados, dur }
 * Sin voz avanza el tiempo real (como mucho medio segundo de una vez, por si la pestaña estuvo dormida).
 * Con voz manda el audio: si la imagen se separa de él más de 80 ms, se coloca donde va la voz. Así, con
 * pocos fotogramas por segundo o con un tirón de carga, la voz no se adelanta a la imagen.
 */
export function avanzar(t, dt, real, voz = null) {
  const paso = Math.min(0.5, Math.max(0, real ?? dt, dt));
  let nuevo = t + paso;
  if (voz && voz.pos > 0 && (!voz.dur || voz.pos < voz.dur)) {
    const objetivo = voz.inicio + voz.pos;
    if (Math.abs(nuevo - objetivo) > 0.08) nuevo = objetivo;
  }
  return nuevo;
}

/** Volumen de las voces (0-1) según los ajustes del sistema de sonido: buses «general» y «voces». */
export function volumenVoces(ajustes) {
  if (!ajustes) return 1;
  if (ajustes.silencio?.general || ajustes.silencio?.voces) return 0;
  return Math.max(0, Math.min(1, (ajustes.volumen?.general ?? 1) * (ajustes.volumen?.voces ?? 1)));
}
