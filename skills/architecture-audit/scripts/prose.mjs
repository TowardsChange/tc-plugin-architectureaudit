// Prose QA of the document: the mechanical habits that make a text read as machine-written.
// It catches only what a rule can see; the rest of references/writing.md (fragments, antithesis tics, rhythm)
// needs a human re-read. Each finding names the part, the section and the start of the text.
//   - a title (part, section, sub-heading, card, column) with a colon
//   - a text item (paragraph, list item, step, card, cell, note, caption) with more than one colon
//   - a bold lead-in built as a number-pair slogan ("Two entries, one identity.", "Une gateway, une règle.")

// Visible text only: no tags, no <code> content, no entities; times (10:30) and URLs (https://) do not count.
const visible = s => String(s).replace(/<code>[\s\S]*?<\/code>/g, ' ').replace(/<[^>]*>/g, '').replace(/&[a-z]+;/g, ' ');
const colons = s => (visible(s).replace(/\d:\d/g, '').replace(/[a-z]+:\/\//gi, '').match(/:/g) || []).length;
const NUM = '(?:one|two|three|four|five|un|une|deux|trois|quatre|cinq)';
const SLOGAN = new RegExp(`^<b>\\s*${NUM}\\b[^<.]*,\\s*${NUM}\\b[^<]*</b>`, 'i');
const cut = s => { const t = visible(s).replace(/\s+/g, ' ').trim(); return t.length > 60 ? t.slice(0, 59) + '…' : t; };

export function proseCheck(DOC) {
  const out = [];
  const where = (p, u) => `[prose] ${String(p.short || p.id).replace(/<[^>]*>|&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim()}${u ? ' / ' + u.title.replace(/<[^>]*>/g, '') : ''}`;
  const title = (w, s) => { if (s && colons(s)) out.push(`${w}: title with a colon, "${cut(s)}"`); };
  const text = (w, s) => {
    if (!s) return;
    const n = colons(s);
    if (n > 1) out.push(`${w}: ${n} colons in one item, "${cut(s)}"`);
    if (SLOGAN.test(String(s).trim())) out.push(`${w}: number-pair slogan as lead-in, "${cut(s)}"`);
  };
  const top = { short: 'header' };
  text(where(top), DOC.lede);
  for (const p of [].concat(DOC.read || [])) text(where(top), typeof p === 'string' ? p : '');
  for (const p of DOC.parts || []) {
    title(where(p), p.title);
    text(where(p), p.thesis);
    for (const u of p.subs || []) {
      const w = where(p, u);
      title(w, u.title);
      for (const b of u.blocks || []) {
        switch (b.t) {
          case 'p': case 'small': text(w, b.html); break;
          case 'h': title(w, b.html); break;
          case 'fig': text(w, b.cap); break;
          case 'list': case 'steps': b.items.forEach(s => text(w, s)); break;
          case 'read': case 'story': b.paras.forEach(s => text(w, s)); break;
          case 'cards': b.items.forEach(c => { title(w, c[0]); text(w, c[1]); }); break;
          case 'two': b.cols.forEach(c => { title(w, c.h); c.items.forEach(s => text(w, s)); }); break;
          case 'table': b.rows.forEach(r => (r.cells || r).forEach(c => text(w, c))); break;
        }
      }
    }
  }
  return out;
}
