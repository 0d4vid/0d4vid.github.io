"""Build the site's responsive images from the original files on David's machine.

Usage: python tools/images.py
Each entry is (output slug, source path under the home folder, optional crop box, widths).
Every width is written as AVIF and WebP into assets/img/<slug>-<width>.<ext>; widths larger
than the (cropped) source are skipped. Prints the intrinsic size of each output for the HTML.
"""
from pathlib import Path
from PIL import Image

HOME = Path.home()
OUT = Path(__file__).resolve().parent.parent / 'assets' / 'img'
SHOTS = HOME / 'Pictures' / 'Images_Screenshots'
DASH = HOME / 'Documents' / 'PFA-B3-IABD' / 'reports' / 'captures'
GALLERY = HOME / 'Documents' / 'codeconnect 2026' / 'public' / 'gallery'
# Captures of the running apps (1600 x 830), kept in the repo: the LangApp web chat page and the
# invoice classifier's Streamlit dashboard showing the report of a real run.
SOURCES = Path(__file__).resolve().parent / 'sources'

# The dashboard header (title, subtitle with school and company, tabs) is cropped away.
DASH_BODY = (0, 270, 1600, 1100)

IMAGES = [
    ('work/flashart', SHOTS / 'Screenshot 2025-12-06 at 03-03-30 Flashart Creative Agency in Douala Cameroon.png', None, (800, 1600)),
    ('work/explora', next(SHOTS.glob('Screenshot 2025-12-06 at 03-03-48 Explora*.png')), None, (800, 1600)),
    ('work/messager', SHOTS / 'Screenshot 2026-01-13 at 15-56-45 Restaurant Le Messager.png', None, (800, 1600)),
    ('work/okuko', SHOTS / 'Screenshot 2026-01-14 at 13-38-55 Okuko Fast-Food Good-Food Camerounais.png', None, (800, 1600)),
    ('work/nsk', SHOTS / 'Screenshot 2026-06-10 at 10-46-18 NSK Service Construction supervision renovation et au Cameroun.png', None, (800, 1600)),
    ('work/recsys-corpus', DASH / 'dashboard_2_le_corpus.png', DASH_BODY, (800, 1600)),
    ('work/recsys-audit', DASH / 'dashboard_3_laudit.png', DASH_BODY, (800, 1600)),
    ('work/recsys-recommend', DASH / 'dashboard_1_recommander.png', DASH_BODY, (800, 1600)),
    ('work/langapp', SOURCES / 'langapp-chat.png', None, (800, 1600)),
    ('work/invoice', SOURCES / 'invoice-dashboard.png', None, (800, 1600)),
    ('codeconnect/room', GALLERY / 'codeconnect-2025-02.webp', None, (800, 1200)),
    ('codeconnect/builders', GALLERY / 'codeconnect-2025-03.webp', None, (800, 1200)),
    ('codeconnect/team', GALLERY / 'codeconnect-2025-08.webp', None, (800, 1200)),
    ('codeconnect/talk', GALLERY / 'codeconnect-2025-04.webp', None, (800, 1200)),
    ('portrait', Path(__file__).resolve().parent.parent / 'assets' / 'images' / 'profile.avif', None, (480, 800)),
]


def main(only=None):
    for slug, src, crop, widths in IMAGES:
        if only and slug not in only:
            continue
        im = Image.open(src).convert('RGB')
        if crop:
            im = im.crop(crop)
        dest = OUT / slug
        dest.parent.mkdir(parents=True, exist_ok=True)
        for w in widths:
            if w > im.width:
                continue
            h = round(im.height * w / im.width)
            out = im.resize((w, h), Image.LANCZOS)
            out.save(f'{dest}-{w}.avif', quality=62, speed=4)
            out.save(f'{dest}-{w}.webp', quality=78, method=6)
            print(f'{slug}-{w}: {w}x{h}')


if __name__ == '__main__':
    import sys
    main(sys.argv[1:] or None)
