"""Ilova ikonkasi va Play Market rasmlarini yaratadi.

Ishlatish:  python3 tool/generate_art.py
Natija:     assets/icon/*.png, store/*.png
"""
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.join(os.path.dirname(__file__), '..')
BG = (27, 30, 60)
EMPTY = (50, 55, 102)
COLORS = {
    'r': (255, 107, 107), 'o': (255, 169, 77), 'y': (255, 212, 59),
    'g': (81, 207, 102), 'c': (34, 184, 207), 'b': (92, 124, 250), 'p': (204, 93, 232),
}
# Ikonkadagi 3x3 maydon ('.' — bo'sh katak)
PATTERN = ['rr.',
           '.bb',
           'gb.']


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def block(img, x, y, size, color):
    """O'yindagi BlockTile ko'rinishi: gradient, yumaloq burchak, soya, yaltiroq."""
    m = int(size * 0.05)
    r = int(size * 0.18)
    x0, y0, x1, y1 = x + m, y + m, x + size - m, y + size - m
    # soya
    sh = Image.new('RGBA', img.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle((x0, y0 + size * 0.06, x1, y1 + size * 0.06), r, fill=(0, 0, 0, 90))
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(size * 0.05)))
    # gradient
    w, h = x1 - x0, y1 - y0
    grad = Image.new('RGBA', (w, h))
    light = lerp(color, (255, 255, 255), 0.3)
    gp = grad.load()
    for j in range(h):
        for i in range(w):
            gp[i, j] = lerp(light, color, (i + j) / (w + h)) + (255,)
    mask = Image.new('L', (w, h), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, w - 1, h - 1), r, fill=255)
    img.paste(grad, (x0, y0), mask)
    # yaltiroq chiziq
    hl = Image.new('RGBA', img.size, (0, 0, 0, 0))
    ImageDraw.Draw(hl).rounded_rectangle((x0 + w * 0.15, y0 + h * 0.1, x1 - w * 0.15, y0 + h * 0.22),
                                         int(h * 0.06), fill=(255, 255, 255, 70))
    img.alpha_composite(hl)


def empty(img, x, y, size):
    m = int(size * 0.05)
    ImageDraw.Draw(img).rounded_rectangle((x + m, y + m, x + size - m, y + size - m), int(size * 0.18), fill=EMPTY + (255,))


def draw_grid(img, cx, cy, cell):
    n = len(PATTERN)
    x0, y0 = int(cx - n * cell / 2), int(cy - n * cell / 2)
    for r, row in enumerate(PATTERN):
        for c, ch in enumerate(row):
            x, y = x0 + c * cell, y0 + r * cell
            if ch == '.':
                empty(img, x, y, cell)
            else:
                block(img, x, y, cell, COLORS[ch])


def background(w, h, radius=0):
    img = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    grad = Image.new('RGBA', (w, h))
    top, bottom = (44, 40, 110), BG
    d = ImageDraw.Draw(grad)
    for j in range(h):
        d.line([(0, j), (w, j)], fill=lerp(top, bottom, j / h) + (255,))
    mask = Image.new('L', (w, h), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, w - 1, h - 1), radius, fill=255)
    img.paste(grad, (0, 0), mask)
    return img


def font(size):
    for f in ['/usr/share/fonts/opentype/inter/InterDisplay-Black.otf',
              '/usr/share/fonts/opentype/inter/InterDisplay-ExtraBold.otf',
              '/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf']:
        if os.path.exists(f):
            return ImageFont.truetype(f, size)
    return ImageFont.load_default(size)


os.makedirs(os.path.join(ROOT, 'assets', 'icon'), exist_ok=True)
os.makedirs(os.path.join(ROOT, 'store'), exist_ok=True)

# 1) To'liq ikonka (eski Android'lar va Play Market uchun)
icon = background(1024, 1024)
draw_grid(icon, 512, 512, 250)
icon.convert('RGB').save(os.path.join(ROOT, 'assets', 'icon', 'icon.png'))
icon.convert('RGB').resize((512, 512), Image.LANCZOS).save(os.path.join(ROOT, 'store', 'play_icon_512.png'))

# 2) Adaptive icon old qismi: shaffof fon, rasm markazdagi xavfsiz zonada (~60%)
fg = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0))
draw_grid(fg, 512, 512, 190)
fg.save(os.path.join(ROOT, 'assets', 'icon', 'icon_foreground.png'))

# 3) Play Market feature graphic 1024x500
fgph = background(1024, 500)
draw_grid(fgph, 790, 250, 120)
d = ImageDraw.Draw(fgph)
d.text((70, 150), 'Blokky', font=font(130), fill=(255, 255, 255))
d.text((76, 310), 'Falling Blocks', font=font(56), fill=(255, 212, 59))
fgph.convert('RGB').save(os.path.join(ROOT, 'store', 'feature_graphic_1024x500.png'))

print('OK')
