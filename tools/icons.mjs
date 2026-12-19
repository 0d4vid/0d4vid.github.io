// Builds the sprite of brand icons used in the Stack section from the simple-icons package (CC0)
// and writes it inline at the end of index.html, between the stack-icons markers. Inline, because
// browsers refuse <use> references to a separate SVG file when the page is opened from disk.
// Each symbol is id="si-<slug>", referenced as <use href="#si-<slug>"/>.
// Usage: node tools/icons.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import * as si from 'simple-icons';
import { ROOT } from './lib.mjs';

export const SLUGS = ['python', 'pytorch', 'tensorflow', 'scikitlearn', 'huggingface', 'langchain', 'langflow',
  'mistralai', 'googlegemini', 'ollama', 'mlflow', 'pandas', 'numpy', 'jupyter', 'streamlit', 'postgresql', 'mongodb',
  'airtable', 'n8n', 'zapier', 'postman', 'fastapi', 'flask', 'django', 'nodedotjs', 'php', 'dotnet', 'docker',
  'telegram', 'html5', 'css', 'sass', 'javascript', 'typescript', 'react', 'nextdotjs', 'tailwindcss', 'bootstrap',
  'gsap', 'kotlin', 'flutter', 'android', 'ios', 'git', 'github', 'linux', 'figma', 'notion', 'jira'];

const START = '<!-- stack-icons:start -->', END = '<!-- stack-icons:end -->';
const icons = SLUGS.map(s => si['si' + s[0].toUpperCase() + s.slice(1)]);

// Each icon is filled with its brand colour. Colours too pale to read on the page background
// (JavaScript yellow, Photoshop blue...) are darkened until they reach 3:1, the WCAG minimum
// for graphics.
const PAPER = 'f7f7f5';
const lum = hex => {
  const c = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
export function readable(hex) {
  let c = hex.toLowerCase();
  for (let k = 1; contrast(c, PAPER) < 3 && k <= 40; k++) {
    c = [0, 2, 4].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k * 0.025)).toString(16).padStart(2, '0')).join('');
  }
  return '#' + c;
}
const symbols = icons.map(i => `<symbol id="si-${i.slug}" viewBox="0 0 24 24"><path fill="${readable(i.hex)}" d="${i.path}"/></symbol>`).join('');
const sprite = `${START}<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="display:none"><!-- simple-icons (CC0) -->${symbols}</svg>${END}`;

const file = join(ROOT, 'index.html');
let html = await readFile(file, 'utf8');
if (html.includes(START)) html = html.slice(0, html.indexOf(START)) + sprite + html.slice(html.indexOf(END) + END.length);
else html = html.replace(/(\n\s*<script src="assets\/js\/)/, `\n    ${sprite}$1`);
await writeFile(file, html);
console.log(`${icons.length} icons written inline in index.html`);
