# Design and content rules

The reference for anyone changing the portfolio. The hero is fixed; everything below it follows this sheet.

## Identity

- Monochrome. Warm off-white paper, near-black ink, no accent colour on the sheet. The only colour comes from screenshots and photos, which sit in greyscale frames and turn to colour on hover.
- The hero (blurred hands, "NONAGNI / DAVID" with the outlined second line, the spotlight that sharpens the image under the pointer) is shared with the LinkedIn banner and the social preview image. Do not restyle it. `tools/hero.mjs` and `tools/diff.py` prove a change leaves it untouched.

## Tokens (`assets/css/main.css`, section 1)

| Token | Value | Use |
|---|---|---|
| `--paper` | `#f7f7f5` | Page background |
| `--paper-2`, `--paper-3` | `#efefec`, `#e4e4e1` | Image frames, chips, diagram cards |
| `--ink` | `#171717` (17.0:1 on paper) | Headings, links |
| `--ink-2` | `#4b4b49` (8.4:1) | Body copy |
| `--ink-3` | `#686865` (5.4:1) | Labels, metadata, eyebrows. The lightest grey allowed for text |
| `--rule`, `--rule-strong` | `#d6d6d2`, `#b9b9b4` | Hairlines between rows and sections |
| `--gutter` | `clamp(20px, 6vw, 96px)` | Side padding |
| `--container` | `1440px` | Max content width |
| `--section-y` | `clamp(88px, 11vw, 168px)` | Vertical padding of a section |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | Every transition |
| `--d-hover`, `--d-reveal` | `240ms`, `700ms` | Hover and scroll-reveal durations |

Text never goes lighter than `--ink-3`. Decorative type (the footer wordmark) is drawn by CSS `content`, so it is neither read aloud nor held to contrast rules.

## Type

- **Big Shoulders Display 900**, uppercase: section titles and big numbers only.
- **Syne**: body, card titles, lead paragraphs.
- **JetBrains Mono**: eyebrows, section numbers, stack lines, metadata.
- All three are self-hosted WOFF2 files with their OFL licences in `assets/fonts`.
- Headings use `text-wrap: balance`, paragraphs `text-wrap: pretty`, and body text stays under about 62 characters per line.

## Layout

- A 12-column section head: the eyebrow with its number in columns 1 to 3, the title from column 4.
- Breakpoints: 1080 (the menu becomes a full-height panel), 860 (grids collapse to one column) and 560 (phone spacing). The hero keeps its own original breakpoints.
- Case cards lead with the number that matters (a metric, or a count), then the title, a two-line summary and the stack.
- Screenshots keep their 1600 × 830 proportions; nothing is cropped by the frame.

## Motion

| What | How | Reduced motion |
|---|---|---|
| Header hairline after scrolling | IntersectionObserver on a 12px sentinel | Same |
| Active nav link | IntersectionObserver, `rootMargin: -45% 0px -50% 0px` | Same |
| Section reveals | IntersectionObserver adds `.is-in`; only runs when `.reveal-ready` is set | Content is visible from the start |
| Statement fill (grey to ink) | CSS `animation-timeline: view()` inside `@supports` | Plain ink |
| Stats count-up | IntersectionObserver; a number already on screen at load stays put | Final value |
| Mobile menu links | Staggered CSS transition | None |
| Preloader | Once per browser session (`sessionStorage`) | Same |

There are no scroll listeners and no animation libraries. `tools/check.mjs` fails on a scroll listener.

Sections use `content-visibility: auto`, so phones skip laying out what is far below the fold. An anchor jump needs real heights, so the first in-page link click (or a `#hash` on load) adds `.cv-all`, which lays out every section once before the browser scrolls. `tools/behave.mjs` checks that every link lands on its target.

## Components

- **Case studies** are native `<dialog>` elements written in the HTML, so search engines read them and the browser handles focus, Escape and the inert background. Each one has Context, What I built and Outcome, plus a note when the repository is private.
- **Mobile menu**: a full-height panel under the sticky header. Opening it moves focus to the first link, makes the page `inert` and locks scrolling; Escape closes it and gives focus back to the toggle.
- **FAQ**: native `<details>`, mirrored in the `FAQPage` JSON-LD in the head. Change both together.
- **Stack**: icons come from one inline SVG sprite at the end of `index.html`, built by `tools/icons.mjs` from simple-icons. It is inline because browsers block `<use>` references to a separate SVG file when the page is opened from disk.

## Languages

English is written in the HTML. French lives in the `FR` dictionary in `assets/js/main.js`; elements carry `data-i18n="key"` for text and `data-i18n-attr="attr:key;…"` for attributes such as `alt` and `aria-label`. `tools/check.mjs` fails when a key has no French entry or a French entry is no longer used.

Order of detection: `?lang=` in the URL, then the saved choice, then an English browser, otherwise French.

## Copy rules

1. CodingHQ is the only organisation named as a role (co-founder and CTO). Client websites are named as projects, never as employers.
2. No invented numbers, testimonials, logos or results. Every figure on the page comes from the project's own data, report or repository.
3. Work that was never commissioned is labelled **Concept** (an unsolicited redesign) or **Proposal** (pitched and not taken up). Live sites are labelled **Live** and linked.
4. Repositories are linked only when they are public. Otherwise the case study says the code is private and can be shown on a call.
5. Results are reported honestly, including what did not work (for example the hybrid recommender that lost to the recency baseline).
6. Only the public phone number is used. The private details that must never appear are listed in `tools/forbidden.local.txt`, which is kept out of git; `tools/check.mjs` scans every text file and every PDF (the CV included) for them.
7. Plain words: no "elevate", "seamless", "unleash" or "cutting-edge"; no exclamation marks; sentence case for headings in the copy, uppercase only through CSS.

## Images

`tools/images.py` builds every picture from the original files as AVIF and WebP at two widths. Each `<img>` has `alt`, `width`, `height`, a `srcset` and `loading="lazy"` below the fold. Dashboard captures are cropped below their header so no school or company name appears. No stock or borrowed images.
