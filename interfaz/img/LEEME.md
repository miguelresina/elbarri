# L’ARBRONX · Piezas de interfaz

El generador integrado de ChatGPT creó por separado los diez originales de `../origen/`. Cada base conserva su nombre. Con Python, Pillow y NumPy se recortó la silueta por alfa, se eliminaron halos, se redujo la paleta a tintas planas y se suavizaron los bordes por sobremuestreo 4×. Los PNG finales usan paleta indexada con transparencia.

## Piezas estirables

Cortes en píxeles de la imagen fuente, en orden **arriba, derecha, abajo, izquierda**. En las ocho bases se reflejó el lateral izquierdo y se prolongaron las secciones rectas para igualar las esquinas de cada par. Se revisó cada pieza a tamaño nativo y ampliada a 520 px de ancho y 10 px más de alto. El script comprueba en el PNG que todas las columnas del tramo horizontal sean idénticas entre sí y todas las filas del vertical también.

| PNG | Tamaño | Corte 9C | Original y acabado |
|---|---|---|---|
| boton-barra.png | 192×96 | 39 41 39 41 | Botón crema con brillo superior y canto tostado. Se ajustó el ancho por el centro. |
| boton-barra-activo.png | 192×96 | 39 41 39 41 | Botón mostaza hundido sin canto. Se igualó la máscara al botón en reposo. |
| panel.png | 240×240 | 30 30 30 30 | Tarjeta de yeso. Se aplanó el grano y se conservó el canto inferior. |
| pestana.png | 160×88 | 23 23 8 23 | Carpeta. Se usó el lateral con curva superior y base recta, eliminando el saliente y rellenando el hueco central. |
| marcador.png | 240×112 | 39 39 39 39 | Placa del dinero. Se unificó el fondo oscuro y se conservó el filete crema fino. |
| barra-marco.png | 240×40 | 19 24 19 24 | Canal vacío. Se mantuvieron el rebaje interior y los extremos redondos. Para conservarlos circulares, variar solo el ancho. |
| aviso.png | 240×96 | 20 20 20 20 | Cartela oscura. Se uniformaron el filo crema ancho y el brillo superior. |
| rotulo.png | 200×72 | 16 16 16 16 | Cerámica de calle. Se limpió el centro crema y se ajustó el marco a teja #B5522F. |

Ejemplo CSS para mostrar el panel a media escala. Usar los cortes originales sin unidades y ajustar el grosor CSS a la escala de pantalla. Mantener el tamaño de la caja por encima de la suma de sus bordes en cada eje.

```css
.panel {
  border: 15px solid transparent;
  border-image: url("panel.png") 30 30 30 30 fill / 15px stretch;
}
```

## Botones redondos

Todos miden 192×192 px. Escalar proporcionalmente, sin corte 9C. El generador creó `boton-redondo.png` con cara crema y canto caramelo y `boton-redondo-pulsado.png` con cara más oscura y sin canto. Se aplicó la silueta de reposo a ambos estados.

El script lee cada PNG base ya cuantizado y tiñe la cara, el brillo y el canto según su luminosidad. Mantiene el contorno #2B1F1A y el canal alfa. La cara pulsada usa el 84 % de cada componente RGB del color de reposo.

| Cara | Reposo | Pulsado |
|---|---|---|
| #3E8E5A | boton-redondo-verde.png | boton-redondo-verde-pulsado.png |
| #3B6FB5 | boton-redondo-azul.png | boton-redondo-azul-pulsado.png |
| #D8648F | boton-redondo-rosa.png | boton-redondo-rosa-pulsado.png |
| #C4392F | boton-redondo-rojo.png | boton-redondo-rojo-pulsado.png |
| #E9A820 | boton-redondo-mostaza.png | boton-redondo-mostaza-pulsado.png |
| #2F6F73 | boton-redondo-petroleo.png | boton-redondo-petroleo-pulsado.png |

Desde `prototipo/interfaz/`, ejecutar `python3 preparar.py` para regenerar los 22 PNG y las vistas de comprobación `prueba.png` y `colores.png` a partir de los originales locales.

## Hecha a mano (no es del generador)

`pestana-activa.png` (160×88, corte 23 23 8 23): `pestana.png` con la cara teñida de mostaza #E9A820, para la pestaña elegida.
