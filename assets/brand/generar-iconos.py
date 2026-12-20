# Genera los íconos de LESS («Sello del menos») a partir de la geometría en unidades de 120.
# Uso: python assets/brand/generar-iconos.py <carpeta-de-salida>  (luego copiar los PNG a assets/images/)
from PIL import Image, ImageDraw
import sys, os
OUT = sys.argv[1]
VIOLET = (94, 67, 163, 255)
WHITE = (255, 255, 255, 255)
SS = 4  # supersampling

def draw(size, unit_px, center, *, bg=None, rings=0, ring_alpha=56, seal=True, bar_color=VIOLET, seal_color=WHITE, rounded=0):
    S = size * SS; u = unit_px * SS; cx = cy = center * SS
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if bg:
        if rounded: d.rounded_rectangle([0, 0, S - 1, S - 1], radius=rounded * SS, fill=bg)
        else: d.rectangle([0, 0, S, S], fill=bg)
    if rings:
        ring = Image.new('RGBA', (S, S), (0, 0, 0, 0)); rd = ImageDraw.Draw(ring)
        for i in range(rings):
            r = 6 * (i + 1) * u
            rd.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(255, 255, 255, ring_alpha), width=max(1, round(1.2 * u)))
        if rounded:
            mask = Image.new('L', (S, S), 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, S - 1, S - 1], radius=rounded * SS, fill=255)
            ring.putalpha(Image.composite(ring.getchannel('A'), Image.new('L', (S, S), 0), mask))
        im = Image.alpha_composite(im, ring); d = ImageDraw.Draw(im)
    if seal:
        r = 26 * u
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=seal_color)
        bw, bh = 30 * u, 9 * u
        d.rounded_rectangle([cx - bw / 2, cy - bh / 2, cx + bw / 2, cy + bh / 2], radius=bh / 2, fill=bar_color)
    return im.resize((size, size), Image.LANCZOS)

def save(im, name, flatten=None):
    if flatten:
        base = Image.new('RGBA', im.size, flatten); base.alpha_composite(im); im = base.convert('RGB')
    im.save(os.path.join(OUT, name)); print(name, im.size)

# Ícono general / iOS: cuadrado sin transparencia (iOS aplica su máscara).
save(draw(1024, 1024 / 120, 512, bg=VIOLET, rings=9), 'icon.png', flatten=VIOLET)
# Android adaptativo: 108 dp de lienzo = 180 unidades; se ven ~72 dp = 120 unidades.
A = 432; ua = A / 180
save(draw(A, ua, A / 2, bg=VIOLET, rings=15, seal=False), 'android-icon-background.png', flatten=VIOLET)
save(draw(A, ua, A / 2), 'android-icon-foreground.png')
# Monocromo (Android 13+ íconos temáticos): sello blanco con el menos calado.
mono = draw(A, ua, A / 2, bar_color=(0, 0, 0, 0))
save(mono, 'android-icon-monochrome.png')
# Splash: sello blanco sobre fondo violeta (el color va en app.json).
save(draw(512, 512 / 60, 256), 'splash-icon.png')
# Vista previa con esquinas redondeadas, para revisar.
save(draw(256, 256 / 120, 128, bg=VIOLET, rings=9, rounded=60), 'preview-rounded.png')
