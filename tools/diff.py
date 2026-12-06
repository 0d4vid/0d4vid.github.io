"""Compare two folders of hero captures. Usage: python -I tools/diff.py <a> <b>
Prints the bounding box and changed-pixel share of every differing pair; exit 1 if any differ."""
import os, sys
from PIL import Image, ImageChops
a, b = sys.argv[1], sys.argv[2]
bad = 0
for f in sorted(os.listdir(a)):
    if not f.endswith('.png'): continue
    x = Image.open(os.path.join(a, f)).convert('RGB')
    y = Image.open(os.path.join(b, f)).convert('RGB')
    if x.size != y.size:
        print(f, 'size', x.size, y.size); bad += 1; continue
    d = ImageChops.difference(x, y).convert('L').point(lambda v: 255 if v > 8 else 0)
    box = d.getbbox()
    if box:
        share = sum(d.histogram()[255:]) / (x.size[0] * x.size[1])
        print(f, box, f'{share:.4%}'); bad += 1
    else:
        print(f, 'identical')
sys.exit(1 if bad else 0)
