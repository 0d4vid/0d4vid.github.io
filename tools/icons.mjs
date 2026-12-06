// Writes assets/icons/stack.svg, a sprite of the brand icons used in the Stack section, from the
// simple-icons package (CC0). Each symbol is id="si-<slug>"; brand colours are printed for the HTML.
// Usage: node tools/icons.mjs
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import * as si from 'simple-icons';
import { ROOT } from './lib.mjs';

export const SLUGS = ['python', 'pytorch', 'tensorflow', 'scikitlearn', 'huggingface', 'langchain', 'langflow',
  'mistralai', 'googlegemini', 'ollama', 'mlflow', 'streamlit', 'pandas', 'numpy', 'jupyter', 'postgresql', 'mongodb',
  'n8n', 'fastapi', 'flask', 'django', 'nodedotjs', 'docker', 'telegram', 'html5', 'sass', 'javascript', 'typescript',
  'react', 'nextdotjs', 'tailwindcss', 'bootstrap', 'gsap', 'figma', 'git', 'github', 'linux', 'notion'];

const icons = SLUGS.map(s => si['si' + s[0].toUpperCase() + s.slice(1)]);
const symbols = icons.map(i => `<symbol id="si-${i.slug}" viewBox="0 0 24 24"><path d="${i.path}"/></symbol>`).join('');
await writeFile(join(ROOT, 'assets', 'icons', 'stack.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg"><!-- simple-icons (CC0) -->${symbols}</svg>\n`);
for (const i of icons) console.log(`${i.slug}\t#${i.hex}\t${i.title}`);
