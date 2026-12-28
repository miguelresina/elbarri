# Misiones — motor y formato

Motor dirigido por datos: cada misión es un archivo de `datos/` con una lista de pasos. El motor los
ejecuta en orden, pinta el objetivo, la baliza y la ruta del minimapa, guarda en los puntos de control
y, si se falla o se recarga la página, vuelve al último.

**Estado:** las 33 misiones de historia están escritas y registradas, y se juegan seguidas de partida nueva a
un final. Cada archivo de `datos/` dice en su cabecera qué frases son del guion y qué simplifica.
Probado con node y en Chrome sin interfaz a 844×390 con toque emulado. **Sin probar en ningún móvil real.**

| Archivo | Qué hace |
|---|---|
| `registro.js` | las 33 misiones de historia, en orden; cuáles tienen archivo |
| `datos/*.js` | una misión por archivo (solo datos) |
| `lugares.js` | sitios del mapa con nombre y lo que está siempre en el mundo (masías, la bici de Trejo, la firma) |
| `motor.js` | el intérprete: pasos, condiciones, puntos de control, fallo y reintento, validación. Sin DOM ni Three |
| `mundo.js` | lo que el motor pide al juego 3D: personajes, piezas, vehículos, vigilantes, perseguidores, baliza, ruta |
| `props.js` | modelos de las piezas (tapia, muro, masía, trampilla…) y muñecos |
| `interfaz.js` | objetivo, bocadillos, elecciones, botón contextual, fallo, misión cumplida, contadores, móvil del juego |
| `minijuegos.js` | pintar y batalla de rimas |
| `trato.js`, `dealing.js` | pantallas de trato de guion y enganche con el sistema de dealing |
| `enganche.js` | `crearMisiones(juego)`: lo único que llama `principal.js` |
| `pruebas/` | pruebas de node (`pruebas.mjs`, con un mundo de mentira) y el robot del navegador (`robot.mjs`) |

## Añadir una misión

1. Copiar un archivo de `datos/` (el más parecido) y escribir sus pasos.
2. En `registro.js`, añadir `{ archivo: 'datos/<archivo>.js' }` a su fila.
3. `node --test js/misiones/pruebas/pruebas.mjs` (desde `prototipo/`): valida el formato y la juega con el robot de node.

Nada más: el motor la ofrece cuando la anterior está completada (o las de `requiere`).

## Probar

```bash
node --test js/misiones/pruebas/pruebas.mjs      # formato, guion, guardado y las cuatro misiones con un mundo de mentira
node pruebas/lanzar.mjs --solo misiones          # las cuatro en Chrome sin interfaz, 844×390, con toque emulado
```

En la consola del juego: `__juego.misiones.estado()` (misión, paso, objetivo, destino, lo que hay en
pantalla), `__juego.misiones.lista()` (las 33 con su estado), `__juego.misiones.abandonar()`.

### Probar una misión suelta (sin registro ni misiones anteriores)

```js
// node: en un archivo propio, p. ej. js/misiones/pruebas/ii-a.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { probarMision } from './falsos.mjs';
import def from '../datos/ii01-corredores.js';
test('II-1 se juega entera', async () => {
  const c = await probarMision(def, { politica: { elegir: (cab, ops) => 0 }, preparar: p => p.hacer('historia', { acto: 2 }) });
  assert.equal(c.partida.estado.misiones.estados['II-1'].estado, 'completada');
});
```

Política del robot: `elegir(cabeza, opciones, motor)` → índice; `minijuego(nombre, datos, partida)` → `{ resultado, vars, hacer }`;
`visto(id)` y `atrapado(id)` → bool; `extras: true`; `alFallar(ctx)`. En el navegador, con el juego abierto en
`?misiones=1`: `await __juego.misiones.probar('datos/ii01-corredores.js')` la arranca en el acto.

## Formato de una misión

```js
export default {
  id: 'P2',                         // el código del registro y del guardado
  titulo: 'El favor',
  inicio: {                         // dónde empieza cuando está disponible
    en: ['voltes', 0, 0], radio: 9, rumbo: 0,
    texto: 'SMAU te busca en Les Voltes',           // objetivo mientras no ha empezado
    espera: { quien: 'smau', en: […], rumbo: 180 }, // opcional: quién está allí esperando
    transporte: { quien: 'yuri', en: […], boton: 'Subir', texto: '…' },   // opcional: alguien que te lleva
    boton: 'Hablar',                // opcional: no arranca sola al llegar; hay que pulsarlo junto a quien espera
    encadena: true,                 // opcional: empieza sola nada más acabar la anterior
    // Sin `transporte`, si el inicio queda a más de 600 m y ya se tiene el contacto de Yuri (I-2), sale el botón
    // «Llamar a Yuri», que te lleva (a pie; montado en un vehículo no sale).
  },
  actores: { smau: {}, cliente1: { como: 'cliente', nombre: 'Un conocido', color: '#8e6f3e', icono: true } },
  pasos: [ … ],
  extras: [ … ],                    // opcional: interacciones que no son obligatorias
  fallos: [ … ],                    // opcional: eventos de otros sistemas que hacen fallar la misión
  medallas: [{ id: 'sinSerVisto', texto: 'Sin ser visto', si: { no: { var: 'visto' } } }],
  recompensa: { hacer: [['bandera', { clave: 'bici', valor: 'trejo' }]], texto: ['La bici'] },
};
```

- **Puntos:** `[x, y]` del mapa (x = este, y = norte, metros) o `['lugar', u, v]` respecto a un lugar de
  `lugares.js` (`u` hacia delante, `v` a la izquierda de su rumbo). Rumbos en grados, 0 = este, antihorario.
- **Actores:** la clave es el id. `como` elige el recortable (`sprites/<como>/`; por defecto, el id); `figura` da a un anónimo un recortable concreto (los seis vecinos: `vecina-mayor`, `vecino-mayor`, `vecina`, `obrero`, `chica`, `chico`; los pelaos rasos son `pelao-1` y `pelao-2`); sin `figura`, `chaval`,
  `vecino`, `vecina`, `cliente` y quien no tenga recortable salen como muñeco de piezas con `color`; `perro`
  es el perro. `icono: true` pone el punto discreto de cliente. `nombre` es el que sale en el bocadillo
  (los del reparto fijo están en `NOMBRES`, en `registro.js`).
- **Diálogo:** `{ quien: 'porron', texto: 'Jo planto. Tu vens.', trad: 'Yo planto. Tú vendes.' }`.
  `quien: null` es narración. Fuera de las cinemáticas no hay voces: todo es texto.
- **Acciones de la partida** (`hacer`): lista de `[accion, datos]` de `guardado/estado.js` (`dinero`, `bandera`,
  `historia`, `radioPatio`, `alarma`, `respeto`, `coleccionar`, `genero`…) más las que añade el motor:
  `tinta {valor}`, `objeto {id, delta}`, `propiedad {id}`, `cobrar {max}`, `deudaPorron {delta}`,
  `vencimiento {dias, cantidad}`, `amanecer {hora}`, `deudaNave {delta}`, `apunteNave {clave, delta}` (una sola vez), `fama {delta}`,
  `tema {id}`, `cerrarNegocio` (tira el género, despide corredores, arranca cultivos).
- **Variables:** cada misión tiene las suyas (`vars`), que se guardan con el punto de control. Las ponen los
  pasos (`vars: { manera: 'ruido' }`), las elecciones, los minijuegos y los `extras` (`extra:<id>`).
- **Cronómetros:** `cronoInicia: 'viaje'` y `cronoPara: 'viaje'` en cualquier paso; no cuentan con un bocadillo delante.

### Campos comunes a todos los pasos

| Campo | Para qué |
|---|---|
| `tipo` | uno de la tabla de abajo |
| `etiqueta` | nombre del paso, para saltar a él (`ir_a`, `salto`) y para `extras.pasos` |
| `si` | condición: si no se cumple, el paso se salta |
| `ir_a` | al acabar, salta a esa etiqueta en vez de seguir |
| `cronoInicia`, `cronoPara` | arranca o para un cronómetro |

### Condiciones (`si`)

`{ var: 'visto' }` · `{ var: 'manera', es: 'ruido' }` · `{ crono: 'viaje', menor: 180 }` ·
`{ bandera: 'bici', es: 'trejo' }` · `{ partida: 'jugador.dinero.sucio', min: 100 }` ·
`{ mision: 'P1', es: 'completada' }` · `{ negocio: 'cerrado' }` (sin género encima ni en zulos, sin corredores ni cultivos; `'abierto'` es lo contrario) · `{ no: cond }` · `{ alguna: [cond, …] }` · `[cond, cond]` (todas).
Comparadores: `es`, `menor`, `mayor`, `min`, `max`; sin comparador, «que exista y no sea falso».

### Tipos de paso

Los pasos de **montaje** colocan cosas en el mundo y se repiten en silencio al volver a un punto de control.

| Tipo | Campos | Qué hace |
|---|---|---|
| `control` | `id`, `en`, `rumbo`, `vehiculo`, `antesDeDecision` | **Punto de control.** Guarda la partida. Al reintentar o recargar se vuelve aquí, en `en` (montado en `vehiculo`, si se dice), con el dinero, el género, los contadores y las variables de ese momento. `antesDeDecision: true` crea además la ranura aparte «Antes de la última decisión» |
| `cine` | `escena`, `n`, `si_falta: { lineas }`, `despues: { en, rumbo }` | Lanza la cinemática de `js/cine/` (por id o por número de la lista). Si aún no está escrita, apunta el enganche (`mision:enganche`), dice las líneas de `si_falta` si las hay, y sigue. `despues` recoloca al jugador al acabar (cada escena lo deja donde le conviene a ella) |
| `actor` | `id`, `en`, `rumbo`, `pose`, `anda: { ruta, v }` | *Montaje.* Pone (o mueve) a un personaje |
| `prop` | `id`, `modelo`, `en`, `rumbo`, `variante` | *Montaje.* Pone una pieza de `props.js` |
| `vehiculo` | `id`, `modelo`, `color`, `en`, `rumbo`, `mover` | *Montaje.* Crea un vehículo de misión (`modelo` = tipo de `fisica/vehiculos-datos.js`); si ya existe y lleva `mover`, lo recoloca |
| `vigilar` | `id`, `objeto` (`actor`/`vehiculo`), `ronda`, `v`, `alcance`, `angulo`, `unaVez` | *Montaje.* Ronda con cono de visión (se ve en el minimapa). En vehículo va por las calles |
| `quitar` | `actor`, `actores`, `prop`, `vehiculo`, `vigilante` | *Montaje.* Retira lo que se diga |
| `decir` | `lineas`, `bloquea` | Bocadillos. Se pasan tocando; con `bloquea: false` avanzan solos y no paran el juego (megáfono, narración de fondo) |
| `ayuda` | `texto`, `segundos` | Línea de tutorial arriba a la derecha; no para el juego |
| `mensaje` | `de`, `texto` | Mensaje en el móvil del juego (emite `movil:mensaje`) |
| `ir` | `a` \| `zona: [x0, y0, x1, y1]` (+ `marca`), `radio`, `objetivo`, `enVehiculo`, `sinVehiculo`, `aPie`, `ruta`, `eventos` | Llegar a un sitio. Con `enVehiculo` hay que ir montado en ese vehículo |
| `usar` | `en` \| `con` \| `vehiculo`, `boton`, `radio`, `objetivo`, `lineas`, `hacer`, `vars`, `salta`, `quitaProp` | Llegar y pulsar el botón contextual. `salta: 'tapia'` salta esa pieza |
| `hablar` | `con`, `lineas`, `objetivo` | `usar` con botón «Hablar» y diálogo |
| `recoger`, `entregar` | `objeto`, `en` \| `con`, `boton`, `objetivo` | `usar` que suma o resta un objeto del inventario |
| `subir` | `vehiculo`, `objetivo` | Se cumple al subirse a ese vehículo (con el botón «Subir» del juego) |
| `esperar` | `segundos` \| `evento` \| `finRonda`, `objetivo`, `eventos` | Espera un tiempo, un evento de `window` o a que un vigilante termine su ronda |
| `minijuego` | `juego`, `datos`, `resultado` | `pintar`, `batalla` (en `minijuegos.js`), `genero`, `trato` (en `trato.js`). El resultado va a la variable `resultado` |
| `elegir` | `pregunta`, `titulo`, `quien`, `opciones: [{ texto, nota, vars, hacer, ir_a, si }]` | Elección: dos maneras, Labia, decisiones |
| `efecto` | `hacer`, `vars` | Cambia la partida o las variables |
| `dealing` | `bloquear`, `dar: lote` | Órdenes al sistema de dealing: sin clientes espontáneos mientras dure el encargo; género de misión a la mochila |
| `salto` | `a` | Salta a una etiqueta |
| `huir` | `de`, `objeto`, `objetivo`, `aparece`, `distancia` (a cuánto sale si `aparece` queda lejos; 75 m), `retraso` (segundos de ventaja), `v`, `radio`, `perder: { distancia, lejos, segundos }`, `atrapado: { ir_a \| fallo, tras, vars }`, `campanas` | Persecución. Se pierde por distancia, o estando `segundos` a más de `lejos` fuera del asfalto (un coche corre la mitad por tierra y un tercio por viña). Pone la Alarma |
| `pelea` | `rivales: [{ id, quien, nombre, en, salud, dano, v }]`, `objetivo`, `vars`, `caido: { fallo \| ir_a, tras, vars }`, `huida: { … }` | Pelea a puños con `js/combate/`. Ganarla sigue; caer falla la misión (o salta, si `caido` lo dice); alejarse 45 m es `huida` (si no se define, cuenta como `caido`). Sin el módulo de combate se da por ganada |
| `viaje` | `a`, `rumbo`, `texto`, `lleva`, `llevaA`, `hacer` | Fundido a negro y aparecer en otro sitio (alguien te lleva, o pasa el tiempo) |
| `titulo` | `texto`, `sub`, `segundos` | Rótulo a pantalla completa |
| `mirar` | `a`, `segundos`, `texto` | Gira la cámara hacia un punto |
| `fallo` | `texto`, `tras` | Falla la misión: pantalla de fallo y vuelta al último punto de control. `tras`: acciones que quedan para siempre (se aplican después de volver) |

`eventos` (en `ir`, `usar`, `esperar`): `{ visto: { de: 'robocop', vars, ir_a | fallo, tras } }`, y lo mismo con
`atrapado`, `finRonda` y `tiempo: { segundos }`. `de` admite una lista (`de: ['guardia1', 'guardia2']`): vale cualquiera.

### `extras` y `fallos`

```js
extras: [{ id: 'casaVacia', en: ['casaVacia', 0, 0], radio: 3, boton: 'Okupar', marca: true, pasos: ['bajar'],
           hacer: […], lineas: […], ayuda: '…' }],
fallos: [{ evento: 'dealing:pillado', desde: 'c3', texto: '…', tras: […], si: cond }],
```

- Un **extra** es un sitio con botón que no es obligatorio (un atajo, un coleccionable). `pasos` lo limita a los
  pasos con esas etiquetas; `marca` lo señala en el minimapa. Deja la variable `extra:<id>`.
- Un **fallo** hace fallar la misión cuando llega ese evento de `window`, desde el punto de control `desde`.

## Actividades libres y el final «Reinar»

`datos/actividades.js` lista sitios con botón que están en el mundo con o sin misión en curso, cuando se cumple su
condición: `{ id, en, radio, boton, si, minijuego: { juego, datos }, hacer, ayuda }`. Cada una se hace una vez (bandera
`act.<id>`) y sale en el minimapa como punto azul. Emite `mision:actividad {id}`.

Hoy hay tres: **firmas del Clan en La Nacional**, junto a la rotonda este, disponibles al completar III-7. Cada una
da +5 de control del Clan en D4. Es el camino al final «Reinar» (D1 ≥ 60 y D4 ≥ 50): las misiones dan 45 en D4 y el
guion dice que el resto se gana «con actividad libre» (CANON §1, detalle 8). No se ha cambiado ninguna cifra del guion.

## Pantalla de FIN y dedicatoria

Al completar la última misión del registro sale la pantalla de FIN: «L'ARBRONX», el final conseguido y el botón «Seguir
en el pueblo». Si `prototipo/dedicatoria.txt` tiene una o dos líneas (las que empiezan por `#` no cuentan), salen debajo
del final; con el archivo vacío no sale nada. Emite `mision:fin-de-historia {final}`.

## Guardado

- El estado de cada misión va donde ya lo esperaba el esquema: `misiones.activa` y
  `misiones.estados[id] = { estado, control, medallas, intentos }` (acción `mision`). No se ha subido `VERSION`
  ni hace falta migración del guardado.
- Lo propio del motor va en `sistemas.misiones` (con `partida.registrar`): `{ v, control, inicio, enganches }`.
  Tiene su propia versión (`VERSION_DATOS`) y sus migraciones (`MIGRACIONES` en `motor.js`), con la misma regla
  que el guardado: cambiar el significado de un campo = subir la versión y añadir la migración.
- **Punto de control** = variables, cronómetros, qué estaba montado y una foto de estas ramas de la partida:
  salud, dinero, inventario, tinta, propiedades, `dealing`, `historia`, `radioPatio`, `alarma`, `investigacion`,
  `respeto`, `control`, `coleccionables` y `sistemas.dealing`. Al reintentar o al recargar a media misión esas
  ramas vuelven a como estaban: nada se cobra ni se pierde dos veces. El reloj, los ajustes y las cinemáticas
  vistas no se tocan.
- Recargar a media misión no cuenta como intento; reintentar tras un fallo, sí.

## API y eventos

`window.__juego.misiones`: `estado()`, `lista()`, `reintentar()`, `abandonar()`, `registro`, `motor`, `mundo`, `ui`.

| Evento (en `window`) | Datos | Cuándo |
|---|---|---|
| `mision:disponible` | `{id}` | se desbloquea |
| `mision:inicio` | `{id, titulo}` | empieza |
| `mision:paso` | `{id, i, tipo, paso}` | entra en un paso |
| `mision:control` | `{id, control}` | punto de control guardado |
| `mision:fallo` | `{id, texto}` | falla |
| `mision:reintento`, `mision:retomada` | `{id, control}` | vuelve al punto de control (tras fallar / tras recargar) |
| `mision:cumplida` | `{id, medallas[]}` | termina (el sonido y la vibración ya lo escuchaban) |
| `mision:enganche` | `{id, cine, n}` | una cinemática pedida aún no está escrita |
| `movil:mensaje` | `{de, texto}` | mensaje en el móvil del juego |

Los minijuegos emiten además `accion:espray`, `ritmo:tiempo`, `juego:trato` y `juego:dinero`, que ya esperaban
el sonido y la vibración.

## Enganches con otros sistemas

- **`principal.js`** (tres líneas): la importación, `crearMisiones(window.__juego)` después de
  `engancharGuardado`, y `window.__juego?.misiones?.paso(dt)` en el bucle, después de mover al jugador.
- **`hud.js`** (una línea en `dibujarMini`): `window.__juego?.misiones?.pintarMini(g, { x, y, k, n })`.
- **Cinemáticas:** el paso `cine` llama a `juego.cine.reproducir(id)` y espera. Durante cualquier cinemática
  (también desde la galería) los personajes y piezas de la misión se ocultan.
- **Dealing:** todo pasa por `dealing.js`. Con `window.__dealing` cargado usa `dar`, `vender`, `bloquear` y
  `logica.precioVenta`; el evento `dealing:pillado` hace fallar P4. **Provisional:** si el módulo no está
  (`?dealing=0`), `dealing.js` hace lo mismo con las acciones `genero` y `dinero` y un precio fijo.
  Las pantallas de `trato.js` (género; trato con regateo → Labia y fiado → decisión) son del motor de misiones
  porque el módulo aún no tiene Labia ni fiado a clientes; cuando los tenga, se cambian ahí.
- **Mandos:** el botón contextual de las misiones (`#mi-boton`, tecla Q o Intro) va encima del hueco derecho
  del rombo, que es del dealing (`#d-ctx`, tecla F).

## Provisional y pendiente

- Las dos masías (Lemuria y la del Porró), el muro del mirador y la tapia son decorado de `props.js`: solo
  frenan al jugador a pie; los vehículos los atraviesan. Las masías debería construirlas el mundo.
- Robocop y su coche patrulla se mueven «sobre raíles» (ronda por las calles; en persecución sigue tu rastro):
  no usan la física de vehículos ni chocan.
- El móvil del juego es un panel mínimo (misión, contadores, contactos); no tiene mapa ni notas propias.
- Diálogos de relleno y rimas de la batalla: todo lo que no viene de `misiones/prologo.md` está por revisar
  con el autor (cada archivo de `datos/` dice qué frases son del guion).
