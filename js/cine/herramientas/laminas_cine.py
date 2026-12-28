"""Atlas de las cinemáticas: poses de las láminas extra, objetos y decorados.

Uso (desde cualquier sitio):  /usr/bin/python3 prototipo/js/cine/herramientas/laminas_cine.py [quien…]
    --revisar CARPETA   además, hojas con la cara de cada figura y su boca marcada, para revisar

Escribe prototipo/sprites/cine/<quien>/atlas.png y .json (mismo formato que sprites/<quien>/, para
js/plano/figura-plana.js con base «sprites/cine/») y prototipo/sprites/cine/decorados/*.png. No toca
los atlas del juego: las vistas de giro y de juego se copian de ellos. El recorte es el mismo del
tráiler (trailer/preparar_figuras.py: separador de sujeto de macOS, en local).

Bocas: decisión del autor (27-12-2026): no se dibuja nada dentro de la boca; quien habla se mueve
(cine/figuras.js). Por eso el atlas sale sin `boca`. Con --bocas se guarda la posición de la boca de
cada figura ([x, y, ancho] en fracción del recorte, lo que usa js/plano/figura-plana.js): se estima por
la silueta (`boca_auto`) y bocas_cine.json la corrige, {quien: {figura: [x, y, ancho]}} en fracción de
la celda de la hoja de revisión, o null para dejar esa figura sin boca.
"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFilter

AQUI = os.path.dirname(os.path.abspath(__file__))
PROTO = os.path.abspath(os.path.join(AQUI, '..', '..', '..'))
RAIZ = os.path.dirname(PROTO)
sys.path.insert(0, os.path.join(RAIZ, 'trailer'))
import preparar_figuras as T                                    # sujeto, trocear, pelar, limpiar

SAL = os.path.join(PROTO, 'sprites', 'cine')
BOCAS = os.path.join(AQUI, 'bocas_cine.json')
ALTO_FIG = 440          # px de una figura de pie en el atlas
ANCHO_ATLAS = 2048


def L(quien, n, nombre):
    return f'{quien}/originales/{quien}-lamina-{n}-{nombre}.png'


def E(quien, nombre):
    return f'{quien}/originales/{quien}-extra-{nombre}.png'


def giro(q):
    return L(q, '01', 'giro-de-modelo')


def juego(q):
    return L(q, '04', 'poses-de-juego')


def accion(q):
    return L(q, '05', 'accion-propia')


# Una hoja: (archivo, figuras que tiene, altura de referencia, {nombre: índice | (índice, mira) | (índice, mira, alto)}).
# Referencia: (índice de una figura de pie, su altura en metros); las demás salen a la misma escala.
def hoja(archivo, n, ref, poses):
    return {'archivo': archivo, 'n': n, 'ref': ref, 'poses': poses}


def de_juego(q, alto, mira=1, extra=None, marcha=None):
    """Lámina 4: frente, andar, correr, agachado, puñetazo, susto, sentado. `marcha`: hacia dónde miran
    andar y correr cuando no es lo mismo que el puñetazo (hay láminas que andan hacia la izquierda)."""
    marcha = mira if marcha is None else marcha
    poses = {'andar': (1, marcha), 'correr': (2, marcha), 'agachado': 3, 'punetazo': (4, mira), 'susto': 5, 'sentado': 6}
    poses.update(extra or {})
    return hoja(juego(q), 7, (0, alto), poses)


# nombre de salida -> (atlas de giro del que se copian las vistas, altura, hojas, alias)
PERSONAJES = {
    'trejo': ('trejo', 1.75, [
        hoja(E('trejo', '01-poses-de-el-favor'), 6, (0, 1.75), {'cruzado': 0, 'niega': 1, 'senala': 2, 'abajo': 3, 'paquete': 4, 'paqueteBajo': 5}),
        hoja(E('trejo', '02-poses-de-historia'), 7, (2, 1.75), {'recibe': 0, 'hojea': 1, 'escucha': 2, 'habla': 3, 'celebra': 4, 'hundido': 5, 'serio': 6}),
        hoja(E('trejo', '04-poses-de-calle'), 4, (0, 1.75), {'mochila': 0, 'guarda': 1, 'entrega': 2, 'banco': 3}),
        hoja(E('trejo', '09-en-el-escenario'), 3, (1, 1.95), {'rapSenala': 0, 'rapArriba': 1, 'rapAgachado': (2, -1)}),
    ], {'escribir': 'libreta', 'negar': 'niega', 'senalar': 'senala', 'mirarAbajo': 'abajo', 'cogerConDos': 'paquete', 'cabizbajo': 'abajo', 'dar': 'entrega'}),
    'nino': (None, 1.3, [
        hoja(E('trejo-nino', '01-giro'), 4, (0, 1.3), {'frente': 0, 'lado': (1, -1), 'espalda': 2, 'cuartos': (3, -1)}),
        hoja(E('trejo-nino', '02-poses'), 3, (0, 1.3), {'andar': (0, -1), 'sentadoBanco': 1, 'pinta': (2, 1)}),
        hoja(E('trejo-nino', '04-poses-de-la-llegada'), 4, (3, 1.3), {'mano': 0, 'mira': 1, 'libreta': 2, 'maleta': 3}),
    ], {'sentado': 'sentadoBanco'}),
    'iaia': ('iaia', 1.52, [
        hoja(E('iaia', '01-poses-de-cinematica'), 5, (0, 1.52), {'abierta': 0, 'bolillos': 1, 'rine': 2, 'carro': 3, 'saluda': 4}),
        hoja(E('iaia', '04-gafas-y-nino'), 5, (0, 1.52), {'gafas': 0, 'sentada': 2, 'conNino': 3, 'conNinoAnda': (4, -1)}),
        hoja(E('iaia', '03-poses-de-la-llegada'), 4, (1, 1.52), {'daMano': 1, 'miraAbajo': 2}),
    ], {'sentado': 'sentada', 'brazosAbiertos': 'abierta'}),
    'smau': ('smau', 1.62, [
        hoja(E('smau', '01-poses-de-el-favor'), 8, (0, 1.62), {'abierto': 0, 'abraza': (1, -1), 'ofrece': 2, 'senala': 3, 'cabizbajo': 4, 'llora': 5, 'suplica': 6, 'crecido': 7}),
        hoja(E('smau', '02-poses-de-historia'), 6, (0, 1.62), {'mochila': 0, 'manosArriba': 1, 'hojea': 2, 'guardaMovil': 3, 'rapea': 4, 'sentado': 5}),
        hoja(E('smau', '04-poses-de-la-libreta'), 4, (0, 1.62), {'foto': 0, 'ofreceCinta': 1, 'movil': 2, 'escondeLibreta': 3}),
        hoja(E('smau', '05-declarando'), 3, (0, 1.3), {'colega': 0, 'victima': 1, 'fantasma': 2}),
    ], {'brazosAbiertos': 'abierto', 'abrazo': 'abraza', 'llorar': 'llora', 'suplicar': 'suplica', 'senalar': 'senala', 'firmeza': 'crecido', 'dar': 'ofreceCinta'}),
    'porron': ('porron', 1.86, [
        hoja(E('porron', '01-poses-de-cinematica'), 5, (1, 1.86), {'esposado': 0, 'jarras': 1, 'bebe': 2, 'saluda': 3, 'senala': 4}),
        hoja(E('porron', '03-poses-del-porche'), 4, (2, 1.86), {'palillo': 0, 'bolsa': 1, 'cruzado': 2, 'reojo': 3}),
    ], {'sentado': 'palillo', 'senalar': 'senala', 'dar': 'bolsa', 'contar': 'senala'}),
    'robocop': ('robocop', 1.8, [
        hoja(E('robocop', '01-poses-de-cinematica'), 5, (3, 1.8), {'detiene': (0, -1), 'megafono': 1, 'multa': 2, 'jarras': 3, 'senala': 4}),
        de_juego('robocop', 1.8),
    ], {'senalar': 'senala'}),
    'kcho': (None, 1.74, [
        hoja(giro('kcho'), 4, (0, 1.74), {'frente': 0, 'lado': (1, -1), 'espalda': 2, 'cuartos': (3, -1)}),
        hoja(E('kcho', '01-poses-de-cinematica'), 4, (3, 1.74), {'sentado': 0, 'sentadoCruzado': 1, 'guitarra': 2, 'senala': 3}),
    ], {'senalar': 'senala'}),
    'brian': ('brian', 1.76, [
        hoja(E('brian', '01-poses-de-cinematica'), 4, (3, 1.76), {'vaso': 0, 'sentado': 1, 'perro': 2, 'cruzado': 3}),
    ], {}),
    'nome': ('nome', 1.66, [
        hoja(E('nome', '01-poses-de-cinematica'), 5, (2, 1.66), {'movil': 0, 'pinta': 1, 'saluda': 2, 'bote': 3, 'sentado': 4}),
    ], {}),
    'bigs': ('bigs', 1.84, [
        hoja(E('bigs', '01-giro-con-toga'), 4, (0, 1.84), {'toga': 0, 'togaLado': (1, -1), 'togaEspalda': 2, 'togaCuartos': (3, -1)}),
        hoja(E('bigs', '02-poses-de-cinematica'), 4, (1, 1.84), {'alega': 0, 'papeles': 1, 'habla': 2, 'saluda': 3}),
    ], {}),
    'yuri': ('yuri', 1.8, [de_juego('yuri', 1.8), hoja(accion('yuri'), 3, (0, 1.8), {'spray': 0, 'pinta': (1, 1)})], {}),
    'capataz': ('capataz', 1.82, [de_juego('capataz', 1.82, marcha=-1), hoja(accion('capataz'), 3, (0, 1.82), {'llave': 0})], {}),
    'nabil': ('nabil', 1.74, [de_juego('nabil', 1.74), hoja(accion('nabil'), 3, (0, 1.74), {'llaves': 0})], {}),
    'roberto': ('roberto', 1.76, [de_juego('roberto', 1.76), hoja(accion('roberto'), 3, (0, 1.76), {'silbato': 0, 'llaves': 1})], {}),
    'juampi': ('juampi', 1.74, [de_juego('juampi', 1.74), hoja(accion('juampi'), 3, (0, 1.74), {'movil': 0, 'telefono': 1})], {}),
    'jony-melavo': ('jony-melavo', 1.76, [de_juego('jony-melavo', 1.76)], {}),
    'macario': ('macario', 1.74, [de_juego('macario', 1.74, marcha=-1), hoja(accion('macario'), 3, (1, 1.74), {'mechero': 0, 'saluda': 1, 'movil': 2})], {}),
    'frammy': ('frammy', 1.72, [de_juego('frammy', 1.72), hoja(accion('frammy'), 3, (0, 1.72), {'silbato': 0, 'baila': 1, 'saluda': 2})], {}),
    'gamba': ('gamba', 1.74, [de_juego('gamba', 1.74, marcha=-1)], {}),
    'lobo': ('lobo', 1.82, [
        hoja(juego('lobo'), 7, (0, 1.82), {'andar': (1, -1), 'correr': (2, 1), 'agachado': 3, 'punetazo': (4, 1), 'susto': 5, 'sentado': 6}),
        hoja(accion('lobo'), 3, (2, 1.82), {'piensa': 2}),
    ], {}),
    'cliente': (None, 1.72, [hoja('figurantes/originales/figurante-cliente.png', 3, (2, 1.72), {'frente': 2, 'lado': (1, 1), 'espalda': 0, 'mano': (1, 1)})], {}),
    'silbido-tipo': ('silbido-tipo', 1.74, [], {}),
    'nave-tipo': ('nave-tipo', 1.8, [], {}),
}

# Piezas sueltas y decorados: nombre -> (lámina, nº de figuras, índice) o (lámina, None) para la lámina entera sin el título.
OBJ = 'objetos/originales/objetos-'
DEC = 'decorados/originales/decorado-'
PIEZAS = {
    'paquete': (OBJ + '01-paquete-libreta-fotos-maleta-mochila-movil.png', 11, 1),
    'libreta': (OBJ + '01-paquete-libreta-fotos-maleta-mochila-movil.png', 11, 3),
    'libretaAbierta': (OBJ + '01-paquete-libreta-fotos-maleta-mochila-movil.png', 11, 4),
    'fotoPagina': (OBJ + '01-paquete-libreta-fotos-maleta-mochila-movil.png', 11, 7),
    'puerta': (OBJ + '02-puerta-micro-megafono-lona-vaso-bolsa-banco.png', 7, 0),
    'megafono': (OBJ + '02-puerta-micro-megafono-lona-vaso-bolsa-banco.png', 7, 1),
    'bancoCuartos': (OBJ + '02-puerta-micro-megafono-lona-vaso-bolsa-banco.png', 7, 4),
    'lonaBulto': (OBJ + '03-lona-y-banco.png', 5, 1),
    'lonaSuelo': (OBJ + '03-lona-y-banco.png', 5, 2),
    'banco': (OBJ + '03-lona-y-banco.png', 5, 3),
    'mesa': (OBJ + '04-mesa-de-la-cena-y-sillas.png', 6, 0),
    'silla': (OBJ + '04-mesa-de-la-cena-y-sillas.png', 6, 2),
    'muroFirma': (DEC + '03-muro-y-banco.png', 5, 0),
    'muroLiso': (DEC + '03-muro-y-banco.png', 5, 2),
    'lemuria': (DEC + '01-masia-okupada-frontal.png', None),
    'correfoc': (DEC + '04-correfoc.png', None),
    'sala': (DEC + '05-sala-de-vistas.png', None),
}

_hojas = {}
CON_BOCA = '--bocas' in sys.argv      # decisión del autor (27-12-2026): sin óvalo en la boca; al hablar, la figura se mueve
BOCAS_JUEGO = {}
SIN_BOCA = ('lado', 'espalda', 'togaLado', 'togaEspalda', 'andar', 'correr', 'agachado', 'punetazo', 'susto', 'pinta')


def figuras_de(archivo, n):
    if (archivo, n) not in _hojas:
        im, fondo = T.sujeto(archivo)
        _hojas[(archivo, n)] = (T.trocear(im, n, True), fondo)
    piezas, fondo = _hojas[(archivo, n)]
    if len(piezas) != n:
        print(f'  OJO {archivo}: esperaba {n} figuras y salen {len(piezas)}')
    return piezas, fondo


def figura(archivo, n, i):
    piezas, fondo = figuras_de(archivo, n)
    q = archivo.split('/')[0]
    return T.limpiar(T.pelar(piezas[min(i, len(piezas) - 1)], fondo, q in T.ROPA_CLARA))


def recortes(quien):
    """{nombre: (imagen, altura en m, mira)} de un personaje, y sus alias."""
    base, altura, hojas, alias = PERSONAJES[quien]
    res = {}
    if base:
        d = json.load(open(os.path.join(PROTO, 'sprites', base, 'atlas.json')))
        im = Image.open(os.path.join(PROTO, 'sprites', base, 'atlas.png')).convert('RGBA')
        BOCAS_JUEGO[quien] = {n: v['boca'] for n, v in d['vistas'].items() if 'boca' in v}
        for nombre, v in d['vistas'].items():
            res[nombre] = (im.crop((v['x'], v['y'], v['x'] + v['w'], v['y'] + v['h'])), v['alto'], v['mira'])
    for h in hojas:
        ref_i, ref_m = h['ref']
        piezas, _ = figuras_de(h['archivo'], h['n'])
        ref = piezas[min(ref_i, len(piezas) - 1)].height
        for nombre, p in h['poses'].items():
            p = p if isinstance(p, tuple) else (p,)
            fig = figura(h['archivo'], h['n'], p[0])
            res[nombre] = (fig, p[2] if len(p) > 2 else round(ref_m * fig.height / ref, 3), p[1] if len(p) > 1 else 0)
    return res, alias, altura


def celda_cara(im):
    """Cuadrado sobre la cabeza que enseña la hoja de revisión: (x0, lado)."""
    lado = int(im.height * 0.42)
    a = im.split()[3].crop((0, 0, im.width, max(1, int(im.height * 0.2)))).resize((im.width, 1), Image.BOX)
    col = list(a.getdata())
    total = sum(col) or 1
    cx = sum(x * v for x, v in enumerate(col)) / total
    return int(cx - lado / 2), lado


def boca_auto(im, mira):
    """Boca estimada por la silueta: la cabeza acaba en el cuello (la fila más estrecha bajo su parte más ancha)."""
    w, h = im.size
    a = im.split()[3].point(lambda v: 255 if v > 128 else 0)
    px = a.load()
    filas = []
    for y in range(int(h * 0.5)):
        xs = [x for x in range(w) if px[x, y]]
        filas.append((xs[0], xs[-1]) if xs else None)
    anchos = [(f[1] - f[0]) if f else 0 for f in filas]
    if not any(anchos):
        return None
    tope = int(h * 0.3)
    ymax = max(range(min(tope, len(anchos))), key=lambda y: anchos[y])
    cuello = min(range(ymax, min(len(anchos), ymax + int(h * 0.22))), key=lambda y: anchos[y] if anchos[y] else 9e9)
    ancho = anchos[ymax]
    y = cuello - ancho * 0.2
    f = filas[max(0, min(len(filas) - 1, int(y)))] or filas[ymax]
    x = (f[0] + f[1]) / 2 + mira * ancho * 0.12
    return [round(x / w, 4), round(y / h, 4), round(ancho * 0.26 / w, 4)]


def montar(quien, bocas):
    figs, alias, altura = recortes(quien)
    heredadas, puestas = BOCAS_JUEGO.get(quien, {}), {}
    for base in ('frente', 'lado', 'espalda', 'cuartos'):      # el juego elige entre estas cuatro: no puede faltar ninguna
        figs.setdefault(base, figs['frente'])
    escala = ALTO_FIG / altura
    trozos = []
    for nombre, (im, alto, mira) in figs.items():
        h = max(1, round(alto * escala))
        trozos.append((nombre, im.resize((max(1, round(im.width * h / im.height)), h), Image.LANCZOS), alto, mira))
    x = y = 4
    fila = 0
    sitios = {}
    for nombre, im, alto, mira in trozos:
        if x + im.width + 4 > ANCHO_ATLAS:
            x, y, fila = 4, y + fila + 8, 0
        sitios[nombre] = (x, y)
        x += im.width + 8
        fila = max(fila, im.height)
    atlas = Image.new('RGBA', (ANCHO_ATLAS, y + fila + 4), (0, 0, 0, 0))
    datos = {'nombre': quien, 'altura': altura, 'alias': alias, 'ancho': atlas.width, 'alto': atlas.height, 'vistas': {}}
    for nombre, im, alto, mira in trozos:
        x, y = sitios[nombre]
        atlas.paste(im, (x, y))
        caja = {'x': x, 'y': y, 'w': im.width, 'h': im.height}
        datos['vistas'][nombre] = {**caja, 'alto': alto, 'mira': mira}
        if nombre in SIN_BOCA:
            continue
        orig = figs[nombre][0]
        if nombre in bocas:
            if bocas[nombre]:
                x0, lado = celda_cara(orig)
                cx, cy, cw = bocas[nombre]
                puestas[nombre] = [round((x0 + cx * lado) / orig.width, 4), round(cy * lado / orig.height, 4), round(cw * lado / orig.width, 4)]
        elif nombre in heredadas:
            puestas[nombre] = heredadas[nombre]
        else:
            b = boca_auto(orig, mira)
            if b:
                puestas[nombre] = b
        if nombre in puestas and CON_BOCA:
            datos['vistas'][nombre]['boca'] = puestas[nombre]
    d = os.path.join(SAL, quien)
    os.makedirs(d, exist_ok=True)
    atlas.save(os.path.join(d, 'atlas.png'), optimize=True)
    with open(os.path.join(d, 'atlas.json'), 'w') as f:
        json.dump(datos, f, ensure_ascii=False, separators=(',', ':'))
    print(f'{quien}: {len(datos["vistas"])} figuras, {atlas.width}×{atlas.height}, {os.path.getsize(os.path.join(d, "atlas.png")) // 1024} KB')
    return figs, puestas


def por_color(archivo):
    """Lámina entera sin el título y sin el fondo liso que toca los bordes (relleno desde las esquinas)."""
    im = Image.open(os.path.join(T.LAM, archivo)).convert('RGB')
    im = im.crop((0, int(im.height * 0.09), im.width, im.height))
    marca = (255, 0, 255)
    for xy in ((0, 0), (im.width - 1, 0), (0, im.height - 1), (im.width - 1, im.height - 1), (im.width // 2, 0), (im.width // 2, im.height - 1)):
        if im.getpixel(xy) != marca:
            ImageDraw.floodfill(im, xy, marca, thresh=38)
    alfa = im.convert('RGB').point(lambda v: v)
    a = Image.new('L', im.size, 255)
    px, ap = im.load(), a.load()
    for y in range(im.height):
        for x in range(im.width):
            if px[x, y] == marca:
                ap[x, y] = 0
    a = a.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    out = Image.open(os.path.join(T.LAM, archivo)).convert('RGB')
    out = out.crop((0, int(out.height * 0.09), out.width, out.height))
    out.putalpha(a)
    return out.crop(a.getbbox())


def piezas():
    d = os.path.join(SAL, 'decorados')
    os.makedirs(d, exist_ok=True)
    medidas = {}
    for nombre, spec in PIEZAS.items():
        if spec[1] is None:
            if nombre == 'correfoc':
                im = por_color(spec[0])                            # el separador de sujeto se come el suelo de la plaza
            else:
                im = figura(spec[0], 1, 0)                         # decorado entero: su silueta, con la base recortada
        else:
            im = figura(*spec)
        im.thumbnail((1280, 1024))
        im.save(os.path.join(d, nombre + '.png'), optimize=True)
        medidas[nombre] = [im.width, im.height]
    mural().save(os.path.join(d, 'mural.png'), optimize=True)
    medidas['mural'] = [1280, 640]
    with open(os.path.join(d, 'medidas.json'), 'w') as f:
        json.dump(medidas, f, separators=(',', ':'))
    print(len(medidas), 'piezas')


def mural():
    """El mural de III-6 no tiene lámina: se compone con el muro liso, Robocop, un megáfono y su estribillo."""
    from PIL import ImageFont, ImageOps
    muro = figura(*PIEZAS['muroLiso']).convert('RGBA').resize((1280, 640), Image.LANCZOS)
    lienzo = Image.new('RGBA', (1280, 640), (0, 0, 0, 0))
    lienzo.paste(muro, (0, 0))
    robo = figura(E('robocop', '01-poses-de-cinematica'), 5, 1)
    robo = robo.resize((round(robo.width * 600 / robo.height), 600), Image.LANCZOS)
    # Contorno de espray alrededor de la figura, como pintada.
    borde = robo.split()[3].filter(ImageFilter.MaxFilter(13))
    lienzo.paste(Image.new('RGBA', robo.size, (30, 60, 140, 255)), (70, 30), borde)
    lienzo.paste(robo, (70, 30), robo)
    micro = figura(*PIEZAS['megafono'])
    micro = micro.resize((round(micro.width * 150 / micro.height), 150), Image.LANCZOS).rotate(-25, expand=True)
    lienzo.paste(micro, (420, 250), micro)
    d = ImageDraw.Draw(lienzo)
    try:
        f1 = ImageFont.truetype('/System/Library/Fonts/Supplemental/Impact.ttf', 104)
        f2 = ImageFont.truetype('/System/Library/Fonts/Supplemental/Impact.ttf', 82)
    except OSError:
        f1 = f2 = ImageFont.load_default()
    for (x, y, t, f, c) in ((600, 120, 'YO SOY LA LEY,', f1, (201, 48, 44)), (600, 250, 'LA LEY DEL', f2, (31, 63, 150)), (600, 350, 'PENEDÈS', f1, (201, 48, 44))):
        d.text((x + 5, y + 5), t, font=f, fill=(20, 20, 30, 200))
        d.text((x, y), t, font=f, fill=c + (255,))
    lienzo.putalpha(muro.split()[3])
    return lienzo


def hojas_de_revision(carpeta, quien, figs, puestas):
    """Cara de cada figura, con una marca cada 10 % de la celda y la boca en verde."""
    os.makedirs(carpeta, exist_ok=True)
    celda, cols = 200, 8
    nombres = [n for n in figs if n not in SIN_BOCA]
    filas = (len(nombres) + cols - 1) // cols
    c = Image.new('RGB', (celda * cols, (celda + 14) * filas), '#20242c')
    d = ImageDraw.Draw(c)
    for k, n in enumerate(nombres):
        im = figs[n][0]
        x0, lado = celda_cara(im)
        cara = Image.new('RGB', (lado, lado), '#8899aa')
        cara.paste(im, (-x0, 0), im)
        cara = cara.resize((celda, celda))
        px, py = (k % cols) * celda, (k // cols) * (celda + 14)
        c.paste(cara, (px, py + 14))
        d.text((px + 3, py + 1), f'{quien[:5]}.{n}', fill='white')
        for t in range(0, celda + 1, 20):
            g = 10 if t % 100 == 0 else 5
            d.line((px, py + 14 + t, px + g, py + 14 + t), fill='black')
            d.line((px + t, py + 14, px + t, py + 14 + g), fill='black')
        if n in puestas:
            x, y, w = puestas[n]
            cx, cy = (x * im.width - x0) * celda / lado, y * im.height * celda / lado
            r = w * im.width * celda / lado / 2
            d.line((px + cx - r, py + 14 + cy, px + cx + r, py + 14 + cy), fill='#00ff40', width=2)
    c.save(os.path.join(carpeta, quien + '.jpg'), quality=88)


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if a != '--bocas']
    revisar = None
    if '--revisar' in args:
        i = args.index('--revisar')
        revisar = args[i + 1]
        del args[i:i + 2]
    todas = json.load(open(BOCAS)) if os.path.exists(BOCAS) else {}
    for quien in [a for a in args if a != 'decorados'] or ([] if args else list(PERSONAJES)):
        bocas = todas.get(quien, {})
        figs, puestas = montar(quien, bocas)
        if revisar:
            hojas_de_revision(revisar, quien, figs, puestas)
    if not args or 'decorados' in args:
        piezas()
