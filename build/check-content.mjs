// Checks notes, MCQs and the mock paper: ids, types, formulas, and the sums inside them.
import { collect } from './data.mjs';
import { checkLine } from './check-math.mjs';
const { data, errors, raw } = collect();
let n = 0; const look = [];
const run = (id, s) => { const r = checkLine(s); n += r.n; for (const b of r.bad) look.push(`${id}: ${b}`); };
for (const i of raw.mock) for (const [k, v] of i.steps) if (k !== 'G') run(i.id, v);
for (const q of raw.mcq) run('mcq ' + q.q.slice(0, 40), q.why);
for (const t of raw.notes) for (const v of [...t.simple, ...t.detail, ...t.how]) run(t.id, v);
console.log(errors.length ? errors.join('\n') : 'no content errors');
console.log(`${n} sums re-computed, ${look.length} to look at`); look.forEach((l) => console.log('  ' + l));
console.log(data.topics.length, 'topics', data.topics.reduce((a, t) => a + t.f.length, 0), 'formulas', data.mcq.length, 'MCQs', data.math.length, 'math strings');
for (const [t, g] of Object.entries(data.plans)) for (const [k, p] of Object.entries(g)) if (!p.same) console.log(t, k, p.days.map((d) => d[1].reduce((a, x) => a + x[1], 0)).join('+') + ' min', 'covers B', p.cover.B, 'A', p.cover.A, 'worst B', p.cover.minB);
data.mock.forEach((k) => console.log(k.id, '|', k.why)); console.log(JSON.stringify(data.sets), JSON.stringify(data.back)); console.log('size', JSON.stringify(data).length);
process.exit(errors.length ? 1 : 0);
