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
const symbols = icons.map(i => `<symbol id="si-${i.slug}" viewBox="0 0 24 24"><path d="${i.path}"/></symbol>`).join('');
const sprite = `${START}<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="display:none"><!-- simple-icons (CC0) -->${symbols}</svg>${END}`;

const file = join(ROOT, 'index.html');
let html = await readFile(file, 'utf8');
if (html.includes(START)) html = html.slice(0, html.indexOf(START)) + sprite + html.slice(html.indexOf(END) + END.length);
else html = html.replace(/(\n\s*<script src="assets\/js\/)/, `\n    ${sprite}$1`);
await writeFile(file, html);
console.log(`${icons.length} icons written inline in index.html`);
