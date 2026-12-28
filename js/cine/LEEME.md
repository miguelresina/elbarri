# Cinemáticas — cómo escribir una escena

Cada cinemática es un archivo de datos en `js/cine/escenas/<id>.js` (`export default { … }`).
El reproductor la convierte en una línea de tiempo y la puede evaluar en cualquier instante:
por eso se puede pausar, avanzar fotograma a fotograma y saltar con el mismo resultado.

**Las diez de la lista están escritas** (`escenas/`): `inicio`, `c02-el-favor`, `i10-carretillada`, `ii8-la-libreta`,
`ii9-chivatazo`, `ii10-hermanos`, `iii6-tieso`, `iii7-el-micro-dorado`, `iii9-el-juicio` (dos sentencias) y `finales`
(tres finales y cuatro remates). Cada una dice en su cabecera qué frases son del guion, cuáles quedan a revisión del
autor, dónde se rueda y qué se ha sustituido por no haber lámina. Hojas de fotogramas: `capturas/cine/hojas/`.
Guion con la clave de voz de cada línea: `GUION-VOCES.md`.

Reglas del autor (`docs/06-cinematicas.md`): 60-120 s, voces solo aquí, subtítulos siempre,
se saltan y se vuelven a ver. Los actores son **figuras recortadas** de las láminas (`js/plano/`):
planas, mirando siempre a la cámara, que enseñan el frente, los tres cuartos, el perfil o la espalda
según desde dónde las mire el plano.

## Probar

| Dirección | Qué hace |
|---|---|
| `?cine=c02` | reproduce la escena y vuelve a la portada (vale el id, `c02` o `2`) |
| `?cine=c02&editor=1` | arranca en pausa con el panel de autor |
| `?cine=finales&final=reinar&remate=clan` | una versión concreta (`?cine=iii9-el-juicio&sentencia=condena`) |
| botón «Galería» (portada) o 🎬 (en partida) | lista de las vistas |

Panel de autor: tiempo y fotograma, bloque, plano en curso y su tipo, posición de la cámara en
coordenadas de la escena `[u, v, h]`, focal efectiva y avisos (cámara dentro de un edificio o
bajo el suelo). Teclas: espacio (pausa), ← → (un fotograma; con Mayús, un segundo), N / P
(plano siguiente / anterior), Esc mantenido (salir). Desde la consola:
`__juego.cine.buscar(12.5)`, `__juego.cine.pausar()`, `__juego.cine.actual`.

Comprobación sin navegador (formato, duración, nombres): `node --test js/cine/pruebas/pruebas.mjs`.

Capturas para revisar encuadres (Chrome sin interfaz, 844×390; con el servidor arrancado):
`node js/cine/herramientas/capturas.mjs c02` deja dos capturas por plano en
`capturas/cine/revision/c02/` y avisa si la cámara entra en un edificio en algún momento. Una versión:
`node js/cine/herramientas/capturas.mjs finales:final=reinar,remate=clan`. La hoja con todas las capturas juntas:
`/usr/bin/python3 js/cine/herramientas/hoja.py <carpeta> <salida.jpg> <título>`.

Antes de colocar nada en un sitio nuevo, mirar qué hay: en la consola,
`console.log(__juego.cine.plano({ x: -47, y: -53, rumbo: 22 }))` dibuja en texto los edificios
(con su altura), soportales y obstáculos alrededor, ya en coordenadas de la escena.

## Pasos para una escena nueva

1. Copiar `escenas/c02-el-favor.js` (un lugar) o `c04-la-primera-bolsa.js` (dos lugares, vehículo, decorados).
2. En `escenas/indice.js`, poner `lista: true` en su fila (y `demo: true` para que salga en la galería sin haberla visto en la partida).
3. Si sale un personaje nuevo, añadirlo a `reparto.js`.
4. Abrir `?cine=<id>&editor=1` y ajustar planos con N/P y las flechas.
5. `node --test js/cine/pruebas/pruebas.mjs`.

## Coordenadas

El mapa usa x = este, y = norte (metros, origen en la iglesia). Dentro de una escena todo va en
coordenadas **locales del lugar**: `[u, v]`, con `u` hacia delante y `v` a la izquierda del
`rumbo` del lugar (grados, 0 = este, antihorario). Las alturas `h` son metros sobre el suelo del origen.
Así una escena se mueve de sitio cambiando solo `origen`.

```js
origen: { x: -47, y: -53, rumbo: 22 },                 // lugar principal
lugares: { plaza: { x: 33.5, y: 26.9, rumbo: 74 } },    // otros lugares, opcional
```

`plataforma: 17` en un lugar crea una era plana de ese radio (para sitios sin edificio en el mapa
o en pendiente); `suelo: '#b59c78'` cambia su color y `alza: 1.3` la levanta esos metros (entre viñas, para que no
asomen por el suelo).

**Platós.** Lo que no existe en el mapa (el club, el bar de La Gornal, la sala de vistas, la plaza en fiestas) se rueda
en un plató: un lugar con `plataforma` en el campo, lejos del pueblo (los usados: x 184-424, y 1206), con una lámina de
fondo en `u = -5` mirando a `+u`, los actores entre `u = -2` y `u = 4` mirando a `+u` (`rumbo: 0`) y la cámara en
`u = 6…12`. Con la cámara mirando hacia `-u`, `+v` queda a la derecha de la pantalla.

## Cabecera

```js
actores: { trejo: {}, smau: {}, chaval: { como: 'cliente', aspecto: { ropa: '#335' } } },
vehiculos: { tractor: { tipo: 'tractor', color: '#b3402e', en: [15.5, -7], rumbo: 172 } },
decorados: [{ tipo: 'masia', en: [0, 0], rumbo: 0, lugar: 'plaza' }],
```

- **Actores.** La clave es el id dentro de la escena; `como` elige la entrada de `reparto.js`
  (por defecto, el mismo id). Vehículos: `ciclomotor`, `utilitario`, `tractor`.
- **Decorados** (`decorados.js`), de cajas: `masia`, `mesa`, `silla`, `cojin`, `banco`, `portal`, `balcon`,
  `ventana`, `tarima` (club, con trono de sillas), `barra`, `puertaAbierta`, `tablado` (escenario de fiestas).
  Planos: `{ tipo: 'lamina', imagen: 'sala', en, ancho }` pone de pie una pieza recortada de las láminas
  (`sprites/cine/decorados/<imagen>.png`: `correfoc`, `sala`, `lemuria`, `muroFirma`, `muroLiso`, `mural`, `mesa`,
  `silla`, `banco`, `bancoCuartos`, `puerta`, `paquete`, `libreta`, `libretaAbierta`, `fotoPagina`, `megafono`,
  `lonaBulto`, `lonaSuelo`), de `ancho` metros; `gira: true` la encara a la cámara (un banco, una mesa), `tinte` la
  oscurece. `{ tipo: 'pared', en, ancho, altura, color }` es un plano liso (un fondo, una sábana); con `caja: true`,
  las cuatro paredes de un interior. Un decorado con `id` se puede esconder y enseñar (`oculto: true` y el efecto
  `decorado`). Miran a +u; `alto` los sube (un balcón en un segundo piso). Añadir uno es escribir una
  función que dibuja cajas y prismas. **Desaparecen al acabar la escena**: lo que deba seguir en el
  juego (la masía del Porró) tiene que construirlo el mundo.
- Mejor usar lo que ya hay: en `c04` el portal de la Iaia y el balcón de «la del segon» son los de
  una casa real de la plaza; los decorados pegados a una fachada suelen pisar ventanas o rótulos.

## Bloques

`bloques` es una lista; cada bloque dura lo que digan sus líneas (o `dur`, si es mayor) y
empieza cuando acaba el anterior. Dentro de un bloque los tiempos `t` pueden ser:

| `t` | Significado |
|---|---|
| `3.5` | segundos desde el inicio del bloque |
| `'l2'`, `'l2+0.8'`, `'l2-0.3'` | respecto al comienzo de la línea 2 del bloque (la primera es `l0`) |
| `'fin'`, `'fin-1'` | respecto al final del bloque |

Atarlo todo a las líneas es lo que permite que, al llegar el audio de las voces, la escena se
recoloque sola. `lugar: 'plaza'` en el bloque vale para todo lo que contiene.
Otros campos del bloque: `nombre`, `margen` (silencio inicial, 0,4 s), `cola` (silencio final, 0,3 s).

### `lineas` (diálogo y subtítulos)

```js
{ quien: 'porron', texto: 'Jo planto. Tu vens.', idioma: 'ca', trad: { es: 'Yo planto. Tú vendes.' },
  dur: 4, pausa: 2.2, quieto: true }
```

- `texto` va en el idioma en que se dice; `trad.es` es la traducción que enseña el botón «Traducción».
  Máximo 100 caracteres por línea (dos renglones a 844×390); si es más larga, partirla en dos.
- `dur`: si no se pone, se calcula por la longitud. **Si existe el audio de la línea, manda el audio.**
- `pausa`: silencio antes de la línea. `quieto`: no gesticular al hablar. `fuera: true`: voz fuera de campo.
- El nombre y el color del hablante salen de `reparto.js`.

### `planos` (cámara)

Un plano dura hasta el siguiente. Todos admiten `focal` (mm, sensor de 24 mm: 24-28 gran angular,
35 normal, 50-75 retrato) y un movimiento:

- `hasta: { … }`: va del encuadre escrito al de `hasta` (travelling, grúa, zoom); `dur` lo acorta
  y `suave: false | 'sale'` cambia el suavizado.
- `empuje: 0.15`: se acerca ese tanto por uno al sujeto.

| `tipo` | Campos | Uso |
|---|---|---|
| (sin tipo) | `pos`, `mira` | libre. Cada punto es `[u, v, h]` o relativo a un actor (abajo) |
| `'primer'` | `actor`, `ang`, `dist`, `sube`, `talla` | primer plano: cámara delante del actor girada `ang` grados (positivo, hacia su izquierda). Si la cabeza no cabe, abre la focal sola; `talla: 'cara'` permite cerrar más |
| `'hombro'` | `de`, `a`, `lado`, `dist`, `abre`, `sube` | por encima del hombro de `de` mirando a `a`. `lado: 1` hombro izquierdo, `-1` derecho |
| `'dos'` | `a`, `b`, `lado`, `dist`, `ang`, `baja` | plano de dos, perpendicular a la línea entre ambos |
| `'orbita'` | `centro`, `radio`, `desde`, `hasta` (grados), `alto`, `radioFin`, `altoFin` | giro alrededor de un punto |

Punto relativo a un actor o vehículo: `{ actor: 'smau', adelante: 3, lado: 1, h: 1.2 }` (se mueve
y gira con él: seguimiento) o `{ actor: 'trejo', fijo: [1.2, -4], h: 1.35 }` (desplazamiento fijo
en ejes de la escena: travelling lateral).

**Plano-contraplano:** alternar `hombro` de A a B y de B a A con `lado` opuesto, para que la
cámara no cruce la línea entre los dos (en `c02`, la constante `SUR`).

### `actores` (lo que hacen)

`{ t, id, hacer, … }`:

| `hacer` | Campos | |
|---|---|---|
| `aparecer` | `en: [u, v]`, `rumbo`, `pose`, `alto` | lo coloca y lo hace visible; `alto` en metros sobre el suelo (un balcón) |
| `ocultar` | | |
| `andar` | `ruta: [[u, v], …]`, `v` (m/s) o `dur`, `atras` | anda (o corre, si `v` > 3,5) por los puntos; `atras: true`, de espaldas. También mueve vehículos |
| `mirar` | `a: 'id' \| [u, v] \| null`, `dur`, `desvio` | gira el cuerpo hacia alguien o algo y lo sigue |
| `ojos` | `a` | gira solo la cabeza (para sentados) |
| `pose` | `pose` | postura de base: `reposo`, `sentado`, `bolillos`, `escribir`, `cruzado`, `jarras`, `cabizbajo` |
| `figura` | `nombre` (o nada para soltarla) | enseña una figura concreta de su lámina, se mire desde donde se mire, hasta que se suelte (antes de `andar` hay que soltarla, o resbala). Las que hay: tabla «Figuras» de abajo y `sprites/cine/<quien>/atlas.json`. La prueba de node falla si se pide una que no existe |
| `gesto` | `nombre`, `dur`, `mano: 'izq'` | gesto puntual: `hablar`, `brazosAbiertos`, `abrazo`, `llorar`, `suplicar`, `senalar`, `contar`, `dar`, `cogerConDos`, `encogerse`, `negar`, `asentir`, `nuca`, `mirarArriba`, `mirarAbajo`, `mirarLados`, `firmeza` |
| `coger` / `soltar` | `objeto`, `mano` | objeto en la mano: `paquete`, `micro`, `bolsa`, `billetes`, `movil`, `libreta`, `bolillos` |
| `mochila` | `puesta` | pone o quita la mochila |
| `subir` | `a: 'tractor'`, `asiento: [adelante, lado, alto]` | va montado en un vehículo de la escena |
| `bajar` | `en: [u, v]` | se baja en ese punto |

Con figuras recortadas, una postura o un gesto solo se ve si existe una figura dibujada con ese
nombre (o un `alias` en el atlas); si no, se queda la vista de pie. Los objetos en la mano y la mochila
solo los lleva el maniquí: con recortables, el objeto va dibujado en la pose (`paquete`, `mochila`, `rapea`…).
Una figura dibujada de lado mira hacia donde mire el actor: si sale al revés, darle la vuelta al `rumbo`.

**Quien habla se mueve; no se dibuja nada en la boca** (decisión del autor): la figura se balancea, se estira
y bota un poco al ritmo del volumen del audio de la línea si lo hay y, si no, una sílaba por vocal del texto.
Además respira y da un estirón al cambiar de figura. Poses y gestos nuevos del maniquí: una función en `poses.js`.

**Figuras** (además de `frente`, `cuartos`, `lado`, `espalda` y, en casi todos, `andar`, `correr`, `agachado`,
`punetazo`, `susto`, `sentado`):

| Quién | Figuras |
|---|---|
| `trejo` | `libreta`, `rapeando`, `cruzado`, `niega`, `senala`, `abajo`, `paquete`, `paqueteBajo`, `recibe`, `hojea`, `escucha`, `habla`, `celebra`, `hundido`, `serio` (sentado), `mochila`, `guarda`, `entrega`, `banco`, `rapSenala`, `rapArriba`, `rapAgachado` |
| `nino` (Trejo niño) | `andar` (con maleta), `maleta`, `sentadoBanco`, `libreta`, `pinta`, `mano`, `mira` |
| `iaia` | `abierta`, `bolillos`, `rine`, `carro`, `saluda`, `gafas`, `sentada`, `daMano`, `miraAbajo`, `conNino`, `conNinoAnda` |
| `smau` | `abierto`, `abraza`, `ofrece`, `ofreceCinta`, `senala`, `cabizbajo`, `llora`, `suplica`, `crecido`, `mochila`, `manosArriba`, `hojea`, `guardaMovil`, `rapea`, `sentado`, `foto`, `movil`, `escondeLibreta`, `colega`, `victima`, `fantasma` (las tres últimas, sentado declarando) |
| `porron` | `esposado`, `jarras`, `bebe`, `saluda`, `senala`, `palillo` (sentado), `bolsa`, `cruzado`, `reojo` |
| `robocop` | `detiene`, `megafono`, `multa`, `jarras`, `senala` |
| `kcho` | `sentado`, `sentadoCruzado`, `guitarra`, `senala` |
| `brian` | `vaso`, `sentado`, `perro`, `cruzado` |
| `nome` | `movil`, `pinta`, `saluda`, `bote`, `sentado` |
| `bigs` | `toga`, `togaCuartos`, `togaLado`, `togaEspalda`, `alega`, `papeles`, `habla`, `saluda` |
| `yuri` | `spray`, `pinta` · `capataz`: `llave` · `nabil`: `llaves` · `roberto`: `silbato`, `llaves` · `juampi`: `movil`, `telefono` |
| `macario` | `mechero`, `saluda`, `movil` · `frammy`: `silbato`, `baila`, `saluda` · `lobo`: `piensa` · `cliente` (figurante): `mano` |
Dos eventos con el mismo `t` se aplican en el orden en que están escritos.

### `efectos`

| `tipo` | Campos |
|---|---|
| `fundido` | `de`, `a` (0 = imagen, 1 = tapado), `dur`, `color` (un destello: `de: 0.9, a: 0, dur: 0.5, color: '#fff'`; luces azules, fuego) |
| `titulo` | `texto`, `sub`, `dur` |
| `rotulo` | `texto`, `dur` (aviso de juego: «Paquete en la mochila», mensaje de móvil) |
| `barras` | `a: 0 \| 1` (barras de cine; puestas por defecto) |
| `luz` | `luz: 'dia' \| 'tarde' \| 'noche' \| 'interior'` (al terminar vuelve la luz del juego; la noche y el interior —noche fuera, luz dentro— solo existen en las cinemáticas) |
| `decorado` | `id`, `ver: true \| false`: enseña o esconde un decorado con `id` (la sábana del mural, la silla vacía) |
| `lento` | `dur`, `factor` (cámara lenta: los actores van a `factor`; el diálogo no se frena) |

Toda escena debe acabar con un fundido a negro.

### `sonido`

`{ t, clave, accion: 'tocar' | 'parar', volumen }`. El reproductor no suena: emite `cine:sonido`
y el sistema de sonido reproduce la `clave` (nombres de `js/sonido/banco.js`: `amb.murmullo`,
`amb.cigarras`, `motor.tractor`, `bolillos`, `ui.aviso`, `cuna.boombap`…). Una clave que no exista, no suena.

## Variantes

Una cinemática con versiones (el juicio: absolución o condena; los finales: tres, más cuatro
remates por banda) es **una sola escena**. Las versiones se declaran en `escenas/indice.js`
(`variantes: { sentencia: { opciones, de } }`) y en la escena cada bloque propio de una versión lleva
`si`:

```js
{ nombre: 'sentencia', si: { sentencia: 'condena' }, lineas: [ … ] },
{ nombre: 'remate', si: { remate: ['nave', 'silbido'] }, … },
```

Lo demás es común. Las líneas se numeran contando todos los bloques, así que el número de cada
audio no cambia de una versión a otra. Probar una: `__juego.cine.reproducir('finales', { variantes: { final: 'reinar' } })`.

## Al terminar

```js
alTerminar: {
  jugador: { en: [0, 2.4], rumbo: 0, lugar: 'plaza' },      // dónde queda el jugador
  eventos: [{ nombre: 'mision', datos: { mision: 'P2', hecho: 'paquete-aceptado' } }],
},
```

Se aplica igual si la escena acaba sola o se salta, y solo en modo `historia` (no desde la galería
ni con `?cine=`). Cada entrada de `eventos` sale como `cine:evento` para que la recoja el sistema de misiones.

## Voces

El sistema **solo reproduce archivos; no genera ni clona voces** (las voces de personas reales
necesitan el permiso de cada una: `docs/06-cinematicas.md` §3).

0. Cada línea lleva escrita su **clave de voz**, `clave: '<escena>/<n>'`: es el archivo que espera. En las escenas
   la pone sola `dialogo()` (`escenas/voz.js`): `const d = dialogo('inicio'); … lineas: [d('iaia', 'Texto', { idioma: 'ca', trad: { es: '…' } })]`.
   La prueba de node comprueba que cada clave coincide con el número de su línea. La lista completa, con qué audios
   existen ya: `GUION-VOCES.md` (`node js/cine/herramientas/guion.mjs` la rehace).
1. Guardar cada línea en `audio/voces/<id de escena>/<n>.mp3` (u `.ogg`), donde `n` es el número
   de línea dentro de la escena, empezando en 1 (el panel de autor lo enseña).
   También vale `<n>-lo-que-sea.mp3` (`5-kcho-cuerdas.mp3`): cuenta el número del principio. Un archivo sin número no se usa
   (sale un aviso en la consola). `node js/cine/herramientas/duraciones.mjs` dice cuánto dura cada escena con los audios que hay.
2. Apuntarla en `audio/voces/manifest.json`: `{ "c02-el-favor": ["1.mp3", "2.mp3", "5.ogg"] }`.
   El manifiesto evita pedir archivos que no existen; pueden faltar líneas.
3. Recargar: la línea dura lo que dure su audio (+0,25 s) y todo lo atado a líneas se recoloca.

**Sincronía.** El tiempo de la escena no es el paso del bucle del juego (que se recorta a 0,05 s): es el del reloj y,
mientras suena una línea, el de su audio; si la imagen se separa de la voz más de 80 ms, se coloca donde va la voz
(`reloj.js`). Así no se desfasan con pocos fotogramas por segundo. El volumen de voces y el silencio se leen en cada
fotograma: cambiarlos a media frase hace efecto al momento. Lo cubren tres pruebas de node y, en Chrome,
`node js/cine/herramientas/sincronia.mjs` (frena el juego a unos 8 fps y mide el desfase; cambia el volumen a media frase).

**Las voces suenan por WebAudio, no con `<audio>`.** Safari de iPhone exige un gesto por cada `play()` de un
`<audio>`, y las líneas se lanzan desde el bucle de dibujo: con un `<audio>` por línea no sonaba ninguna.
`voces.js` decodifica cada archivo y lo reproduce (`Voz`) en el contexto de audio de `js/sonido/`, que el primer
toque del juego ya ha desbloqueado; `movil.js` hace lo mismo con las pistas de los audios del móvil. Si el contexto
aún no está en marcha (escena abierta con `?cine=` sin haber tocado nada), la escena sigue con subtítulos y la voz
entra, por donde vaya la imagen, en cuanto hay un toque. Se comprueba con
`node js/cine/herramientas/voces-gesto.mjs [url] [escena]` (Chrome con `--autoplay-policy=user-gesture-required`).

**Figuras que miran a un lado (abrazos, andar, señalar de perfil).** El atlas dice hacia dónde mira cada dibujo
(`mira`: -1 izquierda, 1 derecha, 0 de frente) y `figura-plana.js` lo voltea según el rumbo del actor y la cámara.
Si `mira` está mal, la figura sale de espaldas a quien tiene delante: se corrige en el atlas y en la tabla de
`laminas_cine.py`, nunca compensando con un rumbo al revés. A un abrazo se llega con `andar` hacia el otro (el
rumbo queda apuntándole) y después `figura: 'abraza'`. Para verlo en movimiento:
`node js/cine/herramientas/tira.mjs <escena> abraz <carpeta> <url>` (cinco fotogramas alrededor del gesto, con la
posición, el rumbo y la figura de cada actor). Las tiras de los tres abrazos están en `capturas/cine/abrazos/`.

Si se inserta o se quita una línea, los números de las siguientes cambian: renombrar los archivos.
El volumen sale del bus `voces` del sistema de sonido.

## Audios del móvil del juego (`movil.js`)

Las notas de voz de SMAU y la cinta de Nome son la única voz que suena fuera de las cinemáticas. `window.__audioMovil`
(también `__juego.cine.audiosMovil`) las reproduce con su subtítulo; lo llama el panel del móvil de misiones:

```js
const r = await __audioMovil.reproducir('nota-iii1');   // { id, completo }; null si no existe o hay una cinemática
__audioMovil.parar();  __audioMovil.activo;             // id del que suena, o null
await __audioMovil.lista();                             // [{ id, titulo, mision, tipo: 'nota' | 'cinta', pestana, dur, pistas }]
```

Ids de hoy: `nota-iii1`, `nota-iii6` y `cinta-bs4` (siete pistas; las de SMAU, de fondo, suenan más bajas y en cursiva).
Los datos y el texto salen de `audio/voces/movil/manifest.json` (de la conversación de voces). Emite `movil:audio` con
`{ id, estado: 'inicio' | 'pista' | 'fin', clave, completo }`. La cartela (`#cine-movil`) cuelga de `<body>`, trae botón de
parar, respeta la preferencia de traducción y el volumen de voces, y se corta si empieza una cinemática. Si un archivo no
carga, el subtítulo se queda lo que dura la pista.

## Aspecto

Botones, rótulo y cartela usan las clases de la hoja común (`interfaz/interfaz.css`: `ui-boton`, `ui-aviso`) y sus
variables (`--letra`, `--letra-pintada`, `--crema`…). `cine.css` solo pone posición y tamaño; no hay que darles fondo,
borde ni color ahí, porque una regla por id le gana a la hoja.

## Personajes

Quien tiene recortable (`plano` en `reparto.js`) sale con él. Las cinemáticas usan su propio atlas,
`sprites/cine/<plano>/atlas.png` y `.json` (el giro del juego más las poses de las láminas extra); si no existe, cae al
del juego (`sprites/<plano>/`, ver `SISTEMAS.md`, «Personajes planos»). Lo genera, con el mismo recorte del tráiler:

```bash
/usr/bin/python3 js/cine/herramientas/laminas_cine.py            # todos los personajes y las piezas de decorado
/usr/bin/python3 js/cine/herramientas/laminas_cine.py smau decorados
```

Una pose nueva: añadirla en `PERSONAJES` de ese archivo (lámina, cuántas figuras tiene, cuál es) y volver a generar.
Necesita macOS (separador de sujeto), Pillow y numpy. No toca los atlas del juego ni las láminas. Quien no lo tiene se dibuja con un maniquí articulado genérico
(`figuras.js`: una sola malla con esqueleto, una llamada de dibujo por actor) vestido según
`reparto.js` (`sinModelo: true`). A escala 1 mide 1,75 m; `escala` y `ancho` lo cambian. Cuando exista el `.glb` de uno
(mismos clips que `modelos/npc_am_*.glb`: reposo, andar, correr, sentado, trabajar), poner su ruta
en `glb`. Con `.glb` solo hay esos clips: los gestos, los objetos en la mano y la boca se pierden
hasta que el modelo traiga más animaciones. Si el archivo no carga, vuelve al maniquí y avisa en la
consola. (Ruta probada con `modelos/npc_am_01.glb` haciendo de Trejo.)

## Archivos

| Archivo | Qué hace |
|---|---|
| `cine.js` | arranca y termina escenas, congela el juego, luz, eventos, vistas |
| `reproductor.js` | compila la escena y coloca actores y cámara en el instante t |
| `figuras.js`, `poses.js`, `reparto.js` | maniquí, recortable (movimiento al hablar, luz de noche), posturas y gestos, personajes |
| `decorados.js` | masía, mesa, silla, portal, tarima, barra… y los decorados planos (láminas y paredes) |
| `escenas/voz.js` | `dialogo()`: pone la clave de voz de cada línea |
| `GUION-VOCES.md` | todas las líneas con su clave (generado) |
| `herramientas/laminas_cine.py`, `bocas_cine.json` | atlas de las cinemáticas a partir de las láminas (`bocas_cine.json` solo se usa con `--bocas`) |
| `herramientas/guion.mjs`, `herramientas/hoja.py` | guion de voces y hoja de fotogramas |
| `interfaz.js`, `cine.css` | subtítulos, barras, saltar, pausa, galería, panel de autor |
| `reloj.js` | tiempo de la escena (sigue al reloj y, mientras suena una línea, a su audio) y volumen de las voces |
| `voces.js` | carga de audios por línea |
| `movil.js` | audios del móvil del juego (`window.__audioMovil`) |
| `herramientas/velocidad-real.mjs`, `duraciones.mjs` | las diez de corrido a velocidad real (fps, voces, errores) y duración con los audios que hay |
| `escenas/indice.js` | la lista vigente (copia de `docs/06-cinematicas.md` §2), cuáles están escritas y las retiradas |
| `pruebas/pruebas.mjs`, `herramientas/capturas.mjs` | comprobación de formato y capturas de revisión |
