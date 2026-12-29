/* Turns the plain text of questions and answers into HTML.
   **bold**  T_{AB}  x^2  √(a + b)  | i j k ; 1 2 3 ; 4 5 6 |  ⟦n⟧ = formula number n */
const Fmt = (() => {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // find the bracket that closes the one at position i
  const close = (s, i) => { let d = 0; for (let j = i; j < s.length; j++) { if (s[j] === '(') d++; if (s[j] === ')' && --d === 0) return j; } return -1; };
  function script(s) { // sub and superscripts, roots
    let out = '';
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if ((c === '_' || c === '^') && i + 1 < s.length) {
        const tag = c === '_' ? 'sub' : 'sup';
        let body = null, end = i;
        if (s[i + 1] === '{') { const e = s.indexOf('}', i); if (e > 0) { body = s.slice(i + 2, e); end = e; } }
        else {
          const m = s.slice(i + 1).match(c === '_' ? /^(?:max|min|\d+|[A-Za-zθ])/ : /^(?:[-−]?\d+(?:\.\d+)?|[A-Za-z])/);
          if (m) { body = m[0]; end = i + m[0].length; }
        }
        if (body !== null) { out += `<${tag}>${body}</${tag}>`; i = end; continue; }
      }
      if (c === '√') {
        let body = null, end = i;
        if (s[i + 1] === '(') { const e = close(s, i + 1); if (e > 0) { body = script(s.slice(i + 2, e)); end = e; } }
        else { const m = s.slice(i + 1).match(/^(?:\d[\d.]*|[A-Za-zµ])/); if (m) { const n = m[0].replace(/\.$/, ''); body = n; end = i + n.length; } }
        if (body !== null) { out += `<span class="rt">√<span>${body}</span></span>`; i = end; continue; }
      }
      out += c;
    }
    return out;
  }
  const UNIT = '(?:kN|N|kg|kgf|mm|cm|km|kmph|m|s|rad|rpm|rev|Hz|J|W|marks?|min|minutes|hours)';
  const reUnit = new RegExp(`(\\d) (?=${UNIT}\\b)`, 'g');
  function det(m) { // determinant
    const rows = m.trim().split(';').map((r) => r.trim().split(/\s+/));
    return `<span class="det">${rows.map((r) => `<span>${r.map((c) => `<span>${c.replace(/^-/, '−')}</span>`).join('')}</span>`).join('')}</span>`;
  }
  function inline(src, math) {
    let s = esc(src);
    s = s.replace(/\|((?:[^|;]+;){2}[^|;]+)\|/g, (_, m) => det(m));
    s = s.replace(/(^|[\s(=[,;/×·+])-(?=[\dA-Za-zµωθα√(½])/g, '$1−').replace(/ - (?=\S)/g, ' − ');
    s = s.replace(reUnit, '$1\u00a0');
    s = s.replace(/([A-Za-z])\u0304/g, '<span class="ov">$1</span>').replace(/ȳ/g, '<span class="ov">y</span>');
    s = s.replace(/⁻¹/g, '<sup>−1</sup>');
    s = s.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    s = s.split(/(<[^>]+>)/).map((p) => (p[0] === '<' ? p : script(p))).join('');
    return s.replace(/⟦(\d+)⟧/g, (_, n) => (math && math[n]) || '');
  }
  const plain = (s) => String(s).replace(/\*\*/g, '').replace(/⟦\d+⟧/g, ' ').replace(/[_^{}]/g, '');
  return { inline, plain, esc };
})();
if (typeof module !== 'undefined') module.exports = Fmt;
