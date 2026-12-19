// Full-page screenshots for visual review, and a JS error check. Usage:
//   node tools/shots.mjs [outDir] [lang]
// Captures 1440px desktop and 390px mobile with the preloader skipped and reduced motion on (every
// element in its final place), plus one shot of each case-study dialog and of the open mobile menu.
// Exits with code 1 when the page logs a JS error.
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { serve, launch } from './lib.mjs';

const [outDir = 'tools/shots', lang = 'en'] = process.argv.slice(2);
await mkdir(outDir, { recursive: true });
const { origin, close } = await serve();
const { browser, kill } = await launch();
const errors = [];
const CLIP_H = 12000;

async function open(width, height, mobile) {
  const tab = await browser.newPage();
  tab.on('pageerror', e => errors.push(`${width}: ${e.message}`));
  tab.on('console', m => { if (m.type() === 'error') errors.push(`${width} console: ${m.text()}`); });
  tab.on('requestfailed', r => errors.push(`${width} request failed: ${r.url()}`));
  await tab.setViewport({ width, height, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
  await tab.evaluateOnNewDocument(() => sessionStorage.setItem('ndLoaded', '1'));
  // Reduced motion: no scroll scenes, so a full-page shot shows every element in its final state
  await tab.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await tab.goto(`${origin}index.html?lang=${lang}`, { waitUntil: 'networkidle0' });
  return tab;
}

for (const [label, width, height, mobile] of [['desktop', 1440, 900, false], ['mobile', 390, 844, true]]) {
  const tab = await open(width, height, mobile);
  await tab.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); }
    document.documentElement.classList.add('cv-all');   // lay out every section, a full-page shot never scrolls
    document.querySelectorAll('img[loading=lazy]').forEach(i => { i.loading = 'eager'; });
    await Promise.all([...document.images].map(i => i.decode().catch(() => {})));
    scrollTo(0, 0); await new Promise(r => setTimeout(r, 1800));
  });
  const full = await tab.evaluate(() => Math.ceil(document.documentElement.scrollHeight));
  for (let y = 0, n = 1; y < full; y += CLIP_H, n++) {
    await tab.screenshot({ path: join(outDir, `${lang}-${label}-part${n}.png`), captureBeyondViewport: true,
      clip: { x: 0, y, width, height: Math.min(CLIP_H, full - y) } });
  }
  for (const id of ['case-recsys', 'case-langapp']) {
    await tab.evaluate(i => document.getElementById(i).showModal(), id);
    await new Promise(r => setTimeout(r, 600));
    await tab.screenshot({ path: join(outDir, `${lang}-${label}-${id}.png`) });
    await tab.evaluate(i => document.getElementById(i).close(), id);
  }
  if (mobile) {
    await tab.click('.menu-toggle');
    await new Promise(r => setTimeout(r, 700));
    await tab.screenshot({ path: join(outDir, `${lang}-${label}-menu.png`) });
  }
  await tab.close();
}

await kill(); close();
console.log(errors.length ? 'JS errors:\n' + errors.join('\n') : 'no JS errors');
console.log(`screenshots in ${outDir}`);
process.exitCode = errors.length ? 1 : 0;
