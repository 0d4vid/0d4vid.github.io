// Copies the animation libraries from tools/node_modules into assets/vendor, so the site serves
// them itself (no CDN at runtime). Run after changing their versions in tools/package.json.
// Usage: node tools/vendor.mjs
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ROOT } from './lib.mjs';

const NM = join(ROOT, 'tools', 'node_modules');
const OUT = join(ROOT, 'assets', 'vendor');
export const VENDOR = [
  { from: 'gsap/dist/gsap.min.js', to: 'gsap.min.js' },
  { from: 'gsap/dist/ScrollTrigger.min.js', to: 'ScrollTrigger.min.js' },
  { from: 'aos/dist/aos.js', to: 'aos.min.js' },
  { from: 'aos/dist/aos.css', to: 'aos.min.css' },
];

await mkdir(OUT, { recursive: true });
for (const { from, to } of VENDOR) await copyFile(join(NM, from), join(OUT, to));

const version = async pkg => JSON.parse(await readFile(join(NM, pkg, 'package.json'), 'utf8')).version;
await writeFile(join(OUT, 'README.md'), `# Vendored libraries

Copied from npm by \`node tools/vendor.mjs\`. Do not edit these files by hand.

| File | Package | Licence |
|---|---|---|
| gsap.min.js, ScrollTrigger.min.js | gsap ${await version('gsap')} | GSAP Standard License, free to use and redistribute (https://gsap.com/standard-license) |
| aos.min.js, aos.min.css | aos ${await version('aos')} | MIT (https://github.com/michalsnik/aos) |

\`assets/js/main.js\` loads them after the page has finished loading, and not at all when the
visitor asks for reduced motion.
`);
console.log(`${VENDOR.length} files copied to assets/vendor`);
