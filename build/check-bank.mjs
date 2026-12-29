// Every paper must have ten 3-mark questions and Q11-Q20 worth 14 marks each.
import { loadBank, PAPERS } from './parse.mjs';
import { fileURLToPath } from 'node:url';
const dir = fileURLToPath(new URL('../src/content', import.meta.url));
const { items, errors } = loadBank(dir);
const ids = new Set(), notes = []; // notes = papers where KTU itself changed the Part A order
for (const it of items) { if (ids.has(it.id)) errors.push(`duplicate id ${it.id}`); ids.add(it.id); }
const known = new Set(PAPERS.map((p) => p[0]));
const grid = {};
for (const it of items) for (const s of it.seen) {
  if (!known.has(s.paper)) errors.push(`${it.id}: unknown paper ${s.paper}`);
  const g = (grid[s.paper] ??= {}); const q = (g[s.n] ??= { marks: 0, ids: [], subs: [] });
  q.marks += s.marks; q.ids.push(it.id); q.subs.push(s.sub);
  if (new Set(q.subs).size !== q.subs.length) errors.push(`${s.paper}/${s.n}${s.sub} listed twice: ${q.ids}`);
  if (s.n <= 10 && it.part !== 'A') errors.push(`${it.id}: part B entry used at Q${s.n}`);
  if (s.n > 10 && it.part !== 'B') errors.push(`${it.id}: part A entry used at Q${s.n}`);
  if (s.n > 10 && Math.ceil((s.n - 10) / 2) !== it.mod) errors.push(`${it.id}: Q${s.n} is not module ${it.mod}`);
  if (s.n <= 10 && Math.ceil(s.n / 2) !== it.mod) notes.push(`${it.id}: module ${it.mod} item asked at ${s.paper} Q${s.n}`);
}
for (const [p] of PAPERS) for (let n = 1; n <= 20; n++) {
  const want = n <= 10 ? 3 : 14, q = grid[p]?.[n];
  if (!q) errors.push(`${p} Q${n}: missing`);
  else if (q.marks !== want) errors.push(`${p} Q${n}: ${q.marks} marks (${q.ids})`);
}
console.log(items.length, 'questions,', items.reduce((a, i) => a + i.seen.length, 0), 'appearances');
console.log(errors.length ? errors.join('\n') : 'all papers add up');
console.log(notes.length, 'Part A questions came outside their usual module slot');
process.exitCode = errors.length ? 1 : 0;
