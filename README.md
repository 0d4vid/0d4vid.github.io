# Nonagni David's portfolio

The single-page portfolio published at https://0d4vid.is-a.dev/ from the `main` branch with GitHub Pages. English by default, French through the toggle or `?lang=fr`.

Sections: hero, statement, expertise, selected work (thirteen case studies: eight AI, data and automation projects, five websites), CodingHQ and CodeConnect, about, process, stack, FAQ and contact.

## Local preview

```sh
python -m http.server 5186 --bind 127.0.0.1
```

Then open http://127.0.0.1:5186. The site itself needs no build or install to run.

## Files

- `index.html`: the page, its English copy, the case-study dialogs, meta tags and JSON-LD.
- `assets/css/main.css`: every style. The page loads the minified `main.min.css`.
- `assets/js/main.js`: French dictionary, typewriter, preloader, menu, dialogs, counters and the scroll scenes. The page loads `main.min.js`.
- `assets/vendor`: AOS and GSAP (with ScrollTrigger), self-hosted and fetched by `main.js` on the first scroll. Licences in its README.
- `assets/img`: project screenshots, event photos and the portrait (AVIF and WebP), plus `og.jpg`, the social preview.
- `assets/images`: the hero artwork and the portrait source.
- `assets/icons`: favicons and the monogram. The stack icons are an inline SVG sprite at the end of `index.html`.
- `assets/fonts`: self-hosted fonts with their licences.
- `docs/DESIGN.md`: tokens, components, motion and the copy rules. Read it before changing the page.

## Tools

Setup once: `cd tools && npm install`. Chrome must be installed.

| Command | What it does |
|---|---|
| `node tools/build.mjs` | Minifies CSS and JS and updates the `?v=` hashes in `index.html`. Run after editing `main.css` or `main.js`. |
| `node tools/check.mjs` | Static checks: one h1, unique ids, image sizes and alt text, broken references, no third-party requests, no scroll listeners, no greyscale filter, vendor files present and within budget, French keys, minified files up to date, weight budget, private strings (PDFs included, read with pypdf). |
| `node tools/behave.mjs` | In a real browser: every case-study dialog (focus, Escape, scroll lock), the language switch, the counters, the mobile menu, every in-page link landing on its section, the scroll scenes (loaded on the first scroll, everything visible after scrolling through) and reduced motion (nothing fetched, nothing moved). |
| `node tools/lighthouse.mjs` | Lighthouse in English and French, mobile and desktop. Passes at performance 90 and 100 elsewhere; failing accessibility audits name their elements. |
| `node tools/shots.mjs [dir] [lang]` | Full-page captures (desktop and mobile), two case studies and the open menu; fails on any JS error. |
| `node tools/hero.mjs <dir>` and `python tools/diff.py <a> <b>` | Hero captures at 14 widths and a pixel diff, to prove a change left the hero alone. |
| `node tools/og.mjs` | Renders `tools/og.html` into `assets/img/og.jpg`. |
| `python tools/images.py [slug ...]` | Rebuilds the responsive images from the originals on David's machine and the app captures in `tools/sources`. |
| `python tools/case-diagrams.py` | Rebuilds the bilingual, anonymized diagrams for the five new case studies as responsive AVIF and WebP images. |
| `node tools/icons.mjs` | Rebuilds the inline stack icon sprite in `index.html`, each icon in its brand colour darkened until it reaches 3:1 on the paper. |
| `node tools/vendor.mjs` | Copies AOS and GSAP from `tools/node_modules` into `assets/vendor`. Run after upgrading either package. |

`tools/forbidden.local.txt` lists private details that must never be published. It is not in git; without it, `check.mjs` skips that rule and says so.

## Before publishing

1. `node tools/build.mjs`
2. `node tools/check.mjs`, `node tools/behave.mjs` and `node tools/lighthouse.mjs`
3. Look at both languages on a phone and a desktop.
