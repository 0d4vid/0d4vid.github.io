# Design and content rules

The reference for anyone changing the portfolio. The hero is fixed; everything below it follows this sheet.

## Identity

- Paper and ink with one signal colour. The sheet stays off-white and near-black; orange marks what matters (section numbers, key figures, the active link, link underlines, the process bar) and fills one block, the contact band. Teal only marks a live site.
- Screenshots and photos are shown in full colour. Each screenshot sits on a mat tinted from its project (`data-tone`), so the work section carries the colour and the chrome stays quiet.
- The small orange square is the signature: the active nav dot, the rule over each group of work, the bar over the process steps.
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
| `--signal` | `#ff5a1f` (2.9:1 on paper) | Fills and bars only, never text on paper. Ink on it is 5.75:1, so every text on orange is `--ink`, never a grey or a transparency |
| `--signal-ink` | `#c2410c` (4.8:1) | Orange as text: section numbers, metrics, stats, the typing phrase in the hero |
| `--teal` | `#0f766e` (5.1:1) | The "Live" status only |
| `--mat-*` | light OKLCH tints (blue, ember, green, violet, clay, navy, chili, steel) | Screenshot mats, picked per project with `data-tone` |
| `--gutter` | `clamp(20px, 6vw, 96px)` | Side padding |
| `--container` | `1440px` | Max content width |
| `--section-y` | `clamp(88px, 11vw, 168px)` | Vertical padding of a section |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | Every transition |
| `--d-hover` | `240ms` | Hover transitions |

Text never goes lighter than `--ink-3`. Decorative type (the footer wordmark) is drawn by CSS `content`, so it is neither read aloud nor held to contrast rules. The wordmark sits behind the footer columns, sized with container units (`100cqw / 5.6`, the name being 5.53 em wide) so the whole name fits at every width. Its fill is 12% orange, the most it can be while the `--ink-3` column titles keep 4.5:1 where they cross a letter.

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
- Screenshots keep their 1600 × 830 proportions on a tinted mat, rising from its bottom edge with a soft neutral shadow.

## Motion

| What | How | Reduced motion |
|---|---|---|
| Header hairline after scrolling | IntersectionObserver on a 12px sentinel | Same |
| Active nav link | IntersectionObserver, `rootMargin: -45% 0px -50% 0px` | Same |
| Fade-ins (rows, cards, stats, FAQ, contact) | AOS, from `data-aos` attributes in the HTML, 700ms, once | Not loaded: content is visible from the start |
| Section titles rise out of a mask | GSAP ScrollTrigger, `clip-path` and `yPercent` on the `h2` | Not loaded |
| Screenshots open from the bottom of their mat | GSAP, `clip-path` on the `picture`, the image settles from 14% | Not loaded |
| Orange rule over each group of work | GSAP tweens `--bar` from 0 | Rests at full width |
| Process bar and step numbers | GSAP scrubs `--progress`; each number turns orange as the bar reaches it | Full bar, orange numbers |
| Stack chips | `ScrollTrigger.batch`, small staggered rise | Not loaded |
| Photo drift | Scrubbed `yPercent` inside the frame (event strip, portrait) | Not loaded |
| Contact band fills from the bottom | GSAP scrubs `--wipe` on the band's `::before` | Full band |
| Footer wordmark climbs | Scrubbed `yPercent` on the two spans | In place |
| Statement fill (grey to ink) | CSS `animation-timeline: view()` inside `@supports` | Plain ink |
| Stats count-up | IntersectionObserver; a number already on screen at load stays put | Final value |
| Mobile menu links | Staggered CSS transition | None |
| Preloader | Once per browser session (`sessionStorage`) | Same |

AOS 2.3.4 and GSAP 3.15 with ScrollTrigger are self-hosted in `assets/vendor` (copied by `tools/vendor.mjs`, licences in its README). `main.js` fetches them when the visitor first scrolls past the top, or at once on a page opened mid-way, so a visit that stays on the hero downloads none of it and mobile Lighthouse keeps its score. With reduced motion nothing is fetched. Whatever is already on screen when they arrive is not hidden again. The scenes are built one element at a time, nearest first, in slices of about 40ms with a pause between them: built in one go they blocked the page for 0.4 to 0.9 s on a phone CPU slowed four times, sliced the longest pause is about 0.1 s. Lighthouse never scrolls, so its score does not include this first-scroll cost; measure it separately after changing the scenes. The AOS stylesheet hides `[data-aos]` elements, so it is never linked from the page: only `main.js` loads it, and the shorter AOS travel distances in `main.css` only apply under `.motion-on`.

`main.js` itself has no scroll listener; `tools/check.mjs` fails on one, on a missing vendor file, on a vendor total over 180 KB, on the AOS stylesheet linked from the page and on any `grayscale(` in the CSS. `tools/behave.mjs` checks that nothing is fetched before the first scroll, that every animated element (screenshots and titles included) ends visible after scrolling through or after a jump past the work section, and that reduced motion fetches nothing and leaves every element in place.

Sections use `content-visibility: auto`, so phones skip laying out what is far below the fold. Each section's placeholder height (`contain-intrinsic-size`) is measured from the French page and rounded up; a placeholder that is too short lets the next section start inside the previous one's content, which once made Lighthouse read a screenshot mat as the background of a label. An anchor jump needs real heights, so the first in-page link click (or a `#hash` on load) adds `.cv-all`, which lays out every section once before the browser scrolls. `tools/behave.mjs` checks that every link lands on its target.

## Components

- **Case studies** are native `<dialog>` elements written in the HTML, so search engines read them and the browser handles focus, Escape and the inert background. Every project card opens one, including the eight AI, data and automation cases and the five websites. Each has Context, What I built and Outcome, with confidentiality or repository information where applicable. A website card is a button around the screenshot and text; its outside link (live site or GitHub) sits after the button, since links cannot go inside one.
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
4. Repositories are linked only when they are public. Private repositories are identified as such. Anonymized company projects use generic titles, technical diagrams and documented outcomes, with the project identity and company data kept confidential.
5. Results are reported honestly, including what did not work (for example the hybrid recommender that lost to the recency baseline).
6. Only the public phone number is used. The private details that must never appear are listed in `tools/forbidden.local.txt`, which is kept out of git; `tools/check.mjs` scans every text file and every PDF (the CV included) for them.
7. Plain words: no "elevate", "seamless", "unleash" or "cutting-edge"; no exclamation marks; sentence case for headings in the copy, uppercase only through CSS.

## Images

`tools/images.py` builds the original photographs and captures as AVIF and WebP at two widths. `tools/case-diagrams.py` builds bilingual architecture and benchmark illustrations from anonymized project details. Each `<img>` has `alt`, `width`, `height`, a `srcset` and `loading="lazy"` below the fold. Images are shown in colour. The hero artwork keeps its black and white treatment: it is part of the hero, which does not change. Dashboard captures are cropped below their header so no school or company name appears. No stock or borrowed images.
