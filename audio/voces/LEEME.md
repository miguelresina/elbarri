# Voces del juego

Un archivo por línea, apuntado en `manifest.json`. Mono, 44,1 kHz, −16 LUFS.
No editar a mano: salen de `voces-audio/colocar.py` a partir de los originales de `voces-audio/` y `trailer/voces/`.

- Cinemáticas: `<escena>/<n>-<nombre>.mp3` (en `c02-el-favor`, `<n>.mp3`). `n` es el número de línea de
  `js/cine/GUION-VOCES.md`; `js/cine/voces.js` solo mira ese número. Si una escena cambia de orden, se cambia
  la tabla `NUM` de `colocar.py` y se vuelve a pasar.
- `movil/`: audios del móvil del juego, con su propio `manifest.json` (orden, texto del subtítulo, duración).
  Aún no hay código que los reproduzca.
- Qué línea tiene audio y cuál falta: `voces-audio/LINEAS.md`.
