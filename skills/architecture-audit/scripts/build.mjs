// Builds the audit deliverable from a project folder.
//   node build.mjs <project-dir> [--only <diagram-id,...>] [--quiet]
// The project folder holds:
//   audit.mjs or audit.json   the document: header, parts, sections, blocks, and `target` (scenario parameters)
//   diagrams/*.mjs|*.json     optional: as-is diagrams and overrides (same id as a template diagram replaces it)
//   icons/*.svg               optional: client-specific icons, used before the bundled ones
// It writes to <project-dir>/out/:
//   dossier/        the deliverable, as in the latest reference audit: one self-contained page per part, in its own
//                   folder (As-is/As-is.html, Scenario 1 - Full on-prem/..., Scenario 2 - Hybrid/..., Scenario 3 -
//                   Full cloud/...), the synthesis at the root (Synthesis.html, Synthese.html in French), and
//                   index.html, a copy of the synthesis, so the folder can be published as it is
//   <file>.html     every part in one document (doc.file, default "architecture-audit.html"), to print or send
//   diagrams.html   every diagram on one page with its id, for visual QA
//   qa.txt          every finding of the checks below (diagram geometry, document structure, prose habits)
import fs from 'node:fs';
import path from 'node:path';
import { render, sprite, missing, used } from './lib.mjs';
import { layoutBoard, isBoard } from './layout.mjs';
import { check } from './check.mjs';
import { proseCheck } from './prose.mjs';
import { page, pagePart, pagePath, figuresOf, STYLE } from './page.mjs';
import { loadProject } from './project.mjs';

const args = process.argv.slice(2);
const dir = path.resolve(args.find(a => !a.startsWith('--')) || '.');
const only = (() => { const i = args.indexOf('--only'); return i >= 0 ? args[i + 1].split(',') : null; })();
const quiet = args.includes('--quiet');

// 1. diagrams: templates first, then the project's own (which win on the same id)
let DOC, specs;
try { ({ DOC, specs } = await loadProject(dir)); } catch (e) { console.error(e.message); process.exit(1); }

const svgs = {}, raws = {}, findings = [];
for (const [id, s] of specs) {
  if (only && !only.includes(id)) continue;
  let raw;
  try { raw = isBoard(s) ? layoutBoard(s) : s; } catch (e) { findings.push(`[${id}] LAYOUT ERROR: ${e.message}`); continue; }
  try {
    const r = render(raw);
    svgs[id] = r.svg; raws[id] = raw;
    for (const f of check(r.geo)) findings.push(`[${id}] ${f}`);
  } catch (e) { findings.push(`[${id}] RENDER ERROR: ${e.message}`); }
}
const sp = sprite();
const out = path.join(dir, 'out');
fs.mkdirSync(out, { recursive: true });

// 2. diagrams-only page, for visual QA
const dpage = `<!doctype html><html><head><meta charset="utf-8"><title>Diagrams</title><style>${STYLE} body{padding:16px} h2{font:600 15px var(--f-text);margin:28px 0 8px}</style></head><body>${sp}${Object.entries(svgs).map(([id, s]) => `<h2 id="${id}">${id}</h2><figure><div class="fig-scroll">${s}</div></figure>`).join('')}</body></html>`;
fs.writeFileSync(path.join(out, 'diagrams.html'), dpage);

// 3. the document
if (!only) {
  const placed = new Set();
  for (const p of DOC.parts || []) for (const u of p.subs || []) for (const b of u.blocks || []) if (b.t === 'fig') {
    placed.add(b.id);
    if (!svgs[b.id]) findings.push(`[doc] section "${p.short} / ${u.title}" shows diagram "${b.id}", which does not exist`);
  }
  for (const id of Object.keys(svgs)) if (!placed.has(id)) findings.push(`[doc] diagram "${id}" is not placed in any section`);
  const ids = (DOC.parts || []).map(p => p.id);
  const want = ['s0', 's1', 's2', 's3', 'synthesis'].filter(id => !ids.includes(id));
  if (want.length) findings.push(`[doc] the dossier always has the as-is, the three scenarios and the synthesis; missing part ids: ${want.join(', ')}`);
  for (const p of DOC.parts || []) {
    if (/^s[123]$/.test(p.id) && (p.subs || []).length !== 9) findings.push(`[doc] scenario ${p.id} has ${(p.subs || []).length} sections; the standard is 9`);
    if (!p.subs?.length) findings.push(`[doc] part ${p.id} has no section`);
  }
  if (DOC.legend || DOC.read) findings.push('[doc] `legend` and `read` are no longer shown: remove them from audit.mjs');
  const text = JSON.stringify(DOC);
  for (const w of ['TODO', 'TBD', 'lorem', 'XXX']) if (text.includes(w)) findings.push(`[doc] the text still contains "${w}"`);
  findings.push(...proseCheck(DOC));
  const safe = id => svgs[id] || `<p style="padding:20px;color:#a4262c">Missing diagram ${id}</p>`;
  // 3a. the dossier: one page per part, each with the icons of its own diagrams only
  try {
    const dossier = path.join(out, 'dossier');
    fs.rmSync(dossier, { recursive: true, force: true });
    const href = (from, to) => path.posix.relative(path.posix.dirname(from), to).split('/').map(encodeURIComponent).join('/');
    const pages = [];
    for (const p of DOC.parts || []) {
      const file = pagePath(DOC, p);
      used.clear();
      const own = {};
      for (const id of figuresOf(p)) own[id] = raws[id] ? render(raws[id]).svg : safe(id);
      const links = DOC.parts.map(q => ({ id: q.id, short: q.short || q.title, href: href(file, pagePath(DOC, q)) }));
      const html = pagePart(DOC, p, links, own, sprite());
      const abs = path.join(dossier, ...file.split('/'));
      fs.mkdirSync(path.dirname(abs), { recursive: true });
      fs.writeFileSync(abs, html);
      if (p.id === 'synthesis' && !file.includes('/')) fs.writeFileSync(path.join(dossier, 'index.html'), html);
      pages.push(`${file} (${Math.round(Buffer.byteLength(html) / 1024)} KB)`);
    }
    if (!quiet) console.log(['dossier: ' + dossier, ...pages].join('\n  '));
  } catch (e) { findings.push(`[doc] PAGE ERROR: ${e.message}`); }
  // 3b. every part in one document
  try {
    used.clear();
    for (const id of placed) if (raws[id]) render(raws[id]);
    const html = page(DOC, Object.fromEntries([...placed].map(id => [id, safe(id)])), sprite());
    const file = DOC.file || 'architecture-audit.html';
    fs.writeFileSync(path.join(out, file), html);
    if (!quiet) console.log('one-file version: ' + path.join(out, file) + ' (' + Math.round(Buffer.byteLength(html) / 1024) + ' KB)');
  } catch (e) { findings.push(`[doc] PAGE ERROR: ${e.message}`); }
}
if (missing.size) findings.push(`[icons] unknown icon keys (drawn as a box): ${[...missing].join(', ')}`);
fs.writeFileSync(path.join(out, 'qa.txt'), findings.join('\n') + '\n');
console.log(`diagrams: ${Object.keys(svgs).length} | icons used: ${used.size} | findings: ${findings.length}`);
console.log('diagram sheet: ' + path.join(out, 'diagrams.html'));
if (findings.length && !quiet) console.log(findings.slice(0, 60).join('\n') + (findings.length > 60 ? `\n... ${findings.length - 60} more in out/qa.txt` : ''));
