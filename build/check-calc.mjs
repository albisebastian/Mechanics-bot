// Matches each independently computed answer set with the written solution that contains it.
import { loadBank } from './parse.mjs';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
const calc = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const { items } = loadBank(fileURLToPath(new URL('../src/content', import.meta.url)));
const nums = items.map((it) => [it.id, [...new Set((it.steps.flat(3).join(' ').replace(/(\d),(\d{3})\b/g, '$1$2').match(/\d+(?:\.\d+)?/g) || []).map(Number))]]);
const near = (a, b) => { const d = Math.abs(a - b); return d / Math.max(a, 1e-9) < 0.006 || d < 0.0051 && a > 0.05; };
const scaled = (v, n) => { if (near(v, n)) return true; for (const s of v > 1e4 ? [3, 4, 5, 6, 7, 8] : [-3, -2, 2, 3]) if (near(v / 10 ** s, n)) return true; return false; };
let full = 0, keys = 0;
for (const [k, raw] of Object.entries(calc)) {
  const vals = [raw].flat(9).filter((x) => typeof x === 'number').map(Math.abs).filter((x) => x > 1e-6);
  if (!vals.length) continue; keys++;
  let best = [-1];
  for (const [id, ns] of nums) { const hit = vals.filter((v) => ns.some((n) => scaled(v, n))); const s = hit.length / vals.length; if (s > best[0]) best = [s, id, vals.filter((v) => !hit.includes(v))]; }
  if (best[0] === 1) full++; else console.log(k.padEnd(12), `${Math.round(best[0] * 100)}%`.padStart(4), best[1].padEnd(14), 'missing', best[2].map((x) => +x.toPrecision(5)).join(' '));
}
console.log(`${keys} computed sets, ${full} fully matched`);
