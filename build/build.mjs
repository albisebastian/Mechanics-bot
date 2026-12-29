// node build/build.mjs  ->  index.html (one file, works offline)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { collect } from './data.mjs';
const root = fileURLToPath(new URL('..', import.meta.url)), read = (f) => fs.readFileSync(path.join(root, 'src', f), 'utf8');
const { data, errors } = collect();
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
// every symbol in the maths must be in the maths font (src/fonts/chars.json lists what each font holds)
const has = new Set(JSON.parse(read('fonts/chars.json')).stixmath), gone = new Set();
data.math.forEach((m) => { if (/<msqrt|<mroot/.test(m) && !has.has(0x221a)) gone.add('√'); for (const c of m.replace(/<[^>]*>/g, '').replace(/&[a-z]+;/g, '')) { const n = c.codePointAt(0); if (n > 32 && !has.has(n) && ![0x2061, 0x2062, 0x2063, 0xa0].includes(n) && !(n >= 0x2000 && n <= 0x200b)) gone.add(c); } });
if (gone.size) { console.error('The maths font has no', [...gone].map((c) => `${c} U+${c.codePointAt(0).toString(16)}`).join(', ')); process.exit(1); }
const font = (name, file, weight) => `@font-face { font-family: ${name}; src: url(data:font/woff2;base64,${fs.readFileSync(path.join(root, 'src/fonts', file)).toString('base64')}) format('woff2'); font-weight: ${weight}; font-display: swap; }`;
const dark = read('dark.css');
const css = (read('style.css') + read('figures.css')).replace('/*DARK*/', `:root[data-theme='dark'] {\n${dark}}\n@media (prefers-color-scheme: dark) { :root:not([data-theme='light']) {\n${dark}} }`);
const noExport = (s) => s.replace(/^if \(typeof module.*$/m, '');
const parts = {
  FONTS: [font('InterDisplay', 'inter-display.woff2', '300 600'), font('InterText', 'inter-text.woff2', '400 600'), font('STIXmath', 'stixmath.woff2', '400')].join('\n'),
  CSS: css, DATA: JSON.stringify(data).replace(/</g, '\\u003c'), GSAP: read('vendor/gsap.min.js').replace(/\/\/# sourceMappingURL.*$/m, ''),
  FIGURES: noExport(read('figures.js')), FORMAT: noExport(read('format.js')), UI: read('ui.js'), APP: read('app.js'),
};
let html = read('index.template.html');
for (const [k, v] of Object.entries(parts)) { if (k !== 'DATA' && /<\/script/i.test(v)) throw new Error(`${k} contains a closing script tag`); html = html.replace(`/*${k}*/`, () => v); }
fs.writeFileSync(path.join(root, 'index.html'), html);
console.log(`index.html ${(html.length / 1024).toFixed(0)} KB (content ${(parts.DATA.length / 1024).toFixed(0)} KB)`);
