// Behaviour checks in a real browser: case-study dialogs, language switch, counters, mobile menu,
// every in-page link landing on its section (sections use content-visibility, so this matters),
// the AOS and GSAP scroll scenes, and the reduced-motion fallback.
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
  check(`${id} contains a captioned case-study image`, await tab.evaluate(async i => {
    const figures = [...document.getElementById(i).querySelectorAll('.dialog-figure')];
    if (!figures.length) return false;
    for (const figure of figures) {
      const img = figure.querySelector('img');
      if (!img || !figure.querySelector('figcaption')?.textContent.trim()) return false;
      img.scrollIntoView({ block: 'center', behavior: 'instant' });
      try { await img.decode(); } catch { return false; }
      if (!img.naturalWidth) return false;
    }
    return true;
  }, id));
  await tab.keyboard.press('Escape'); await wait(300);
  check(`${id} closes on Escape and gives focus back`, await tab.evaluate(i => !document.getElementById(i).open && document.activeElement?.dataset?.dialog === i, id));
}
await tab.click('[data-lang-toggle]'); await wait(300);
check('switches to French', await tab.evaluate(() => document.documentElement.lang === 'fr' && new URL(location.href).searchParams.get('lang') === 'fr'));
check('case diagrams switch to French', await tab.$$eval('[data-i18n-attr*="srcset:"]', els =>
  els.length > 0 && els.every(el => el.getAttribute('srcset').includes('-fr-'))));
await tab.click('[data-lang-toggle]'); await wait(300);
check('switches back to English', await tab.evaluate(() => document.documentElement.lang === 'en'));
check('case diagrams switch back to English', await tab.$$eval('[data-i18n-attr*="srcset:"]', els =>
  els.length > 0 && els.every(el => el.getAttribute('srcset').includes('-en-'))));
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

// Scroll motion: AOS and GSAP load after the page and every animated element ends up visible.
// Hidden means transparent, or masked by a clip-path that still covers it (a 100% inset on any side).
const stillHidden = () => [...document.querySelectorAll(
  '[data-aos], .tool-grid li, .section-head h2, .contact h2, .case-media picture, .site-media picture, .group-title')]
  .filter(el => { const cs = getComputedStyle(el); return cs.opacity !== '1' || /\b100%/.test(cs.clipPath) || cs.getPropertyValue('--bar').trim() === '0'; })
  .map(el => (el.textContent.trim() || el.querySelector('img')?.alt || el.className).slice(0, 30));
for (const [w, h, mobile] of [[1440, 900, false], [390, 844, true]]) {
  tab = await open(w, h, mobile);
  await wait(2500);
  check(`${w}px nothing animated is fetched while the visitor stays on the hero`, await tab.evaluate(() =>
    !window.gsap && !window.AOS && !performance.getEntriesByType('resource').some(e => e.name.includes('/assets/vendor/'))));
  await tab.evaluate(() => scrollTo(0, 200));
  const loaded = await tab.waitForFunction(() => document.documentElement.classList.contains('scenes-on'), { timeout: 8000 }).then(() => true, () => false);
  check(`${w}px scroll scenes load (AOS and GSAP ScrollTrigger)`, loaded && await tab.evaluate(() =>
    !!window.AOS && !!window.gsap && window.ScrollTrigger.getAll().length > 5));
  await tab.evaluate(async () => {
    for (let y = 0; y <= document.documentElement.scrollHeight; y += 300) { scrollTo(0, y); await new Promise(r => setTimeout(r, 90)); }
  });
  await wait(2000);
  const hidden = await tab.evaluate(stillHidden);
  check(`${w}px every animated element is visible after scrolling through${hidden.length ? ' (hidden: ' + hidden.slice(0, 3).join(' | ') + ')' : ''}`, hidden.length === 0);
  check(`${w}px the contact band is fully filled at the bottom of the page`, await tab.evaluate(() =>
    getComputedStyle(document.getElementById('contact'), '::before').transform === 'none' ||
    getComputedStyle(document.getElementById('contact'), '::before').transform === 'matrix(1, 0, 0, 1, 0, 0)'));
  await tab.close();
}

// Jumping past the work (a nav link straight to Contact) leaves nothing in it half-revealed
for (const [w, h, mobile] of [[1440, 900, false], [390, 844, true]]) {
  tab = await open(w, h, mobile);
  await tab.evaluate(() => scrollTo(0, 200));
  await tab.waitForFunction(() => document.documentElement.classList.contains('scenes-on'), { timeout: 8000 }).catch(() => {});
  await tab.evaluate(() => document.querySelector('.footer-links a[href="#faq"], a[href="#faq"]').click());
  await wait(3000);
  // Only what the reader has jumped past counts: Contact, below the target, has not been reached yet
  const hidden = await tab.evaluate(() => [...document.querySelectorAll('#work .case-media picture, #work .site-media picture, #work [data-aos], #work h2, #work .group-title')]
    .filter(el => { const cs = getComputedStyle(el); return cs.opacity !== '1' || /\b100%/.test(cs.clipPath); })
    .map(el => (el.querySelector('img')?.alt || el.textContent.trim()).replace(/\s+/g, ' ').slice(0, 30)));
  const top = await tab.evaluate(() => Math.round(document.getElementById('faq').getBoundingClientRect().top));
  check(`${w}px a jump to #faq lands (${top}px) and leaves nothing in Work hidden${hidden.length ? ' (hidden: ' + hidden.slice(0, 3).join(' | ') + ')' : ''}`,
    Math.abs(top) <= 100 && hidden.length === 0);
  await tab.close();
}

// Reduced motion: nothing is fetched from assets/vendor and nothing waits to be revealed
{
  const t = await browser.newPage();
  const vendor = [];
  t.on('request', r => { if (r.url().includes('/assets/vendor/')) vendor.push(r.url()); });
  t.on('pageerror', e => errors.push(e.message));
  await t.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await t.setViewport({ width: 1440, height: 900 });
  await t.goto(origin + 'index.html?lang=en', { waitUntil: 'networkidle0' });
  await wait(2500);
  check('reduced motion: no animation library is fetched', vendor.length === 0);
  check('reduced motion: every element is visible and in place without scrolling', await t.evaluate(() =>
    [...document.querySelectorAll('[data-aos], .tool-grid li')].every(el =>
      getComputedStyle(el).opacity === '1' && getComputedStyle(el).transform === 'none')));
  await t.close();
}

await kill(); close();
console.log(lines.join('\n'));
if (errors.length) console.log('JS errors:\n' + errors.join('\n'));
if (errors.length || lines.some(l => l.startsWith('FAIL'))) process.exit(1);
console.log('\nBEHAVIOUR PASSED');
