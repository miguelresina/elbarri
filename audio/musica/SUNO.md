# Música del juego con Suno

1. Genera las pistas como **instrumentales** y descárgalas en mp3.
2. Déjalas en esta carpeta con el nombre que empiece así:

| Nombre | Dónde suena |
|---|---|
| `east-1.mp3`, `east-2.mp3`… | Ràdio Mala Collita (boom bap) |
| `west-1.mp3`… | Ràdio Mala Collita (boom bap) |
| `sardana-1.mp3`… | Ona Municipal |
| `rumba-…`, `maquina-…` | La Rumbera / Màquina Pelà |
| `cuna-boombap-1.mp3`, `cuna-sardana-1.mp3` | cuñas de esa emisora (cortas, 3-6 s) |
| `capa-calma`, `capa-tension`, `capa-persecucion` | música fuera de la radio (mismo tempo y duración, en bucle) |

3. Desde `prototipo/`: `node audio/musica/actualizar-lista.mjs` y recarga.

Lo que no tenga archivo sigue sonando sintetizado.

## Textos para pegar en Suno (campo de estilo, modo instrumental)

**East coast**
- `east coast boom bap instrumental, 90 bpm, dusty drums, hard snare, upright bass, chopped jazz piano, vinyl crackle, raw, no vocals`
- `dark boom bap instrumental, 86 bpm, gritty kick, filtered soul strings, deep bass, turntable scratches, no vocals`

**West coast**
- `west coast hip hop instrumental, 94 bpm, g-funk, whiny synth lead, deep synth bass, laid back drums, claps, no vocals`
- `laid back west coast boom bap instrumental, 92 bpm, funk guitar licks, rhodes, fat bassline, sunny, no vocals`

**Sardana**
- `traditional catalan sardana, cobla ensemble, tenora, tible, flabiol and tamborí, double bass, 2/4, festive village square, instrumental`

**Cuñas**: `short radio jingle, 5 seconds, …` más el estilo de la emisora.

## Cuidado con
- No pongas nombres de artistas, grupos ni canciones reales en el texto.
- «Sardana popular»: lo de arriba da una sardana nueva con sabor popular. Si quieres una
  conocida, comprueba antes que la composición sea de dominio público; las **grabaciones**
  de cobla existentes tienen derechos aunque la pieza sea antigua.
- Las condiciones de uso de lo generado dependen de tu plan de Suno: míralas antes de
  enseñar el juego fuera del grupo.
