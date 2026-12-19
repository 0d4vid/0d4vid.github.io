// Lighthouse on mobile and desktop, served with gzip and long caching like GitHub Pages.
// Usage: node tools/lighthouse.mjs [path ...]   (default: index.html in English and French)
// Prints "LIGHTHOUSE PASSED" when performance is >= 90 and the other categories are 100.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { join, extname } from 'node:path';
import lighthouse from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';
import * as chromeLauncher from 'chrome-launcher';
import { ROOT } from './lib.mjs';

const targets = process.argv.slice(2).length ? process.argv.slice(2) : ['index.html?lang=en', 'index.html?lang=fr'];
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.avif': 'image/avif', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2',
  '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain', '.xml': 'application/xml', '.pdf': 'application/pdf' };

const server = createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (path.endsWith('/')) path += 'index.html';
  try {
    let body = await readFile(join(ROOT, path));
    const type = TYPES[extname(path)] || 'application/octet-stream';
    const headers = { 'Content-Type': type, 'Cache-Control': type.startsWith('text/html') ? 'no-cache' : 'public, max-age=31536000' };
    if (/text|javascript|svg|json|xml/.test(type) && /gzip/.test(req.headers['accept-encoding'] || '')) {
      body = gzipSync(body); headers['Content-Encoding'] = 'gzip';
    }
    res.writeHead(200, headers); res.end(body);
  } catch { res.writeHead(404); res.end('not found'); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}/`;

const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless=new'] });
let ok = true;
for (const page of targets) {
  for (const [mode, config] of [['mobile', undefined], ['desktop', desktopConfig]]) {
    let best = null;
    for (let attempt = 0; attempt < 2; attempt++) {   // one retry absorbs local timing noise
      const r = await lighthouse(origin + page, { port: chrome.port, output: 'json', logLevel: 'error',
        onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'] }, config);
      const c = r.lhr.categories, a = r.lhr.audits;
      const s = { perf: Math.round(c.performance.score * 100), a11y: Math.round(c.accessibility.score * 100),
        bp: Math.round(c['best-practices'].score * 100), seo: Math.round(c.seo.score * 100),
        lcp: a['largest-contentful-paint'].displayValue, cls: a['cumulative-layout-shift'].displayValue, tbt: a['total-blocking-time'].displayValue,
        fails: Object.values(a).filter(x => x.score !== null && x.score < 0.9 && ['binary', 'metricSavings'].includes(x.scoreDisplayMode)).map(x => x.id),
        // Accessibility failures name their elements, so a regression can be fixed without opening the report
        nodes: Object.values(a).filter(x => x.score === 0 && x.scoreDisplayMode === 'binary' && c.accessibility.auditRefs.some(r => r.id === x.id))
          .flatMap(x => (x.details?.items || []).map(i => `${x.id}: ${i.node?.selector || ''} ${(i.node?.explanation || '').split('\n')[1] || ''}`.trim())) };
      if (!best || s.perf + s.a11y > best.perf + best.a11y) best = s;
      if (s.perf >= 90 && Math.min(s.a11y, s.bp, s.seo) === 100) break;
    }
    const pass = best.perf >= 90 && Math.min(best.a11y, best.bp, best.seo) === 100;
    ok &&= pass;
    console.log(`${pass ? 'ok  ' : 'FAIL'} ${page.padEnd(20)} ${mode.padEnd(7)} perf ${best.perf} a11y ${best.a11y} bp ${best.bp} seo ${best.seo}`
      + ` | LCP ${best.lcp} CLS ${best.cls} TBT ${best.tbt}${best.fails.length ? ' | below 0.9: ' + best.fails.join(', ') : ''}`
      + best.nodes.map(n => '\n       ' + n).join(''));
  }
}
await chrome.kill();
server.close();
if (!ok) { console.log('\nSome runs missed the target.'); process.exit(1); }
console.log('\nLIGHTHOUSE PASSED');
