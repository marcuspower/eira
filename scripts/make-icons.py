"""Draws Eira's icons (pink tile, black star) for the web app and the Android app.
Run once: python scripts/make-icons.py  (needs Pillow)."""
import math, os
from PIL import Image, ImageDraw, ImageFilter

PINK = (245, 184, 219, 255)
INK = (22, 20, 18, 255)
WHITE = (255, 255, 255, 255)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def star_points(cx, cy, R, r, n=5):
    pts = []
    for i in range(n * 2):
        a = math.pi * i / n - math.pi / 2
        rad = R if i % 2 == 0 else r
        pts.append((cx + rad * math.cos(a), cy + rad * math.sin(a)))
    return pts


def star_layer(size, scale, color):
    """Transparent square with a soft-cornered star filling `scale` of its width."""
    S = size * 4
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    R = S * scale / 2
    pts = star_points(S / 2, S / 2 + R * 0.06, R, R * 0.5)
    d.polygon(pts, fill=color)
    # round the tips a little
    mask = img.split()[3].filter(ImageFilter.GaussianBlur(S * 0.012)).point(lambda v: 255 if v > 110 else 0)
    out = Image.new('RGBA', (S, S), color)
    out.putalpha(mask)
    return out.resize((size, size), Image.LANCZOS)


def tile(size, radius_ratio, star_scale, circle=False, full=False):
    S = size * 4
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if full:
        d.rectangle([0, 0, S, S], fill=PINK)
    elif circle:
        d.ellipse([0, 0, S - 1, S - 1], fill=PINK)
    else:
        d.rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * radius_ratio), fill=PINK)
    img = img.resize((size, size), Image.LANCZOS)
    img.alpha_composite(star_layer(size, star_scale, INK))
    return img


def save(img, *parts):
    path = os.path.join(ROOT, *parts)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path)


# Web app icons
save(tile(192, .22, .58), 'www', 'icons', 'icon-192.png')
save(tile(512, .22, .58), 'www', 'icons', 'icon-512.png')
save(tile(512, 0, .44, full=True), 'www', 'icons', 'icon-maskable-512.png')
save(tile(180, 0, .5, full=True), 'www', 'icons', 'apple-touch-icon.png')

# Android launcher icons
for name, f in {'mdpi': 1, 'hdpi': 1.5, 'xhdpi': 2, 'xxhdpi': 3, 'xxxhdpi': 4}.items():
    legacy = int(48 * f)
    fg = int(108 * f)
    save(tile(legacy, .22, .58), 'android-res', f'mipmap-{name}', 'ic_launcher.png')
    save(tile(legacy, 0, .54, circle=True), 'android-res', f'mipmap-{name}', 'ic_launcher_round.png')
    save(star_layer(fg, .40, INK), 'android-res', f'mipmap-{name}', 'ic_launcher_foreground.png')
    save(star_layer(int(24 * f), .92, WHITE), 'android-res', f'drawable-{name}', 'ic_stat_eira.png')

save(tile(288, .22, .58), 'android-res', 'drawable-nodpi', 'splash_logo.png')

os.makedirs(os.path.join(ROOT, 'android-res', 'values'), exist_ok=True)
with open(os.path.join(ROOT, 'android-res', 'values', 'ic_launcher_background.xml'), 'w', encoding='utf-8') as fh:
    fh.write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#F5B8DB</color>\n</resources>\n')
print('icons done')
