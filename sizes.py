"""Run after adding or replacing pictures: python3 sizes.py
Writes each picture's proportions so the layout can give drawings their true shape."""
import glob, os
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
r = {os.path.basename(f)[:-5]: round((lambda s: s[0] / s[1])(Image.open(f).size), 3) for f in sorted(glob.glob('assets/img/*.webp'))}
open('sizes.js', 'w').write('/* width / height of every picture. Made by sizes.py */\nconst RATIO = {' + ', '.join(f"'{k}': {v}" for k, v in r.items()) + '};\n')
