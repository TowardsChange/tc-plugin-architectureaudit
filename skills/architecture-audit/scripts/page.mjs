// Page assembly in the TowardsChange design system, as in the latest reference deliverable: Montserrat only, navy
// #16193C for titles, cyan #19C4F0 as the brand colour, blue #5482FC second, green #13E9AB for the logo only. White cards
// with a thin border, never a coloured stripe, never a gradient. Light and dark themes, readable on a phone, printable.
// The deliverable is a dossier of one page per part (as-is, scenario 1, scenario 2, scenario 3, synthesis), each page
// self-contained (styles, icons and diagrams inlined): pagePart() writes one. Every page carries the same navy masthead
// ("CLIENT x TowardsChange" brand row, the h1 and the lede) and the same sticky menu of the pages with the monogram,
// then its one part, headed by its h2 and thesis, its table of contents, and its sections. page() writes the same parts
// as one combined document (handy to print or to send as one file).
// No capitalised label above any title, no legend and no reading note: the old `eyebrow`, `kicker`, `legend` and
// `read` fields are ignored. Numbering: parts are not numbered (the menu names them); each part numbers its sections
// 1 to N, and the sub-headings of section N ({ t: 'h' } blocks) are numbered N.1, N.2...
// Brand images come from ../assets/brand/ as data URIs; without them the page still renders (plain navy, wordmark only).
// Diagram sheets stay white in both themes: vendor icons are drawn for a light background.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BRAND = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'brand');
const dataUri = (file, type) => { const f = path.join(BRAND, file); return fs.existsSync(f) ? `data:${type};base64,${fs.readFileSync(f).toString('base64')}` : null; };
// The TowardsChange monogram (blue bar, cyan C, green dot) and the navy background with faint network lines.
const LOGO = dataUri('towardschange-logo.png', 'image/png');
const MAST = dataUri('bg-section-navy.jpg', 'image/jpeg');

export const STYLE = `
:root{
  --navy:#16193C; --cyan:#19C4F0; --blue:#5482FC; --green:#13E9AB;
  --bg:#FFFFFF; --surface:#FFFFFF; --sunk:#F2F4F8; --alt:#F4F5F8;
  --ink:#16193C; --ink-2:#5B6070; --muted:#767171;
  --line:#E1E4EC; --line-strong:#CBCFD8;
  --cyan-ink:#0B6C8A; --cyan-line:#9FE3F7; --cyan-tint:#E8F8FD;
  --success:#0E8F69; --danger:#B42318; --danger-tint:#FEF3F2;
  --th-bg:#16193C; --th-ink:#FFFFFF;
  --shadow:0 2px 6px rgba(22,25,60,.12);
  --sheet:#FFFFFF;
  --azure:var(--cyan-ink); --onprem:#92400E; --warn:var(--danger); --warn-soft:var(--danger-tint); --lab:var(--success);
  --f-text:"Montserrat","Segoe UI",Arial,sans-serif;
  --f-head:var(--f-text);
  --f-mono:ui-monospace,"Cascadia Mono",Consolas,monospace;
}
@media (prefers-color-scheme: dark){
  :root:not([data-theme="light"]){
    --bg:#16193C; --surface:#1D2149; --sunk:#252A56; --alt:#1A1E45;
    --ink:#FFFFFF; --ink-2:#B8BBD0; --muted:#9AA0BC;
    --line:#2F3564; --line-strong:#464D82;
    --cyan-ink:#19C4F0; --cyan-line:rgba(25,196,240,.45); --cyan-tint:rgba(25,196,240,.10);
    --success:#13E9AB; --danger:#F97066; --danger-tint:rgba(249,112,102,.12);
    --th-bg:#0F1230; --th-ink:#FFFFFF;
    --shadow:none; --onprem:#E2B455;
    color-scheme:dark;
  }
}
:root[data-theme="dark"]{
  --bg:#16193C; --surface:#1D2149; --sunk:#252A56; --alt:#1A1E45;
  --ink:#FFFFFF; --ink-2:#B8BBD0; --muted:#9AA0BC;
  --line:#2F3564; --line-strong:#464D82;
  --cyan-ink:#19C4F0; --cyan-line:rgba(25,196,240,.45); --cyan-tint:rgba(25,196,240,.10);
  --success:#13E9AB; --danger:#F97066; --danger-tint:rgba(249,112,102,.12);
  --th-bg:#0F1230; --th-ink:#FFFFFF;
  --shadow:none; --onprem:#E2B455;
  color-scheme:dark;
}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font-family:var(--f-text);font-size:14.5px;line-height:1.62;padding-bottom:72px}
.wrap{max-width:1320px;margin-inline:auto;padding-inline:max(16px,env(safe-area-inset-left,0px)) max(16px,env(safe-area-inset-right,0px))}
@media (min-width:900px){.wrap{padding-inline:36px}}
a{color:var(--cyan-ink)}
a:focus-visible{outline:2px solid var(--cyan);outline-offset:2px;border-radius:3px}
h1,h2,h3,h4{font-family:var(--f-text);font-weight:700;line-height:1.2;text-wrap:balance;margin:0;color:var(--ink)}
h1{font-size:36px;letter-spacing:-.01em}
h2{font-size:30px;letter-spacing:-.005em}
h3{font-size:21px}
h4{font-size:11.5px;letter-spacing:.12em;text-transform:uppercase}
p{margin:0}
em.hl{font-style:normal;color:var(--cyan)}

/* Masthead: the navy ground of the design system, with its network lines, and the TowardsChange logo. */
header.mast{background:var(--navy) var(--mast-img,none) right bottom / cover no-repeat;color:#FFFFFF;border-bottom:1px solid var(--line)}
header.mast .wrap{padding-block:26px 40px;display:flex;flex-direction:column;gap:16px}
.brand{display:flex;align-items:center;gap:12px;margin-bottom:22px;flex-wrap:wrap}
.tc-logo{display:inline-block;flex:none;aspect-ratio:167/170;background:var(--logo) center/contain no-repeat}
.brand .tc-logo{height:36px}
.brand .wm{font-weight:700;font-size:19px;letter-spacing:-.01em;color:#FFFFFF}
.brand .x{color:#9AA0BC;font-weight:400}
.brand .client{font-weight:700;font-size:19px;color:#FFFFFF}
header.mast h1{color:#FFFFFF;max-width:24ch}
header.mast .lede{font-size:16.5px;color:#B8BBD0;max-width:74ch}
.read{border:1px solid var(--cyan-line);border-radius:6px;background:var(--cyan-tint);padding:15px 19px;font-size:14px;color:var(--ink-2);max-width:98ch;display:flex;flex-direction:column;gap:7px}

/* Menu of the parts, sticky while reading, with the monogram. The part in view is highlighted. */
nav.jump{position:sticky;top:0;z-index:9;background:var(--bg);border-block:1px solid var(--line);box-shadow:var(--shadow)}
nav.jump .wrap{display:flex;align-items:center;gap:4px;overflow-x:auto;white-space:nowrap;padding-block:8px}
nav.jump .tc-logo{height:22px;margin-right:10px}
nav.jump a{font-size:13.5px;font-weight:600;color:var(--ink-2);text-decoration:none;padding:5px 12px;border-radius:3px;border:1px solid transparent}
nav.jump a:hover{background:var(--sunk);color:var(--ink)}
nav.jump a[aria-current]{background:var(--cyan-tint);border-color:var(--cyan-line);color:var(--ink);font-weight:700}

/* One part of the document: its head, its table of contents, its sections numbered 1 to N. */
section{padding-block:44px 0;display:flex;flex-direction:column;gap:30px;scroll-margin-top:60px}
section+section{margin-top:56px;border-top:1px solid var(--line-strong)}
nav.jump span.pending{font-size:13.5px;color:var(--muted);padding:5px 12px}
.opt-head{display:flex;flex-direction:column;gap:8px;min-width:0}
.thesis{font-size:16px;color:var(--ink-2);max-width:80ch}
.toc{display:flex;flex-wrap:wrap;gap:6px}
.toc a{display:inline-flex;align-items:center;gap:7px;font-size:12.5px;font-weight:600;color:var(--ink);text-decoration:none;border:1px solid var(--line);border-radius:3px;padding:4px 10px 4px 5px;background:var(--sunk)}
.toc a .n{display:inline-grid;place-items:center;min-width:19px;height:19px;padding-inline:4px;border-radius:3px;background:var(--cyan);color:var(--navy);font-size:11px;font-weight:700}
.toc a:hover{border-color:var(--cyan);background:var(--cyan-tint)}
.sub{display:flex;flex-direction:column;gap:15px;padding-top:30px;border-top:1px solid var(--line);scroll-margin-top:60px;min-width:0}
.sub>h3{display:flex;align-items:center;gap:12px}
.sec-n{flex:none;display:inline-grid;place-items:center;min-width:32px;height:32px;padding-inline:6px;border-radius:3px;background:var(--cyan);color:var(--navy);font-size:16px;font-weight:700;line-height:1}
.sub>p.intro{color:var(--ink-2);max-width:84ch}
h4.subh{margin-top:12px;padding-top:18px;border-top:1px dashed var(--line);font-size:16px;letter-spacing:0;text-transform:none;display:flex;align-items:baseline;gap:10px;scroll-margin-top:60px}
h4.subh .subn{font-size:13.5px;font-weight:700;color:var(--cyan-ink);font-variant-numeric:tabular-nums}

figure{margin:0;border:1px solid var(--line);border-radius:6px;background:var(--sheet);overflow:hidden;box-shadow:var(--shadow)}
.fig-scroll{overflow-x:auto;padding:10px;background:var(--sheet)}
figcaption{padding:10px 16px 12px;font-size:13px;font-style:italic;color:var(--ink-2);border-top:1px solid var(--line);background:var(--surface)}

ul.flow{margin:0;padding-left:0;list-style:none;font-size:14.5px;color:var(--ink-2);display:flex;flex-direction:column;gap:8px;max-width:98ch}
ul.flow li{position:relative;padding-left:18px}
ul.flow li::before{content:"";position:absolute;left:2px;top:9px;width:6px;height:6px;border-radius:50%;background:var(--blue)}
.flow b,td b,.card b,.story b,.read b,ol.steps b{color:var(--ink);font-weight:700}
ol.steps{margin:0;padding-left:0;list-style:none;font-size:14.5px;color:var(--ink-2);display:flex;flex-direction:column;gap:8px;max-width:98ch;counter-reset:s}
ol.steps li{position:relative;padding-left:32px;counter-increment:s}
ol.steps li::before{content:counter(s);position:absolute;left:0;top:2px;width:20px;height:20px;border-radius:50%;background:var(--cyan);color:var(--navy);font-size:11px;font-weight:700;display:grid;place-items:center;font-family:var(--f-text)}
ol.steps.warn li::before{content:counter(s,upper-alpha);background:#B42318;color:#FFFFFF}
.stp{display:inline-grid;place-items:center;width:19px;height:19px;border-radius:50%;background:var(--cyan);color:var(--navy);font-size:10.5px;font-weight:700}
.stp.w{background:#B42318;color:#FFFFFF}

.tbl{overflow-x:auto;border:1px solid var(--line);border-radius:6px;background:var(--surface);box-shadow:var(--shadow)}
table{border-collapse:collapse;width:100%;font-size:13.5px;min-width:640px}
th,td{text-align:left;vertical-align:top;padding:10px 13px;border-bottom:1px solid var(--line);color:var(--ink-2)}
th{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--th-ink);font-weight:700;background:var(--th-bg);white-space:nowrap;border-bottom:0}
tbody tr:nth-child(even) td{background:var(--alt)}
tr:last-child td{border-bottom:0}
td:first-child{color:var(--ink);font-weight:700}
table.cost td:nth-child(2),table.cost td:nth-child(3){white-space:nowrap;color:var(--ink)}
table.vm td:nth-child(2){white-space:nowrap;color:var(--ink)}
table.cmp{min-width:760px}
table.cmp td:first-child{width:18%}
tbody tr.total td{background:var(--cyan-tint);color:var(--ink);font-weight:700;border-top:1px solid var(--cyan-line)}
.small{font-size:12.5px;color:var(--muted);max-width:112ch;line-height:1.6}
code{font-family:var(--f-mono);font-size:.88em;background:var(--sunk);border:1px solid var(--line);padding:0 5px;border-radius:3px;color:var(--ink);white-space:nowrap}

.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px}
.card{border:1px solid var(--line);border-radius:6px;background:var(--surface);box-shadow:var(--shadow);padding:15px 16px;display:flex;flex-direction:column;gap:6px;font-size:13.5px;color:var(--ink-2);min-width:0}
.card b{font-size:14.5px}
.story{border:1px solid var(--line);border-radius:6px;background:var(--surface);box-shadow:var(--shadow);padding:22px 26px;display:flex;flex-direction:column;gap:12px}
.story p{max-width:80ch;font-size:15.5px;color:var(--ink-2)}
.two{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:14px;align-items:start}
.pc{border:1px solid var(--line);border-radius:6px;background:var(--surface);box-shadow:var(--shadow);padding:18px 20px;display:flex;flex-direction:column;gap:12px;min-width:0}
.pc>h4{display:flex;align-items:center;gap:9px}
.pc.pro>h4::before,.pc.con>h4::before{content:"";width:9px;height:9px;border-radius:50%;flex:none}
.pc.pro>h4::before{background:var(--success)} .pc.con>h4::before{background:var(--danger)}
.pc.pro ul.flow li::before{background:var(--success)} .pc.con ul.flow li::before{background:var(--danger)}
.foot{margin-top:48px;padding-top:20px;border-top:1px solid var(--line);display:flex;gap:14px;align-items:flex-start;font-size:12px;color:var(--muted)}
.foot .tc-logo{height:27px}
.foot p{max-width:100ch}
.foot b{color:var(--ink)}
@media (max-width:560px){h1{font-size:28px} h2{font-size:24px} h3{font-size:18px} .sec-n{min-width:28px;height:28px;font-size:14px} .story{padding:18px 16px} header.mast .wrap{padding-block:20px 30px} .brand{margin-bottom:12px}}
@media print{
  nav.jump,nav.toc{display:none}
  header.mast,.tc-logo,.sec-n,.toc a .n,th,tr.total td,ol.steps li::before{-webkit-print-color-adjust:exact;print-color-adjust:exact}
  figure,.card,.pc,tr{break-inside:avoid}
  section+section{break-before:page}
}

svg.dg{display:block;width:100%;min-width:1040px;height:auto;font-family:"Segoe UI",system-ui,-apple-system,"Helvetica Neue",Arial,sans-serif}
.dg .grp{stroke-width:1.2}
.dg .g-azure{fill:#f3f8fe;stroke:#0f6cbd}
.dg .g-sub{fill:#f7fbff;stroke:#5b9bd5}
.dg .g-vnet{fill:#ffffff;stroke:#0f6cbd;stroke-dasharray:6 4}
.dg .g-subnet{fill:#f6f9fd;stroke:#7fa6cc;stroke-dasharray:3 3}
.dg .g-k8s{fill:#ffffff;stroke:#326ce5}
.dg .g-onprem{fill:#fbf7ee;stroke:#9a6b12}
.dg .g-zone{fill:#fffdf7;stroke:#b8944a;stroke-dasharray:5 4}
.dg .g-host{fill:#ffffff;stroke:#9a6b12}
.dg .g-hostline{fill:none;stroke:#9a6b12;stroke-width:1.4}
.dg .g-k8sdev{fill:#ffffff;stroke:#326ce5;stroke-dasharray:7 4}
.dg .g-band{fill:#eef4fd;stroke:#326ce5}
.dg .g-banddev{fill:#f4f8fe;stroke:#326ce5;stroke-dasharray:7 4}
.dg .g-bandvm{fill:#fdf9f0;stroke:#b8944a;stroke-dasharray:5 4}
.dg .g-ext{fill:#f5f6f8;stroke:#8a94a3;stroke-dasharray:5 4}
.dg .g-lane{fill:#f4f6f9;stroke:#d5dbe3}
.dg .g-box{fill:#ffffff;stroke:#b4bdca}
.dg .g-lab{fill:#eef7f1;stroke:#1d7a4c}
.dg .g-snow{fill:#f0f9fd;stroke:#29a4d6}
.dg .g-xonly{fill:#fff8f2;stroke:#c2632a;stroke-dasharray:5 4}
.dg .g-risk{fill:#fdf1f2;stroke:#c4314b;stroke-dasharray:5 4}
.dg .gl{font-size:11.5px;font-weight:600;fill:#1b2430}
.dg .gl-azure,.dg .gl-vnet,.dg .gl-subnet,.dg .gl-sub,.dg .gl-k8s,.dg .gl-k8sdev,.dg .gl-band,.dg .gl-banddev{fill:#0b5cad}
.dg .gl-onprem,.dg .gl-zone,.dg .gl-host,.dg .gl-hostline,.dg .gl-bandvm{fill:#7a5200}
.dg .gl-lab{fill:#14603a}
.dg .gl-snow{fill:#0b6f95}
.dg .gl-xonly{fill:#8f3f0f}
.dg .gl-risk{fill:#a4262c}
.dg .gs{font-weight:400;fill:#5b6673;font-size:10.5px}
.dg .nl{font-size:11.5px;font-weight:600;fill:#1b2430}
.dg .ns{font-size:10.5px;fill:#5b6673}
.dg .ln{fill:none;stroke:#4a5563;stroke-width:1.3}
.dg .dash{stroke-dasharray:5 4}
.dg .ah{fill:#4a5563}
.dg .el{font-size:10.5px;fill:#33404d;paint-order:stroke;stroke:#ffffff;stroke-width:3.5px;stroke-linejoin:round}
.dg .sb{fill:#19C4F0;stroke:#ffffff;stroke-width:1.5}
.dg .st{font-size:10px;font-weight:700;fill:#16193C}
.dg .sbw{fill:#B42318;stroke:#ffffff;stroke-width:1.5}
.dg .sbw + .st{fill:#ffffff}
.dg .nb{fill:none;stroke:#8a94a3;stroke-dasharray:4 3}
.dg .tx{font-size:11px;fill:#33404d}
.dg .txb{font-size:11.5px;font-weight:600;fill:#1b2430}
.dg .txs{font-size:10.5px;fill:#5b6673}
.dg .bd{fill:#1b2430}
.dg .bt{font-size:9.5px;font-weight:700;fill:#ffffff}
.dg .pl{fill:#eef1f5;stroke:#b4bdca}
.dg .plt{font-size:9.5px;font-weight:700;fill:#33404d}
.dg .pl-x{fill:#fdeee3;stroke:#c2632a} .dg .plt-x{fill:#8f3f0f}
.dg .pl-i{fill:#e3eefb;stroke:#0f6cbd} .dg .plt-i{fill:#0b4f96}
.dg .pl-g{fill:#e2f3e9;stroke:#1d7a4c} .dg .plt-g{fill:#14603a}
.dg .mono{font-size:10.5px;fill:#1b2430;font-family:"Cascadia Mono",Consolas,ui-monospace,monospace}
.dg .monos{font-size:10.5px;fill:#5b6673;font-family:"Cascadia Mono",Consolas,ui-monospace,monospace}
.dg .txw{font-size:11px;fill:#8f3f0f}
`
  + (LOGO ? `:root{--logo:url("${LOGO}")}\n` : '')
  + (MAST ? `header.mast{--mast-img:url("${MAST}")}\n` : '');

// French typography: non-breaking space before : ; ? ! and inside « ». Text only, never inside tags.
export function typo(html) {
  return String(html).split(/(<[^>]*>)/).map(part => part.startsWith('<') ? part
    : part.replace(/ ([:;?!])/g, '&nbsp;$1').replace(/« /g, '«&nbsp;').replace(/ »/g, '&nbsp;»')).join('');
}

const UI = {
  en: { parts: 'Pages of the dossier', all: 'Parts of the document', sections: 'Sections of the page' },
  fr: { parts: 'Pages du dossier', all: 'Parties du document', sections: 'Sections de la page' }
};

// Where each part is written in the dossier, relative to the dossier folder, as in the latest reference deliverable:
// one folder per deliverable holding its one page, and the synthesis at the root (the entry page).
export const PAGES = {
  en: { s0: 'As-is/As-is.html', s1: 'Scenario 1 - Full on-prem/Scenario 1 - Full on-prem.html', s2: 'Scenario 2 - Hybrid/Scenario 2 - Hybrid.html', s3: 'Scenario 3 - Full cloud/Scenario 3 - Full cloud.html', synthesis: 'Synthesis.html' },
  fr: { s0: 'As-is/As-is.html', s1: 'Scenario 1 - Full on-prem/Scenario 1 - Full on-prem.html', s2: 'Scenario 2 - Hybrid/Scenario 2 - Hybrid.html', s3: 'Scenario 3 - Full cloud/Scenario 3 - Full cloud.html', synthesis: 'Synthese.html' }
};
export const pagePath = (DOC, p) => (DOC.pages && DOC.pages[p.id]) || PAGES[DOC.lang === 'fr' ? 'fr' : 'en'][p.id] || `${p.id}/${p.id}.html`;

// One block of a section. n: the number of a sub-heading ({ t: 'h' }), given by section().
function block(b, svgs, T, n) {
  switch (b.t) {
    case 'p': return `<p class="intro">${T(b.html)}</p>`;
    case 'h': return `<h4 class="subh"${n ? ` id="${n.id}"` : ''}>${n ? `<span class="subn">${n.label}</span>` : ''}${T(b.html)}</h4>`;
    case 'read': return `<div class="read">${b.paras.map(p => `<p>${T(p)}</p>`).join('')}</div>`;
    case 'fig':
      if (!svgs[b.id]) throw new Error('missing diagram ' + b.id);
      return `<figure><div class="fig-scroll">${svgs[b.id]}</div>${b.cap ? `<figcaption>${T(b.cap)}</figcaption>` : ''}</figure>`;
    case 'list': return `<ul class="flow">${b.items.map(s => `<li>${T(s)}</li>`).join('')}</ul>`;
    case 'steps': return `<ol class="steps${b.warn ? ' warn' : ''}">${b.items.map(s => `<li>${T(s)}</li>`).join('')}</ol>`;
    case 'cards': return `<div class="cards">${b.items.map(c => `<div class="card"><b>${T(c[0])}</b><span>${T(c[1])}</span></div>`).join('')}</div>`;
    case 'table': return `<div class="tbl"><table${b.cls ? ` class="${b.cls}"` : ''}><thead><tr>${b.head.map(h => `<th>${T(h)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r => `<tr${r.total ? ' class="total"' : ''}>${(r.cells || r).map(c => `<td>${T(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    case 'small': return `<p class="small">${T(b.html)}</p>`;
    case 'story': return `<div class="story">${b.paras.map(p => `<p>${T(p)}</p>`).join('')}</div>`;
    case 'two': return `<div class="two">${b.cols.map(c => `<div class="pc${c.cls ? ' ' + c.cls : ''}"><h4>${T(c.h)}</h4><ul class="flow">${c.items.map(s => `<li>${T(s)}</li>`).join('')}</ul></div>`).join('')}</div>`;
    default: throw new Error('unknown block type ' + b.t);
  }
}

export const figuresOf = part => (part.subs || []).flatMap(u => u.blocks || []).filter(b => b.t === 'fig').map(b => b.id);

// One part: its head, its table of contents, sections 1 to N, sub-headings N.1, N.2...
// The old part fields `n`, `badge` and `kicker` are ignored: parts are not numbered and carry no label.
function section(s, svgs, T, ui) {
  const h = [];
  h.push(`<section id="${s.id}">`);
  h.push(`<div class="opt-head"><h2>${T(s.title)}</h2>${s.thesis ? `<p class="thesis">${T(s.thesis)}</p>` : ''}</div>`);
  h.push(`<nav class="toc" aria-label="${ui.sections}">${s.subs.map((u, i) => `<a href="#${s.id}-${i + 1}"><span class="n">${i + 1}</span>${u.short || u.title}</a>`).join('')}</nav>`);
  s.subs.forEach((u, i) => {
    let k = 0;
    const body = u.blocks.map(b => block(b, svgs, T, b.t === 'h' ? (k++, { id: `${s.id}-${i + 1}-${k}`, label: `${i + 1}.${k}` }) : null)).join('');
    h.push(`<div class="sub" id="${s.id}-${i + 1}"><h3><span class="sec-n">${i + 1}</span>${T(u.title)}</h3>${body}</div>`);
  });
  h.push('</section>');
  return h.join('\n');
}

const logo = (label) => (LOGO ? `<span class="tc-logo"${label ? ' role="img" aria-label="TowardsChange"' : ' aria-hidden="true"'}></span>` : '');
const lang = DOC => (DOC.lang === 'fr' ? 'fr' : 'en');
const typoOf = DOC => (lang(DOC) === 'fr' ? typo : (s => String(s)));

function headOf(DOC, title) {
  return ['<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
    `<title>${title}</title>`,
    '<meta name="claude:viewport-fit-sides" content="cover">',
    ...(LOGO ? [`<link rel="icon" href="${LOGO}">`] : []),
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,400;0,500;0,600;0,700;1,400&amp;display=swap">',
    `<style>${STYLE}</style>`].join('\n');
}
function mast(DOC, T) {
  const client = DOC.client || DOC.target?.client || '';
  return `<header class="mast"><div class="wrap">`
    + `<div class="brand">${logo(true)}${client ? `<span class="client">${client}</span><span class="x">x</span>` : ''}<span class="wm">TowardsChange</span></div>`
    + `<h1>${T(DOC.h1)}</h1>${DOC.lede ? `<p class="lede">${T(DOC.lede)}</p>` : ''}</div></header>`;
}
const foot = (DOC, T) => `<footer class="foot">${logo()}<p><b>TowardsChange</b> &middot; ${T(DOC.foot || '')}</p></footer>`;
const doc = (DOC, head, body) => `<!doctype html>\n<html lang="${lang(DOC)}">\n<head>\n${head}\n</head>\n<body>\n${body}\n</body>\n</html>\n`;
const SMOOTH = `document.querySelectorAll('nav.jump a[href^="#"], nav.toc a').forEach(function (a) {
  a.addEventListener('click', function (e) {
    var el = document.getElementById((a.getAttribute('href') || '').slice(1));
    if (!el) return;
    e.preventDefault();
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  });
});`;

// One self-contained page of the dossier, for one part.
//   part    the part shown
//   links   the menu: [{ id, short, href }], href relative to this page
//   sprite  the icon sprite of this page's diagrams only (empty when the page has no diagram)
export function pagePart(DOC, part, links, svgs, sprite) {
  const T = typoOf(DOC), ui = UI[lang(DOC)];
  const body = [];
  if (figuresOf(part).length && sprite) body.push(sprite);
  body.push(mast(DOC, T));
  body.push(`<nav class="jump" aria-label="${ui.parts}"><div class="wrap">${logo()}${links.map(l => (l.id === part.id ? `<a href="#${l.id}" aria-current="page">${l.short}</a>` : `<a href="${l.href}">${l.short}</a>`)).join('')}</div></nav>`);
  body.push('<div class="wrap">');
  body.push(section(part, svgs, T, ui));
  body.push(foot(DOC, T));
  body.push('</div>');
  body.push(`<script>\n${SMOOTH}\n</script>`);
  return doc(DOC, headOf(DOC, `${String(part.short || part.title).replace(/<[^>]*>/g, '')} &middot; ${DOC.title}`), body.join('\n'));
}

// Every part in one document, with a menu of anchors that follows the part in view. Same look as the dossier.
export function page(DOC, svgs, sprite) {
  const T = typoOf(DOC), ui = UI[lang(DOC)];
  const body = [];
  if (sprite) body.push(sprite);
  body.push(mast(DOC, T));
  body.push(`<nav class="jump" aria-label="${ui.all}"><div class="wrap">${logo()}${DOC.parts.map(s => `<a href="#${s.id}">${s.short || s.title}</a>`).join('')}</div></nav>`);
  body.push('<div class="wrap">');
  for (const s of DOC.parts) body.push(section(s, svgs, T, ui));
  body.push(foot(DOC, T));
  body.push('</div>');
  body.push(`<script>
${SMOOTH}
(function () {
  // Highlight the part in view in the sticky menu.
  var nav = document.querySelector('nav.jump');
  var links = [].slice.call(document.querySelectorAll('nav.jump a'));
  var parts = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  var ticking = false;
  function spy() {
    ticking = false;
    var y = (nav ? nav.getBoundingClientRect().bottom : 0) + 12, cur = -1;
    parts.forEach(function (p, i) { if (p && p.getBoundingClientRect().top <= y) cur = i; });
    links.forEach(function (a, i) { if (i === cur) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
    // On a phone the menu scrolls sideways: keep the current part visible in it.
    if (cur >= 0 && nav) { var w = nav.querySelector('.wrap'), r = links[cur].getBoundingClientRect(), wr = w.getBoundingClientRect(); if (r.left < wr.left || r.right > wr.right) w.scrollLeft += r.left - wr.left - 40; }
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(spy); } }, { passive: true });
  spy();
})();
</script>`);
  return doc(DOC, headOf(DOC, DOC.title), body.join('\n'));
}
