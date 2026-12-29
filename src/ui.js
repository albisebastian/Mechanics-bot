/* Shared pieces of the interface: icons, rings, the clock dial, the gradient stage and the motion.
   Everything here only builds HTML or moves things. What is shown is decided in app.js. */
const ICON = {
  plan: '<path d="M4 11.200 12 4.500l8 6.700V19a1 1 0 0 1-1 1h-4.500v-5.500h-5V20H5a1 1 0 0 1-1-1z"/>',
  learn: '<path d="M12 6.500C10 5 7.200 4.500 3.500 4.500v13.500c3.700 0 6.500.5 8.500 2 2-1.500 4.800-2 8.500-2V4.500c-3.700 0-6.500.5-8.500 2z"/><path d="M12 6.500V20"/>',
  practice: '<path d="m4 20 1-4.500L16.500 4a2 2 0 0 1 2.800 0l.7.700a2 2 0 0 1 0 2.800L8.500 19z"/><path d="m14.500 6 3.500 3.500"/>',
  test: '<path d="M12 4a8 8 0 1 1-6.200 3"/><path d="M12 12 7.500 7.500M12 4v2.500"/>',
  papers: '<rect x="4" y="5.500" width="16" height="14.500" rx="3"/><path d="M4 10h16M8.500 3.500v4M15.500 3.500v4"/>',
  sum: '<path d="M17.500 7V4.500H6.500L13 12l-6.500 7.500h11V17"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/>',
  moon: '<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>',
  sheet: '<path d="M7 3.500h7l4.500 4.500v11.500a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1z"/><path d="M14 3.500V8h4.500M9 12.500h6M9 16h6"/>',
  check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', close: '<path d="m6 6 12 12M18 6 6 18"/>', left: '<path d="M20 12H4.500M11 5.500 4.500 12l6.500 6.500"/>', right: '<path d="M4 12h15.500M13 5.500l6.500 6.500-6.500 6.500"/>',
  play: '<path d="M8.500 5.500v13l10-6.500z"/>', pause: '<path d="M8.500 5.500v13M15.500 5.500v13"/>', again: '<path d="M19.500 12a7.500 7.500 0 1 1-2.400-5.500M19.500 3.500v4h-4"/>', plus: '<path d="M12 5v14M5 12h14"/>',
};
const icon = (n) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
const mvar = (m) => `--m:var(--m${m});--g:var(--g${m})`;
const coin = (m, inner = m, cls = '') => `<span class="coin ${cls}" style="${mvar(m)}" aria-hidden="true">${inner}</span>`;

/* a thin circle that fills up as work gets done */
const ring = (part) => `<svg class="ring" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22.500"/>${part > 0 ? `<circle class="on" cx="24" cy="24" r="22.500" pathLength="100" stroke-dasharray="${Math.max(4, Math.min(100, 100 * part)).toFixed(1)} 200" transform="rotate(-90 24 24)"/>` : ''}</svg>`;

/* clock dial. face = minutes in one full turn, arcs = [[from, length, colour]], hand = minute the marker points at */
function dial({ face, arcs = [], hand = null, nums = true, mid = '', label = '', gap = 0 }) {
  const C = 160, at = (min, r) => { const a = (2 * Math.PI * min) / face; return `${(C + r * Math.sin(a)).toFixed(2)} ${(C - r * Math.cos(a)).toFixed(2)}`; };
  const arc = ([from, len, col, w = 32]) => { const a = from + gap / 2, l = Math.min(len - gap, face * 0.9995); return `<path class="arc${gap ? ' flat' : ''}" pathLength="1" d="M${at(a, 138)}A138 138 0 ${l > face / 2 ? 1 : 0} 1 ${at(a + l, 138)}" stroke="${col}" stroke-width="${w}"/>`; };
  const ticks = Array.from({ length: 60 }, (_, k) => { const a = (k * face) / 60, big = k % 5 === 0; return `M${at(a, big ? 90 : 94)}L${at(a, 102)}`; }).join('');
  const num = nums ? Array.from({ length: 12 }, (_, k) => { const v = ((k + 1) * face) / 12, [x, y] = at(v, 138).split(' '); return `<text x="${x}" y="${(+y + 5).toFixed(2)}">${v}</text>`; }).join('') : '';
  return `<div class="dial"${label ? ` role="img" aria-label="${label}"` : ''}><svg viewBox="0 0 320 320" aria-hidden="true"><circle class="band" cx="160" cy="160" r="138"/>${arcs.map(arc).join('')}<circle class="face" cx="160" cy="160" r="96"/><path class="ticks" d="${ticks}"/>${hand === null ? '' : `<g class="hand" style="transform:rotate(${((360 * hand) / face).toFixed(2)}deg)"><path d="M160 47v34"/></g>`}${num}</svg><div class="mid">${mid}</div></div>`;
}

/* pill switch with a thumb that slides. items: [{ t: text, on, h: route }] or [{ t, on, id, act, v }] */
const pillSwitch = (id, label, items) => { const at = Math.max(0, items.findIndex((x) => x.on)); return `<div class="switch" id="${id}" role="group" aria-label="${label}" data-at="${at}" style="--n:${items.length};--at:${at}"><i></i>${items.map((x) => (x.h ? `<a href="#${x.h}"${x.on ? ' aria-current="page"' : ''}>${x.t}</a>` : `<button id="${x.id}" data-act="${x.act}" data-v="${x.v}" aria-pressed="${!!x.on}">${x.t}</button>`)).join('')}</div>`; };

/* the one main action of a screen: black bar, large text, round arrow */
const goBar = (text, attrs, tag = 'a', small = '') => `<${tag} class="go" ${attrs}><span>${small ? `<small>${small}</small>` : ''}${text}</span><i>${icon('right')}</i></${tag}>`;
const fold = (title, body, open = false, id = '') => `<details class="fold"${id ? ` id="${id}"` : ''}${open ? ' open' : ''}><summary><h3>${title}</h3><i>${icon('plus')}</i></summary><div class="in">${body}</div></details>`;
const halo = (inner) => `<div class="halo"><i></i><i></i><i></i><i></i><i></i><div>${inner}</div></div>`;

/* every screen = a gradient stage on top and one calm page under it */
let crumb = '';
function screen({ tone = 'blue', at = '', back = null, cls = '' }, top, side, body) {
  crumb = back ? `<a class="back" href="#${back[0]}" ${back[2] || ''}><i>${icon('left')}</i><span>${back[1]}</span></a>` : at;
  return `<section class="stage ${tone} ${cls}"><i class="glow"></i><div class="wrap"><div class="lead">${top}</div>${side ? `<div class="side">${side}</div>` : ''}</div></section><div class="page"><div class="wrap">${body}</div></div>`;
}

/* ---------- motion (GSAP), off when the device asks for less motion ---------- */
const Move = (() => {
  let on = false; const ok = typeof gsap !== 'undefined', tidy = 'transform,opacity';
  if (ok) gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => { on = true; return () => { on = false; }; });
  const run = (f) => { if (on && ok && !document.hidden) f(); };
  const draw = (root, delay = 0) => {
    const arcs = root.querySelectorAll('.arc'), rings = root.querySelectorAll('.ring .on'), ticks = root.querySelector('.ticks');
    if (arcs.length) gsap.fromTo(arcs, { strokeDasharray: '1 2', strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: arcs.length > 1 ? 0.5 : 1.1, stagger: Math.min(0.09, 0.9 / arcs.length), ease: arcs.length > 1 ? 'power1.inOut' : 'power2.inOut', delay, clearProps: 'strokeDasharray,strokeDashoffset' });
    if (ticks) gsap.fromTo(ticks, { rotation: -60, svgOrigin: '160 160' }, { rotation: 0, svgOrigin: '160 160', duration: 1.4, ease: 'expo.out', delay, clearProps: 'transform' });
    rings.forEach((r, i) => gsap.fromTo(r, { strokeDashoffset: parseFloat(r.getAttribute('stroke-dasharray')) }, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.out', delay: delay + i * 0.03, clearProps: 'strokeDashoffset' }));
  };
  /* charts lower on the page play once, when they come into view */
  const seen = 'IntersectionObserver' in window ? new IntersectionObserver((l) => l.forEach((e) => {
    if (!e.isIntersecting) return; seen.unobserve(e.target);
    run(() => { if (e.target.matches('.dots-chart')) gsap.fromTo(e.target, { clipPath: 'inset(-10% 100% -10% 0%)' }, { clipPath: 'inset(-10% 0% -10% 0%)', duration: 1.3, ease: 'power2.inOut', clearProps: 'clipPath' }); else draw(e.target); });
  })) : null;
  return {
    /* dir 1 = going deeper or to a tab on the right, -1 = back */
    enter: (dir = 1) => run(() => {
      const row = $$('.page .steps > li, .page .rows > li, .page .mod, .page .papers a, .page .opt').slice(0, 16), rest = $$('.page > .wrap > *').slice(0, 2);
      gsap.fromTo('.glow', { yPercent: 40, opacity: 0.15 }, { yPercent: 0, opacity: 1, duration: 1.5, ease: 'expo.out', clearProps: tidy });
      gsap.fromTo($$('.stage .lead > *'), { x: 64 * dir, opacity: 0 }, { x: 0, opacity: 1, duration: 0.8, ease: 'expo.out', stagger: 0.055, clearProps: tidy });
      if ($('.stage .side')) { gsap.fromTo('.stage .side', { x: 110 * dir, opacity: 0 }, { x: 0, opacity: 1, duration: 0.95, ease: 'expo.out', delay: 0.06, clearProps: tidy }); draw($('.stage .side'), 0.15); }
      gsap.fromTo('.page', { y: 64 }, { y: 0, duration: 0.8, ease: 'expo.out', clearProps: 'transform' });
      gsap.fromTo(row.length ? row : rest, { x: 40 * dir, opacity: 0 }, { x: 0, opacity: 1, duration: 0.65, ease: 'expo.out', stagger: 0.035, delay: 0.1, clearProps: tidy });
      const h = $$('.halo > i'); if (h.length) gsap.fromTo(h, { x: 0, scale: 0.6, opacity: 0 }, { x: (i) => [0, -26, 26, -52, 52][i], scale: (i) => [1, 0.96, 0.96, 0.92, 0.92][i], opacity: 1, duration: 1.4, ease: 'expo.out', stagger: 0.08, delay: 0.1, clearProps: tidy });
      if (seen) { seen.disconnect(); $$('.page .dial, .page .dots-chart, .page .papers, .page .days').forEach((e) => seen.observe(e)); }
    }),
    show: (els) => run(() => gsap.fromTo(els, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'expo.out', stagger: 0.05, clearProps: tidy })),
    pop: (el) => run(() => gsap.fromTo(el, { scale: 0.82 }, { scale: 1, duration: 0.5, ease: 'back.out(2)', clearProps: 'transform' })),
    glide: (el, by) => run(() => gsap.fromTo(el, { xPercent: 100 * by }, { xPercent: 0, duration: 0.5, ease: 'expo.out', clearProps: 'transform' })),
    fill: (el, from, to) => { if (!el) return; el.style.transform = `scaleX(${to})`; run(() => gsap.fromTo(el, { scaleX: from }, { scaleX: to, duration: 0.6, ease: 'expo.out' })); },
    count: (el, to) => run(() => { const o = { v: 0 }; gsap.to(o, { v: to, duration: 0.9, ease: 'power2.out', onUpdate: () => { el.textContent = Math.round(o.v); }, onComplete: () => { el.textContent = to; } }); }),
    drawer: (el) => run(() => { const side = matchMedia('(min-width: 601px)').matches; gsap.fromTo(el, side ? { x: 120, opacity: 0.4 } : { y: 140, opacity: 0.4 }, { x: 0, y: 0, opacity: 1, duration: 0.5, ease: 'expo.out', clearProps: tidy }); }),
  };
})();
