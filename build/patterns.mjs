// Pattern analysis: which question types repeat, the smallest sets that cover each module, and an honest back-test.
import { PAPERS } from './parse.mjs';

export function analyse(items) {
  const order = PAPERS.map((p) => p[0]);
  // questions[mod][paper] = [{n, parts:[{tag,marks,id}]}]
  const B = {}, A = {};
  for (const it of items) for (const s of it.seen) {
    if (it.part === 'B') { const q = (((B[it.mod] ??= {})[s.paper] ??= {})[s.n] ??= []); q.push({ tag: it.tag, marks: s.marks, id: it.id }); }
    else ((A[it.mod] ??= {})[s.paper] ??= []).push({ tag: it.tag, id: it.id });
  }
  const best = (m, p, set) => Math.max(...Object.values(B[m][p]).map((q) => q.filter((x) => set.has(x.tag)).reduce((a, x) => a + x.marks, 0)));
  const score = (m, papers, set) => papers.reduce((a, p) => a + best(m, p, set), 0) / papers.length;
  const full = (m, papers, set) => papers.filter((p) => best(m, p, set) === 14).length;
  const combos = (arr, k) => k === 0 ? [[]] : arr.flatMap((x, i) => combos(arr.slice(i + 1), k - 1).map((c) => [x, ...c]));
  const out = { mods: {} };
  for (let m = 1; m <= 5; m++) {
    const tags = [...new Set(items.filter((i) => i.part === 'B' && i.mod === m).map((i) => i.tag))];
    const freq = Object.fromEntries(tags.map((t) => [t, order.filter((p) => Object.values(B[m][p]).flat().some((x) => x.tag === t)).length]));
    const sets = [1, 2, 3, 4].map((k) => combos(tags, Math.min(k, tags.length)).map((c) => { const S = new Set(c); return { c, avg: score(m, order, S), full: full(m, order, S) }; }).sort((a, b) => b.full - a.full || b.avg - a.avg).slice(0, 4));
    const aTags = [...new Set(items.filter((i) => i.part === 'A' && i.mod === m).map((i) => i.tag))];
    const aFreq = Object.fromEntries(aTags.map((t) => [t, order.filter((p) => (A[m]?.[p] || []).some((x) => x.tag === t)).length]));
    out.mods[m] = { freq, sets, aFreq };
  }
  // back-test: choose the best k types per module from earlier papers only, then sit the next paper
  out.backtest = (k, from = 5) => order.slice(from).map((p, i) => {
    const past = order.slice(0, from + i); let sum = 0; const per = [];
    for (let m = 1; m <= 5; m++) {
      const tags = [...new Set(items.filter((it) => it.part === 'B' && it.mod === m).map((it) => it.tag))];
      const pick = combos(tags, Math.min(k[m - 1], tags.length)).map((c) => ({ c, s: score(m, past, new Set(c)) })).sort((a, b) => b.s - a.s)[0].c;
      const got = best(m, p, new Set(pick)); per.push(got); sum += got;
    }
    return { paper: p, per, sum };
  });
  out.best = best; out.full = full; out.score = score; out.order = order; out.A = A; out.B = B;
  return out;
}
