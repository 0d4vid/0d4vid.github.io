// Behaviour checks in a real browser: case-study dialogs, language switch, counters, mobile menu,
// and every in-page link landing on its section (sections use content-visibility, so this matters).
// Usage: node tools/behave.mjs   Prints "BEHAVIOUR PASSED" or exits 1.
import { serve, launch } from './lib.mjs';

const { origin, close } = await serve();
const { browser, kill } = await launch();
const errors = [];
const lines = [];
const check = (name, ok) => lines.push(`${ok ? 'ok  ' : 'FAIL'} ${name}`);
const wait = ms => new Promise(r => setTimeout(r, ms));

async function open(width, height, mobile = false, path = 'index.html?lang=en') {
  const tab = await browser.newPage();
  tab.on('pageerror', e => errors.push(e.message));
  await tab.setViewport({ width, height, isMobile: mobile, hasTouch: mobile });
  await tab.evaluateOnNewDocument(() => sessionStorage.setItem('ndLoaded', '1'));
  await tab.goto(origin + path, { waitUntil: 'networkidle0' });
  await wait(500);
  return tab;
}

// Desktop: dialogs, language, counters
let tab = await open(1440, 900);
const dialogs = await tab.$$eval('[data-dialog]', bs => bs.map(b => b.dataset.dialog));
for (const id of dialogs) {
  await tab.evaluate(i => { const b = document.querySelector(`[data-dialog="${i}"]`); b.focus(); b.click(); }, id); // focus first, as a real click or Enter would
  await wait(400);
  const state = await tab.evaluate(i => {
    const d = document.getElementById(i);
    return { open: d.open, inside: d.contains(document.activeElement), locked: getComputedStyle(document.documentElement).overflow === 'hidden' };
  }, id);
  check(`${id} opens with focus inside and the page locked`, state.open && state.inside && state.locked);
  await tab.keyboard.press('Escape'); await wait(300);
  check(`${id} closes on Escape and gives focus back`, await tab.evaluate(i => !document.getElementById(i).open && document.activeElement?.dataset?.dialog === i, id));
}
await tab.click('[data-lang-toggle]'); await wait(300);
check('switches to French', await tab.evaluate(() => document.documentElement.lang === 'fr' && new URL(location.href).searchParams.get('lang') === 'fr'));
await tab.click('[data-lang-toggle]'); await wait(300);
check('switches back to English', await tab.evaluate(() => document.documentElement.lang === 'en'));
await tab.evaluate(() => document.querySelector('a[href="#codinghq"]').click()); await wait(2600);
check('counters end on their real values', await tab.$$eval('[data-count]', els => els.every(e => e.textContent === e.dataset.count)));
await tab.close();

// Mobile: menu
tab = await open(390, 844, true);
await tab.click('.menu-toggle'); await wait(500);
check('menu opens, page inert, focus on first link', await tab.evaluate(() =>
  document.getElementById('main').inert && document.activeElement === document.querySelector('.site-nav a')));
await tab.keyboard.press('Escape'); await wait(400);
check('Escape closes the menu and focuses the toggle', await tab.evaluate(() =>
  !document.getElementById('main').inert && document.activeElement === document.querySelector('.menu-toggle')));
await tab.close();

// In-page links from a fresh load land on their target, on desktop and on a phone
const targets = await (async () => { const t = await open(1440, 900); const ids = await t.$$eval('a[href^="#"]', as => [...new Set(as.map(a => a.getAttribute('href').slice(1)).filter(Boolean))]); await t.close(); return ids; })();
for (const [w, h, mobile] of [[1440, 900, false], [390, 844, true]]) {
  for (const id of targets.filter(i => i !== 'top' && i !== 'main')) {
    tab = await open(w, h, mobile);
    const inMenu = mobile && await tab.$(`.site-nav a[href="#${id}"]`);
    if (inMenu) { await tab.click('.menu-toggle'); await wait(500); await tab.click(`.site-nav a[href="#${id}"]`); }
    else await tab.evaluate(i => document.querySelector(`a[href="#${i}"]`).click(), id);
    await wait(2500);
    const top = await tab.evaluate(i => Math.round(document.getElementById(i).getBoundingClientRect().top), id);
    check(`${w}px #${id} lands at the top (${top}px)`, Math.abs(top) <= 100);
    await tab.close();
  }
}
tab = await open(390, 844, true, 'index.html?lang=fr#contact'); await wait(1000);
check('a #contact deep link lands on the section', Math.abs(await tab.evaluate(() => document.getElementById('contact').getBoundingClientRect().top)) <= 100);
await tab.close();

await kill(); close();
console.log(lines.join('\n'));
if (errors.length) console.log('JS errors:\n' + errors.join('\n'));
if (errors.length || lines.some(l => l.startsWith('FAIL'))) process.exit(1);
console.log('\nBEHAVIOUR PASSED');
