// Reads the plain-text question bank into objects.
import fs from 'node:fs';
import path from 'node:path';

export const PAPERS = [
  ['mod', 'KTU model paper', 'Model'],
  ['d19', 'December 2019', 'Dec 2019'],
  ['d20', 'December 2020', 'Dec 2020'],
  ['j21', 'January 2021', 'Jan 2021'],
  ['l21', 'July 2021', 'Jul 2021'],
  ['d21', 'December 2021', 'Dec 2021'],
  ['n22', 'June 2022', 'Jun 2022'],
  ['d22', 'December 2022', 'Dec 2022'],
  ['n23', 'June 2023', 'Jun 2023'],
  ['d23', 'December 2023', 'Dec 2023'],
  ['a24', 'January 2024', 'Jan 2024'],
  ['m24', 'May 2024', 'May 2024'],
  ['n24', 'June 2024', 'Jun 2024'],
  ['d24', 'December 2024', 'Dec 2024'],
  ['m25', 'May 2025', 'May 2025'],
  ['d25', 'December 2025', 'Dec 2025'],
  ['m26', 'May 2026', 'May 2026'],
];

export function parseBank(file) {
  const src = fs.readFileSync(file, 'utf8').replace(/\r/g, '');
  const out = [];
  const errors = [];
  for (const block of src.split(/\n\s*\n/)) {
    const lines = block.split('\n').filter((l) => l.trim());
    if (!lines.length) continue;
    const head = lines[0];
    if (head[0] !== '#') { errors.push(`${path.basename(file)}: block does not start with #: ${head.slice(0, 60)}`); continue; }
    const p = head.slice(1).split('|').map((s) => s.trim());
    if (p.length !== 5) errors.push(`${p[0]}: header has ${p.length} parts`);
    const item = { id: p[0], part: p[1], mod: +p[2], tag: p[3], seen: [], q: '', fig: null, steps: [], ans: '', tips: [], warn: [] };
    for (const ref of (p[4] || '').split(/\s+/).filter(Boolean)) {
      const m = ref.match(/^([a-z]+\d*)\/(\d+)([ab]?):(\d+)$/);
      if (!m) { errors.push(`${p[0]}: bad reference ${ref}`); continue; }
      item.seen.push({ paper: m[1], n: +m[2], sub: m[3], marks: +m[4] });
    }
    for (const l of lines.slice(1)) {
      const k = l[0], v = l.slice(2).trim();
      if (l[1] !== ' ') { errors.push(`${p[0]}: bad line "${l.slice(0, 50)}"`); continue; }
      if (k === 'Q') item.q += (item.q ? '\n' : '') + v;
      else if (k === 'F') item.fig = v;
      else if ('SED'.includes(k)) item.steps.push([k, v]);
      else if (k === 'G') item.steps.push(['G', v.split(';;').map((r) => r.split('|').map((c) => c.trim()))]);
      else if (k === '=') item.steps.push(['=', v]);
      else if (k === 'T') item.tips.push(v);
      else if (k === '!') item.warn.push(v);
      else if (k === 'P') item.why = v;
      else if (k === 'R') item.ref = v;
      else errors.push(`${p[0]}: unknown line type "${l.slice(0, 50)}"`);
    }
    if (!item.q) errors.push(`${p[0]}: no question`);
    if (!item.steps.length) errors.push(`${p[0]}: no solution`);
    out.push(item);
  }
  return { items: out, errors };
}

/* Long answers: more-m1.txt ... more-mock.txt. Same ids as the bank.
   N given, D idea, E equation, S working, G table, = answer (new steps, replace the short ones); Y = why, belongs to the step above;
   T golden tip; L full version of a theory answer */
export function addMore(items, dir, name, errors) {
  const file = path.join(dir, name), byId = new Map(items.map((i) => [i.id, i])), used = new Set(); if (!fs.existsSync(file)) return;
  for (const block of fs.readFileSync(file, 'utf8').replace(/\r/g, '').split(/\n\s*\n/)) {
    const lines = block.split('\n').filter((l) => l.trim()); if (!lines.length) continue;
    const id = lines[0].slice(1).trim(), it = byId.get(id), steps = [];
    if (lines[0][0] !== '#' || !it) { errors.push(`${name}: unknown question "${lines[0].slice(0, 40)}"`); continue; }
    if (used.has(id)) errors.push(`${name}: ${id} twice`); used.add(id); it.long = []; it.short = it.steps;
    for (const l of lines.slice(1)) {
      const k = l[0], v = l.slice(2).trim(); if (l[1] !== ' ') { errors.push(`${id}: bad line "${l.slice(0, 50)}"`); continue; }
      if ('NDES='.includes(k)) steps.push([k, v]);
      else if (k === 'G') steps.push(['G', v.split(';;').map((r) => r.split('|').map((c) => c.trim()))]);
      else if (k === 'Y') { if (steps.length) steps.at(-1)[2] = steps.at(-1)[2] ? `${steps.at(-1)[2]} ${v}` : v; else errors.push(`${id}: Y before a step`); }
      else if (k === 'T') it.gold = it.gold ? `${it.gold} ${v}` : v;
      else if (k === 'L') it.long.push(v);
      else errors.push(`${id}: unknown line "${l.slice(0, 50)}"`);
    }
    if (steps.length) { if (!steps.some(([k]) => k === '=')) steps.push(...it.steps.filter(([k]) => k === '=')); it.steps = steps; }
  }
}
/* how to solve each type: S spot it, W why this way, R recipe line, T golden tip, X trap */
export function parseTypes(file) {
  const out = {}, errors = []; if (!fs.existsSync(file)) return { out, errors };
  for (const block of fs.readFileSync(file, 'utf8').replace(/\r/g, '').split(/\n\s*\n/)) {
    const lines = block.split('\n').filter((l) => l.trim()); if (!lines.length) continue;
    const t = { s: '', w: '', r: [], t: '', x: '' }; out[lines[0].slice(1).trim()] = t;
    for (const l of lines.slice(1)) { const k = l[0].toLowerCase(), v = l.slice(2).trim(); if (k === 'r') t.r.push(v); else if (k in t) t[k] = v; else errors.push('types: ' + l.slice(0, 40)); }
  }
  return { out, errors };
}

export function loadBank(dir) {
  const items = [], errors = [];
  for (let m = 1; m <= 5; m++) {
    const r = parseBank(path.join(dir, `bank-m${m}.txt`));
    addMore(r.items, dir, `more-m${m}.txt`, r.errors); items.push(...r.items); errors.push(...r.errors);
  }
  return { items, errors };
}

// F lines are written as geo([...]), star([...], {...}) or iso([...])
export function figure(src) {
  if (!src) return null;
  return Function('geo', 'star', 'iso', 'return ' + src)((e) => ['geo', e], (e, o) => ['star', e, o || {}], (e) => ['iso', e]);
}
export function parseNotes(file) {
  const topics = [], errors = [];
  for (const block of fs.readFileSync(file, 'utf8').replace(/\r/g, '').split(/\n\s*\n/)) {
    const lines = block.split('\n').filter((l) => l.trim()); if (!lines.length) continue;
    const p = lines[0].slice(1).split('|').map((s) => s.trim());
    if (lines[0][0] !== '@' || p.length !== 6) { errors.push('notes: bad header ' + lines[0]); continue; }
    const t = { id: p[0], mod: +p[1], title: p[2], tags: p[3].split(/\s+/).filter(Boolean), answers: p[4].split(/\s+/).filter(Boolean), star: +p[5], simple: [], detail: [], notes: [], formulas: [], how: [], traps: [], fig: null };
    for (const l of lines.slice(1)) { const k = l[0], v = l.slice(2).trim();
      if (k === 'W') t.simple.push(v); else if (k === 'D') t.detail.push(v); else if (k === 'N') t.notes.push(v); else if (k === 'H') t.how.push(v); else if (k === 'X') t.traps.push(v); else if (k === 'F') t.fig = v;
      else if (k === 'M') { const q = v.split('::').map((s) => s.trim()); if (q.length !== 3) errors.push(t.id + ': formula needs name :: tex :: note'); t.formulas.push(q); }
      else errors.push(t.id + ': unknown line ' + l.slice(0, 40)); }
    topics.push(t);
  }
  return { topics, errors };
}
export function parseMcq(file) {
  const qs = [], errors = [];
  for (const block of fs.readFileSync(file, 'utf8').replace(/\r/g, '').split(/\n\s*\n/)) {
    const lines = block.split('\n').filter((l) => l.trim()); if (!lines.length) continue;
    const [m, tag] = lines[0].slice(1).split('|').map((s) => s.trim()); const q = { mod: +m, tag, q: '', right: '', wrong: [], why: '' };
    for (const l of lines.slice(1)) { const k = l[0], v = l.slice(2).trim(); if (k === 'Q') q.q = v; else if (k === '*') q.right = v; else if (k === '-') q.wrong.push(v); else if (k === 'W') q.why = v; else errors.push('mcq: ' + l.slice(0, 40)); }
    if (!q.q || !q.right || q.wrong.length !== 3 || !q.why) errors.push('mcq incomplete: ' + q.q);
    if (new Set([q.right, ...q.wrong]).size !== 4) errors.push('mcq repeated option: ' + q.q);
    qs.push(q);
  }
  return { qs, errors };
}
