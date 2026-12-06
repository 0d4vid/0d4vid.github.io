# SEO check, portfolio v3

Checked on the `portfolio-v3` branch on 2026-12-06, before deployment.

## Kept from the live site

- Canonical URL `https://0d4vid.is-a.dev/`, the Google verification meta tag and file, `robots.txt`, `sitemap.xml` and `CNAME`.
- The hero markup and its single `<h1>`.

## Changed

- Title and description now match the AI/ML engineer positioning used on LinkedIn. The description is 154 characters, so search results show it whole.
- Open Graph and Twitter tags are complete: `og:site_name`, `og:locale` (`en_US`, alternate `fr_FR`) and a dedicated 1200 × 630 preview image (`assets/img/og.jpg`, rendered from `tools/og.html`). Twitter tags use `name=`, as Twitter expects.
- JSON-LD is one `@graph`: `Person` (job title, CodingHQ as employer and occupation, GitHub and LinkedIn in `sameAs`, languages), `WebSite`, and `FAQPage`, which mirrors the five questions on the page.
- Every case study is written in the HTML inside a native `<dialog>`, so crawlers read the full text without running JavaScript. The earlier version built them from JavaScript.
- No hreflang links. French is the same URL with `?lang=fr`, switched in the browser; declaring it as a separate page would point search engines at a URL whose canonical is the English page.
- `sitemap.xml` `lastmod` and the web manifest name are updated.

## Measured

`node tools/lighthouse.mjs`, local server with gzip:

| Page | Mode | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|---|
| `?lang=en` | mobile | 96 | 100 | 100 | 100 |
| `?lang=en` | desktop | 100 | 100 | 100 | 100 |
| `?lang=fr` | mobile | 95 | 100 | 100 | 100 |
| `?lang=fr` | desktop | 100 | 100 | 100 | 100 |

CLS stays at or under 0.002. These are lab numbers on one machine; search rankings and indexing were not measured. After deployment, run the Rich Results Test on the live URL to confirm the `FAQPage` markup.
