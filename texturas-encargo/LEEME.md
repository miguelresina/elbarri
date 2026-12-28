# Texturas de encargo

Hojas de texturas dibujadas fuera del juego (las genera el autor). Sustituyen a la capa del atlas pintada por código
que tiene el mismo nombre. Por defecto se cargan las de `arte/` (decisión del autor, 28-12-2026); `?texturas=codigo`
vuelve a las pintadas por código y `?texturas=<carpeta>` carga otra tanda.

- Carpeta de las hojas del autor: `originales/` → `?texturas=originales`. Otra tanda para comparar va en otra carpeta
  al lado (por ejemplo `codex/` → `?texturas=codex`). Nombre de carpeta: letras, números y guiones.
- Cada hoja: PNG cuadrado (1024×1024), cuadrícula 2×2 de cuatro texturas repetibles de 512 px. Orden de las celdas:
  arriba izquierda, arriba derecha, abajo izquierda, abajo derecha.

| Archivo | Capas (en ese orden) |
|---|---|
| `tex-01-paredes-a.png` | `f_liso`, `f_viejo`, `f_piedra`, `f_mamp` (muy claras: el juego las tiñe) |
| `tex-02-paredes-b.png` | `f_ladrillo`, `f_rayado`, `f_esgrafiado`, `f_azulejo` (también claras) |
| `tex-03-tejados.png` | `teja`, `teja2`, `teja_verde`, `azotea` |
| `tex-04-suelos.png` | `asfalto`, `adoquin`, `losa`, `tierra` |
| `tex-05-piedra-y-chapa.png` | `silleria`, `mamposteria`, `chapa`, `n_muro` |

- Una hoja que falta se salta (esas capas siguen pintadas por código). Qué se ha cargado:
  `import('/js/texturas.js').then(m => m.estadoEncargo)` en la consola.
- Costuras: el juego funde cada borde con el de enfrente en una franja de 1/16 del lado; `&costuras=0` lo quita.
- En el juego cada capa ocupa 256 px (128 en el perfil bajo): la hoja se reduce al cargarla.
- Código: `js/texturas.js` (`HOJAS_ENCARGO`, `cargarEncargo`, `pintarEncargo`). Comparar en captura:
  `node herramientas/capturas-graficos.mjs encargo "&texturas=originales"`.
- `arte/` → `?texturas=arte`: las 20 texturas ya recortadas, una imagen por capa (`<capa>.webp`, 256 px, 188 KB en
  total). Son las del autor (hojas generadas con ChatGPT a partir de su encargo; Codex las recortó y las pasó a WebP,
  28-12-2026). Las cinco hojas PNG de 1024 px de las que salen no están en el juego (2,5 MB): quedan en
  `/Users/bigs/Documents/Codex/2026-12-28/vas-a-dibujar-texturas-para-un/outputs/`. `originales/` está vacía.
- `&sin=asfalto,teja` deja esas capas pintadas por código, para descartar una textura que quede peor.
- Las carpetas de imágenes sueltas se declaran en `SUELTAS_ENCARGO` (`js/texturas.js`); las demás se leen como hojas 2×2.
- Licencia: obra generada por encargo del autor para este juego; sin material de terceros conocido.
