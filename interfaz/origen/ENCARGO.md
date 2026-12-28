# Encargo a ChatGPT (vía Codex): plantillas de la interfaz de L'ARBRONX

Juego de mundo abierto para móvil en horizontal, ambientado en un pueblo del Penedès. Uso privado entre amigos.
Mundo 3D de pocos polígonos y colores planos (yeso crema, teja, piedra, adoquín); los personajes son
muñecos tipo juguete de arcilla, recortados de láminas. La interfaz actual (círculos negros translúcidos con
borde blanco) se ve provisional y hay que sustituirla.

## Referencias (míralas antes de generar)

- `../../capturas/mandos/a-pie.png`: el juego hoy, con la interfaz que se sustituye.
- `../../capturas/dealing/01-negocio-precios.png`: un panel de hoy.
- `../../../personajes/referencias/laminas/RESUMEN-laminas-extra-todas.jpg`: personajes, decorados y objetos.

## Dirección de estilo: «ficha de juguete y rótulo de pueblo»

Piezas macizas como de juego de mesa: contorno grueso de tinta marrón muy oscura `#2B1F1A`, relleno plano,
un canto inferior más oscuro que da volumen (como una ficha de 6 px de grosor), un brillo plano y fino arriba.
Sin degradados suaves, sin cristal, sin desenfoques, sin neón. Paneles de papel/yeso crema `#F4E8CF` con
muy poco grano. Acentos: teja `#B5522F`, mostaza `#E9A820`, petróleo de grafiti `#2F6F73`, verde `#3E8E5A`,
azul `#3B6FB5`, rosa `#D8648F`, rojo `#C4392F`. Las placas sobre el mundo son oscuras y cálidas `#2E2420`
con un filo crema, para que se lean contra el cielo y la calle.

## Qué generar

Usa tu herramienta de generación de imágenes (la incluida en tu sesión de ChatGPT). **No uses ninguna API de
pago, clave de API ni servicio externo, y no instales paquetes.** Si no puedes generar imágenes así, para y dilo.

Una imagen por pieza, vista de frente (sin perspectiva), centrada, **sin texto, sin iconos, sin sombra
proyectada fuera de la pieza**, con **fondo transparente** (si hace falta, fondo de color croma plano y lo
quitas tú). Las piezas estirables (marcadas 9C) se usarán con `border-image` de CSS: **bordes rectos y
uniformes**, esquinas iguales, centro liso sin dibujos ni manchas que se deformen al estirar.

| Archivo | Pieza | Tamaño final (px) | 
|---|---|---|
| `boton-redondo.png` | botón redondo en reposo, cara crema clara | 192×192 |
| `boton-redondo-pulsado.png` | el mismo, hundido (sin canto, cara algo más oscura) | 192×192 |
| `boton-barra.png` 9C | botón rectangular de esquinas muy redondeadas, cara crema | 192×96 |
| `boton-barra-activo.png` 9C | el mismo, cara mostaza, hundido | 192×96 |
| `panel.png` 9C | tarjeta de menú de papel/yeso, contorno grueso, esquinas redondeadas | 240×240 |
| `pestana.png` 9C | pestaña de carpeta: esquinas superiores redondeadas, base recta | 160×88 |
| `marcador.png` 9C | placa oscura con filo crema para el dinero | 240×112 |
| `barra-marco.png` 9C | canal vacío de una barra de progreso | 240×40 |
| `aviso.png` 9C | cartela oscura para avisos cortos | 240×96 |
| `rotulo.png` 9C | rótulo de calle de pueblo, cerámica crema con filo teja | 200×72 |

Las variantes de color del botón redondo (verde, azul, rosa, rojo, mostaza, petróleo) sácalas **por script a
partir de `boton-redondo.png` y del pulsado** (teñir la cara y el canto, dejar el contorno oscuro), para que
todas sean idénticas en forma: `boton-redondo-<color>.png` y `boton-redondo-<color>-pulsado.png`.

## Entrega (todo dentro de esta carpeta `prototipo/interfaz/`)

- `origen/`: las imágenes tal como salen del generador.
- `img/`: las piezas finales, recortadas a su caja opaca (sin márgenes transparentes), al tamaño de la tabla,
  PNG con transparencia y ligeras (cuantizadas; ninguna de más de 40 KB). Usa Python con Pillow si está disponible.
- `img/LEEME.md`: de cada pieza, cómo se generó y el corte 9C en píxeles (arriba, derecha, abajo, izquierda)
  comprobado mirando la imagen: fuera de ese corte no puede quedar nada que se deforme al estirar.

No toques nada fuera de `prototipo/interfaz/`. Al terminar, di qué generó el generador de imágenes y qué hiciste
por script.
