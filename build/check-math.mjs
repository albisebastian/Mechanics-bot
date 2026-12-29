// Re-computes the arithmetic written inside the solutions ("a × b = c") and reports lines that do not agree.
import { loadBank } from './parse.mjs';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
const dir = fileURLToPath(new URL('../src/content', import.meta.url));
const { items } = loadBank(dir);
const UNITS = /\b(?:kN ?\/ ?m|kN ?m|N ?\/ ?mm|N ?\/ ?m|N ?\/ ?cm|N ?m|N ?s|kgf|kg ?m\^2|kg ?m|kg ?\/ ?m\^3|kmph|km ?\/ ?h|rpm|rad ?\/ ?s\^2|rad ?\/ ?s|rad|rev ?\/ ?s|rev|m ?\/ ?s\^2|m ?\/ ?s|mm\^[234]|cm\^[234]|m\^[234]|mm|cm|m|kN|N|kg|Hz|J|s)\b/g;
export function evalNum(s) {
  let t = s.trim();
  t = t.replace(/−/g, '-').replace(/½/g, '0.5*').replace(/π/g, '(3.14159265)').replace(/×/g, '*').replace(/(\d),(\d{3})\b/g, '$1$2');
  t = t.replace(/√\(/g, 'Math.sqrt(').replace(/√(\d+(?:\.\d+)?)/g, 'Math.sqrt($1)');
  t = t.replace(/(sin|cos|tan)\^2 ?(\d+(?:\.\d+)?)°/g, (_, f, a) => `(Math.${f}(${a}*0.0174532925)**2)`);
  t = t.replace(/(sin|cos|tan) ?(\d+(?:\.\d+)?)°/g, (_, f, a) => `Math.${f}(${a}*0.0174532925)`);
  t = t.replace(/\[/g, '(').replace(/\]/g, ')');
  t = t.replace(UNITS, '').replace(/°/g, '');
  t = t.replace(/\^\{?(-?\d+(?:\.\d+)?)\}?/g, '**$1');
  t = t.replace(/(\d|\)) ?(?=\(|Math)/g, '$1*').replace(/\) ?(?=\d)/g, ')*').replace(/\*\s*\*(?!\*)(?=\s*[\d(M])/g, (m) => m);
  t = t.replace(/\*\s*$/, '');
  if (!/\d/.test(t)) return null;
  if (/[^\d+\-*/().\s]/.test(t.replace(/Math\.(sqrt|sin|cos|tan)/g, ''))) return null;
  if (/\d\s+\d/.test(t)) return null;
  try { const v = Function(`"use strict";return (${t})`)(); return Number.isFinite(v) ? v : null; } catch { return null; }
}
export function checkLine(text) {
  const bad = []; let n = 0;
  // split into clauses, then into "=" chains
  for (const clause of text.replace(/\*\*/g, '').split(/(?:, (?=[^\d])|\. (?=[A-Z(])|: |; | so | and |\.$)/)) {
    const parts = clause.split('=').map((s) => s.trim());
    const vals = parts.map(evalNum);
    for (let i = 1; i < vals.length; i++) {
      if (vals[i] === null || vals[i - 1] === null) continue;
      n++;
      const a = vals[i - 1], b = vals[i], d = Math.abs(a - b), scale = Math.max(Math.abs(a), Math.abs(b), 1e-9);
      const last = (parts[i].match(/\d+(?:\.(\d+))?/) || [])[1]; const ulp = 0.6 * 10 ** -(last ? last.length : 0);
      if (d / scale > 0.006 && d > ulp) bad.push(`${parts[i - 1]} = ${parts[i]}   [${a.toPrecision(5)} vs ${b.toPrecision(5)}]`);
    }
  }
  return { n, bad };
}
if (process.argv[1] && fileURLToPath(import.meta.url) === fs.realpathSync(process.argv[1])) {
  let total = 0, fails = 0;
  for (const it of items) for (const [k, v] of it.steps) if (k !== 'G') {
    const r = checkLine(v); total += r.n;
    for (const b of r.bad) { fails++; console.log(`${it.id}: ${b}`); }
  }
  console.log(`${total} sums re-computed, ${fails} to look at`);
}
