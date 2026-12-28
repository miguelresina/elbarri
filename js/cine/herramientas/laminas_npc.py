"""Atlas de los personajes genéricos (agentes, vecinos y pelaos) para el mundo y las cinemáticas.

Uso:  /usr/bin/python3 prototipo/js/cine/herramientas/laminas_npc.py [--hoja SALIDA.jpg]

Lee personajes/referencias/laminas/npc/originales/npc-0N-*.png (encargo: ENCARGO-NPC-CHATGPT.md): dos filas
de cuatro figuras. Escribe prototipo/sprites/<quien>/atlas.png y .json, en el formato de js/plano/figura-plana.js.
El recorte es el del tráiler (trailer/preparar_figuras.py: separador de sujeto de macOS, en local).
"""
import json, os, sys
from PIL import Image, ImageDraw
import laminas_cine as C
T = C.T

GIRO = {'frente': (0, 0), 'lado': (1, -1), 'espalda': (2, 0), 'cuartos': (3, -1)}
def fila(n, poses): return {k: (n * 4 + i, m) for k, (i, m) in poses.items()}
# quien: (nombre, altura en m, lámina, {vista: (índice de figura 0-7, mira)}, ropa del color del fondo)
NPC = {
    'agente': ('Agente', 1.80, 'npc-01-agente-hombre', {**GIRO, **fila(1, {'andar': (0, 1), 'correr': (1, 1), 'alto': (2, 1), 'detiene': (3, 1)})}, False),
    'agente-mujer': ('Agente', 1.68, 'npc-02-agente-mujer', {**GIRO, **fila(1, {'andar': (0, 1), 'correr': (1, 1), 'alto': (2, 1), 'multa': (3, 1)})}, False),
    'vecina-mayor': ('Vecina', 1.55, 'npc-03-vecinos-a', GIRO, False),
    'vecino-mayor': ('Vecino', 1.66, 'npc-03-vecinos-a', fila(1, GIRO), False),
    'vecina': ('Vecina', 1.64, 'npc-04-vecinos-b', GIRO, False),
    'obrero': ('Vecino', 1.74, 'npc-04-vecinos-b', fila(1, GIRO), False),
    'chica': ('Vecina', 1.60, 'npc-05-vecinos-c', GIRO, False),
    'chico': ('Vecino', 1.84, 'npc-05-vecinos-c', fila(1, GIRO), False),
    'pelao-1': ('Un pelao', 1.76, 'npc-06-pelaos', GIRO, True),
    'pelao-2': ('Un pelao', 1.80, 'npc-06-pelaos', fila(1, GIRO), True),
}
ALTO = 512
_hojas = {}


def montar(quien):
    nombre, altura, lamina, vistas, clara = NPC[quien]
    archivo = f'npc/originales/{lamina}.png'
    if archivo not in _hojas:                                   # estas láminas no llevan título: no se descarta la franja de arriba
        im, fondo = T.sujeto(archivo)
        _hojas[archivo] = (T.trocear(im, 8, False), fondo)
    piezas, fondo = _hojas[archivo]
    if len(piezas) != 8:
        print(f'  OJO {archivo}: esperaba 8 figuras y salen {len(piezas)}')
    ref = piezas[vistas['frente'][0]].height
    x, figs = 6, []
    for v, (i, mira) in vistas.items():
        # Ropa blanca sobre fondo gris claro: pelar el halo se come el chándal, así que esas figuras van sin pelar.
        im = T.limpiar(piezas[i] if clara else T.pelar(piezas[i], fondo, False))
        alto = round(altura * im.height / ref, 3)
        h = max(1, round(ALTO * alto / altura))
        im = im.resize((max(1, round(im.width * h / im.height)), h), Image.LANCZOS)
        figs.append((v, im, alto, mira, x))
        x += im.width + 6
    atlas = Image.new('RGBA', (x, max(f[1].height for f in figs) + 12), (0, 0, 0, 0))
    datos = {'nombre': nombre, 'altura': altura, 'alias': {}, 'ancho': atlas.width, 'alto': atlas.height, 'vistas': {}}
    for v, im, alto, mira, x in figs:
        atlas.paste(im, (x, 6))
        datos['vistas'][v] = {'x': x, 'y': 6, 'w': im.width, 'h': im.height, 'alto': alto, 'mira': mira}
    sal = os.path.join(C.PROTO, 'sprites', quien)
    os.makedirs(sal, exist_ok=True)
    atlas.save(os.path.join(sal, 'atlas.png'), optimize=True)
    json.dump(datos, open(os.path.join(sal, 'atlas.json'), 'w'), ensure_ascii=False, indent=1)
    print(f'{quien}: {len(figs)} figuras, {atlas.width}×{atlas.height}')
    return atlas, datos


if __name__ == '__main__':
    hechos = [(q, *montar(q)) for q in NPC]
    if '--hoja' in sys.argv:
        # Hoja de revisión sobre fondo oscuro, con una flecha hacia donde dice el atlas que mira cada figura.
        w = max(a.width for _, a, _ in hechos)
        hoja = Image.new('RGB', (w, sum(a.height + 22 for _, a, _ in hechos)), (40, 44, 52)); d = ImageDraw.Draw(hoja); y = 0
        for q, a, datos in hechos:
            d.text((6, y + 4), f"{q} · {datos['altura']} m", fill='white'); hoja.paste(a, (0, y + 22), a)
            for v, c in datos['vistas'].items():
                d.text((c['x'], y + 22), v + {1: ' →', -1: ' ←', 0: ''}[c['mira']], fill=(255, 211, 77))
            y += a.height + 22
        hoja.save(sys.argv[sys.argv.index('--hoja') + 1], quality=86)
