// Minifies assets/css/main.css and assets/js/main.js into main.min.* and points index.html at
// them with a content hash, so browsers never keep a stale copy. Usage: node tools/build.mjs
// check.mjs runs the same minify() and fails if the committed files are out of date.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { transform } from 'lightningcss';
import { minify as terser } from 'terser';
import { ROOT } from './lib.mjs';

export const ASSETS = [
  { src: 'assets/css/main.css', out: 'assets/css/main.min.css' },
  { src: 'assets/js/main.js', out: 'assets/js/main.min.js' },
];

export async function minify(src) {
  const code = readFileSync(join(ROOT, src), 'utf8');
  if (src.endsWith('.css')) {
    return transform({ filename: src, code: Buffer.from(code), minify: true,
      targets: { chrome: 100 << 16, safari: (15 << 16) | (4 << 8), firefox: 100 << 16 } }).code.toString();
  }
  return (await terser(code, { compress: { passes: 2 }, mangle: true, format: { comments: false } })).code;
}

export const hash = text => createHash('sha256').update(text).digest('hex').slice(0, 8);

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  let html = readFileSync(join(ROOT, 'index.html'), 'utf8');
  for (const { src, out } of ASSETS) {
    const min = await minify(src);
    writeFileSync(join(ROOT, out), min);
    const name = out.split('/').pop();
    const ext = name.split('.').pop();
    const re = new RegExp(`(assets/${ext}/)main(?:[.]min)?[.]${ext}(?:[?]v=[^"]*)?"`);
    if (!re.test(html)) throw new Error(`index.html has no reference to ${name}`);
    html = html.replace(re, `$1${name}?v=${hash(min)}"`);
    console.log(`${out}: ${Math.round(readFileSync(join(ROOT, src)).length / 1024)} KB -> ${Math.round(min.length / 1024)} KB`);
  }
  writeFileSync(join(ROOT, 'index.html'), html);
}
