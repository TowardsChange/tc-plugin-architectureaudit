// Board layout: turns a nested-panel description into a raw spec for lib.render().
// You describe WHAT is inside WHAT; the engine computes every coordinate, wraps the text,
// sizes the panels and aligns sibling panels on a row. See references/diagram-format.md.
import { textW, wrap } from './lib.mjs';

const MARGIN = 20, GAP = 14, BLOCK_GAP = 10, HEAD = 36, PAD = 12;
const NOTE_LH = { tx: 15, txb: 16, txs: 14, txw: 15, mono: 15, monos: 15 };

// ---- normalisation -------------------------------------------------------------
function noteOf(n) {
  if (n && typeof n === 'object') return { t: n.t, cls: n.cls || 'tx' };
  const s = String(n);
  if (s.startsWith('**')) return { t: s.slice(2).trim(), cls: 'txb' };
  if (s.startsWith('!')) return { t: s.slice(1).trim(), cls: 'txw' };
  if (s.startsWith('_')) return { t: s.slice(1).trim(), cls: 'txs' };
  return { t: s, cls: 'tx' };
}
function itemsOf(p) {
  if (p.items) return p.items;
  const it = [];
  if (p.nodes) it.push({ nodes: p.nodes, cols: p.cols, minCell: p.minCell, align: p.align });
  for (const r of p.rows || []) it.push(Array.isArray(r) ? { row: r } : r);
  if (p.kv) it.push({ kv: p.kv });
  if (p.mono) it.push({ mono: p.mono });
  if (p.pills) it.push({ pills: p.pills });
  if (p.notes) it.push({ notes: p.notes });
  return it;
}
const isPlain = p => !p.kind || p.kind === 'plain';
const padOf = p => p.pad ?? (isPlain(p) ? 0 : PAD);
const headOf = p => (p.label ? (p.head ?? HEAD) : (isPlain(p) ? 0 : PAD));

// ---- nodes block -----------------------------------------------------------------
function nodeText(n, cellW) {
  const maxW = Math.max(60, cellW - 10);
  const label = n.label && n.label.includes('\n') ? n.label.split('\n') : wrap(n.label || '', maxW, 'nl');
  const sub = n.sub && n.sub.includes('\n') ? n.sub.split('\n') : wrap(n.sub || '', maxW, 'ns');
  return { label, sub, lh: label.length * 13 + sub.length * 12 };
}
function normNode(a) {
  if (a == null) return null;
  if (Array.isArray(a)) { const [id, icon, label, sub, o] = a; return { id, icon, label, sub, o: o || {} }; }
  const { id, icon, label, sub, ...o } = a; return { id, icon, label, sub, o };
}
function nodesGrid(b, iw) {
  const list = b.nodes.map(normNode);
  const n = list.length;
  const cols = b.cols || Math.max(1, Math.min(n, Math.floor(iw / (b.minCell || 96))));
  const cellW = iw / cols;
  const rows = [];
  for (let i = 0; i < n; i += cols) rows.push(list.slice(i, i + cols));
  const heights = rows.map(r => {
    let lh = 0; for (const nd of r) if (nd) lh = Math.max(lh, nodeText(nd, cellW * (nd.o.span || 1)).lh + (nd.o.extraH || 0));
    return 30 + 22 + (lh ? lh + 7 : 4) + 10;
  });
  return { list, cols, cellW, rows, heights, h: heights.reduce((s, x) => s + x, 0) };
}

// ---- text blocks -------------------------------------------------------------------
function notesLayout(b, iw) {
  const out = []; let h = 0;
  const notes = b.notes.map(noteOf);
  notes.forEach((nt, i) => {
    const ls = wrap(nt.t, iw, nt.cls); const lh = NOTE_LH[nt.cls] || 15;
    if (i && (nt.cls === 'txb' || b.spaced)) h += 6;
    ls.forEach(l => { out.push({ t: l, cls: nt.cls, dy: h + 11 }); h += lh; });
  });
  return { lines: out, h: h + 2 };
}
function kvLayout(pairs, iw, kcls, vcls) {
  const kw = Math.min(iw * 0.42, Math.max(...pairs.map(p => textW(p[0], kcls))) + 14);
  const out = []; let h = 0;
  for (const [k, v] of pairs) {
    const ls = wrap(v, iw - kw, vcls);
    out.push({ t: k, cls: kcls, dx: 0, dy: h + 11 });
    ls.forEach((l, i) => out.push({ t: l, cls: vcls, dx: kw, dy: h + 11 + i * 15 }));
    h += Math.max(1, ls.length) * 15 + 7;
  }
  return { lines: out, h };
}
function pillsLayout(rows, iw) {
  const pw = Math.max(...rows.map(r => 14 + String(r[0]).length * 5.7));
  const out = []; let h = 0;
  for (const [t, cls, cap] of rows) {
    const ls = wrap(cap || '', iw - pw - 12, 'tx');
    const rh = Math.max(24, ls.length * 15 + 8);
    out.push({ pill: [0, h + 12, t, cls] });
    ls.forEach((l, i) => out.push({ t: l, cls: 'tx', dx: pw + 12, dy: h + 16 + i * 15 - (ls.length - 1) * 7.5 }));
    h += rh + 4;
  }
  return { lines: out, h };
}

// ---- measure ----------------------------------------------------------------------
function rowWidths(children, w, gap) {
  const n = children.length, avail = w - gap * (n - 1);
  const fixed = children.reduce((s, c) => s + (c.w || 0), 0);
  const spans = children.reduce((s, c) => s + (c.w ? 0 : (c.span ?? 1)), 0);
  return children.map(c => (c.w ? c.w : (avail - fixed) * (c.span ?? 1) / (spans || 1)));
}
function blockH(b, iw) {
  if (b.nodes) return nodesGrid(b, iw).h;
  if (b.notes) return notesLayout(b, iw).h;
  if (b.kv) return kvLayout(b.kv, iw, 'txb', 'tx').h;
  if (b.mono) return kvLayout(b.mono, iw, 'mono', 'txs').h;
  if (b.pills) return pillsLayout(b.pills, iw).h;
  if (b.gap != null) return b.gap;
  if (b.row) { const ws = rowWidths(b.row, iw, b.gapX ?? GAP); return Math.max(...b.row.map((c, i) => measure(c, ws[i]))); }
  throw new Error('unknown block: ' + JSON.stringify(Object.keys(b)));
}
function measure(p, w) {
  const iw = w - 2 * padOf(p);
  const its = itemsOf(p);
  let h = headOf(p);
  its.forEach((b, i) => { h += (i ? (b.row ? GAP : BLOCK_GAP) : 0) + blockH(b, iw); });
  h += isPlain(p) ? 0 : PAD;
  return Math.max(h, p.minH || 0);
}

// ---- place ------------------------------------------------------------------------
function place(p, x, y, w, h, R) {
  if (!isPlain(p) || p.label) R.groups.push([p.kind || 'plain', x, y, w, h, p.label || '', p.icon || '', p.sub || '', p.id || p.label || '']);
  if (p.id) { if (R.panels[p.id]) throw new Error(R.id + ': duplicate panel id ' + p.id); R.panels[p.id] = { x, y, w, h }; }
  const prevCur = R.cur; if (!isPlain(p)) R.cur = { x, y, w, h };
  const pad = padOf(p), iw = w - 2 * pad, x0 = x + pad;
  let cy = y + headOf(p);
  const its = itemsOf(p);
  // extra height (from stretching) goes to the last row block, or stays at the bottom
  const natural = measure({ ...p, minH: 0 }, w);
  let spare = h - natural;
  its.forEach((b, i) => {
    cy += i ? (b.row ? GAP : BLOCK_GAP) : 0;
    let bh = blockH(b, iw);
    const growAt = its.findIndex(x => x.row && x.row.some(c => c.grow));
    const target = growAt >= 0 ? growAt : its.reduce((k, x, j) => (x.row ? j : k), -1);
    if (b.row && spare > 0 && i === target && p.stretch !== false) { bh += spare; spare = 0; }
    if (b.nodes) placeNodes(b, x0, cy, iw, R);
    else if (b.notes) { const L = notesLayout(b, iw); for (const l of L.lines) R.texts.push([b.align === 'middle' ? x0 + iw / 2 : x0, cy + l.dy, l.t, { cls: l.cls, a: b.align || 'start' }]); }
    else if (b.kv || b.mono) { const L = b.kv ? kvLayout(b.kv, iw, 'txb', 'tx') : kvLayout(b.mono, iw, 'mono', 'txs'); for (const l of L.lines) R.texts.push([x0 + l.dx, cy + l.dy, l.t, { cls: l.cls }]); }
    else if (b.pills) { const L = pillsLayout(b.pills, iw); for (const l of L.lines) { if (l.pill) R.pills.push([x0 + l.pill[0], cy + l.pill[1], l.pill[2], l.pill[3]]); else R.texts.push([x0 + l.dx, cy + l.dy, l.t, { cls: l.cls }]); } }
    else if (b.row) {
      const gap = b.gapX ?? GAP, ws = rowWidths(b.row, iw, gap);
      let cx = x0;
      b.row.forEach((c, j) => { const ch = c.fit ? measure(c, ws[j]) : bh; place(c, cx, cy, ws[j], ch, R); cx += ws[j] + gap; });
    }
    cy += bh;
  });
  R.cur = prevCur;
}
function placeNodes(b, x0, y0, iw, R) {
  const G = nodesGrid(b, iw);
  let ry = y0;
  G.rows.forEach((r, ri) => {
    const filled = r.length;
    const shift = (b.align !== 'grid' && filled < G.cols && ri === G.rows.length - 1 && G.rows.length > 1) ? (G.cols - filled) * G.cellW / 2 : 0;
    const shiftOne = (b.align !== 'grid' && G.rows.length === 1 && filled < G.cols) ? (G.cols - filled) * G.cellW / 2 : 0;
    r.forEach((nd, ci) => {
      if (!nd) return;
      const span = nd.o.span || 1;
      const cx = x0 + shift + shiftOne + G.cellW * (ci + span / 2);
      const t = nodeText(nd, G.cellW * span);
      const { span: _s, extraH: _e, mark, step, nudge, ...o } = nd.o;
      if (o.dash && !o.bw) o.bw = Math.round(Math.min(G.cellW * span - 6, Math.max(92, ...t.label.map(l => textW(l, 'nl')), ...t.sub.map(l => textW(l, 'ns'))) + 18));
      const nx = Math.round(cx + (nudge ? nudge[0] : 0)), ny = Math.round(ry + 30 + (nudge ? nudge[1] : 0));
      if (R.nodeIds.has(nd.id)) throw new Error(R.id + ': duplicate node ' + nd.id);
      R.nodeIds.add(nd.id);
      R.nodes.push([nd.id, nx, ny, nd.icon || 'box', t.label.join('\n'), t.sub.join('\n'), o]);
      R.pos[nd.id] = [nx, ny];
      R.home[nd.id] = R.cur;
      if (mark) R.marks.push([nd.id, mark, 'w']);
      if (step != null) R.marks.push([nd.id, step, '']);
    });
    ry += G.heights[ri];
  });
}

// ---- edges to panels ---------------------------------------------------------------
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function resolveEnd(ref, other, R) {
  if (Array.isArray(ref) || !String(ref).startsWith('@')) return null;
  const [id, side, frac] = String(ref).slice(1).split(':');
  const r = R.panels[id]; if (!r) throw new Error(R.id + ': unknown panel ' + id);
  return { r, side, frac: frac != null ? Number(frac) : null };
}
function pointOn(e, toward) {
  const { r, frac } = e; let side = e.side;
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
  if (!side) {
    if (toward[0] < r.x) side = 'l'; else if (toward[0] > r.x + r.w) side = 'r';
    else if (toward[1] < r.y) side = 't'; else side = 'b';
  }
  const fx = frac != null ? r.x + r.w * frac : clamp(toward[0], r.x + 12, r.x + r.w - 12);
  const fy = frac != null ? r.y + r.h * frac : clamp(toward[1], r.y + 12, r.y + r.h - 12);
  if (side === 'l') return [r.x, Math.round(fy)];
  if (side === 'r') return [r.x + r.w, Math.round(fy)];
  if (side === 't') return [Math.round(fx), r.y];
  return [Math.round(fx), r.y + r.h];
  void cx; void cy;
}
function centreOf(ref, R) {
  if (Array.isArray(ref)) return ref;
  const s = String(ref);
  if (s.startsWith('@')) { const r = R.panels[s.slice(1).split(':')[0]]; if (!r) throw new Error(R.id + ': unknown panel ' + s); return [r.x + r.w / 2, r.y + r.h / 2]; }
  const p = R.pos[s.split(':')[0]]; if (!p) throw new Error(R.id + ': unknown node ' + s); return p;
}
function panelToPanel(A, B) {
  const a = A.r, b = B.r;
  const ox0 = Math.max(a.x, b.x), ox1 = Math.min(a.x + a.w, b.x + b.w);
  const oy0 = Math.max(a.y, b.y), oy1 = Math.min(a.y + a.h, b.y + b.h);
  if (ox1 - ox0 > 10 && (b.y + b.h <= a.y || a.y + a.h <= b.y)) {
    const x = Math.round(A.frac != null ? a.x + a.w * A.frac : (ox0 + ox1) / 2);
    return b.y + b.h <= a.y ? [[x, a.y], [x, b.y + b.h]] : [[x, a.y + a.h], [x, b.y]];
  }
  if (oy1 - oy0 > 10) {
    const y = Math.round(A.frac != null ? a.y + a.h * A.frac : (oy0 + oy1) / 2);
    return b.x + b.w <= a.x ? [[a.x, y], [b.x + b.w, y]] : [[a.x + a.w, y], [b.x, y]];
  }
  return null;
}
// "@panel:r+7" -> the x of that panel's right edge plus 7 (sides l, r, t, b; for mx use l/r, for my use t/b)
function panelCoord(str, R) {
  const m = /^@([^:]+):([lrtb])([+-]\d+(?:\.\d+)?)?$/.exec(str);
  if (!m) throw new Error(R.id + ': bad panel coordinate ' + str);
  const r = R.panels[m[1]]; if (!r) throw new Error(R.id + ': unknown panel ' + m[1]);
  const base = { l: r.x, r: r.x + r.w, t: r.y, b: r.y + r.h }[m[2]];
  return base + Number(m[3] || 0);
}
function resolveEdges(edges, R) {
  return (edges || []).map(e => {
    let [a, b, o = {}] = e; o = { ...o };
    const A = resolveEnd(a, null, R), B = resolveEnd(b, null, R);
    if (A && B) { const pp = panelToPanel(A, B); if (pp) return [pp[0], pp[1], o]; }
    const ca = centreOf(a, R), cb = centreOf(b, R);
    const pa = A ? pointOn(A, o.via?.[0] || cb) : a;
    const pb = B ? pointOn(B, o.via?.[o.via.length - 1] || ca) : b;
    for (const k of ['mx', 'my']) if (typeof o[k] === 'string') o[k] = panelCoord(o[k], R);
    if (o.via) o.via = o.via.map(v => v.map(c => (typeof c === 'string' ? panelCoord(c, R) : c)));
    // elbow just outside the target panel, so the bend never runs through the panel it comes from
    if (B && !A && !o.via && o.mx == null && o.my == null) {
      if (pb[0] === B.r.x) o.mx = B.r.x - 7; else if (pb[0] === B.r.x + B.r.w) o.mx = B.r.x + B.r.w + 7;
      else if (pb[1] === B.r.y) o.my = B.r.y - 7; else o.my = B.r.y + B.r.h + 7;
    }
    if (!A && !B && !o.via && o.mx == null && o.my == null && typeof a === 'string' && typeof b === 'string') {
      const ia = a.split(':')[0], ib = b.split(':')[0], hb = R.home[ib], ha = R.home[ia];
      const sideA = a.split(':')[1], sideB = b.split(':')[1];
      const horiz = (!sideA || 'lr'.includes(sideA)) && (!sideB || 'lr'.includes(sideB)) && Math.abs(cb[0] - ca[0]) >= Math.abs(cb[1] - ca[1]);
      if (horiz && hb && hb !== ha && ca[1] !== cb[1]) {
        const mx = ca[0] < hb.x ? hb.x - 7 : (ca[0] > hb.x + hb.w ? hb.x + hb.w + 7 : null);
        if (mx != null && (mx - ca[0]) * (mx - cb[0]) < 0) o.mx = mx;
      }
    }
    return [pa, pb, o];
  });
}

// ---- entry point -------------------------------------------------------------------
export function layoutBoard(spec) {
  const W = spec.w || 1280;
  const root = { kind: 'plain', items: spec.items || (spec.rows || []).map(r => (Array.isArray(r) ? { row: r } : r)) };
  const R = { id: spec.id, groups: [], nodes: [], texts: [], pills: [], badges: [], marks: [], home: {}, cur: null, panels: {}, pos: {}, nodeIds: new Set() };
  const h = measure(root, W - 2 * MARGIN);
  place(root, MARGIN, MARGIN, W - 2 * MARGIN, h, R);
  // alignY / alignX: put a node on the same line as another node (to get straight arrows across panels)
  for (const n of R.nodes) {
    const o = n[6];
    for (const [k, i] of [['alignY', 2], ['alignX', 1]]) if (o[k]) {
      const t = R.pos[o[k]]; if (!t) throw new Error(R.id + ': ' + k + ' to unknown node ' + o[k]);
      n[i] = t[i - 1];
      R.pos[n[0]] = [n[1], n[2]];
      delete o[k];
    }
  }
  // columns: vertical frames drawn across bands, around the nodes of one column (e.g. one physical host)
  const cols = spec.columns || [];
  const cx = cols.map(c => { const ps = c.nodes.map(id => { const p = R.pos[id]; if (!p) throw new Error(R.id + ': column ' + c.label + ' has unknown node ' + id); return p; }); return ps.reduce((s, p) => s + p[0], 0) / ps.length; });
  const gapW = cx.length > 1 ? Math.min(...cx.slice(1).map((x, i) => Math.abs(x - cx[i]))) - 12 : 176;
  cols.forEach((c, i) => {
    const ys = c.nodes.map(id => R.pos[id][1]);
    const P = id => { const r = R.panels[id]; if (!r) throw new Error(R.id + ': column ' + c.label + ' refers to unknown panel ' + id); return r; };
    const top = c.top ? P(c.top).y - (c.above ?? 34) : Math.min(...ys) - 60;
    const bot = c.bottom ? P(c.bottom).y + P(c.bottom).h + (c.below ?? 8) : Math.max(...ys) + 80;
    const w = c.w || gapW;
    R.groups.push([c.kind || 'hostline', Math.round(cx[i] - w / 2), Math.round(top), Math.round(w), Math.round(bot - top), c.label || '', c.icon || '', c.sub || '', c.id || c.label || 'column']);
  });
  // red letters (weak points) and cyan numbers (steps) sit on the top-left corner of their node
  for (const [id, t, c] of R.marks) { const p = R.pos[id]; let k = 0; while (R.badges.some(b => b[0] === p[0] - 24 - k * 20 && b[1] === p[1] - 22)) k++; R.badges.push([p[0] - 24 - k * 20, p[1] - 22, t, c]); }
  const raw = {
    id: spec.id, aria: spec.aria, w: W, h: Math.ceil(h + 2 * MARGIN),
    groups: [...R.groups, ...(spec.groups || [])],
    nodes: [...R.nodes, ...(spec.nodes || [])],
    edges: resolveEdges(spec.edges, R),
    texts: [...R.texts, ...(spec.texts || [])],
    pills: [...R.pills, ...(spec.pills || [])],
    badges: [...R.badges, ...(spec.badges || [])]
  };
  if (spec.h && spec.h > raw.h) raw.h = spec.h;
  return raw;
}

export const isBoard = s => !!(s.rows || s.items);
