# Genera los íconos de LESS («Billetera del menos», decisión 0032) a partir de la geometría en unidades de 120
# (el cuadrado del ícono mide 120 × 120). También escribe el logo en vector (logo.svg).
# Uso: python assets/brand/generar-iconos.py <carpeta-de-salida>   (luego copiar los PNG a assets/images/)
import math, os, sys
from PIL import Image, ImageDraw

OUT = sys.argv[1]
BLUE = (11, 87, 208, 255)      # #0B57D0, azul de la paleta de LESS
GREY = (95, 99, 104, 255)      # #5F6368, para LESS Dev
WHITE = (255, 255, 255, 255)
CLEAR = (0, 0, 0, 0)
SS = 4  # sobremuestreo para bordes suaves

# ---------------- geometría (unidades de 120) ----------------
BODY = (18, 42, 102, 96, 10)                 # billetera: x0, y0, x1, y1, radio
NOTCH = (80, 56.5, 112, 81, 12.25)           # broche: muesca redondeada en el borde derecho
CLASP = (93, 68.75, 6)                       # botón del broche (círculo)
MINUS = (33.5, 63.5, 70, 73.5)               # signo menos
CARD_GAP_Y = 37.5                            # la tarjeta asoma por encima de esta línea

def card_points():
    # Tarjeta inclinada que asoma detrás de la billetera; esquina superior derecha redondeada.
    pts = [(24, CARD_GAP_Y), (26.5, 36.2), (31, 33.4), (79.5, 19.6)]
    cx, cy, r = 83.2, 23.6, 4.6
    for a in range(-110, -20, 8):
        pts.append((cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a))))
    pts += [(94.8, 36.4), (94.5, CARD_GAP_Y)]
    return pts

def glyph(size, unit, ox, oy, fg=WHITE, hole=CLEAR, bg=None):
    """Billetera de color `fg` con el menos, la muesca y la separación en `hole`. Origen (ox, oy) en px."""
    S = size * SS
    u = unit * SS
    im = Image.new('RGBA', (S, S), bg or CLEAR)
    d = ImageDraw.Draw(im)
    P = lambda x, y: (ox * SS + x * u, oy * SS + y * u)
    # tarjeta
    d.polygon([P(x, y) for x, y in card_points()], fill=fg)
    # cuerpo
    x0, y0, x1, y1, r = BODY
    d.rounded_rectangle([*P(x0, y0), *P(x1, y1)], radius=r * u, fill=fg)
    # huecos: muesca del broche y el menos
    nx0, ny0, nx1, ny1, nr = NOTCH
    d.rounded_rectangle([*P(nx0, ny0), *P(nx1, ny1)], radius=nr * u, fill=hole)
    mx0, my0, mx1, my1 = MINUS
    d.rounded_rectangle([*P(mx0, my0), *P(mx1, my1)], radius=(my1 - my0) / 2 * u, fill=hole)
    # el cuerpo no pasa del borde derecho de la billetera
    d.rectangle([*P(x1, ny0 - 1), *P(112, ny1 + 1)], fill=bg or CLEAR)
    # botón del broche
    cx, cy, cr = CLASP
    d.ellipse([*P(cx - cr, cy - cr), *P(cx + cr, cy + cr)], fill=fg)
    return im.resize((size, size), Image.LANCZOS)

def flat(im, color):
    base = Image.new('RGBA', im.size, color)
    base.alpha_composite(im)
    return base.convert('RGB')

def save(im, name):
    im.save(os.path.join(OUT, name))
    print(name, im.size)

# Ícono general (iOS y tiendas): cuadrado completo, la plataforma aplica su máscara.
for color, name in [(BLUE, 'icon.png'), (GREY, 'icon-dev.png')]:
    save(flat(glyph(1024, 1024 / 120, 0, 0, hole=color, bg=color), color), name)

# Android adaptativo: 108 dp de lienzo = 180 unidades; se ven ~72 dp = 120 unidades (30 de margen).
A = 1024 / 180
fg = glyph(1024, A, 30 * A, 30 * A)  # billetera blanca con huecos transparentes
save(fg, 'android-icon-foreground.png')
save(fg, 'android-icon-foreground-dev.png')
save(fg, 'android-icon-monochrome.png')
for color, name in [(BLUE, 'android-icon-background.png'), (GREY, 'android-icon-background-dev.png')]:
    save(Image.new('RGB', (1024, 1024), color[:3]), name)

# Pantalla de carga: billetera blanca sobre el fondo azul de app.json (imageWidth la escala).
save(glyph(1024, 1024 / 120, 0, 0), 'splash-icon.png')

# Notificación (Android): silueta blanca, se ve pequeña en la barra.
save(glyph(96, 96 / 120, 0, 0), 'notification-icon.png')

# Logo en vector.
def svg_path_card():
    pts = card_points()
    return 'M' + ' L'.join(f'{x:.2f} {y:.2f}' for x, y in pts) + ' Z'
x0, y0, x1, y1, r = BODY
nx0, ny0, nx1, ny1, nr = NOTCH
mx0, my0, mx1, my1 = MINUS
cx, cy, cr = CLASP
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <!-- LESS · Billetera del menos (decisión 0032) -->
  <defs>
    <mask id="huecos">
      <rect width="120" height="120" fill="#fff"/>
      <rect x="{nx0}" y="{ny0}" width="{nx1-nx0}" height="{ny1-ny0}" rx="{nr}" fill="#000"/>
      <rect x="{mx0}" y="{my0}" width="{mx1-mx0}" height="{my1-my0}" rx="{(my1-my0)/2}" fill="#000"/>
    </mask>
  </defs>
  <rect width="120" height="120" rx="26" fill="#0B57D0"/>
  <path d="{svg_path_card()}" fill="#fff"/>
  <rect x="{x0}" y="{y0}" width="{x1-x0}" height="{y1-y0}" rx="{r}" fill="#fff" mask="url(#huecos)"/>
  <circle cx="{cx}" cy="{cy}" r="{cr}" fill="#fff"/>
</svg>
'''
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'logo.svg'), 'w', encoding='utf-8').write(svg)
print('logo.svg')
