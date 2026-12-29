// Collects all content, checks it, and returns the data object the page uses.
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { PAPERS, loadBank, parseBank, parseNotes, parseMcq, parseTypes, addMore, figure } from './parse.mjs';
import { analyse } from './patterns.mjs';
import { BLOCKS, PLANS, TIMES, GOALS, TAGS, MODS, SOURCES } from '../src/content/plans.mjs';
import { VIDEOS } from '../src/content/videos.mjs';
const temml = createRequire(import.meta.url)('../src/vendor/temml.cjs');
const root = fileURLToPath(new URL('..', import.meta.url)), dir = path.join(root, 'src/content');

export function collect() {
  const { items, errors } = loadBank(dir);
  const mock = parseBank(path.join(dir, 'mock.txt')), notes = parseNotes(path.join(dir, 'notes.txt')), mcq = parseMcq(path.join(dir, 'mcq.txt'));
  const types = parseTypes(path.join(dir, 'types.txt')); addMore(mock.items, dir, 'more-mock.txt', mock.errors);
  errors.push(...mock.errors, ...notes.errors, ...mcq.errors, ...types.errors);
  for (const t in types.out) if (!TAGS[t]) errors.push(`types: unknown type ${t}`);
  const byId = new Map(items.map((i) => [i.id, i])), order = PAPERS.map((p) => p[0]);

  // LaTeX to MathML, each formula stored once
  const math = [], seen = new Map();
  const tex = (src, display) => {
    const key = (display ? 'D' : 'I') + src;
    if (!seen.has(key)) {
      let html = '';
      try { html = temml.renderToString(src, { displayMode: display, throwOnError: true }); } catch (e) { errors.push(`formula: ${src} -> ${e.message}`); }
      seen.set(key, math.length); math.push(html);
    }
    return seen.get(key);
  };
  const T = (s) => s.replace(/\$([^$]+)\$/g, (_, x) => `⟦${tex(x, false)}⟧`);
  const steps = (st) => st.map(([k, v, y]) => (y ? [k, k === 'G' ? v : T(v), T(y)] : [k, k === 'G' ? v : T(v)]));
  const pack = (i) => {
    const o = { id: i.id, p: i.part, m: i.mod, t: i.tag, s: i.seen.map((s) => [s.paper, s.n, s.sub, s.marks]), q: T(i.q), a: steps(i.steps) };
    if (i.fig) o.f = figure(i.fig); if (i.tips.length) o.tip = i.tips.map(T); if (i.warn.length) o.warn = i.warn.map(T); if (i.gold) o.gold = T(i.gold); if (i.long?.length) o.long = i.long.map(T);
    return o;
  };

  // integrity
  for (const i of [...items, ...mock.items]) if (!TAGS[i.tag]) errors.push(`${i.id}: unknown type ${i.tag}`);
  for (const t of notes.topics) {
    for (const g of t.tags) if (!TAGS[g]) errors.push(`${t.id}: unknown type ${g}`);
    for (const a of t.answers) if (!byId.has(a)) errors.push(`${t.id}: unknown question ${a}`);
  }
  for (const q of mcq.qs) { if (!TAGS[q.tag]) errors.push(`mcq: unknown type ${q.tag}`); if (!notes.topics.some((t) => t.mod === q.mod && t.tags.includes(q.tag))) errors.push(`mcq: no topic for ${q.mod} ${q.tag}`); }
  for (const [id, b] of Object.entries(BLOCKS)) {
    for (const x of [...(b.qs || []), ...(b.A || [])]) if (!byId.has(x)) errors.push(`block ${id}: unknown question ${x}`);
    for (const x of b.topics || []) if (!notes.topics.some((t) => t.id === x)) errors.push(`block ${id}: unknown topic ${x}`);
    for (const x of b.qs || []) if (byId.has(x) && !b.B.includes(byId.get(x).tag)) errors.push(`block ${id}: ${x} is ${byId.get(x).tag}, not in this block`);
  }

  // how often things came
  const an = analyse(items);
  const papersWith = (part, tags, mod) => order.filter((p) => items.some((i) => i.part === part && tags.includes(i.tag) && (!mod || i.mod === mod) && i.seen.some((s) => s.paper === p)));
  const blocks = Object.fromEntries(Object.entries(BLOCKS).map(([id, b]) => [id, { ...b, seen: b.B ? order.map((p) => +papersWith('B', b.B, b.mod).includes(p)) : undefined }]));

  // marks a plan covers in each past paper
  const cover = (days) => {
    const ids = days.flatMap((d) => d.slice(1).map((x) => x.split(' ')[0])), use = ids.map((x) => { if (!BLOCKS[x]) errors.push(`plan: unknown block ${x}`); return BLOCKS[x] || {}; });
    const tags = {}; for (const b of use) if (b.B) (tags[b.mod] ??= []).push(...b.B);
    const aIds = new Set(use.flatMap((b) => [...(b.A || []), ...(b.topics || []).flatMap((t) => notes.topics.find((n) => n.id === t).answers)]));
    const B = order.map((p) => [1, 2, 3, 4, 5].reduce((s, m) => s + (tags[m] ? an.best(m, p, new Set(tags[m])) : 0), 0));
    const A = order.map((p) => 3 * items.filter((i) => aIds.has(i.id) && i.seen.some((s) => s.paper === p)).length);
    const avg = (x) => Math.round(x.reduce((q, w) => q + w, 0) / x.length);
    return { B: avg(B), A: avg(A), minB: Math.min(...B), per: B.map((b, i) => b + A[i]) };
  };
  const plans = {};
  for (const [t] of TIMES) for (const [g] of GOALS) { const p = PLANS[t][g]; if (!p) { errors.push(`no plan ${t} ${g}`); continue; } (plans[t] ??= {})[g] = { note: p.note, same: p.same ? 1 : 0, days: p.days.map((d) => [d[0], d.slice(1).map((x) => { const [id, m] = x.split(' '); return [id, +m]; })]), cover: cover(p.days) }; }

  // mock paper: fill the counts in the reasons
  const count = (id) => { const i = byId.get(id); if (!i) errors.push(`mock: unknown ${id}`); return i ? i.seen.length : 0; };
  const why = (s) => s.replace(/\{A:([a-z,]+)\}/g, (_, t) => papersWith('A', t.split(',')).length).replace(/\{[BU]:([a-z,]+)\}/g, (_, t) => papersWith('B', t.split(',')).length)
    .replace(/\{idn?:([a-z0-9,-]+)\}/g, (_, x) => x.split(',').reduce((n, id) => n + count(id), 0));
  const mockItems = mock.items.map((i) => {
    const ref = i.ref && byId.get(i.ref); if (i.ref && !ref) errors.push(`${i.id}: unknown model answer ${i.ref}`);
    const o = pack(ref ? { ...i, steps: ref.steps, fig: i.fig || ref.fig, tips: ref.tips, gold: ref.gold, long: ref.long } : i); o.why = T(why(i.why || '')); if (/\{/.test(o.why)) errors.push(`${i.id}: unfilled count in "${o.why}"`); if (!i.why && !/b$/.test(i.id)) errors.push(`${i.id}: no reason`);
    return o;
  });

  // Part A repeats and Part B grid
  const repeatsA = items.filter((i) => i.part === 'A' && i.seen.length > 1).sort((a, b) => b.seen.length - a.seen.length).map((i) => i.id);
  const grid = [1, 2, 3, 4, 5].map((m) => Object.entries(an.mods[m].freq).sort((a, b) => b[1] - a[1]).map(([t]) => [t, order.map((p) => +papersWith('B', [t], m).includes(p))]));
  const gridA = [1, 2, 3, 4, 5].map((m) => Object.entries(an.mods[m].aFreq).sort((a, b) => b[1] - a[1]).map(([t, n]) => [t, n]));
  const back = an.backtest([1, 2, 1, 2, 2]).map((r) => [r.paper, r.sum]);
  // fewest types that would always have given a full 14-mark question
  const sets = [1, 2, 3, 4, 5].map((m) => { for (const k of an.mods[m].sets) if (k[0].full >= 15) return [k[0].c, k[0].full]; return [an.mods[m].sets.at(-1)[0].c, an.mods[m].sets.at(-1)[0].full]; });

  const data = {
    papers: PAPERS, mods: MODS, tags: TAGS, math, items: items.map(pack), mock: mockItems,
    topics: notes.topics.map((t) => ({ id: t.id, m: t.mod, title: t.title, tags: t.tags, ans: t.answers, star: t.star, w: t.simple.map(T), d: t.detail.map(T), n: t.notes.map(T), f: t.formulas.map(([n, x, c]) => [T(n), tex(x, true), T(c)]), fig: figure(t.fig) || undefined, h: t.how.map(T), x: t.traps.map(T) })),
    mcq: mcq.qs.map((q) => [q.mod, q.tag, T(q.q), [q.right, ...q.wrong].map(T), T(q.why)]),
    blocks, plans, times: TIMES, goals: GOALS, videos: VIDEOS, types: types.out, sources: SOURCES, repeatsA, grid, gridA, back, sets,
  };
  return { data, errors, raw: { items, mock: mock.items, notes: notes.topics, mcq: mcq.qs } };
}
