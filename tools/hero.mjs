// First-viewport captures used to prove the hero did not change. Usage:
//   node tools/hero.mjs <outDir>
// Every width either side of the old breakpoints (520, 600, 720, 1080) is captured in English,
// after the preloader and the entrance animations finish. The typewriter is hidden because it
// never shows the same frame twice. One extra shot hovers the hero to check the spotlight reveal.
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { serve, launch } from './lib.mjs';

const [outDir = 'tools/baseline'] = process.argv.slice(2);
const SIZES = [[375, 667], [390, 844], [519, 900], [521, 900], [599, 900], [601, 900], [719, 900], [721, 900],
  [768, 1024], [1079, 800], [1081, 800], [1280, 800], [1440, 900]];

await mkdir(outDir, { recursive: true });
const { origin, close } = await serve();
const { browser, kill } = await launch();
const errors = [];

async function open(width, height) {
  const tab = await browser.newPage();
  tab.on('pageerror', e => errors.push(`${width}: ${e.message}`));
  await tab.setViewport({ width, height, deviceScaleFactor: 1, isMobile: width < 600, hasTouch: width < 600 });
  await tab.goto(origin + 'index.html?lang=en', { waitUntil: 'networkidle0' });
  // Swap the typewriter for a detached-proof clone holding a fixed phrase, so the lead line
  // keeps the same width on every run; the running script keeps writing to the old node.
  await tab.evaluate(() => {
    const tw = document.querySelector('[data-typewriter]');
    if (tw) { const fixed = tw.cloneNode(false); fixed.removeAttribute('data-typewriter'); fixed.textContent = 'n8n automation'; tw.replaceWith(fixed); }
  });
  await tab.addStyleTag({ content: '.typing-cursor{visibility:hidden!important}' });
  await new Promise(r => setTimeout(r, 3500));
  return tab;
}

for (const [w, h] of SIZES) {
  const tab = await open(w, h);
  await tab.screenshot({ path: join(outDir, `hero-${w}.png`) });
  await tab.close();
}
const tab = await open(1440, 900);
await tab.mouse.move(900, 450);
await new Promise(r => setTimeout(r, 900));
await tab.screenshot({ path: join(outDir, 'hero-1440-hover.png') });
await tab.close();

await kill(); close();
console.log(errors.length ? 'JS errors:\n' + errors.join('\n') : 'no JS errors');
console.log(`hero captures in ${outDir}`);
