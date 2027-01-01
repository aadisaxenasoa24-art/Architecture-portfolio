"""Run after adding or replacing pictures: python3 sizes.py
Writes each picture's proportions so the layout can give drawings their true shape, and makes the light copies in assets/img/s."""
import glob, os, shutil
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
r = {os.path.basename(f)[:-5]: round((lambda s: s[0] / s[1])(Image.open(f).size), 3) for f in sorted(glob.glob('assets/img/*.webp'))}
small = []; os.makedirs('assets/img/s', exist_ok=True)
for f in sorted(glob.glob('assets/img/*.webp')):
    im = Image.open(f); n = os.path.basename(f)[:-5]; k = min(1600 / im.width, 2200 / im.height); out = f'assets/img/s/{n}.webp'
    if n in ('go-day1', 'go-day3', 'go-grove', 'go-house') or k > .88: continue   # the sun pages prepare their own
    small.append(n)
    if not os.path.exists(out) or os.path.getmtime(out) < os.path.getmtime(f): im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).save(out, quality=82, method=5)
open('sizes.js', 'w').write('/* width / height of every picture. Made by sizes.py */\nconst RATIO = {' + ', '.join(f"'{k}': {v}" for k, v in r.items()) + '};\nconst SMALL = new Set([' + ', '.join(f"'{n}'" for n in small) + ']);\n')
