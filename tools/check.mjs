// Static checks for the portfolio. Usage: node tools/check.mjs
// Prints "STATIC CHECK PASSED" only when every rule holds; exits 1 otherwise.
import { readFileSync, existsSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { ROOT } from './lib.mjs';
import { ASSETS, minify, hash } from './build.mjs';

const errors = [];
const fail = (where, msg) => errors.push(`${where}: ${msg}`);
const read = f => readFileSync(join(ROOT, f), 'utf8');
const html = read('index.html');
const css = read('assets/css/main.css');
const js = read('assets/js/main.js');
const visible = html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '');

// Document basics
if (!/<html[^>]*\blang="en"/.test(html)) fail('index.html', 'html lang is not "en"');
if (!/<title>[^<]{10,70}<\/title>/.test(html)) fail('index.html', 'title missing or not 10-70 chars');
if (!/<meta name="description" content="[^"]{50,170}"/.test(html)) fail('index.html', 'meta description missing or not 50-170 chars');
const h1 = (visible.match(/<h1[\s>]/g) || []).length;
if (h1 !== 1) fail('index.html', `${h1} h1 elements`);
const ids = [...visible.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
for (const id of new Set(ids.filter((id, i) => ids.indexOf(id) !== i))) fail('index.html', `duplicate id "${id}"`);
for (const m of html.matchAll(/(?:href="#|aria-controls="|aria-labelledby="|data-dialog=")([^"]+)"/g)) {
  if (m[1] && !ids.includes(m[1])) fail('index.html', `reference to missing id "${m[1]}"`);
}

// JSON-LD parses
for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
  try { JSON.parse(m[1]); } catch (e) { fail('index.html', `JSON-LD does not parse: ${e.message}`); }
}

// Images: alt, intrinsic size, and every local file referenced exists
(visible.match(/<img\b[^>]*>/g) || []).forEach((img, i) => {
  for (const a of ['alt="', 'width="', 'height="']) if (!img.includes(a)) fail('index.html', `img #${i + 1} lacks ${a.slice(0, -2)}`);
});
const refs = [
  ...[...html.matchAll(/\b(?:href|src|content)="([^"#?:]+\.[a-z0-9]+)(?:[?#][^"]*)?"/g)].map(m => m[1]),
  ...[...html.matchAll(/srcset="([^"]+)"/g)].flatMap(m => m[1].split(',').map(p => p.trim().split(/\s+/)[0])),
  ...(js.match(/assets\/img\/[\w/-]+\.(?:avif|webp)/g) || []),
  ...[...css.matchAll(/url\(['"]?([^'")?#]+)/g)].map(m => 'assets/css/' + m[1]),
];
for (const ref of new Set(refs)) {
  if (/^(https?:|mailto:|tel:|data:)/.test(ref)) continue;
  if (!existsSync(join(ROOT, ref))) fail('index.html', `broken local reference ${ref}`);
}
const og = (html.match(/property="og:image" content="https:\/\/0d4vid\.is-a\.dev\/([^"]+)"/) || [])[1];
if (!og || !existsSync(join(ROOT, og))) fail('index.html', `og:image ${og} missing on disk`);

// Nothing loaded from another origin at runtime (links to other sites are fine)
for (const m of html.matchAll(/<(script|link|img|iframe|source|video|audio)\b[^>]*\b(?:src|href|srcset)="(?:https?:)?\/\/[^"]+"[^>]*>/g)) {
  if (!/rel="(canonical|alternate)"/.test(m[0])) fail('index.html', `external resource: ${m[0].slice(0, 100)}`);
}
for (const [f, text] of [['main.css', css], ['main.js', js]]) {
  if (/(?:url\(|import\s|fetch\()\s*['"]?(?:https?:)?\/\//.test(text)) fail(f, 'loads something from another origin');
}

// Icons point into the inline sprite: a <use> into a separate file shows nothing when the page is opened from disk
for (const m of html.matchAll(/<use\b[^>]*\bhref="([^"]*)"/g)) {
  if (!m[1].startsWith('#')) fail('index.html', `<use href="${m[1]}"> points outside the page`);
  else if (!ids.includes(m[1].slice(1))) fail('index.html', `<use href="${m[1]}"> has no matching symbol`);
}

// main.js never listens to scroll events (its own motion is IntersectionObserver and CSS)
if (/addEventListener\(\s*['"]scroll['"]|onscroll\s*=/.test(js)) fail('main.js', 'scroll listener found');

// Images are shown in colour, never desaturated
if (/grayscale\(/.test(css)) fail('main.css', 'grayscale filter found: images are shown in colour');

// AOS and GSAP are self-hosted in assets/vendor and fetched by main.js after load
const VENDOR_FILES = ['gsap.min.js', 'ScrollTrigger.min.js', 'aos.min.js', 'aos.min.css'];
let vendorSize = 0;
for (const f of VENDOR_FILES) {
  const path = join(ROOT, 'assets', 'vendor', f);
  if (!existsSync(path)) { fail('assets/vendor', `${f} missing: run node tools/vendor.mjs`); continue; }
  vendorSize += statSync(path).size;
  if (!js.includes(`'${f}'`)) fail('main.js', `does not load assets/vendor/${f}`);
}
if (vendorSize > 180 * 1024) fail('budget', `animation libraries = ${Math.round(vendorSize / 1024)} KB > 180 KB`);
// The AOS stylesheet hides [data-aos] elements until AOS reveals them, so only main.js may load it:
// linked from the page, it would hide content for visitors without JS or with reduced motion.
if (/aos(\.min)?\.css/.test(html)) fail('index.html', 'links the AOS stylesheet; main.js must load it');
if (/class="[^"]*\breveal\b/.test(html)) fail('index.html', 'old .reveal class left over: use data-aos');

// Every translated key exists in the French dictionary
const frBlock = js.slice(js.indexOf('const FR = {'), js.indexOf('\n  };', js.indexOf('const FR = {')));
const frKeys = new Set([...frBlock.matchAll(/^\s{4}([A-Za-z0-9_]+):/gm)].map(m => m[1]));
const used = new Set([
  ...[...html.matchAll(/data-i18n="([^"]+)"/g)].map(m => m[1]),
  ...[...html.matchAll(/data-i18n-attr="([^"]+)"/g)].flatMap(m => m[1].split(';').map(p => p.split(':')[1])),
]);
for (const k of used) if (!frKeys.has(k)) fail('main.js', `no French entry for "${k}"`);
const jsOutsideFr = js.replace(frBlock, '');
for (const k of frKeys) if (!used.has(k) && !jsOutsideFr.includes(`'${k}'`)) fail('main.js', `French entry "${k}" is never used`);

// Minified files are what build.mjs produces from the current sources, and index.html points at them
for (const { src, out } of ASSETS) {
  const want = await minify(src);
  if (!existsSync(join(ROOT, out)) || read(out) !== want) { fail(out, 'out of date: run node tools/build.mjs'); continue; }
  const name = out.split('/').pop();
  if (!html.includes(`${name}?v=${hash(want)}"`)) fail('index.html', `${name} reference lacks the current ?v=${hash(want)}`);
}

// Weight budget for the thirteen bilingual case studies and their illustrated dialogs, before images (uncompressed).
const own = ['index.html', ...ASSETS.map(a => a.out)].reduce((n, f) => n + statSync(join(ROOT, f)).size, 0);
if (own > 240 * 1024) fail('budget', `HTML (with the icon sprite) + CSS + JS = ${Math.round(own / 1024)} KB > 240 KB`);
const imgs = execFileSync('git', ['ls-files', 'assets/img', 'assets/images'], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);
for (const f of imgs) {
  if (existsSync(join(ROOT, f)) && statSync(join(ROOT, f)).size > 300 * 1024) fail(f, `${Math.round(statSync(join(ROOT, f)).size / 1024)} KB > 300 KB`);
}

// The CV link, once added, points at a real file
for (const m of html.matchAll(/href="(assets\/cv\/[^"]+)"/g)) if (!existsSync(join(ROOT, m[1]))) fail('index.html', `CV ${m[1]} missing`);

// Private details never reach a tracked file. The patterns live in tools/forbidden.local.txt (not in git).
const listFile = join(ROOT, 'tools', 'forbidden.local.txt');
if (!existsSync(listFile)) {
  console.log('note: tools/forbidden.local.txt not found, private-string check skipped');
} else {
  // A line starting with [site] applies to the page and the code only, not to downloadable documents
  // such as the CV (which may name schools the page leaves out).
  const patterns = readFileSync(listFile, 'utf8').split(/\r?\n/).map(l => l.trim()).filter(l => l && !l.startsWith('#'))
    .map((l, i) => {
      const siteOnly = l.startsWith('[site]');
      if (siteOnly) l = l.slice(6).trim();
      return { n: i + 1, siteOnly, re: l.startsWith('=') ? new RegExp(l.slice(1)) : new RegExp(l, 'i') };
    });
  const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: ROOT, encoding: 'utf8' })
    .split('\n').filter(f => f && !f.includes('node_modules') && existsSync(join(ROOT, f)));
  for (const f of files.filter(f => /\.(html|css|js|mjs|py|md|json|txt|xml|webmanifest|svg|yml)$/.test(f))) {
    const text = read(f);
    for (const p of patterns) if (p.re.test(text)) fail(f, `contains a private string (pattern #${p.n})`);
  }
  // PDFs are compressed, so their text is extracted with pypdf (pip install pypdf) before the scan
  for (const f of files.filter(f => f.endsWith('.pdf'))) {
    let text;
    try {
      text = execFileSync('python', ['-c', 'import sys, pypdf; print("\\n".join(p.extract_text() or "" for p in pypdf.PdfReader(sys.argv[1]).pages))', join(ROOT, f)], { encoding: 'utf8' });
    } catch { fail(f, 'could not read the PDF text (is pypdf installed?)'); continue; }
    if (!text.trim()) fail(f, 'PDF has no extractable text, so it cannot be checked');
    for (const p of patterns) if (!p.siteOnly && p.re.test(text)) fail(f, `contains a private string (pattern #${p.n})`);
  }
}

if (errors.length) { console.log(errors.join('\n') + `\n\n${errors.length} problem(s).`); process.exit(1); }
console.log('STATIC CHECK PASSED');
