/* Mechanics exam kit. Plain JavaScript, no framework.
   DB = all content (questions, notes, plans). S = what the student did, kept in this browser only. */
const DB = JSON.parse(document.getElementById('data').textContent);
const KEY = 'est100.v1';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const main = $('main'), esc = (s) => Fmt.esc(s).replace(/"/g, '&quot;'), F = (s) => Fmt.inline(s, DB.math);
const byId = new Map([...DB.items, ...DB.mock].map((i) => [i.id, i]));
const topicById = new Map(DB.topics.map((t) => [t.id, t]));
const paperOf = Object.fromEntries(DB.papers.map((p) => [p[0], p]));
const N = DB.papers.length, MODN = [1, 2, 3, 4, 5];
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

/* ---------- saved state ---------- */
const blank = () => ({ theme: '', time: '4h', goal: 'pass', done: {}, q: {}, read: {}, vids: [], log: [], quiz: null, exam: null, run: null, cie: 35, f: { mod: 0, tag: '', part: '', paper: '', show: '', text: '' }, count: 10 });
let S = blank();
function load(from) {
  try { const d = from || JSON.parse(localStorage.getItem(KEY) || 'null'); if (d && typeof d === 'object') { S = { ...blank(), ...d }; S.f = { ...blank().f, ...(d.f || {}) }; } } catch { /* storage may be blocked */ }
  if (S.run && !DB.blocks[S.run.id]) S.run = null;
  if (!DB.plans[S.time]) S.time = '4h'; if (!DB.plans[S.time][S.goal]) S.goal = 'pass';
  if (S.exam && !S.exam.list?.every((x) => byId.has(x.id))) S.exam = null;
}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* fine without it */ } };

/* ---------- small helpers ---------- */
const partB = (i) => i.p === 'B';
const marksOf = (i) => { const m = [...new Set(i.s.map((s) => s[3]))].sort((a, b) => a - b); return m.length > 1 ? `${m[0]} to ${m.at(-1)} marks` : `${m[0]} marks`; };
const seenText = (i) => i.s.map(([p, n, sub]) => `<a href="#p-${p}">${paperOf[p][2]}</a> Q${n}${sub}`).join(', ');
const typeCount = (tag, part) => DB.papers.filter(([p]) => DB.items.some((i) => i.t === tag && i.p === part && i.s.some((s) => s[0] === p))).length;
const dots = (arr) => `<span class="dots" aria-hidden="true">${arr.map((x) => `<i${x ? ' class="on"' : ''}></i>`).join('')}</span>`;
const mins = (m) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`);
const clock = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
function toast(t) { $('.toast')?.remove(); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.append(d); Move.pop(d); setTimeout(() => d.remove(), 2200); }
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/* ---------- question card ---------- */
const KIND = { N: 'Given', D: 'Idea', E: 'Equation', S: 'Working', G: 'Table', '=': 'Answer' };
const kindOf = ([k, v]) => (k === 'S' && /^Check\b/.test(v) ? 'Check' : k === 'S' && /^Extra: /.test(v) ? 'Extra' : KIND[k]);
function stepHTML([k, v, y], theory, prev) {
  const name = kindOf([k, v]), same = prev && k !== '=' && kindOf(prev) === name; if (name !== KIND[k]) { v = v.replace(/^(Check|Extra): /, ''); v = /^[a-z]{3}/.test(v) ? v[0].toUpperCase() + v.slice(1) : v; }
  const why = y ? `<p class="y"><b>Why?</b> ${F(y)}</p>` : '';
  if (k === 'G') return `<li><span class="k">Table</span><div class="scroll" tabindex="0"><table>${v.map((r, i) => `<tr>${r.map((c) => (i ? `<td>${F(c)}</td>` : `<th>${F(c)}</th>`)).join('')}</tr>`).join('')}</table></div>${why ? `<div class="yy">${why}</div>` : ''}</li>`;
  if (theory && k === 'S') return `<li class="txt"><div>${F(v)}</div></li>`;
  return `<li${k === '=' ? ' class="fin"' : same ? ' class="same"' : ''}><span class="k${same ? ' vh' : ''}">${name}</span><div>${F(v)}${why}</div></li>`;
}
const isTheory = (i) => !i.a.some(([k]) => 'NED=G'.includes(k));
/* some diagrams are part of the answer: keep them back until the answer is opened */
const DRAW = ['a-fbdladder', 'a-fbdsphere', 'a-gymnast', 'a-bike', 'a-rotmom', 'a-signal', 'k-2'], answerFig = (i) => i.f && (isTheory(i) || DRAW.includes(i.id));
/* KTU's own pattern for a 14-mark sum: diagram 4, equations 4, solving 6 */
const splitHTML = (i) => { if (i.p !== 'B' || !i.a.some(([k]) => k === 'N')) return ''; const m = Math.max(...i.s.map((s) => s[3])), a = Math.max(1, Math.round((m * 4) / 14)), p = [['Diagram and data', a], ['Equations', a], ['Working and answer', m - 2 * a]]; return `<div class="split"><p>How ${m} marks are usually shared</p><ul>${p.map(([t, n]) => `<li style="flex:${n} 1 86px"><b>${n}</b>${t}</li>`).join('')}</ul></div>`; };
const extras = (i) => (i.gold ? `<p class="aside gold"><b>Golden tip.</b> ${F(i.gold)}</p>` : '') + (i.tip || []).map((t) => `<p class="aside"><b>Tip.</b> ${F(t)}</p>`).join('') + (i.warn || []).map((t) => `<p class="aside warn"><b>Paper error.</b> ${F(t)}</p>`).join('') + (i.long ? fold('Full version, explained', `<div class="long">${i.long.map((t) => `<p>${F(t)}</p>`).join('')}</div>`) : '');
const figHTML = (f, alt, hide) => (f ? `<div class="figbox"${hide ? ' hidden' : ''}>${Fig.draw(f, alt)}</div>` : '');
/* mode: 'try' = steps hidden, 'open' = all shown, 'ask' = question only */
function qCard(i, { mode = 'try', head = '', marks = '', noSeen = false, why = false } = {}) {
  const st = S.q[i.id], steps = i.a.filter(([k, v]) => !(k === '=' && v === 'See the model answer.')), theory = isTheory({ a: steps });
  const open = mode === 'open';
  return `<article class="q" data-q="${i.id}" style="${mvar(i.m)}">
    <header class="meta">${coin(i.m, head || i.m, 'sm')}<span>${DB.tags[i.t]}</span><span class="mk">${marks || marksOf(i)}</span>${mode === 'ask' ? '' : `<span class="state ${st || ''}"${st ? '' : ' hidden'}>${st === 'ok' ? 'Got it' : 'Do again'}</span>`}</header>
    <p class="text">${F(i.q).replace(/\n/g, '<br>')}</p>
    ${answerFig(i) && mode === 'ask' ? '<p class="seen">Draw the sketch yourself. It carries marks.</p>' : figHTML(i.f, `Diagram: ${Fmt.plain(i.q)}`, answerFig(i) && !open)}
    ${why && i.why ? `<p class="aside"><b>Why this one.</b> ${F(i.why)}</p>` : ''}
    ${mode === 'ask' ? '' : `<div class="pre"${open ? '' : ' hidden'}>${splitHTML(i)}</div><ol class="sol"${open ? '' : ' hidden'}>${steps.map((s, j) => stepHTML(s, theory, steps[j - 1])).join('')}</ol><div class="extra"${open ? '' : ' hidden'}>${extras(i)}</div>
    ${noSeen || i.id.startsWith('k-') ? '' : `<p class="seen">${i.s.length > 1 ? `Asked ${i.s.length} times: ` : 'Asked in '}${seenText(i)}</p>`}
    <div class="row">${open ? '' : theory || steps.length < 3 ? '<button class="btn" data-act="all">Show answer</button>' : '<button class="btn" data-act="next">Show first step</button><button class="btn soft" data-act="all">Show full answer</button>'}<span class="row marks"${open ? '' : ' hidden'}><button class="btn soft" data-act="ok">${icon('check')}Got it</button><button class="btn soft" data-act="again">Do again</button></span></div>`}
  </article>`;
}
function reveal(card, all) {
  const list = $('.sol', card), items = [...list.children];
  const fig = $('.figbox[hidden]', card); if (fig) { fig.hidden = false; Move.show(fig); }
  if (list.hidden) { list.hidden = false; $('.pre', card).hidden = false; items.forEach((x) => { x.hidden = true; }); }
  const wait = items.filter((x) => x.hidden), now = all ? wait : wait.slice(0, 1);
  now.forEach((x) => { x.hidden = false; }); Move.show(now);
  const left = wait.length - now.length, next = $('[data-act=next]', card);
  if (left > 0) { if (next) next.textContent = left === 1 ? 'Show last step' : `Show next step (${left} left)`; } else {
    $$('[data-act=next],[data-act=all]', card).forEach((b) => b.remove()); $('.extra', card).hidden = false; const m = $('.marks', card); m.hidden = false; if (document.activeElement === document.body) $('button', m).focus({ preventScroll: true });
  }
}
function setMark(card, v) {
  const id = card.dataset.q; if (S.q[id] === v) delete S.q[id]; else S.q[id] = v; save();
  const t = $('.state', card), now = S.q[id]; t.hidden = !now; t.className = `state ${now || ''}`; t.textContent = now === 'ok' ? 'Got it' : 'Do again'; if (now) Move.pop(t);
  toast(now === 'ok' ? 'Marked as done' : now ? 'Saved in your "Do again" list' : 'Mark removed');
}

/* ---------- plan ---------- */
const planNow = () => DB.plans[S.time][S.goal];
const planSteps = () => planNow().days.flatMap((d) => d[1]);
const goHref = (id) => (DB.blocks[id].go ? `#${DB.blocks[id].go}` : `#do-${id}`);
const sum = (a) => a.reduce((x, y) => x + y, 0), sumMin = (l) => sum(l.map((x) => x[1]));
const faceFor = (m) => (m <= 60 ? 60 : m <= 120 ? 120 : 180);
const STEPICON = { rules: 'sheet', theory1: 'learn', theory2: 'learn', numA: 'practice', mcq: 'check', exam: 'test', mock: 'test', paper: 'test', review: 'again', final: 'sum' };
let dayAt = null; // the day the student tapped, or null = first unfinished day
const byDay = () => /^Day \d/.test(planNow().days[0][0]) && planNow().days.length > 1;
function dayNow() { const d = planNow().days, k = d.findIndex(([, l]) => l.some(([id]) => !S.done[id])); return dayAt !== null && dayAt < d.length ? dayAt : k < 0 ? 0 : k; }
function stepRow([id, m], at) {
  const b = DB.blocks[id], done = !!S.done[id], n = b.seen ? sum(b.seen) : 0;
  return `<li class="step${done ? ' done' : ''}${b.go ? ' keep' : ''}" id="s-${id}">
    ${coin(b.mod, b.mod || icon(STEPICON[id] || 'sheet'))}
    <div class="txt"><small class="num">${at === null ? '' : `${clock(at)} to ${clock(at + m)}, `}${mins(m)}</small><h3><a href="${goHref(id)}">${b.title}</a></h3><p>${b.line}</p></div>
    ${b.seen ? `<p class="came"><b>${n}</b> of ${N} papers</p>` : '<span></span>'}
    <button class="tick" data-act="tick" data-id="${id}" aria-pressed="${done}" aria-label="${esc(b.title)} done">${icon('check')}</button></li>`;
}
function planTop() {
  const p = planNow(), all = planSteps(), total = sumMin(all), left = sumMin(all.filter((x) => !S.done[x[0]])), next = all.find((x) => !S.done[x[0]]), h = new Date().getHours(), nDone = all.filter((x) => S.done[x[0]]).length;
  const name = DB.times.find((t) => t[0] === S.time)[1].replace(' ', '\u00a0'), hello = h < 4 ? 'Still up?' : h < 12 ? 'Good morning.' : h < 17 ? 'Good afternoon.' : 'Good evening.';
  const goal = { pass: 'to pass safely', 75: 'to reach 75', 90: 'to reach 90' }[p.same ? (S.time === '1d' ? 75 : 'pass') : S.goal];
  const short = { '3h': '3 h', '4h': '4 h' };
  let at = 0; const arcs = all.map(([id, m]) => { const a = [at, m, S.done[id] ? '#fff' : next && id === next[0] ? '#000' : 'rgb(255 255 255 / 0.26)', 24]; at += m; return a; });
  return [`<h1 tabindex="-1"><b>${hello}</b> You have <span class="nb">${icon('test')} <b>${name}</b></span> <b>${goal}.</b> ${next ? `${nDone ? 'Next is' : 'First comes'} <b>${DB.blocks[next[0]].title}</b>, ${mins(next[1]).replace(/ /g, '\u00a0')}. Ready to <b>begin?</b>` : '<b>All done.</b> Sleep well.'}</h1>
    <div class="picks" role="group" aria-label="Time you have">${DB.times.map(([k, t]) => `<button id="time-${k}" data-act="time" data-v="${k}" aria-pressed="${S.time === k}" aria-label="${t}">${short[k] || t}</button>`).join('')}</div>
    ${pillSwitch('goal', 'Your goal', DB.goals.map(([k, t]) => ({ t, on: S.goal === k, id: `goal-${k}`, act: 'goal', v: k })))}
    <p class="mini">Left <b id="left">${mins(left)}</b> Done <b>${nDone} of ${all.length}</b></p>
    ${next ? goBar(DB.blocks[next[0]].title, `href="${goHref(next[0])}"`, 'a', nDone ? 'Continue' : 'Start') : goBar('One last formula check', 'href="#formulas"')}`,
  dial({ face: total, arcs, nums: false, gap: total * 0.006, mid: `<strong class="num">${clock(left)}</strong><small>hours left</small>`, label: `${mins(left)} left of ${mins(total)}` })];
}
function needFor(total, cie) { for (let e = 40; e <= 100; e++) if (e + Math.min(cie, (e + 30) / 2) >= total) return e; return null; }
const GRADES = [['S', 135], ['A+', 127.5], ['A', 120], ['B+', 112.5], ['B', 105], ['C+', 97.5], ['C', 90], ['D', 82.5], ['P', 75]];
const gradeRows = () => GRADES.map(([g, t]) => { const e = needFor(t, S.cie); return `<li class="${e === null ? 'out' : ''}"><b>${g}</b><span class="track"><i style="width:${e === null ? 0 : e}%"></i></span><span class="num">${e === null ? 'No' : `${e} / 100`}</span></li>`; }).join('');
/* the three hours in the hall: name, minutes, marks, module */
const HALL = [['Read the paper', 5, '', 0], ['Part A', 40, '30 marks', 0], ...[3, 5, 1, 4, 2].map((m) => [`Module ${m}`, 25, '14 marks', m]), ['Check', 10, '', 0]];
function hallHTML() {
  let at = 0; const slots = HALL.map(([t, m, k, mod]) => { const r = { t, m, k, mod, at }; at += m; return r; }), col = (s) => (s.mod ? `var(--m${s.mod})` : 'var(--mute)');
  return `<section class="hall"><div class="intro"><h2>How to spend the 3 hours in the hall</h2><p>Leave no module empty. A clean diagram and the right equations can earn up to 8 of the 14 marks, even if the sum goes wrong.</p></div>
    <div class="duo even">${dial({ face: 180, arcs: slots.map((s) => [s.at, s.m, col(s), 30]), gap: 1.6, nums: false, mid: '<strong class="num">3:00</strong><small>hours</small>', label: 'Three hours split into eight parts' })}
    <ul class="rows plain">${slots.map((s) => `<li><i class="dot" style="background:${col(s)}"></i><span class="txt"><small class="num">${clock(s.at)} to ${clock(s.at + s.m)}</small><b>${s.t}</b></span><span class="end num">${s.m} min${s.k ? `<small>${s.k}</small>` : ''}</span></li>`).join('')}</ul></div>
    <div class="facts wide"><div><strong>4 <small>marks</small></strong>Diagram and FBD</div><div><strong>4 <small>marks</small></strong>Right equations</div><div><strong>6 <small>marks</small></strong>Working and answer</div></div>
    <p class="mute small">The 4, 4, 6 split of a 14-mark answer is from the sample marking guide in the KTU syllabus. The module order is my advice: the most predictable ones first.</p></section>`;
}
const calcHTML = () => `<section><h2>What you need in the exam</h2><div class="duo even"><div class="stack"><label for="cie">Your internal marks</label><output id="cie-out" for="cie" class="big num">${S.cie}</output><input type="range" id="cie" min="0" max="50" step="1" value="${S.cie}" style="--v:${S.cie * 2}%"><p>To pass you need two things: at least <b>40 out of 100</b> in this exam, and at least <b>75 out of 150</b> after adding internals.</p><p class="small mute">Internals above your exam percentage + 30 are cut down. So with 40 in the exam, only 35 of your internals count. That is why aiming for 60 is the safe plan.</p></div><ul class="grades" id="grades">${gradeRows()}</ul></div></section>`;
function vPlan() {
  const p = planNow(), live = S.time === '3h' || S.time === '4h', one = byDay(), now = dayNow(), [top, side] = planTop();
  const list = ([t, l]) => { let at = 0; return `<section class="day"><div class="head2"><h2>${t}</h2><span class="mute num">${mins(sumMin(l))}</span></div><ol class="steps">${l.map((x) => { const h = stepRow(x, live ? at : null); at += x[1]; return h; }).join('')}</ol></section>`; };
  return screen({ at: `<b>${new Date().toLocaleDateString('en-US', { weekday: 'short' })},</b> ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`, cls: 'home' }, top, side, `
    <div class="duo"><div class="stack wide">${one ? `<div class="days" role="group" aria-label="Days">${p.days.map(([t, l], k) => { const d = l.filter(([id]) => S.done[id]).length; return `<button class="ringb" id="day-${k}" data-act="day" data-v="${k}" aria-pressed="${k === now}" aria-label="${t}, ${d} of ${l.length} done">${ring(d / l.length)}<span>${k + 1}</span></button>`; }).join('')}</div>` : ''}${one ? list(p.days[now]) : p.days.map(list).join('')}</div>
    <aside class="facts" aria-label="What this plan covers">${p.note ? `<p class="note">${p.note}</p>` : ''}<div><strong>${p.cover.B} <small>of 70</small></strong>Part B marks this plan prepares you for, in an average past paper</div><div><strong>${p.cover.A} <small>of 30</small></strong>Part A marks whose exact question is in this plan. The easy sums come on top.</div><div><strong>60 <small>= 20 + 40</small></strong>20 in Part A and 8 of 14 in each module. That is the safe target.</div></aside></div>
    ${hallHTML()}${calcHTML()}
    <p class="foot-note">Your ticks and scores stay in this browser only. <button class="btn soft" data-act="reset">Clear my progress</button></p>`);
}

/* ---------- one study session, with its own clock ---------- */
const runLeft = (id, m) => { const r = S.run; return !r || r.id !== id ? m * 60 : r.end ? Math.max(0, Math.round((r.end - Date.now()) / 1000)) : r.left; };
const hms = (s) => `${s >= 3600 ? `${Math.floor(s / 3600)}:` : ''}${String(Math.floor((s % 3600) / 60)).padStart(s >= 3600 ? 2 : 1, '0')}:${String(s % 60).padStart(2, '0')}`;
const sessionMin = (id) => (planSteps().find((x) => x[0] === id) || [0, 45])[1];
function sessionDial(id) {
  const m = sessionMin(id), left = runLeft(id, m), going = S.run?.id === id && S.run.end;
  return `<div class="session" data-id="${id}">${dial({ face: faceFor(m), arcs: [[0, m, '#000', 34]], hand: m - left / 60, mid: `<strong class="num" id="run-time">${hms(left)}</strong><small>of ${mins(m)}</small>` })}
    <div class="ctrl"><button id="run" data-act="run" aria-label="${going ? 'Pause the clock' : 'Start the clock'}">${icon(going ? 'pause' : 'play')}</button><button data-act="rerun" aria-label="Set the clock back">${icon('again')}</button></div></div>`;
}
function topicBody(t, h = 'h3') {
  const forms = t.f.length ? `<div class="formulas">${t.f.map((f) => formulaCard(f, t.m)).join('')}</div>` : '';
  const how = t.h.length ? `<section class="stack"><${h} class="sub">How to do it</${h}><ol class="how">${t.h.map((x) => `<li>${F(x)}</li>`).join('')}</ol></section>` : '';
  const det = t.d.length ? fold('In detail', `<ul class="list">${t.d.map((x) => `<li>${F(x)}</li>`).join('')}</ul>`, !t.h.length && !t.fig) : '';
  const fig = t.fig ? figHTML(t.fig, t.title) : '';
  const trap = t.x.length ? `<section class="trap"><${h} class="sub">Where marks are lost</${h}><ul class="list">${t.x.map((x) => `<li>${F(x)}</li>`).join('')}</ul></section>` : '';
  const notes = t.n.length ? `<section class="stack knotes"><${h} class="sub">Notes to write in the exam</${h}><div class="long">${t.n.map((x) => `<p>${F(x)}</p>`).join('')}</div></section>` : '';
  const a = fig + how, b = trap + det;
  return `<div class="say">${t.w.map((x) => `<p>${F(x)}</p>`).join('')}</div>${forms}${a && b ? `<div class="duo even start"><div class="stack wide">${a}</div><div class="stack wide">${b}</div></div>` : a + b}${notes}`;
}
const nextBlock = (id) => { const l = planSteps(), i = l.findIndex((x) => x[0] === id); return i < 0 ? null : (l.slice(i + 1).concat(l.slice(0, i))).find((x) => !S.done[x[0]] && x[0] !== id) || null; };
function doneBar(id) { const n = nextBlock(id); return goBar(n ? DB.blocks[n[0]].title : 'Back to plan', `data-act="finish" data-id="${id}" data-next="${n ? goHref(n[0]).slice(1) : 'plan'}"`, 'button', S.done[id] ? (n ? 'Next' : 'All done') : n ? 'Done. Next' : 'Done. That was the last one'); }
function vDo(id) {
  const b = DB.blocks[id], m = sessionMin(id), rules = id === 'rules';
  const top = `<h1 tabindex="-1">${b.title}</h1><p>${rules ? 'Five minutes here saves you marks in the hall.' : b.line}</p>${b.seen ? `<p>It came in <b>${sum(b.seen)} of ${N}</b> papers.</p>${dots(b.seen)}` : ''}`;
  const wrap = (body) => screen({ tone: 'ember', back: ['plan', 'Plan'], cls: 'work' }, top, sessionDial(id), body + doneBar(id));
  if (rules) return wrap(rulesBody());
  if (b.A) return wrap(`<p class="say">Read the question, say the answer in your head, then open it. Mark the ones you could not say and come back to them at the end.</p><section class="qlist">${b.A.map((x) => qCard(byId.get(x))).join('')}</section>`);
  const tries = Math.max(1, Math.min(b.qs.length - 1, Math.round((m - 20) / 10) || 1)), more = b.qs.slice(1 + tries);
  return wrap(`${b.topics.map((x) => topicById.get(x)).map((t) => `<section class="stack wide" style="${mvar(b.mod)}"><h2>${t.title}</h2>${topicBody(t)}</section>`).join('')}
    <section class="stack"><h2>Follow one solved question</h2><p>Copy it once by hand. Writing it is what makes it stick.</p>${qCard(byId.get(b.qs[0]), { mode: 'open' })}</section>
    <section class="stack"><h2>Now you try</h2><p>Draw the diagram first. Open one step only when you are stuck.</p><div class="qlist">${b.qs.slice(1, 1 + tries).map((x) => qCard(byId.get(x))).join('')}</div></section>
    ${more.length ? `<section class="stack"><h2>If you still have time</h2><ul class="rows">${more.map((x) => `<li><a href="#q-${x}"><span>${DB.tags[byId.get(x).t]}, ${paperOf[byId.get(x).s[0][0]][2]}</span>${icon('right')}</a></li>`).join('')}<li><a href="#practice" data-act="practice" data-mod="${b.mod}" data-tag="${b.B[0]}"><span>All questions: ${DB.tags[b.B[0]]}</span>${icon('right')}</a></li></ul></section>` : ''}`);
}
const rulesBody = () => `<section class="facts wide"><div><strong>30 <small>marks</small></strong><b>Part A.</b> 10 questions, 3 marks each, 2 from every module. Answer all. No choice here.</div><div><strong>70 <small>marks</small></strong><b>Part B.</b> 2 questions from every module, answer 1. Each is worth 14 marks and may be split into (a) and (b).</div><div><strong>40 <small>to pass</small></strong><b>Both are needed.</b> 40 of 100 in this exam, and 75 of 150 with internals added.</div></section>
    ${hallHTML()}
    <section class="stack"><h2>Six habits that bring marks</h2><ol class="how" style="${mvar(1)}"><li>In the first five minutes, tick one Part B question in every module. Choose by the type you practised, not by how short it looks.</li><li>Draw first. Name every force. Mark every angle.</li><li>Write the equation in letters, then put the numbers in. The equation has its own marks.</li><li>If a sum gets stuck, leave half a page and go on. Come back in the last ten minutes.</li><li>Write units and directions in the final answer. Underline it.</li><li>Use g = 9.81 m/s² unless the question gives another value.</li></ol></section>`;

/* ---------- learn ---------- */
const learnNav = (now) => pillSwitch('learn-nav', 'Learn', [['learn', 'Modules'], ['formulas', 'Formulas'], ['videos', 'My videos']].map(([h, t]) => ({ t, h, on: now === h })));
const topicsIn = (m) => DB.topics.filter((t) => t.m === m), readIn = (m) => topicsIn(m).filter((t) => S.read[t.id]).length;
const numOf = (t) => `${t.m}.${topicsIn(t.m).indexOf(t) + 1}`;
/* five modules first; each one opens its own page */
function vLearn() {
  const read = DB.topics.filter((t) => S.read[t.id]).length, next = DB.topics.find((t) => !S.read[t.id]);
  return screen({ at: '<b>Learn</b>' }, `<h1 tabindex="-1"><b>Five modules,</b> the same five as in the ${icon('sheet')} <b>KTU syllabus.</b> Open one and study it topic by topic.${read ? ` You have read <b>${read} of ${DB.topics.length}.</b>` : ''}</h1>${learnNav('learn')}${next ? goBar(next.title, `href="#t-${next.id}"`, 'a', `${read ? 'Read next' : 'Start with'}: Module ${next.m}`) : ''}`, '',
    `<ul class="mods">${MODN.map((m) => { const n = topicsIn(m).length, d = readIn(m); return `<li style="${mvar(m)}"><a href="#learn-${m}" id="mod-${m}">${coin(m)}<div class="txt"><h2>Module ${m}</h2><b>${DB.mods[m].name}</b><p>${DB.mods[m].short}</p></div><span class="end num">${d ? `${d} of ${n} read` : plural(n, 'topic')}</span>${icon('right')}<span class="track"><i style="width:${Math.round((100 * d) / n)}%"></i></span></a></li>`; }).join('')}</ul>`);
}
const modTabs = (now) => `<nav class="mrings five" aria-label="Module">${MODN.map((m) => `<a class="ringb" href="#learn-${m}"${m === now ? ' aria-current="page"' : ''} aria-label="Module ${m}, ${DB.mods[m].name}">${ring(readIn(m) / topicsIn(m).length)}<span>${m}</span></a>`).join('')}</nav>`;
function vModule(m) {
  const l = topicsIn(m), next = l.find((t) => !S.read[t.id]), mod = DB.mods[m], g = DB.grid[m - 1].slice(0, 3);
  const more = [['formulas', 'fopen', 'sum', `Formulas of Module ${m}`, plural(sum(l.map((t) => t.f.length)), 'formula')], ['practice', 'practice', 'practice', `Practise Module ${m}`, plural(DB.items.filter((i) => i.m === m).length, 'question')], [`mcq-${m}`, '', 'test', `MCQ test on Module ${m}`, 'With the reason after each answer'], [`exam-${m}`, '', 'papers', `Module ${m} exam`, '20 marks, 36 minutes']];
  return screen({ back: ['learn', 'All modules'] }, `<h1 tabindex="-1"><b>Module ${m}.</b> ${mod.name}</h1>${modTabs(m)}${next ? goBar(next.title, `href="#t-${next.id}"`, 'a', `${readIn(m) ? 'Read next' : 'Start with'}: ${numOf(next)}`) : goBar('Practise this module', `href="#practice" data-act="practice" data-mod="${m}"`, 'a', 'All topics read')}`, '',
    `<section class="stack" style="${mvar(m)}"><div class="head2"><h2>Topics in Module ${m}</h2><span class="mute">${readIn(m)} of ${l.length} read</span></div><ol class="rows topics">${l.map((t) => `<li><a href="#t-${t.id}"><b class="num">${numOf(t)}</b><span class="txt">${t.title}${t.star === 3 ? '<small>Must know</small>' : ''}</span>${S.read[t.id] ? `<i class="ok" role="img" aria-label="Read">${icon('check')}</i>` : icon('right')}</a></li>`).join('')}</ol></section>
    <section class="stack" style="${mvar(m)}"><h2>What the exam asks from Module ${m}</h2><p>Two short questions of 3 marks each, and one long question of 14 marks out of two. These long questions come most:</p><ul class="rows asked">${g.map(([t, a]) => `<li><a href="#practice" data-act="practice" data-mod="${m}" data-tag="${t}"><span class="txt">${DB.tags[t]}<small>${sum(a)} of ${N} papers</small></span>${dots(a)}${icon('right')}</a></li>`).join('')}</ul></section>
    <section class="stack"><h2>Work on this module</h2><ul class="rows two">${more.map(([h, act, ic, t, s]) => `<li><a href="#${h}"${act ? ` data-act="${act}" data-mod="${m}"` : ''}>${icon(ic)}<span class="txt">${t}<small>${s}</small></span></a></li>`).join('')}</ul></section>
    <section class="stack" style="${mvar(m)}"><h2>What the KTU syllabus lists here</h2><ul class="list">${mod.syl.map((x) => `<li>${x}</li>`).join('')}</ul></section>
    <section class="stack"><h2>KTU notes on the web</h2><p>The topics here follow the KTU syllabus and the EST100 textbook PDF, written again in simple words. The handwritten notes are scanned pages. They are not copied here, so use them as a second explanation.</p><ul class="rows">${DB.sources.map(([t, s, u]) => `<li><a href="${u}" target="_blank" rel="noopener"><span class="txt">${t}<small>${s}</small></span>${icon('right')}</a></li>`).join('')}</ul></section>`);
}
function formulaCard([name, n, note], m, cover) {
  return `<div class="fm" style="${mvar(m)}"><h4>${F(name)}</h4>${cover ? `<button class="cover" data-act="uncover" data-n="${n}">Say it, then tap to check</button>` : `<div class="mx" tabindex="0">${DB.math[n]}</div>`}${note ? `<p>${F(note)}</p>` : ''}</div>`;
}
function vTopic(id) {
  const t = topicById.get(id), l = DB.topics, i = l.indexOf(t), prev = l[i - 1], next = l[i + 1], vids = S.vids.filter((v) => v.t === id);
  const nB = DB.items.filter((q) => q.p === 'B' && t.tags.includes(q.t)).length;
  return screen({ back: [`learn-${t.m}`, `Module ${t.m}`], cls: 'short' }, `<h1 tabindex="-1">${t.title}</h1><p>Module ${t.m}, topic ${numOf(t)} of ${topicsIn(t.m).length}${t.star === 3 ? '. Must know: it comes again and again.' : ''}</p>`, '',
    `<div class="stack wide" style="${mvar(t.m)}">${topicBody(t, 'h2')}</div>
    ${t.ans.length ? `<section class="stack"><h2>Exam answers for Part A</h2><p>Each one is 3 marks. You can write these as they are.</p><div class="qlist">${t.ans.map((x) => qCard(byId.get(x))).join('')}</div></section>` : ''}
    <section class="stack"><h2>Videos for this topic</h2>${vids.length ? `<ul class="rows vids">${vids.map(videoRow).join('')}</ul>` : '<p>Nothing saved yet. Paste a YouTube link and it stays with this topic.</p>'}${videoForm(id)}<p class="small"><a href="https://www.youtube.com/results?search_query=${encodeURIComponent(`KTU engineering mechanics ${t.title}`)}" target="_blank" rel="noopener">Search YouTube for this topic</a></p></section>
    <section class="stack">${goBar(next ? next.title : 'Back to all topics', `data-act="read" data-id="${id}" data-next="${next ? `t-${next.id}` : 'learn'}"`, 'button', next ? 'Read. Next' : 'Read')}
    <div class="row">${nB ? `<a class="btn soft" href="#practice" data-act="practice" data-mod="${t.m}" data-tag="${t.tags.find((g) => DB.items.some((q) => q.p === 'B' && q.t === g))}">Practise ${plural(nB, 'long sum')}</a>` : ''}${prev ? `<a class="btn soft" href="#t-${prev.id}">${icon('left')}${prev.title}</a>` : ''}</div></section>`);
}
let fs = { mod: 0, text: '', cover: false };
const formulaList = (st) => { const w = st.text.toLowerCase().trim(); return DB.topics.filter((t) => !st.mod || t.m === st.mod).map((t) => [t, t.f.filter((f) => !w || `${f[0]} ${f[2]} ${t.title}`.toLowerCase().includes(w))]).filter(([, l]) => l.length); };
const formulaRows = (st) => formulaList(st).map(([t, l]) => `<section class="stack fsec"><h2 class="sub">${coin(t.m, t.m, 'sm')}<a href="#t-${t.id}">${t.title}</a></h2><div class="formulas">${l.map((f) => formulaCard(f, t.m, st.cover)).join('')}</div></section>`).join('') || '<p class="note">No formula has that word. Try a shorter one, like "beam" or "range".</p>';
/* round buttons for All, 1 to 5; the ring shows how much of that module is done */
const modRings = (act, now, part) => `<div class="mrings" role="group" aria-label="Module">${[0, ...MODN].map((m) => `<button class="ringb" id="${act}-${m}" data-act="${act}" data-v="${m}" aria-pressed="${now === m}" aria-label="${m ? `Module ${m}, ${DB.mods[m].name}` : 'All modules'}">${ring(part ? part(m) : 0)}<span>${m || 'All'}</span></button>`).join('')}</div>`;
function vFormulas() {
  return screen({ at: '<b>Learn</b>' }, `<h1 tabindex="-1"><b>${sum(DB.topics.map((t) => t.f.length))} formulas.</b> Cover them, <b>say each one,</b> then tap to check.</h1>${learnNav('formulas')}${modRings('fmod', fs.mod)}`, '',
    `<section class="find"><label class="vh" for="fsearch">Search formulas</label><input class="field" id="fsearch" type="search" placeholder="Search, for example: range" value="${esc(fs.text)}"><button class="btn${fs.cover ? '' : ' soft'}" data-act="cover" aria-pressed="${fs.cover}">${fs.cover ? 'Show all formulas' : 'Cover and test me'}</button></section>
    <div id="flist" class="stack wide">${formulaRows(fs)}</div>`);
}
const videoRow = (v) => `<li><a href="${esc(v.u)}" target="_blank" rel="noopener"><span>${esc(v.n || v.u)}</span></a><button class="btn soft" data-act="delvid" data-u="${esc(v.u)}" data-t="${esc(v.t)}">Remove</button></li>`;
const videoForm = (t) => `<form data-form="vid" data-topic="${t}"><label class="vh" for="vu-${t}">YouTube link</label><input class="field" id="vu-${t}" name="u" inputmode="url" placeholder="Paste a YouTube link" autocomplete="off"><label class="vh" for="vn-${t}">Name</label><input class="field" id="vn-${t}" name="n" placeholder="Name (optional)" autocomplete="off">${t === 'any' ? `<label class="vh" for="vt">Topic</label><select class="field" id="vt" name="t">${DB.topics.map((x) => `<option value="${x.id}">M${x.m}: ${x.title}</option>`).join('')}</select>` : ''}<button class="btn">Save link</button></form>`;
function vVideos() {
  const by = DB.topics.map((t) => [t, S.vids.filter((v) => v.t === t.id)]).filter(([, l]) => l.length);
  return screen({ at: '<b>Learn</b>' }, `<h1 tabindex="-1">Paste the ${icon('play')} <b>YouTube links</b> you trust and tie each one to <b>a topic.</b> They stay in this browser.</h1>${learnNav('videos')}`, '',
    `<section class="stack"><h2>Add a link</h2>${videoForm('any')}</section>
    ${by.map(([t, l]) => `<section class="stack"><h2 class="sub">${coin(t.m, t.m, 'sm')}<a href="#t-${t.id}">${t.title}</a></h2><ul class="rows vids">${l.map(videoRow).join('')}</ul></section>`).join('')}
    <section class="stack"><h2>Playlists found while building this</h2><p>I could not watch these, so check the first few minutes before you spend time on one.</p><ul class="rows">${DB.videos.map(([, n, u]) => `<li><a href="${u}" target="_blank" rel="noopener"><span>${n}</span>${icon('right')}</a></li>`).join('')}</ul></section>`);
}

/* ---------- practice ---------- */
let shown = 12, filtOpen = false;
function filtered() {
  const f = S.f, w = f.text.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const freq = new Map(); const fq = (i) => { const k = i.p + i.t; if (!freq.has(k)) freq.set(k, typeCount(i.t, i.p)); return freq.get(k); };
  return DB.items.filter((i) => (!f.mod || i.m === f.mod) && (!f.tag || i.t === f.tag) && (!f.part || i.p === f.part) && (!f.paper || i.s.some((s) => s[0] === f.paper)) && (!f.show || (f.show === 'todo' ? !S.q[i.id] : S.q[i.id] === f.show)) && w.every((x) => `${Fmt.plain(i.q)} ${DB.tags[i.t]}`.toLowerCase().includes(x)))
    .sort((a, b) => a.m - b.m || b.p.localeCompare(a.p) || fq(b) - fq(a) || a.t.localeCompare(b.t) || b.s.length - a.s.length);
}
/* how to solve this kind of question, folded above each group */
const typeHelp = (t, open) => { const h = DB.types[t]; return h ? fold('How to solve this type', `<div class="stack type"><p><b>How to spot it.</b> ${F(h.s)}</p><ol class="how">${h.r.map((x) => `<li>${F(x)}</li>`).join('')}</ol><p><b>Why it works.</b> ${F(h.w)}</p><p class="aside gold"><b>Golden tip.</b> ${F(h.t)}</p><p class="aside warn"><b>Common mistake.</b> ${F(h.x)}</p></div>`, open) : ''; };
function practiceList() {
  const l = filtered(), part = l.slice(0, shown); let last = '';
  if (!l.length) return `<p class="note">${S.f.show === 'again' ? 'Nothing marked "Do again" here. Good sign, or time to try more questions.' : 'No question fits all these filters.'} <button class="btn soft" data-act="clear">Clear filters</button></p>`;
  return `<p class="mute" role="status">${plural(l.length, 'question')}</p>${part.map((i) => { const k = i.m + i.p + i.t, h = k !== last ? `<div class="head2"><h2>${DB.tags[i.t]}</h2><span class="mute">Part ${i.p}, came in ${typeCount(i.t, i.p)} of ${N} papers</span></div>` : ''; last = k; return h + (h ? typeHelp(i.t) : '') + qCard(i); }).join('')}${l.length > shown ? `<button class="btn soft more" data-act="more">Show ${Math.min(12, l.length - shown)} more</button>` : ''}`;
}
function vPractice() {
  const f = S.f, tags = [...new Set(DB.items.filter((i) => (!f.mod || i.m === f.mod) && (!f.part || i.p === f.part)).map((i) => i.t))], ok = Object.values(S.q).filter((x) => x === 'ok').length, again = Object.values(S.q).filter((x) => x === 'again').length;
  const sel = (id, label, now, opts) => `<div><label for="${id}">${label}</label><select class="field" id="${id}" data-f="${id.slice(2)}">${opts.map(([v, t]) => `<option value="${v}"${v === now ? ' selected' : ''}>${t}</option>`).join('')}</select></div>`;
  const part = (m) => { const l = DB.items.filter((i) => !m || i.m === m); return l.filter((i) => S.q[i.id] === 'ok').length / l.length; };
  return screen({ tone: 'ember', at: '<b>Practice</b>' }, `<h1 tabindex="-1"><b>${DB.items.length} questions</b> from ${icon('papers')} <b>${N} papers,</b> each with a worked answer. ${ok || again ? `<b>${ok}</b> done, <b>${again}</b> to do again.` : 'Try first, then open <b>one step at a time.</b>'}</h1>${modRings('pmod', f.mod, part)}`, '',
    `<section class="stack filters"><label class="vh" for="psearch">Search questions</label><input class="field" id="psearch" type="search" placeholder="Search words, for example: ladder 300" value="${esc(f.text)}">
    ${fold('Filters', `<div class="sel">${sel('f-tag', 'Type', f.tag, [['', 'All types'], ...tags.map((t) => [t, DB.tags[t]])])}${sel('f-part', 'Part', f.part, [['', 'Part A and B'], ['B', 'Part B, long'], ['A', 'Part A, 3 marks']])}${sel('f-paper', 'Paper', f.paper, [['', 'All papers'], ...DB.papers.map((p) => [p[0], p[1]])])}${sel('f-show', 'Status', f.show, [['', 'Done or not'], ['todo', 'Not tried yet'], ['again', 'Do again'], ['ok', 'Got it']])}</div>`, filtOpen || !!(f.tag || f.part || f.paper || f.show), 'more')}</section>
    <div class="qlist" id="plist">${practiceList()}</div>`);
}
const vOne = (id) => { const i = byId.get(id); return screen({ tone: 'ember', back: ['practice', 'More of this type', `data-act="practice" data-mod="${i.m}" data-tag="${i.t}"`], cls: 'short' }, `<h1 tabindex="-1">${DB.tags[i.t]}</h1><p>Module ${i.m}, ${DB.mods[i.m].name}</p>`, '', `<div class="qlist">${typeHelp(i.t)}${qCard(i)}</div>`); };

/* ---------- tests ---------- */
let testTab = 'mcq';
function vTest() {
  const log = S.log.slice(-6).reverse(), play = `<i class="play">${icon('play')}</i>`;
  const row = (h, c, t, s) => `<li><a href="#${h}">${c}<span class="txt"><b>${t}</b><small>${s}</small></span>${play}</a></li>`;
  const tab = {
    mcq: () => `<section class="stack"><h2>Short MCQs to check ideas</h2><p>${DB.mcq.length} questions. You see the reason right after each answer.</p>${pillSwitch('count', 'How many questions', [10, 20, 30].map((n) => ({ t: `${n}<span class="hide-s"> questions</span>`, on: S.count === n, id: `cnt-${n}`, act: 'count', v: n })))}
      <ul class="rows tall">${row('mcq-0', coin(0, icon('test')), 'Mixed', 'All five modules')}${MODN.map((m) => row(`mcq-${m}`, coin(m), DB.mods[m].name, `Module ${m}`)).join('')}</ul></section>`,
    exam: () => `<section class="stack"><h2>One module, 36 minutes</h2><p>Two short questions and one long one from a real paper. 20 marks, the same pace as the hall.</p><ul class="rows tall">${MODN.map((m) => row(`exam-${m}`, coin(m), DB.mods[m].name, `Module ${m}`)).join('')}</ul></section>`,
    full: () => `<section class="stack"><h2>100 marks, 3 hours</h2><p>Write on paper with the timer on. Then mark yourself with the worked answers.</p><ul class="rows tall">${row('mock', coin(5, icon('test')), 'Predicted mock paper', `Every question has a reason from the last ${N} papers`)}${row('papers', coin(2, icon('papers')), 'Real past papers', `Choose any of the ${N}`)}</ul></section>`,
  };
  return screen({ tone: 'ember', at: '<b>Test</b>' }, `<h1 tabindex="-1"><b>Test yourself.</b> Short MCQs to check ideas, ${icon('test')} <b>timed papers</b> to build speed.</h1>${pillSwitch('ttab', 'Kind of test', [['mcq', 'MCQ'], ['exam', 'Module'], ['full', 'Full paper']].map(([v, t]) => ({ t, on: testTab === v, id: `ttab-${v}`, act: 'ttab', v })))}${S.exam ? goBar(S.exam.title, 'href="#sit"', 'a', 'Go back to your exam') : ''}`, '',
    `${tab[testTab]()}
    ${log.length ? `<section class="stack"><h2>Your last scores</h2><ul class="rank">${log.map((x) => `<li><a href="#${x.r}"><span>${x.t}</span><span class="track"><i style="width:${Math.round((100 * x.s) / x.o)}%"></i></span><b class="num">${x.s} / ${x.o}</b></a></li>`).join('')}</ul></section>` : ''}`);
}
function startQuiz(mod) {
  const pool = DB.mcq.map((q, i) => [q, i]).filter(([q]) => !mod || q[0] === mod).map(([, i]) => i), qs = shuffle(pool).slice(0, S.count);
  S.quiz = { mod, qs, order: qs.map(() => shuffle([0, 1, 2, 3])), at: 0, ans: [] }; save(); location.replace('#quiz');
}
function vQuiz() {
  const z = S.quiz; if (!z) return vTest();
  const name = z.mod ? `Module ${z.mod} MCQ` : 'Mixed MCQ', n = z.qs.length;
  if (z.at >= n) {
    const right = z.ans.filter((a) => a === 0).length, bad = z.qs.filter((_, i) => z.ans[i] !== 0), pc = right / n;
    return screen({ back: ['test', 'Tests'], cls: 'center quiz' }, `<h1 tabindex="-1">${pc >= 0.8 ? 'Strong. Move on.' : pc >= 0.5 ? 'Good base, fix the gaps' : 'Read the notes once more'}</h1>${halo(`<p class="score"><span id="score" data-v="${right}">${right}</span><small>of ${n}</small></p>`)}${goBar(bad.length ? 'Retry the wrong ones' : 'New test', bad.length ? 'data-act="retry"' : `href="#mcq-${z.mod}"`, bad.length ? 'button' : 'a', name)}`, '',
      `${bad.length ? `<section class="stack"><h2>What went wrong</h2><div class="qlist">${bad.map((i) => { const q = DB.mcq[i], t = topicOf(q); return `<article class="q" style="${mvar(q[0])}"><p class="text">${F(q[2])}</p><ol class="sol"><li class="fin"><span class="k">Answer</span><div>${F(q[3][0])}</div></li><li><span class="k">Why</span><div>${F(q[4])}</div></li></ol><div class="row"><a class="btn soft" href="#t-${t.id}">Read: ${t.title}</a></div></article>`; }).join('')}</div></section>` : '<p class="say">Every answer was right.</p>'}<div class="row">${bad.length ? `<a class="btn" href="#mcq-${z.mod}">New test</a>` : ''}<a class="btn soft" href="#test">All tests</a></div>`);
  }
  const q = DB.mcq[z.qs[z.at]], a = z.ans[z.at], done = a !== undefined, t = topicOf(q);
  return screen({ tone: 'ember', back: ['test', 'Stop'], cls: 'quiz' }, `<div class="count"><h1 tabindex="-1">${name}</h1><span class="num">${z.at + 1} of ${n}</span></div><div class="track"><i style="transform:scaleX(${(z.at + (done ? 1 : 0)) / n})"></i></div><p class="ask">${F(q[2])}</p>`, '',
    `<div class="opts">${z.order[z.at].map((o, k) => `<button class="opt${done && o === 0 ? ' right' : done && o === a ? ' wrong' : ''}" data-act="answer" data-o="${o}"${done ? ' disabled' : ''}><span class="let">${done && o === 0 ? icon('check') : done && o === a ? icon('close') : 'ABCD'[k]}</span><span>${F(q[3][o])}</span></button>`).join('')}</div>
    <div id="fb" aria-live="polite">${done ? `<div class="stack"><h3>${a === 0 ? 'Right' : 'Not this one'}</h3><p class="why"><b>${F(q[3][0])}.</b> ${F(q[4])}</p><p><a href="#t-${t.id}">Notes: ${t.title}</a></p></div>` : '<p class="mute">Tap an option, or press 1 to 4.</p>'}</div>
    ${done ? goBar(z.at + 1 === n ? 'See my score' : 'Next question', 'id="qnext" data-act="qnext"', 'button') : ''}`);
}
const topicOf = (q) => DB.topics.find((t) => t.m === q[0] && t.tags.includes(q[1])) || DB.topics.find((t) => t.m === q[0]);

/* a paper = Part A list + for each module two choices */
function paperParts(items, code) {
  const at = (i) => i.s.find((s) => s[0] === code), l = items.filter(at).map((i) => ({ i, n: at(i)[1], sub: at(i)[2], marks: at(i)[3] })).sort((a, b) => a.n - b.n || a.sub.localeCompare(b.sub));
  const A = l.filter((x) => x.i.p === 'A'), B = MODN.map((m) => { const q = l.filter((x) => x.i.p === 'B' && x.n >= 9 + 2 * m && x.n <= 10 + 2 * m); return [...new Set(q.map((x) => x.n))].map((n) => q.filter((x) => x.n === n)); });
  return { A, B };
}
function startExam(title, from, parts, minutes, mod) {
  const list = [], add = (x, part, m, opt) => list.push({ id: x.i.id, marks: x.marks, part, m, opt, head: `${x.n}${x.sub}` });
  parts.A.filter((x) => !mod || x.i.m === mod).forEach((x) => add(x, 'A', x.i.m, 0));
  parts.B.forEach((c, k) => { if (!mod || k + 1 === mod) c.forEach((q, o) => q.forEach((x) => add(x, 'B', k + 1, o))); });
  S.exam = { title, from, list, end: Date.now() + minutes * 60000, mins: minutes, stage: 'write', pick: {}, got: {} }; save(); location.hash = '#sit';
}
function vExamIntro(m) {
  return screen({ tone: 'ember', back: ['test', 'Tests'] }, `<h1 tabindex="-1">Module ${m} exam</h1><p>${DB.mods[m].name}. Two Part A questions and your choice of one Part B question, taken from one real paper.</p><p class="mini">Marks <b>20</b> Time <b>36 min</b></p>${goBar('Start the exam', `data-act="modexam" data-m="${m}"`, 'button')}`, dial({ face: 60, arcs: [[0, 36, '#000', 34]], hand: 0, mid: '<strong class="num">36:00</strong><small>minutes</small>' }),
    '<p class="say">Keep paper, pen and calculator ready. You write on paper. When you finish, the app shows the worked answers and you mark yourself.</p>');
}
function vPaper(code) {
  const mock = code === 'mock', p = paperOf[code], parts = paperParts(mock ? DB.mock : DB.items, code);
  const one = (x) => qCard(x.i, { head: `${x.n}${x.sub ? ` (${x.sub})` : ''}`, marks: `${x.marks} marks`, noSeen: x.i.s.length < 2, why: mock });
  return screen({ tone: 'ember', back: mock ? ['test', 'Tests'] : ['papers', 'All papers'] }, `<h1 tabindex="-1">${mock ? 'Predicted mock paper' : p[1]}</h1><p>${mock ? 'My best guess for the next paper, from what repeats and what is due. It is a guess, not a leak. The types matter more than the exact numbers.' : 'Questions are reworded in short form with the same numbers. Answers are worked out for you.'}</p><p class="mini">Marks <b>100</b> Time <b>3 h</b></p>${goBar('Sit it now', `data-act="sit" data-p="${code}"`, 'button', 'With the timer')}`, '',
    `<section class="stack"><h2>Part A</h2><p>Answer all. 3 marks each.</p><div class="qlist">${parts.A.map(one).join('')}</div></section>
    ${parts.B.map((c, k) => `<section class="stack"><h2>Module ${k + 1}</h2><p>Answer one. 14 marks.</p><div class="pick">${c.map((q) => `<div class="qlist">${q.map(one).join('')}</div>`).join('<p class="or"><span>or</span></p>')}</div></section>`).join('')}`);
}
const partMarks = (m) => { const a = Math.round((m * 4) / 14); return [a, a, m - 2 * a]; };
const gotFor = (x) => { const g = S.exam.got[x.id]; if (g === undefined) return 0; return x.part === 'A' ? g : partMarks(x.marks).reduce((s, m, k) => s + m * (g[k] || 0), 0); };
const chosen = (e) => e.list.filter((x) => x.part === 'A' || (e.pick[x.m] ?? 0) === x.opt);
const examTotal = () => { const l = chosen(S.exam); return [l.reduce((a, x) => a + gotFor(x), 0), l.reduce((a, x) => a + x.marks, 0)]; };
function markerHTML(x) {
  const g = S.exam.got[x.id], seg = (label, k, opts, now) => `<div class="seg"><span>${label}</span><span class="opts3" role="group" aria-label="${esc(label)}">${opts.map(([v, t]) => `<button data-act="give" data-q="${x.id}" data-k="${k}" data-v="${v}" aria-pressed="${now === v}">${t}</button>`).join('')}</span></div>`;
  if (x.part === 'A') return `<div class="marker">${seg('Marks you deserve', '', [0, 1, 2, 3].map((v) => [v, v]), g)}</div>`;
  const pm = partMarks(x.marks), three = [[0, 'No'], [0.5, 'Half'], [1, 'Full']];
  return `<div class="marker">${['Diagram', 'Equations', 'Working and answer'].map((t, k) => seg(`${t}, ${pm[k]} marks`, k, three, g?.[k])).join('')}</div>`;
}
const fmtN = (v) => (Number.isInteger(v) ? v : v.toFixed(1));
function vSit() {
  const e = S.exam; if (!e) return vTest();
  const mark = e.stage === 'mark', [got, out] = examTotal(), face = faceFor(e.mins);
  const one = (x) => qCard(byId.get(x.id), { mode: mark ? 'open' : 'ask', head: x.head, marks: `${x.marks} marks`, noSeen: true }) + (mark ? markerHTML(x) : '');
  const A = e.list.filter((x) => x.part === 'A'), mods = [...new Set(e.list.filter((x) => x.part === 'B').map((x) => x.m))];
  return screen({ tone: 'ember', at: `<b>${mark ? 'Your marks' : 'Exam'}</b>`, cls: mark ? 'short' : 'work' }, `<h1 tabindex="-1">${mark ? 'Mark yourself' : e.title}</h1><p>${mark ? 'Be strict. Give marks only for what is on your paper.' : 'Write on paper. The answers open when you have finished.'}</p>`, mark ? '' : dial({ face, arcs: [[0, e.mins, '#000', 34]], hand: 0, mid: `<strong class="num" id="dtime">0:00</strong><small>left</small>` }),
    `<div class="timer">${mark ? `<b id="tot">${fmtN(got)} / ${out}</b><button class="btn" data-act="endexam">Save my score</button>` : '<b id="time">0:00</b><span>left</span><button class="btn" data-act="tomark">I have finished</button>'}</div>
    ${A.length ? `<section class="stack"><h2>Part A</h2><div class="qlist">${A.map(one).join('')}</div></section>` : ''}
    ${mods.map((m) => { const o = [0, 1].map((k) => e.list.filter((x) => x.part === 'B' && x.m === m && x.opt === k)).filter((l) => l.length), now = e.pick[m] ?? 0; return `<section class="stack" style="${mvar(m)}"><h2>Module ${m}</h2>${o.length > 1 ? `<div class="switch" id="pick-${m}" role="group" aria-label="Which question" data-at="${now}" style="--n:2;--at:${now}"><i></i>${o.map((l, k) => `<button id="pick-${m}-${k}" data-act="pick" data-m="${m}" data-v="${k}" aria-pressed="${now === k}">${mark ? 'I wrote' : 'I will write'} Q${parseInt(l[0].head, 10)}</button>`).join('')}</div>` : ''}<div class="pick">${o.map((l, k) => (mark && k !== now ? '' : `<div class="choice qlist${k === now ? ' on' : ''}">${l.map(one).join('')}</div>`)).filter(Boolean).join('<p class="or"><span>or</span></p>')}</div></section>`; }).join('')}
    <section class="stack">${mark ? goBar('Save my score', 'data-act="endexam"', 'button') : goBar('Show the answers', 'data-act="tomark"', 'button', 'I have finished')}<div class="row"><button class="btn soft" data-act="quit">Leave this exam</button></div></section>`);
}
function vResult() {
  const r = S.last; if (!r) return vTest(); const pc = (100 * r.s) / r.o, weak = [...r.mods].sort((a, b) => a[1] / a[2] - b[1] / b[2])[0];
  return screen({ back: ['test', 'Tests'], cls: 'center quiz' }, `<h1 tabindex="-1">${pc >= 75 ? 'Strong paper' : pc >= 60 ? 'Safe zone' : pc >= 40 ? 'Pass mark, but thin' : 'Not there yet, and that is fixable'}</h1>${halo(`<p class="score"><span id="score" data-v="${fmtN(r.s)}">${fmtN(r.s)}</span><small>of ${r.o}</small></p>`)}<p>${r.t}, ${Math.round(pc)}%.</p>${goBar(`Practise Module ${weak[0]}`, `href="#practice" data-act="practice" data-mod="${weak[0]}" data-tag=""`, 'a', r.mods.length > 1 ? 'Your weakest' : 'Next')}`, '',
    `${r.mods.length > 1 ? `<section class="stack"><h2>By module</h2><ul class="rank">${r.mods.map(([m, s, o]) => `<li><a href="#learn-${m}" style="${mvar(m)}"><span>Module ${m}</span><span class="track"><i style="width:${(100 * s) / o}%"></i></span><b class="num">${fmtN(s)} / ${o}</b></a></li>`).join('')}</ul></section>` : ''}
    <div class="row"><a class="btn" href="#plan">Back to plan</a><a class="btn soft" href="#test">All tests</a></div>`);
}

/* ---------- papers ---------- */
const papersNav = (now) => pillSwitch('papers-nav', 'Papers', [['papers', 'All papers'], ['repeats', 'What repeats']].map(([h, t]) => ({ t, h, on: now === h })));
function vPapers() {
  const list = [...DB.papers].reverse().map((p) => { const l = DB.items.filter((i) => i.s.some((s) => s[0] === p[0])), d = l.filter((i) => S.q[i.id] === 'ok').length, [mon, yr] = p[0] === 'mod' ? ['Model', '2019'] : p[2].split(' '); return `<a class="ringb" href="#p-${p[0]}" aria-label="${p[1]}, ${d} of ${l.length} questions done">${ring(d / l.length)}<span><b>${mon}</b><small class="num">${yr}</small></span></a>`; });
  return screen({ tone: 'ember', at: '<b>Papers</b>' }, `<h1 tabindex="-1"><b>${N} papers, all solved.</b> The KTU model paper and all ${icon('papers')} <b>16 exams</b> found from December 2019 to May 2026.</h1>${papersNav('papers')}${goBar('Predicted mock paper', 'href="#mock"', 'a', 'My best guess for the next one')}`, '',
    `<section class="stack wide"><div class="head2"><h2>Pick a paper</h2><span class="mute">The ring fills as you mark questions "Got it"</span></div><div class="papers">${list.join('')}</div></section>`);
}
function vRepeats() {
  const top = DB.repeatsA.slice(0, 13).map((id) => byId.get(id)), avg = (sum(DB.back.map((b) => b[1])) / DB.back.length).toFixed(0), min = Math.min(...DB.back.map((b) => b[1]));
  return screen({ tone: 'ember', at: '<b>Papers</b>' }, `<h1 tabindex="-1">The <b>same few types</b> keep coming. Each dot is one paper, oldest on the left. <b>Bright</b> means it came in Part B.</h1>${papersNav('repeats')}`, '',
    `${MODN.map((m) => `<section class="stack" style="${mvar(m)}"><h2 class="sub xl">${coin(m)}${DB.mods[m].name}</h2><div class="grid17 dots-chart">${DB.grid[m - 1].map(([t, c]) => `<div class="gridrow"><a href="#practice" data-act="practice" data-mod="${m}" data-tag="${t}" data-part="B">${DB.tags[t]}</a><span class="cells" role="img" aria-label="${DB.papers.filter((_, i) => c[i]).map((p) => p[2]).join(', ')}">${c.map((x, i) => `<i${x ? ' class="on"' : ''} title="${DB.papers[i][1]}"></i>`).join('')}</span><b class="num">${sum(c)}</b></div>`).join('')}</div></section>`).join('')}
    <section class="stack"><h2>Part A questions that came again and again</h2><ul class="rank long">${top.map((i) => `<li><a href="#q-${i.id}" style="${mvar(i.m)}"><span>${F(i.q)}</span><span class="track"><i style="width:${(100 * i.s.length) / 8}%"></i></span><b class="num">${i.s.length}</b></a></li>`).join('')}</ul></section>
    <section class="stack"><h2>Does pattern study work? I tested it</h2><p>For each of the last ${DB.back.length} papers, I looked only at older papers, picked 8 question types, and counted the Part B marks they would have covered. Average <b>${avg} of 70</b>, worst <b>${min} of 70</b>. One dot is 5 marks.</p><div class="cols dots-chart" role="img" aria-label="${DB.back.map((b) => `${paperOf[b[0]][2]}: ${b[1]}`).join(', ')}">${DB.back.map(([p, v]) => `<div><span class="num">${v}</span><span class="rail"><i style="--k:${Math.round(v / 5)}"></i></span><span class="yr">${paperOf[p][2]}</span></div>`).join('')}</div><p class="small mute">These are marks you could try for, not marks you will surely get. You still have to solve the sum correctly.</p></section>`);
}

/* ---------- router ---------- */
const TAB = [['plan', 'Plan'], ['learn', 'Learn'], ['practice', 'Practice'], ['test', 'Test'], ['papers', 'Papers']];
const group = (r) => (/^(learn|t-|formulas|videos)/.test(r) ? 'learn' : /^(practice|q-)/.test(r) ? 'practice' : /^(test|mcq|quiz|exam|mock|sit|result)/.test(r) ? 'test' : /^(papers|p-|repeats)/.test(r) ? 'papers' : 'plan');
const depth = (r) => (/^learn-/.test(r) ? 0.5 : /^(plan|learn|formulas|videos|practice|test|papers|repeats)/.test(r) ? 0 : 1), tabAt = (r) => TAB.findIndex(([h]) => h === group(r));
/* which way the new screen slides in: 1 from the right, -1 from the left */
const wayTo = (a, b) => (a === null ? 1 : tabAt(a) !== tabAt(b) ? Math.sign(tabAt(b) - tabAt(a)) : depth(b) < depth(a) || !viaLink ? -1 : 1);
const pos = new Map(); let route = null, viaLink = true, opened = 0;
function view(r) {
  let m;
  if ((m = r.match(/^do-(\w+)$/)) && DB.blocks[m[1]] && !DB.blocks[m[1]].go) return vDo(m[1]);
  if ((m = r.match(/^learn-([1-5])$/))) return vModule(+m[1]);
  if (r === 'learn') return vLearn();
  if (r.startsWith('t-') && topicById.has(r.slice(2))) return vTopic(r.slice(2));
  if (r === 'formulas') return vFormulas();
  if (r === 'videos') return vVideos();
  if (r === 'practice-again') { S.f = { ...blank().f, show: 'again' }; return vPractice(); }
  if (r === 'practice') return vPractice();
  if (r.startsWith('q-') && byId.has(r.slice(2))) return vOne(r.slice(2));
  if (r === 'test') return vTest();
  if ((m = r.match(/^exam-([1-5])$/))) return vExamIntro(+m[1]);
  if (r === 'quiz') return vQuiz();
  if (r === 'mock') return vPaper('mock');
  if (r === 'sit') return vSit();
  if (r === 'result') return vResult();
  if (r === 'papers') return vPapers();
  if (r === 'repeats') return vRepeats();
  if (r.startsWith('p-') && paperOf[r.slice(2)]) return vPaper(r.slice(2));
  route = 'plan'; return vPlan(); // unknown address
}
function go() {
  const r = location.hash.slice(1) || 'plan', m = r.match(/^mcq-([0-5])$/);
  if (m) return startQuiz(+m[1]);
  if (route !== null) pos.set(route, scrollY);
  if (r !== route) { shown = r.startsWith('practice') && !viaLink ? shown : 12; dayAt = null; }
  const same = r === route, dir = wayTo(route, r); route = r; draw(!same, dir);
  if (!same) {
    scrollTo(0, viaLink ? 0 : pos.get(r) || 0);
    if (viaLink && $('h1')) $('h1').focus({ preventScroll: true });
  }
  viaLink = false;
}
function draw(anim, dir = 1) {
  opened = performance.now(); main.innerHTML = view(route); $('#crumb').innerHTML = crumb;
  const g = group(route); $$('.tabs a').forEach((a) => { if (a.dataset.g === g) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); placeThumb();
  if (anim) Move.enter(dir); tickClock();
  const sc = $('#score'); if (sc && anim) Move.count(sc, +sc.dataset.v);
}
/* the bright circle in the bottom bar slides to the current tab (movement is in the stylesheet) */
function placeThumb() { const a = $('.tabs a[aria-current]'), t = $('.tabs > i'); if (a && t) { t.style.width = `${a.offsetWidth}px`; t.style.left = `${a.offsetLeft}px`; } }
/* redraw in place, keep the focus on the same control, let switches slide */
function redraw() {
  const id = document.activeElement?.id, y = scrollY, was = new Map($$('.switch').map((s) => [s.id, +s.dataset.at])); draw(false); scrollTo(0, y); if (id) document.getElementById(id)?.focus({ preventScroll: true });
  $$('.switch').forEach((s) => { if (was.has(s.id) && was.get(s.id) !== +s.dataset.at) Move.glide($('i', s), was.get(s.id) - s.dataset.at); });
}
const turn = (min, face) => { const h = $('.stage .hand'); if (h) h.style.transform = `rotate(${((360 * min) / face).toFixed(2)}deg)`; };
function tickClock() {
  const t = $('#time'), w = $('.session');
  if (t && S.exam) { const s = Math.round((S.exam.end - Date.now()) / 1000), d = $('#dtime'); t.textContent = s <= 0 ? 'Time over' : hms(s); if (d) d.textContent = hms(Math.max(0, s)); turn(Math.min(S.exam.mins, S.exam.mins - s / 60), faceFor(S.exam.mins)); }
  if (w) {
    const id = w.dataset.id, m = sessionMin(id), left = runLeft(id, m); $('#run-time').textContent = hms(left); turn(m - left / 60, faceFor(m));
    if (!left && S.run?.end) { S.run = { id, left: 0, end: null }; save(); runButton(false); toast('Time is over for this one'); }
  }
}
function runButton(going) { const b = $('#run'); if (!b) return; b.innerHTML = icon(going ? 'pause' : 'play'); b.setAttribute('aria-label', going ? 'Pause the clock' : 'Start the clock'); }
setInterval(tickClock, 1000);

/* ---------- actions ---------- */
const nav = (h) => { viaLink = true; if (location.hash === `#${h}`) { route = null; go(); } else location.hash = `#${h}`; };
const ACT = {
  time: (b) => { S.time = b.dataset.v; dayAt = null; save(); redraw(); Move.show($$('.steps > li').slice(0, 8)); },
  goal: (b) => { S.goal = b.dataset.v; dayAt = null; save(); redraw(); Move.show($$('.steps > li').slice(0, 8)); },
  day: (b) => { dayAt = +b.dataset.v; redraw(); Move.pop($(`#day-${dayAt}`)); Move.show($$('.steps > li').slice(0, 8)); },
  tick: (b) => { const id = b.dataset.id; if (dayAt === null) dayAt = dayNow(); if (S.done[id]) delete S.done[id]; else S.done[id] = 1; save(); redraw(); const n = $(`#s-${id} .tick`); n?.focus({ preventScroll: true }); if (n && S.done[id]) Move.pop(n); },
  run: () => { const id = $('.session').dataset.id, m = sessionMin(id), left = runLeft(id, m), going = S.run?.id === id && S.run.end; S.run = { id, left, end: going || !left ? null : Date.now() + left * 1000 }; save(); runButton(!!S.run.end); Move.pop($('#run')); tickClock(); },
  rerun: () => { const id = $('.session').dataset.id; S.run = null; save(); runButton(false); tickClock(); Move.pop($('.session .mid')); $('#run')?.setAttribute('data-id', id); },
  ttab: (b) => { testTab = b.dataset.v; redraw(); Move.show($$('.page .rows > li')); },
  finish: (b) => { S.done[b.dataset.id] = 1; (DB.blocks[b.dataset.id].topics || []).forEach((t) => { S.read[t] = 1; }); save(); nav(b.dataset.next); },
  read: (b) => { S.read[b.dataset.id] = 1; save(); nav(b.dataset.next); },
  next: (b) => reveal(b.closest('.q'), false), all: (b) => reveal(b.closest('.q'), true),
  ok: (b) => setMark(b.closest('.q'), 'ok'), again: (b) => setMark(b.closest('.q'), 'again'),
  fopen: (b) => { fs = { mod: +b.dataset.mod, text: '', cover: false }; },
  fmod: (b) => { fs.mod = +b.dataset.v; redraw(); }, cover: () => { fs.cover = !fs.cover; redraw(); },
  uncover: (b) => { const d = document.createElement('div'); d.className = 'mx'; d.innerHTML = DB.math[+b.dataset.n]; b.replaceWith(d); Move.show(d); },
  pmod: (b) => { S.f.mod = +b.dataset.v; S.f.tag = ''; shown = 12; save(); redraw(); },
  clear: () => { S.f = blank().f; shown = 12; save(); if (route === 'practice-again') nav('practice'); else redraw(); },
  more: () => { const n = $$('#plist .q').length; shown += 12; $('#plist').innerHTML = practiceList(); const c = $$('#plist .q')[n]; if (c) { Move.show($$('#plist .q').slice(n)); $('button', c)?.focus({ preventScroll: true }); } },
  practice: (b) => { S.f = { ...blank().f, mod: +b.dataset.mod || 0, tag: b.dataset.tag || '', part: b.dataset.part || '' }; shown = 12; save(); },
  count: (b) => { S.count = +b.dataset.v; save(); redraw(); },
  answer: (b) => { const z = S.quiz; if (z.ans[z.at] !== undefined) return; z.ans[z.at] = +b.dataset.o; save(); redraw(); Move.show($('#fb').children); Move.pop($('.opt.right')); Move.fill($('.track > i'), z.at / z.qs.length, (z.at + 1) / z.qs.length); $('#qnext').focus({ preventScroll: true }); $('#qnext').scrollIntoView({ block: 'nearest' }); },
  qnext: () => { const z = S.quiz; z.at++; if (z.at === z.qs.length) S.log.push({ t: z.mod ? `Module ${z.mod} MCQ` : 'Mixed MCQ', s: z.ans.filter((a) => a === 0).length, o: z.qs.length, r: `mcq-${z.mod}` }); save(); draw(true); scrollTo(0, 0); $('h1').focus({ preventScroll: true }); },
  retry: () => { const z = S.quiz, bad = z.qs.filter((_, i) => z.ans[i] !== 0); S.quiz = { mod: z.mod, qs: bad, order: bad.map(() => shuffle([0, 1, 2, 3])), at: 0, ans: [] }; save(); draw(true); scrollTo(0, 0); },
  modexam: (b) => {
    const m = +b.dataset.m, ok = DB.papers.map((p) => p[0]).filter((p) => p !== S.lastP && paperParts(DB.items, p).A.filter((x) => x.i.m === m).length === 2), p = ok[Math.floor(Math.random() * ok.length)];
    S.lastP = p; viaLink = true; startExam(`Module ${m} exam, ${paperOf[p][2]}`, `exam-${m}`, paperParts(DB.items, p), 36, m);
  },
  sit: (b) => { const c = b.dataset.p, mock = c === 'mock'; viaLink = true; startExam(mock ? 'Predicted mock paper' : paperOf[c][1], mock ? 'mock' : `p-${c}`, paperParts(mock ? DB.mock : DB.items, c), 180); },
  pick: (b) => { S.exam.pick[+b.dataset.m] = +b.dataset.v; save(); redraw(); },
  tomark: () => { S.exam.stage = 'mark'; save(); draw(true); scrollTo(0, 0); $('h1').focus({ preventScroll: true }); },
  give: (b) => { const g = S.exam.got, { q, k, v } = b.dataset; if (k === '') g[q] = +v; else { g[q] = g[q] || [0, 0, 0]; g[q][+k] = +v; } save(); $$('button', b.parentElement).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); const [got, out] = examTotal(); $('#tot').textContent = `${fmtN(got)} / ${out}`; },
  endexam: () => { const e = S.exam, [s, o] = examTotal(), l = chosen(e), ms = [...new Set(l.map((x) => x.m))].sort(); S.last = { t: e.title, s, o, mods: ms.map((m) => { const k = l.filter((x) => x.m === m); return [m, k.reduce((a, x) => a + gotFor(x), 0), k.reduce((a, x) => a + x.marks, 0)]; }) }; S.log.push({ t: e.title, s: +fmtN(s), o, r: e.from }); S.exam = null; save(); nav('result'); },
  quit: (b) => { if (b.dataset.sure) { S.exam = null; save(); nav('test'); } else { b.dataset.sure = 1; b.textContent = 'Tap again to leave. Marks are lost.'; } },
  reset: (b) => { if (b.dataset.sure) { const t = S.theme; S = blank(); S.theme = t; save(); toast('Progress cleared'); draw(true); scrollTo(0, 0); } else { b.dataset.sure = 1; b.textContent = 'Tap again to clear everything'; } },
  delvid: (b) => { S.vids = S.vids.filter((v) => !(v.u === b.dataset.u && v.t === b.dataset.t)); save(); redraw(); },
  theme: () => { const dark = getComputedStyle(document.documentElement).colorScheme.includes('dark'); S.theme = dark ? 'light' : 'dark'; save(); paint(); },
  sheet: () => { const d = $('#sheet'); drawSheet(); d.showModal(); Move.drawer(d); },
  smod: (b) => { sh.mod = +b.dataset.v; drawSheet(); $(`#smod-${sh.mod}`)?.focus(); }, closesheet: () => $('#sheet').close(),
};
const sh = { mod: 0, text: '', cover: false };
function drawSheet() { $('#sheet .in').innerHTML = `<div class="bar2"><div class="head2"><h2>Formulas</h2><button class="round" data-act="closesheet" aria-label="Close formulas">${icon('close')}</button></div><label class="vh" for="ssearch">Search formulas</label><input class="field" id="ssearch" type="search" placeholder="Search" value="${esc(sh.text)}">${modRings('smod', sh.mod)}</div><div id="slist" class="stack wide">${formulaRows(sh)}</div>`; }
function paint() {
  const r = document.documentElement; if (S.theme) r.dataset.theme = S.theme;
  const dark = getComputedStyle(r).colorScheme.includes('dark'), b = $('#theme'); b.innerHTML = icon(dark ? 'sun' : 'moon'); b.setAttribute('aria-label', dark ? 'Use light colours' : 'Use dark colours');
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]'), b = e.target.closest('[data-act]');
  if (e.target.id === 'sheet') return $('#sheet').close();
  if (b && ACT[b.dataset.act]) ACT[b.dataset.act](b, e);
  if (a && !e.defaultPrevented) { viaLink = true; if ($('#sheet').open) $('#sheet').close(); if (a.getAttribute('href') === location.hash) { e.preventDefault(); nav(location.hash.slice(1)); } }
});
let wait;
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.id === 'cie') { S.cie = +t.value; $('#cie-out').textContent = S.cie; t.style.setProperty('--v', `${S.cie * 2}%`); $('#grades').innerHTML = gradeRows(); save(); }
  clearTimeout(wait); wait = setTimeout(() => {
    if (t.id === 'psearch' && $('#plist')) { S.f.text = t.value; shown = 12; save(); $('#plist').innerHTML = practiceList(); }
    if (t.id === 'fsearch' && $('#flist')) { fs.text = t.value; $('#flist').innerHTML = formulaRows(fs); }
    if (t.id === 'ssearch') { sh.text = t.value; $('#slist').innerHTML = formulaRows(sh); }
  }, 160);
});
document.addEventListener('change', (e) => { const k = e.target.dataset?.f; if (!k) return; S.f[k] = e.target.value; if (k === 'part') { const ok = DB.items.some((i) => i.t === S.f.tag && (!S.f.part || i.p === S.f.part)); if (!ok) S.f.tag = ''; } shown = 12; save(); redraw(); });
document.addEventListener('submit', (e) => {
  e.preventDefault(); const f = e.target; if (f.dataset.form !== 'vid') return;
  let u = f.u.value.trim(); if (u && !/^https?:\/\//i.test(u)) u = `https://${u}`;
  let ok = false; try { const h = new URL(u).hostname.replace(/^(www|m|music)\./, ''); ok = ['youtube.com', 'youtu.be', 'youtube-nocookie.com'].includes(h); u = new URL(u).href; } catch { /* not a link */ }
  if (!ok) { toast('That is not a YouTube link'); f.u.focus(); return; }
  S.vids.push({ t: f.dataset.topic === 'any' ? f.t.value : f.dataset.topic, u, n: f.n.value.trim().slice(0, 90) }); save(); redraw(); toast('Saved');
});
document.addEventListener('keydown', (e) => {
  if (route === 'quiz' && /^[1-4]$/.test(e.key) && !e.target.closest('input,select') && !$('#sheet').open) $$('.opt:not([disabled])')[+e.key - 1]?.click();
});
addEventListener('hashchange', go);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paint);

/* ---------- start ---------- */
$('.tabs').innerHTML = `<i></i>${TAB.map(([h, t]) => `<a href="#${h}" data-g="${h}" aria-label="${t}">${icon(h)}<span>${t}</span></a>`).join('')}`;
addEventListener('resize', placeThumb); document.fonts?.ready.then(placeThumb);
document.addEventListener('toggle', (e) => { const d = e.target; if (d.id === 'more') filtOpen = d.open; if (d.open && d.matches('.mod, .fold') && d.isConnected && performance.now() > opened + 400) Move.show($('.in > *', d)); }, true);
$('#sum').innerHTML = icon('sum');
let started = false;
function start(d) { if (started) return; started = true; load(d && d.done ? d : null); paint(); viaLink = true; if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; go(); requestAnimationFrame(() => document.body.classList.add('ready')); }
const hot = window.claude?.hot; hot?.snapshot?.(() => S);
if (hot?.ready) hot.ready(start); else start(hot?.data);
