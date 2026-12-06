// Renders tools/og.html into assets/img/og.jpg (1200x630), the social preview image.
// Usage: node tools/og.mjs
import { join } from 'node:path';
import { serve, launch, ROOT } from './lib.mjs';

const { origin, close } = await serve();
const { browser, kill } = await launch();
const tab = await browser.newPage();
await tab.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
await tab.goto(origin + 'tools/og.html', { waitUntil: 'networkidle0' });
await tab.evaluate(() => document.fonts.ready);
await tab.screenshot({ path: join(ROOT, 'assets', 'img', 'og.jpg'), type: 'jpeg', quality: 86 });
await kill(); close();
console.log('assets/img/og.jpg written');
