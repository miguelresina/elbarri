# Hoja de fotogramas de una cinemática, para verla de un vistazo (necesita Pillow):
#   /usr/bin/python3 js/cine/herramientas/hoja.py <carpeta de capturas.mjs> <salida.jpg> [título]
# Las del autor están en capturas/cine/hojas/.
import sys, glob, os
from PIL import Image, ImageDraw
fs = sorted(glob.glob(os.path.join(sys.argv[1], 't*.png')))
cols = 4; w, h = 422, 195
c = Image.new('RGB', (cols * w, 22 + ((len(fs) + cols - 1) // cols) * (h + 14)), '#15171c'); d = ImageDraw.Draw(c)
d.text((6, 5), (sys.argv[3] if len(sys.argv) > 3 else '') + f' · {len(fs)} fotogramas a 844×390', fill='white')
for k, f in enumerate(fs):
    im = Image.open(f).convert('RGB').resize((w, h), Image.LANCZOS); x, y = (k % cols) * w, 22 + (k // cols) * (h + 14)
    c.paste(im, (x, y + 14)); d.text((x + 4, y + 2), os.path.basename(f)[1:-4] + ' s', fill='#ffd34d')
c.save(sys.argv[2], quality=86)
