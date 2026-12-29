// every sum: given, whys, golden tip, final answer unchanged; every theory answer: a full version
import { collect } from './data.mjs';
import path from 'node:path'; import fs from 'node:fs';
const dir = path.resolve('src/content'), { raw } = collect();
let bad = 0, sums = 0, theory = 0, lens = [];
const say = (id, m) => { bad++; console.log(id + ': ' + m); };
const more = fs.readdirSync(dir).filter((f) => f.startsWith('more-')).map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n\n');
const seen = {}; for (const m of more.matchAll(/^#(\S+)/gm)) seen[m[1]] = (seen[m[1]] || 0) + 1;
for (const [k, n] of Object.entries(seen)) if (n > 1) say(k, 'written twice');
const all = [...raw.items, ...raw.mock.filter((i) => !i.ref)], ids = new Set(all.map((i) => i.id));
for (const k of Object.keys(seen)) if (!ids.has(k)) say(k, 'long answer for an unknown question');
for (const i of all) {
  if (!seen[i.id]) { say(i.id, 'no long answer'); continue; }
  const st = i.steps || i.a || i.ans; const ks = st.map((s) => (Array.isArray(s) ? s[0] : s.k));
  const g = i.gold, L = i.long || [];
  if (!g) say(i.id, 'no golden tip');
  if (ks.includes('N')) { sums++; lens.push(ks.length);
    const why = st.filter((s) => (Array.isArray(s) ? s[2] : s.y || s.why)).length;
    if (!why) say(i.id, 'no why');
    if (!ks.includes('=')) say(i.id, 'no final answer');
    // the numbers of the final answer must come out of the working
    const flat = (v) => (Array.isArray(v) ? v.flat(3).join(' ') : String(v));
    const nums = (t) => [...flat(t).replace(/[a-zA-Zα-ωΣ]_\{?[^\s}]*\}?|\^\{?-?[\w]+\}?/g, ' ').matchAll(/\d+(?:\.\d+)?/g)].map((m) => +m[0]);
    const work = nums(st.filter((s) => s[0] !== '=').map((s) => s[1] + ' ' + (s[2] || ''))), end = nums(st.filter((s) => s[0] === '=').map((s) => s[1]));
    const miss = end.filter((n) => !work.some((w) => Math.abs(w - n) <= Math.max(0.006 * n, 0.0051)));
    if (miss.length) say(i.id, 'final answer has ' + miss.join(', ') + ' but the working does not | ' + flat(st.filter((s) => s[0] === '=').map((s) => s[1])));
  } else { theory++; if (L.length < 4) say(i.id, 'theory with ' + L.length + ' paragraphs'); }
}
lens.sort((a, b) => a - b);
console.log(`${sums} sums (steps: least ${lens[0]}, middle ${lens[lens.length >> 1]}, most ${lens.at(-1)}), ${theory} theory, ${bad} to look at`);
process.exit(bad ? 1 : 0);
