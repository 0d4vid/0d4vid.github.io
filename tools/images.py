"""Build the site's responsive images from the original files on David's machine.

Usage: python tools/images.py
Each entry is (output slug, source path under the home folder, optional crop box, widths).
Every width is written as AVIF and WebP into assets/img/<slug>-<width>.<ext>; widths larger
than the (cropped) source are skipped. Prints the intrinsic size of each output for the HTML.
"""
from pathlib import Path
from PIL import Image, ImageOps

HOME = Path.home()
OUT = Path(__file__).resolve().parent.parent / 'assets' / 'img'
SHOTS = HOME / 'Pictures' / 'Images_Screenshots'
DASH = HOME / 'Documents' / 'PFA-B3-IABD' / 'reports' / 'captures'
# The photographer's CodeConnect 2026 highlights (28 and 29 November 2026, Krystal Palace, Douala).
HIGHLIGHTS = HOME / 'Downloads' / 'codeconnect2026-photo-download-1of1' / 'Highlights'
# Captures kept in the repo: the LangApp web chat page and the invoice classifier's Streamlit dashboard
# (1600 x 830), the project grid of the 2025 Flashart build served from its local repo, the menu sections
# of the Le Messager and Okuko concept pages (1440 x 900), and a board of the four Explora Figma pages.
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
    ('work/social-workflow-overview', SOURCES / 'social-workflow-overview.png', None, (800, 1600)),
    ('work/social-workflow-image-branch', SOURCES / 'social-workflow-image-branch.png', None, (800, 1440)),
    ('work/flashart-grid', SOURCES / 'flashart-grid.png', None, (800, 1440)),
    ('work/explora-figma', SOURCES / 'explora-figma.jpg', None, (800, 1600)),
    ('work/messager-menu', SOURCES / 'messager-menu.png', None, (800, 1440)),
    ('work/okuko-menu', SOURCES / 'okuko-menu.png', (0, 90, 1440, 900), (800, 1440)),  # below the header
    # Cut just above the photographer's mark, which the tall frame would otherwise slice in half
    ('codeconnect/cc26-question', HIGHLIGHTS / 'rayannekidsspace_130.jpg', (0, 0, 3600, 2180), (800, 1200, 1600)),
    ('codeconnect/cc26-team', HIGHLIGHTS / 'rayannekidsspace_474.jpg', None, (800, 1200)),
    ('codeconnect/cc26-builders', HIGHLIGHTS / 'rayannekidsspace_357.jpg', None, (800, 1200)),
    # The group photo, cut above the heads so another event's banner on the building stays out
    ('codeconnect/cc26-crowd', HIGHLIGHTS / 'rayannekidsspace_137.jpg', (0, 700, 3600, 2040), (800, 1600)),
    ('portrait', Path(__file__).resolve().parent.parent / 'assets' / 'images' / 'profile.avif', None, (480, 800)),
]


def main(only=None):
    for slug, src, crop, widths in IMAGES:
        if only and slug not in only:
            continue
        im = ImageOps.exif_transpose(Image.open(src)).convert('RGB')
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
