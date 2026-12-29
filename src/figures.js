/* Draws every diagram as SVG from short lists of shapes.
   geo  = flat drawings (blocks, beams, ladders, curves), y goes up
   star = forces meeting at one point
   iso  = simple 3D sketch, z comes towards the viewer */
const Fig = (() => {
  const R = Math.PI / 180;
  const n1 = (v) => Math.round(v * 10) / 10;
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const plain = (s) => String(s).replace(/_\{?([A-Za-z0-9]+)\}?/g, '$1');

  // label text with subscripts
  function label(s) {
    let out = '', last = 0;
    const re = /_\{?([A-Za-z0-9]+)\}?/g; let m;
    while ((m = re.exec(s))) {
      out += esc(s.slice(last, m.index)) + `<tspan dy="4" font-size="10.5">${esc(m[1])}</tspan>`;
      last = re.lastIndex;
      if (last < s.length) out += `<tspan dy="-4">${esc(s[last])}</tspan>`, last++;
    }
    return out + esc(s.slice(last));
  }

  class Board {
    constructor() { this.back = []; this.shapes = []; this.front = []; this.segs = []; this.boxes = []; this.texts = []; this.ext = [1e9, 1e9, -1e9, -1e9]; }
    see(x, y, p = 0) { const e = this.ext; e[0] = Math.min(e[0], x - p); e[1] = Math.min(e[1], y - p); e[2] = Math.max(e[2], x + p); e[3] = Math.max(e[3], y + p); }
    seg(x1, y1, x2, y2) { this.segs.push([x1, y1, x2, y2]); this.see(x1, y1, 2); this.see(x2, y2, 2); }
    line(x1, y1, x2, y2, cls, to = 'shapes') { this.seg(x1, y1, x2, y2); this[to].push(`<path class="${cls}" d="M${n1(x1)} ${n1(y1)}L${n1(x2)} ${n1(y2)}"/>`); }
    head(x, y, ang, cls, size = 9) {
      const a = ang + Math.PI - 0.42, b = ang + Math.PI + 0.42;
      this.front.push(`<path class="${cls}" d="M${n1(x)} ${n1(y)}L${n1(x + size * Math.cos(a))} ${n1(y + size * Math.sin(a))}L${n1(x + size * Math.cos(b))} ${n1(y + size * Math.sin(b))}Z"/>`);
    }
    arrow(x1, y1, x2, y2, cls, size = 9) {
      const ang = Math.atan2(y2 - y1, x2 - x1), len = Math.hypot(x2 - x1, y2 - y1);
      if (len < 1) return;
      const cut = Math.min(size * 0.8, len);
      this.seg(x1, y1, x2, y2);
      this.front.push(`<path class="${cls}" d="M${n1(x1)} ${n1(y1)}L${n1(x2 - cut * Math.cos(ang))} ${n1(y2 - cut * Math.sin(ang))}"/>`);
      this.head(x2, y2, ang, cls + 'h', size);
      const hx = x2 - 4 * Math.cos(ang), hy = y2 - 4 * Math.sin(ang); this.boxes.push([hx - 6, hy - 6, hx + 6, hy + 6]);
    }
    // candidates: [[x,y],...] centre positions, in order of preference
    text(s, cands, cls = 'ft') {
      if (s === undefined || s === null || s === '') return;
      this.texts.push([String(s), cands, cls]);
    }
    place() {
      for (const [s, cands, cls] of this.texts) {
        const w = plain(s).length * 7.4 + 4, h = 16;
        let best = null;
        cands.forEach(([x, y, extra = 0], i) => {
          const b = [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
          let cost = i * 1.2 + extra;
          for (const o of this.boxes) {
            const ox = Math.min(b[2], o[2]) - Math.max(b[0], o[0]), oy = Math.min(b[3], o[3]) - Math.max(b[1], o[1]);
            if (ox > 0 && oy > 0) cost += 30 + ox * oy;
          }
          for (const g of this.segs) if (hits(g, b)) cost += 9;
          if (!best || cost < best.cost) best = { cost, x, y, b };
        });
        this.boxes.push(best.b);
        this.see(best.b[0], best.b[1]); this.see(best.b[2], best.b[3]);
        this.front.push(`<text class="${cls}" x="${n1(best.x)}" y="${n1(best.y + 4.8)}">${label(s)}</text>`);
      }
    }
    svg(alt) {
      this.place();
      const [a, b, c, d] = this.ext, p = 6, w = c - a + 2 * p, h = d - b + 2 * p;
      return `<svg class="fig" role="img" aria-label="${esc(alt || 'Diagram')}" viewBox="${n1(a - p)} ${n1(b - p)} ${n1(w)} ${n1(h)}" style="max-width:${Math.round(w * 1.2)}px">${this.back.join('')}${this.shapes.join('')}${this.front.join('')}</svg>`;
    }
  }
  function hits([x1, y1, x2, y2], [l, t, r, b]) {
    let t0 = 0, t1 = 1; const dx = x2 - x1, dy = y2 - y1;
    for (const [p, q] of [[-dx, x1 - l], [dx, r - x1], [-dy, y1 - t], [dy, b - y1]]) {
      if (Math.abs(p) < 1e-9) { if (q < 0) return false; continue; }
      const u = q / p; if (p < 0) { if (u > t1) return false; if (u > t0) t0 = u; } else { if (u < t0) return false; if (u < t1) t1 = u; }
    }
    return true;
  }
  const around = (x, y, d) => [[x, y - d], [x + d, y], [x, y + d], [x - d, y], [x + d, y - d], [x - d, y - d], [x + d, y + d], [x - d, y + d]];

  // points used for the scale
  function curve(e) {
    const [k, x0, y0] = e, pts = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40; let x, y;
      if (k === 'cv') { const [, , , x1, h] = e; x = x0 + (x1 - x0) * t; y = y0 + 4 * h * t * (1 - t); }
      if (k === 'ch') { const [, , , x1, y1] = e; x = x0 + (x1 - x0) * t; y = y0 + (y1 - y0) * (1 - (1 - t) ** 2); }
      if (k === 'cd') { const [, , , x1, y1] = e; x = x0 + (x1 - x0) * t; y = y0 + (y1 - y0) * t * t; }
      if (k === 'cx') { const [, , , x1, h, ye = 0] = e, d = y0 - ye, b = 2 * h + Math.sqrt(4 * h * h + 4 * h * d); x = x0 + (x1 - x0) * t; y = y0 + b * t - (b + d) * t * t; }
      if (k === 'sw') { const [, , , x1, A, n, dec] = e; const q = i / 40; x = x0 + (x1 - x0) * q; y = y0 + A * Math.exp(-(dec || 0) * q * 6) * Math.sin(2 * Math.PI * n * q); }
      pts.push([x, y]);
    }
    return pts;
  }
  function fine(e) { // smoother wave
    if (e[0] !== 'sw') return curve(e);
    const [, x0, y0, x1, A, n, dec] = e, pts = [];
    for (let i = 0; i <= 120; i++) { const q = i / 120; pts.push([x0 + (x1 - x0) * q, y0 + A * Math.exp(-(dec || 0) * q * 6) * Math.sin(2 * Math.PI * n * q)]); }
    return pts;
  }
  function extent(els) {
    const P = [];
    for (const e of els) {
      const k = e[0];
      if (k === 'p') for (let i = 0; i < e[1].length; i += 2) P.push([e[1][i], e[1][i + 1]]);
      else if ('a l dl w d sp'.split(' ').includes(k)) P.push([e[1], e[2]], [e[3], e[4]]);
      else if (k === 'c' || k === 'o' || k === 'h') P.push([e[1] - e[3], e[2] - e[3]], [e[1] + e[3], e[2] + e[3]]);
      else if (k === 's' || k === 'ar') { for (let a = Math.min(e[4], e[5]); a <= Math.max(e[4], e[5]); a += 15) P.push([e[1] + e[3] * Math.cos(a * R), e[2] + e[3] * Math.sin(a * R)]); }
      else if (k === 'k' || k === 't') P.push([e[1], e[2]]);
      else if ('cv ch cd cx sw'.split(' ').includes(k)) P.push(...curve(e));
    }
    return P;
  }

  function geo(els, alt) {
    const P = extent(els), xs = P.map((p) => p[0]), ys = P.map((p) => p[1]);
    const w = Math.max(...xs) - Math.min(...xs) || 1, h = Math.max(...ys) - Math.min(...ys) || 1;
    const s = Math.min(292 / w, 232 / h), X = (x) => (x - Math.min(...xs)) * s, Y = (y) => (Math.max(...ys) - y) * s;
    const B = new Board();
    // centre of the bodies, used to decide which side is "outside"
    const core = extent(els.filter((e) => 'p c s l'.split(' ').includes(e[0]))), pool = core.length ? core : P;
    const cx = X(pool.reduce((a, p) => a + p[0], 0) / pool.length), cy = Y(pool.reduce((a, p) => a + p[1], 0) / pool.length);
    const non = extent(els.filter((e) => 'p c l s k o'.split(' ').includes(e[0]))), np = non.length ? non : P;
    const hx = X(np.reduce((a, p) => a + p[0], 0) / np.length), hy = Y(np.reduce((a, p) => a + p[1], 0) / np.length);
    const sector = (e) => { const [, x, y, r, a1, a2] = e, big = Math.abs(a2 - a1) > 180 ? 1 : 0, sw = a2 > a1 ? 0 : 1; return `M${n1(X(x))} ${n1(Y(y))}L${n1(X(x + r * Math.cos(a1 * R)))} ${n1(Y(y + r * Math.sin(a1 * R)))}A${n1(r * s)} ${n1(r * s)} 0 ${big} ${sw} ${n1(X(x + r * Math.cos(a2 * R)))} ${n1(Y(y + r * Math.sin(a2 * R)))}Z`; };

    for (const e of els) {
      const k = e[0];
      if (k === 'p') {
        const q = []; for (let i = 0; i < e[1].length; i += 2) q.push([X(e[1][i]), Y(e[1][i + 1])]);
        const cls = e[2] === 'body2' ? 'fb2' : 'fb';
        B.shapes.push(`<path class="${cls}" d="M${q.map((p) => n1(p[0]) + ' ' + n1(p[1])).join('L')}Z"/>`);
        q.forEach((p, i) => { const r = q[(i + 1) % q.length]; B.seg(p[0], p[1], r[0], r[1]); });
        let A = 0, gx = 0, gy = 0; q.forEach((p, i) => { const r = q[(i + 1) % q.length], c = p[0] * r[1] - r[0] * p[1]; A += c; gx += (p[0] + r[0]) * c; gy += (p[1] + r[1]) * c; });
        gx /= 3 * A; gy /= 3 * A;
        B.text(e[3], [[gx, gy], [gx, gy - 12], [gx, gy + 12], [gx - 14, gy], [gx + 14, gy]]);
      } else if (k === 'c') {
        const [, x, y, r, t] = e;
        B.shapes.push(`<circle class="fb" cx="${n1(X(x))}" cy="${n1(Y(y))}" r="${n1(r * s)}"/>`);
        if (!t) B.shapes.push(`<circle class="fdot" cx="${n1(X(x))}" cy="${n1(Y(y))}" r="2"/>`);
        B.see(X(x), Y(y), r * s);
        for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8, b = a + Math.PI / 8; B.seg(X(x) + r * s * Math.cos(a), Y(y) + r * s * Math.sin(a), X(x) + r * s * Math.cos(b), Y(y) + r * s * Math.sin(b)); }
        B.text(t, [[X(x), Y(y)], [X(x), Y(y) + 13], [X(x), Y(y) - 13], [X(x) - 16, Y(y)], [X(x) + 16, Y(y)], [X(x), Y(y) + r * s * 0.6], [X(x), Y(y) - r * s * 0.6]]);
      } else if (k === 'o') {
        const [, x, y, r] = e; B.shapes.push(`<circle class="fp" cx="${n1(X(x))}" cy="${n1(Y(y))}" r="${n1(r * s)}"/><circle class="fdot" cx="${n1(X(x))}" cy="${n1(Y(y))}" r="2"/>`); B.see(X(x), Y(y), r * s);
      } else if (k === 's') {
        B.shapes.push(`<path class="fb" d="${sector(e)}"/>`);
        for (let a = Math.min(e[4], e[5]); a <= Math.max(e[4], e[5]); a += 15) B.see(X(e[1] + e[3] * Math.cos(a * R)), Y(e[2] + e[3] * Math.sin(a * R)), 2);
        const mid = ((e[4] + e[5]) / 2) * R, r = e[3]; B.text(e[6], [[X(e[1] + r * 0.45 * Math.cos(mid)), Y(e[2] + r * 0.45 * Math.sin(mid))]]);
      } else if (k === 'h') {
        const [, x, y, r] = e; B.shapes.push(`<circle class="fh" cx="${n1(X(x))}" cy="${n1(Y(y))}" r="${n1(r * s)}"/>`);
      } else if (k === 'hs') B.shapes.push(`<path class="fh" d="${sector(e)}"/>`);
      else if (k === 'hr') B.shapes.push(`<rect class="fh" x="${n1(X(e[1]))}" y="${n1(Y(e[2] + e[4]))}" width="${n1(e[3] * s)}" height="${n1(e[4] * s)}"/>`);
      else if (k === 'w') {
        const x1 = X(e[1]), y1 = Y(e[2]), x2 = X(e[3]), y2 = Y(e[4]), L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L;
        let nx = -uy, ny = ux; const side = e[5] || Math.sign((cx - x1) * nx + (cy - y1) * ny) || 1; nx *= -side; ny *= -side;
        let d = ''; const count = Math.max(2, Math.floor(L / 9)); for (let i = 0; i < count; i++) { const q = ((i + 0.5) * L) / count, px = x1 + ux * q, py = y1 + uy * q; d += `M${n1(px)} ${n1(py)}l${n1(nx * 7 - ux * 5)} ${n1(ny * 7 - uy * 5)}`; }
        B.back.push(`<path class="fhatch" d="${d}"/>`); B.line(x1, y1, x2, y2, 'fw');
        B.see((x1 + x2) / 2 + nx * 8, (y1 + y2) / 2 + ny * 8);
      } else if (k === 'l' || k === 'dl') {
        const x1 = X(e[1]), y1 = Y(e[2]), x2 = X(e[3]), y2 = Y(e[4]); B.line(x1, y1, x2, y2, k === 'l' ? 'fl' : 'fd');
        const L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L, ny = (x2 - x1) / L, mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        B.text(e[5], [[mx + nx * 13, my + ny * 13], [mx - nx * 13, my - ny * 13], [mx + nx * 20, my + ny * 20], [mx - nx * 20, my - ny * 20]]);
      } else if (k === 'sp') {
        const x1 = X(e[1]), y1 = Y(e[2]), x2 = X(e[3]), y2 = Y(e[4]), L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, N = Math.max(5, Math.round(L / 9)); let d = `M${n1(x1)} ${n1(y1)}`;
        for (let i = 0; i <= N; i++) { const q = L * (0.12 + (0.76 * i) / N), z = i === 0 || i === N ? 0 : i % 2 ? 8 : -8; d += `L${n1(x1 + ux * q - uy * z)} ${n1(y1 + uy * q + ux * z)}`; }
        B.shapes.push(`<path class="fs" d="${d}L${n1(x2)} ${n1(y2)}"/>`); B.seg(x1 - 8, y1, x2 - 8, y2); B.seg(x1 + 8, y1, x2 + 8, y2);
      } else if ('cv ch cd cx sw'.split(' ').includes(k)) {
        const q = fine(e).map(([x, y]) => [X(x), Y(y)]); B.shapes.push(`<path class="fc" d="M${q.map((p) => n1(p[0]) + ' ' + n1(p[1])).join('L')}"/>`);
        for (let i = 4; i < q.length; i += 4) B.seg(q[i - 4][0], q[i - 4][1], q[i][0], q[i][1]);
      } else if (k === 'ar') {
        const [, x, y, r, a1, a2] = e, big = Math.abs(a2 - a1) > 180 ? 1 : 0, sw = a2 > a1 ? 0 : 1, ex = X(x + r * Math.cos(a2 * R)), ey = Y(y + r * Math.sin(a2 * R));
        B.shapes.push(`<path class="fc" d="M${n1(X(x + r * Math.cos(a1 * R)))} ${n1(Y(y + r * Math.sin(a1 * R)))}A${n1(r * s)} ${n1(r * s)} 0 ${big} ${sw} ${n1(ex)} ${n1(ey)}"/>`);
        const t = -(a2 * R) + (a2 > a1 ? -Math.PI / 2 : Math.PI / 2); B.head(ex, ey, t, 'fch');
      } else if (k === 'd') {
        const x1 = X(e[1]), y1 = Y(e[2]), x2 = X(e[3]), y2 = Y(e[4]), L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, nx = -uy, ny = ux;
        B.line(x1, y1, x2, y2, 'fdim'); for (const [x, y] of [[x1, y1], [x2, y2]]) B.shapes.push(`<path class="fdim" d="M${n1(x + nx * 5)} ${n1(y + ny * 5)}L${n1(x - nx * 5)} ${n1(y - ny * 5)}"/>`);
        if (L > 26) { B.head(x2, y2, Math.atan2(uy, ux), 'fdimh', 6); B.head(x1, y1, Math.atan2(-uy, -ux), 'fdimh', 6); }
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, away = Math.sign((mx - hx) * nx + (my - hy) * ny) || 1, tw = plain(e[5] || '').length * 3.7, off = 11 + Math.abs(nx) * tw;
        B.text(e[5], [[mx + away * nx * off, my + away * ny * off], [mx - away * nx * off, my - away * ny * off], [mx + away * nx * (off + 8), my + away * ny * (off + 8)]], 'ft fdt');
      } else if (k === 'g') {
        const [, x, y, r, a1, a2, t] = e, cx0 = X(x), cy0 = Y(y), rr = Math.max(15, r * s), big = Math.abs(a2 - a1) > 180 ? 1 : 0, sw = a2 > a1 ? 0 : 1, m = ((a1 + a2) / 2) * R;
        B.shapes.push(`<path class="fg" d="M${n1(cx0 + rr * Math.cos(a1 * R))} ${n1(cy0 - rr * Math.sin(a1 * R))}A${n1(rr)} ${n1(rr)} 0 ${big} ${sw} ${n1(cx0 + rr * Math.cos(a2 * R))} ${n1(cy0 - rr * Math.sin(a2 * R))}"/>`);
        const pt = (d, da = 0) => [cx0 + (rr + d) * Math.cos(m + da), cy0 - (rr + d) * Math.sin(m + da)];
        B.text(t, [pt(15), pt(20), pt(-11), pt(26), pt(18, 0.25), pt(18, -0.25), pt(32)], 'ft fgt');
      }
    }
    // is this end of a force resting on something?
    const solid = []; for (const e of els) { if (e[0] === 'p') for (let i = 0; i < e[1].length; i += 2) { const j = (i + 2) % e[1].length; solid.push([X(e[1][i]), Y(e[1][i + 1]), X(e[1][j]), Y(e[1][j + 1])]); } else if (e[0] === 'l') solid.push([X(e[1]), Y(e[2]), X(e[3]), Y(e[4])]); }
    const near = (x, y) => solid.some(([a, b, c, d]) => { const L2 = (c - a) ** 2 + (d - b) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / L2)); return Math.hypot(a + t * (c - a) - x, b + t * (d - b) - y) < 5; }) || els.some((e) => (e[0] === 'c' && Math.hypot(X(e[1]) - x, Y(e[2]) - y) < e[3] * s + 5) || (e[0] === 'k' && Math.hypot(X(e[1]) - x, Y(e[2]) - y) < 5));
    const forces = els.filter((e) => e[0] === 'a');
    // forces, points and free text go on top
    for (const e of els) {
      const k = e[0];
      if (k === 'a') {
        const x1 = X(e[1]), y1 = Y(e[2]), x2 = X(e[3]), y2 = Y(e[4]), L = Math.hypot(x2 - x1, y2 - y1); if (L < 1) continue;
        B.arrow(x1, y1, x2, y2, 'fa');
        const ux = (x2 - x1) / L, uy = (y2 - y1) / L, shared = forces.some((f) => f !== e && Math.hypot(X(f[1]) - x1, Y(f[2]) - y1) < 3), at1 = near(x1, y1), at2 = near(x2, y2), headOut = shared ? true : at1 !== at2 ? at1 : !at1 ? true : Math.hypot(x2 - hx, y2 - hy) >= Math.hypot(x1 - hx, y1 - hy), tw = plain(e[5] || '').length * 3.7;
        const end = (hd) => { const [x, y, sx, sy] = hd ? [x2, y2, ux, uy] : [x1, y1, -ux, -uy]; const g = 8 + Math.abs(sx) * tw + Math.abs(sy) * 5; return [x + sx * g, y + sy * g]; };
        const sideAt = (q, d) => { const mx = x1 + ux * L * q, my = y1 + uy * L * q, g = 9 + Math.abs(uy) * tw + Math.abs(ux) * 4; return [mx - uy * g * d, my + ux * g * d]; };
        const o = headOut ? 0.85 : 0.15;
        B.text(e[5], [end(headOut), sideAt(o, 1), sideAt(o, -1), sideAt(0.5, 1), sideAt(0.5, -1), sideAt(0.7, 1), sideAt(0.7, -1), [...end(!headOut), shared ? 40 : 0]], 'ft fat');
      } else if (k === 'k') {
        const x = X(e[1]), y = Y(e[2]); B.front.push(`<circle class="fk" cx="${n1(x)}" cy="${n1(y)}" r="3"/>`); B.see(x, y, 3); B.boxes.push([x - 3, y - 3, x + 3, y + 3]);
        const tw = plain(e[3] || '').length * 3.7 + 7, D = { n: [x, y - 13], s: [x, y + 13], e: [x + tw + 1, y], w: [x - tw - 1, y] }, first = D[e[4] || 'n'];
        B.text(e[3], [first, ...Object.values(D).filter((q) => q !== first), [x + tw, y - 11], [x - tw, y - 11], [x + tw, y + 11], [x - tw, y + 11]]);
      } else if (k === 't') B.text(e[3], [[X(e[1]), Y(e[2])], [X(e[1]), Y(e[2]) - 10], [X(e[1]), Y(e[2]) + 10], [X(e[1]) + 12, Y(e[2])], [X(e[1]) - 12, Y(e[2])]]);
    }
    return B.svg(alt);
  }

  function star(fs, o = {}, alt) {
    const B = new Board(), L = 92, pt = (a, r) => [r * Math.cos(a * R), -r * Math.sin(a * R)];
    if (o.hex) { const q = [0, 60, 120, 180, 240, 300].map((a) => pt(a, 108)); B.back.push(`<path class="fd" d="M${q.map((p) => n1(p[0]) + ' ' + n1(p[1])).join('L')}Z"/>`); q.forEach((p) => B.see(p[0], p[1], 2)); }
    else if (o.ax !== 0) { B.line(-108, 0, 108, 0, 'fd', 'back'); B.line(0, 104, 0, -104, 'fd', 'back'); }
    const arc = (a1, a2, r, t) => {
      const [x1, y1] = pt(a1, r), [x2, y2] = pt(a2, r), m = (a1 + a2) / 2, sw = a2 > a1 ? 0 : 1;
      B.shapes.push(`<path class="fg" d="M${n1(x1)} ${n1(y1)}A${r} ${r} 0 ${Math.abs(a2 - a1) > 180 ? 1 : 0} ${sw} ${n1(x2)} ${n1(y2)}"/>`);
      B.text(t, [pt(m, r + 15), pt(m, r + 22), pt(m + 8, r + 18), pt(m - 8, r + 18), pt(m, r + 30)], 'ft fgt');
    };
    fs.forEach(([name, a], i) => { const [x, y] = pt(a, L); B.arrow(0, 0, x, y, 'fa'); const w = plain(name).length * 3.7; const g = (d, q = 0) => { const [ux, uy] = pt(a + q, 1); return [ux * (L + d + Math.abs(ux) * w), uy * (L + d + Math.abs(uy) * 4)]; }; B.text(name, [g(9), g(9, 9), g(9, -9), g(18), g(4, 16), g(4, -16)], 'ft fat'); });
    fs.forEach(([, a, t], i) => {
      if (!t) return; const r = 30 + (i % 3) * 9;
      if (/:/.test(t)) { const [x, y] = pt(a, 48), nx = Math.sin(a * R), ny = Math.cos(a * R); B.text(t, [[x + nx * 16, y + ny * 13], [x - nx * 16, y - ny * 13]], 'ft fgt'); return; }
      const n = ((a % 360) + 360) % 360, H = [0, 180, 360], V = [90, 270], v = parseFloat(t);
      const near = (set) => set.reduce((b, q) => (Math.abs(q - n) < Math.abs(b - n) ? q : b));
      let from = near(H); if (Number.isFinite(v) && Math.abs(Math.abs(from - n) - v) > 0.6 && Math.abs(Math.abs(near(V) - n) - v) <= 0.6) from = near(V);
      arc(from, n, r, t);
    });
    (o.arcs || []).forEach(([a1, a2, t], i) => arc(a1, a2, 24 + (i % 3) * 8, t));
    B.front.push('<circle class="fk" cx="0" cy="0" r="3.5"/>');
    return B.svg(alt);
  }

  function iso(els, alt) {
    const px = (x, y, z) => [x - 0.5 * z, -(y - 0.4 * z)], pts = []; let ax = 4;
    for (const e of els) {
      if (e[0] === 'X') ax = e[1];
      else if ('a l dl'.split(' ').includes(e[0])) pts.push([e[1], e[2], e[3]], [e[4], e[5], e[6]]);
      else if (e[0] === 'k') pts.push([e[1], e[2], e[3]]);
      else if (e[0] === 'pl') for (let i = 0; i < e[1].length; i += 3) pts.push(e[1].slice(i, i + 3));
      else if (e[0] === 'bx') pts.push([0, 0, 0], [e[1], e[2], e[3]], [e[1], 0, 0], [0, e[2], 0], [0, 0, e[3]]);
    }
    const my = Math.max(...pts.map((p) => p[1])), axes = [[ax, 0, 0, 'x'], [0, Math.max(ax, my * 1.15), 0, 'y'], [0, 0, ax * 1.1, 'z']];
    const all = [...pts, ...axes].map((p) => px(p[0], p[1], p[2])), xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
    const s = Math.min(280 / (Math.max(...xs) - Math.min(...xs)), 250 / (Math.max(...ys) - Math.min(...ys)));
    const Q = (x, y, z) => px(x, y, z).map((v) => v * s), B = new Board(), o = Q(0, 0, 0);
    for (const [x, y, z, t] of axes) { const [a, b] = Q(x, y, z); B.seg(o[0], o[1], a, b); B.shapes.push(`<path class="fax" d="M${n1(o[0])} ${n1(o[1])}L${n1(a)} ${n1(b)}"/>`); B.head(a, b, Math.atan2(b - o[1], a - o[0]), 'faxh', 7); const L = Math.hypot(a, b) || 1; B.text(t, [[a + (a / L) * 10, b + (b / L) * 10], [a + 10, b], [a, b - 10]], 'ft fgt'); }
    for (const e of els) {
      if (e[0] === 'pl') { const q = []; for (let i = 0; i < e[1].length; i += 3) q.push(Q(...e[1].slice(i, i + 3))); B.shapes.push(`<path class="fb" style="opacity:.75" d="M${q.map((p) => n1(p[0]) + ' ' + n1(p[1])).join('L')}Z"/>`); }
      if (e[0] === 'bx') { const [, a, b, c] = e, V = [[0, 0, 0], [a, 0, 0], [a, b, 0], [0, b, 0], [0, 0, c], [a, 0, c], [a, b, c], [0, b, c]]; for (const [i, j, d] of [[0, 1, 1], [1, 2], [2, 3], [3, 0, 1], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4, 1], [1, 5], [2, 6], [3, 7]]) B.line(...Q(...V[i]), ...Q(...V[j]), d ? 'fd' : 'fl thin'); }
      if (e[0] === 'l' || e[0] === 'dl') B.line(...Q(e[1], e[2], e[3]), ...Q(e[4], e[5], e[6]), e[0] === 'l' ? 'fl' : 'fd');
    }
    for (const e of els) {
      if (e[0] === 'a') {
        const [x1, y1] = Q(e[1], e[2], e[3]), [x2, y2] = Q(e[4], e[5], e[6]), L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, w = plain(e[7] || '').length * 3.7; B.arrow(x1, y1, x2, y2, 'fa');
        const at = (q, d) => { const g = 8 + Math.abs(uy) * w + Math.abs(ux) * 5; return [x1 + ux * L * q - uy * g * d, y1 + uy * L * q + ux * g * d]; }, g = 8 + Math.abs(ux) * w + Math.abs(uy) * 5;
        B.text(e[7], [[x2 + ux * g, y2 + uy * g], at(0.8, 1), at(0.8, -1), at(0.5, 1), at(0.5, -1), [x1 - ux * g, y1 - uy * g]], 'ft fat');
      } else if (e[0] === 'k') { const [x, y] = Q(e[1], e[2], e[3]); B.front.push(`<circle class="fk" cx="${n1(x)}" cy="${n1(y)}" r="3"/>`); const D = { n: [x, y - 13], s: [x, y + 13], e: [x + 13, y], w: [x - 13, y] }, f = D[e[5] || 'n']; B.text(e[4], [f, ...Object.values(D).filter((q) => q !== f), ...around(x, y, 12)]); }
    }
    return B.svg(alt);
  }

  const draw = (f, alt) => { if (!f) return ''; const [k, a, b] = f; return k === 'geo' ? geo(a, alt) : k === 'star' ? star(a, b, alt) : iso(a, alt); };
  return { draw };
})();
if (typeof module !== 'undefined') module.exports = Fig;
