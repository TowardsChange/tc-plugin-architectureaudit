// SVG renderer for architecture diagrams, in the visual language of the reference deliverable.
// Input: a "raw" spec with absolute coordinates (groups, nodes, edges, badges, pills, texts).
// The board format (layout.mjs) is turned into a raw spec before it reaches render().
// render() also records the geometry of every text, icon and line so check.mjs can find overlaps.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ICONS = path.join(HERE, '..', 'assets', 'icons');
const AZ = path.join(ICONS, 'azure');
const LG = path.join(ICONS, 'logos');
let extraDirs = [];
export function addIconDir(dir) { if (dir && fs.existsSync(dir)) extraDirs.unshift(dir); }

function walk(d) { let out = []; for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) out = out.concat(walk(p)); else out.push(p); } return out; }
export const azFiles = walk(AZ).filter(f => f.toLowerCase().endsWith('.svg'));
export const azName = f => path.basename(f).replace(/^\d+\s?-icon-service-/, '').replace(/\.svg$/i, '');
function azFind(folder, name) { return azFiles.find(f => (!folder || path.basename(path.dirname(f)) === folder) && azName(f).toLowerCase() === name.toLowerCase()); }

// Short keys for the Azure icons used most. Any other Azure icon: "az:<Service-Name>", e.g. "az:Front-Door-and-CDN-Profiles".
export const AZMAP = {
  speech: ['ai + machine learning', 'Speech-Services'],
  frontdoor: ['networking', 'Front-Door-and-CDN-Profiles'], waf: ['networking', 'Web-Application-Firewall-Policies(WAF)'],
  azfw: ['networking', 'Firewalls'], aks: ['containers', 'Kubernetes-Services'], acr: ['containers', 'Container-Registries'],
  azpg: ['databases', 'Azure-Database-PostgreSQL-Server'], blob: ['storage', 'Storage-Accounts'], servicebus: ['integration', 'Azure-Service-Bus'],
  keyvault: ['security', 'Key-Vaults'], apim: ['integration', 'API-Management-Services'], aigw: ['new icons', 'AI-Gateway'],
  foundry: ['ai + machine learning', 'AI-Foundry'], azopenai: ['ai + machine learning', 'Azure-OpenAI'],
  vnet: ['networking', 'Virtual-Networks'], subnet: ['networking', 'Subnet'], vpngw: ['networking', 'Virtual-Network-Gateways'],
  expressroute: ['networking', 'ExpressRoute-Circuits'], bastion: ['networking', 'Bastions'], dns: ['networking', 'DNS-Zones'],
  privatelink: ['networking', 'Private-Link'], pe: ['other', 'Private-Endpoints'], azlb: ['networking', 'Load-Balancers'],
  monitor: ['monitor', 'Monitor'], loganalytics: ['monitor', 'Log-Analytics-Workspaces'], azgrafana: ['other', 'Azure-Managed-Grafana'],
  policy: ['management + governance', 'Policy'], mg: ['general', 'Management-Groups'], subscription: ['general', 'Subscriptions'],
  rg: ['general', 'Resource-Groups'], defender: ['security', 'Microsoft-Defender-for-Cloud'], arc: ['management + governance', 'Azure-Arc'],
  vm: ['compute', 'Virtual-Machine'], vmss: ['compute', 'VM-Scale-Sets'], eventgrid: ['integration', 'Event-Grid-Topics'],
  intune: ['intune', 'Intune'], cost: ['general', 'Cost-Management'], mi: ['identity', 'Managed-Identities'],
  azusers: ['identity', 'Users'], localgw: ['networking', 'Local-Network-Gateways'], recovery: ['storage', 'Recovery-Services-Vaults'],
  landingzone: ['new icons', 'Landing-Zone'], condaccess: ['security', 'Conditional-Access'], azure: ['other', 'Azure-A'],
  entraext: ['identity', 'External-Identities'], routetable: ['networking', 'Route-Tables'],
  documentdb: ['databases', 'Azure-DocumentDB'], azredis: ['databases', 'Azure-Managed-Redis'], backupvault: ['other', 'Backup-Vault'],
  arck8s: ['hybrid + multicloud', 'Arc-Kubernetes'], azlocal: ['hybrid + multicloud', 'Azure-Local'], fleet: ['other', 'Kubernetes-Fleet-Manager'],
  appreg: ['identity', 'App-Registrations'], privaccess: ['identity', 'Entra-Private-Access'], ddos: ['networking', 'DDoS-Protection-Plans'],
  budgets: ['general', 'Cost-Budgets'], aztemplates: ['general', 'Templates'], dnsresolver: ['networking', 'DNS-Private-Resolver'],
  aca: ['other', 'Worker-Container-App'], acaenv: ['other', 'Container-Apps-Environments'],
  appinsights: ['monitor', 'Application-Insights'], appgw: ['networking', 'Application-Gateways'],
  cosmos: ['databases', 'Azure-Cosmos-DB'], azsql: ['databases', 'SQL-Database'], datafactory: ['analytics', 'Data-Factories'],
  synapse: ['analytics', 'Azure-Synapse-Analytics'], databricks: ['analytics', 'Azure-Databricks'],
  functions: ['compute', 'Function-Apps'], appservice: ['app services', 'App-Services'], sentinel: ['security', 'Azure-Sentinel'],
  aisearch: ['ai + machine learning', 'Cognitive-Search'], azml: ['ai + machine learning', 'Machine-Learning'], files: ['storage', 'Azure-Fileshares']
};

const cache = {};
export const missing = new Set();
function resolveIcon(key) {
  for (const d of extraDirs) { const f = path.join(d, key + '.svg'); if (fs.existsSync(f)) return f; }
  const lg = path.join(LG, key + '.svg');
  if (fs.existsSync(lg)) return lg;
  if (AZMAP[key]) return azFind(AZMAP[key][0], AZMAP[key][1]) || azFind(null, AZMAP[key][1]);
  if (key.startsWith('az:')) return azFind(null, key.slice(3));
  return null;
}
export function iconExists(key) { return !!resolveIcon(key); }
export function iconData(key) {
  if (cache[key]) return cache[key];
  let file = resolveIcon(key);
  if (!file) { missing.add(key); file = path.join(LG, 'box.svg'); }
  const svg = fs.readFileSync(file, 'utf8').replace(/<script[\s\S]*?<\/script>/gi, '');
  cache[key] = 'data:image/svg+xml;base64,' + Buffer.from(svg, 'utf8').toString('base64');
  return cache[key];
}

// ---- text metrics (Segoe UI / system sans; used by layout and by the overlap check)
const CW = { nl: 6.3, ns: 5.45, gl: 6.3, gs: 5.45, el: 5.45, tx: 5.7, txb: 6.25, txs: 5.45, txw: 5.7, mono: 6.35, monos: 6.35, plt: 5.7, bt: 5.6, st: 6 };
const FS = { nl: 11.5, ns: 10.5, gl: 11.5, gs: 10.5, el: 10.5, tx: 11, txb: 11.5, txs: 10.5, txw: 11, mono: 10.5, monos: 10.5, plt: 9.5, bt: 9.5, st: 10 };
export const textW = (s, cls = 'tx') => String(s).length * (CW[cls] || 5.7);
export const fontSize = cls => FS[cls] || 11;
export function wrap(str, maxW, cls = 'tx') {
  if (str == null || str === '') return [];
  const out = [];
  for (const para of String(str).split('\n')) {
    const words = para.split(/\s+/).filter(Boolean); let line = '';
    if (!words.length) { out.push(''); continue; }
    for (const w of words) { const t = line ? line + ' ' + w : w; if (line && textW(t, cls) > maxW) { out.push(line); line = w; } else line = t; }
    out.push(line);
  }
  return out;
}

export const used = new Set();
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const use = (key, x, y, size = 40) => { used.add(key); const s = size / 40; return `<use href="#i-${key}" transform="translate(${x - size / 2},${y - size / 2})${s === 1 ? '' : ` scale(${s})`}"/>`; };
const lines = s => (s ? String(s).split('\n') : []);

function bottomOf(n) { const lh = lines(n.label).length * 13 + lines(n.sub).length * 12; return n.y + 22 + (lh ? lh + 7 : 4); }
function anchor(n, side) { if (side === 'l') return [n.x - 27, n.y]; if (side === 'r') return [n.x + 27, n.y]; if (side === 't') return [n.x, n.y - 27]; return [n.x, bottomOf(n)]; }
function autoSide(c, o) { const dx = o[0] - c[0], dy = o[1] - c[1]; return Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'b' : 't'); }

function rounded(pts, r = 7) {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i], q = pts[i - 1], nx = pts[i + 1];
    if (!nx) { d += ` L${p[0]},${p[1]}`; break; }
    const l1 = Math.hypot(p[0] - q[0], p[1] - q[1]), l2 = Math.hypot(nx[0] - p[0], nx[1] - p[1]);
    if (!l1 || !l2) { d += ` L${p[0]},${p[1]}`; continue; }
    const rr = Math.min(r, l1 / 2, l2 / 2);
    const a = [p[0] - (p[0] - q[0]) / l1 * rr, p[1] - (p[1] - q[1]) / l1 * rr];
    const b = [p[0] + (nx[0] - p[0]) / l2 * rr, p[1] + (nx[1] - p[1]) / l2 * rr];
    d += ` L${a[0].toFixed(1)},${a[1].toFixed(1)} Q${p[0]},${p[1]} ${b[0].toFixed(1)},${b[1].toFixed(1)}`;
  }
  return d;
}

// geometry record for the checker
function tbox(geo, x, y, str, cls, anc, owner, kind) {
  const w = textW(str, cls), fs = fontSize(cls);
  const x0 = anc === 'middle' ? x - w / 2 : anc === 'end' ? x - w : x;
  geo.texts.push({ x0, y0: y - fs * 0.78, x1: x0 + w, y1: y + fs * 0.22, str, cls, owner, kind });
}

export function render(spec) {
  const geo = { id: spec.id, w: spec.w, h: spec.h, texts: [], icons: [], paths: [], groups: [] };
  const nodes = {};
  for (const a of spec.nodes || []) { const [id, x, y, icon, label, sub, o] = a; if (nodes[id]) throw new Error(spec.id + ': duplicate node ' + id); nodes[id] = { id, x, y, icon, label: label || '', sub: sub || '', o: o || {} }; }
  const out = [], over = [];
  const mid = 'ar-' + spec.id;
  out.push(`<svg class="dg" viewBox="0 0 ${spec.w} ${spec.h}" role="img" aria-label="${esc(spec.aria || spec.id)}">`);
  out.push(`<defs><marker id="${mid}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ah"/></marker></defs>`);
  for (const g of spec.groups || []) {
    const [kind, x, y, w, h, label, icon, sub, gid] = g;
    if (kind !== 'plain') out.push(`<rect class="grp g-${kind}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>`);
    geo.groups.push({ id: gid || label || kind, kind, x0: x, y0: y, x1: x + w, y1: y + h });
    let tx = x + 12;
    if (icon) { out.push(use(icon, x + 20, y + 17, 18)); tx = x + 35; }
    if (label) {
      out.push(`<text class="gl gl-${kind}" x="${tx}" y="${y + 21}">${esc(label)}${sub ? `<tspan class="gs" dx="8">${esc(sub)}</tspan>` : ''}</text>`);
      const lw = textW(label, 'gl'); tbox(geo, tx, y + 21, label, 'gl', 'start', gid || label, 'group');
      if (sub) tbox(geo, tx + lw + 8, y + 21, sub, 'gs', 'start', gid || label, 'group');
    }
  }
  const ep = r => { if (Array.isArray(r)) return { pt: r }; const [id, side] = r.split(':'); const n = nodes[id]; if (!n) throw new Error(spec.id + ': unknown node ' + id); return { n, side }; };
  const ctr = e => (e.n ? [e.n.x, e.n.y] : e.pt);
  for (const e of spec.edges || []) {
    const [a, b, o = {}] = e; const A = ep(a), B = ep(b); const via = o.via || [];
    const sa = A.side || (A.n ? autoSide(ctr(A), via.length ? via[0] : ctr(B)) : null);
    const sb = B.side || (B.n ? autoSide(ctr(B), via.length ? via[via.length - 1] : ctr(A)) : null);
    let p0 = A.n ? anchor(A.n, sa) : A.pt, p1 = B.n ? anchor(B.n, sb) : B.pt;
    if (o.oa) p0 = [p0[0] + o.oa[0], p0[1] + o.oa[1]];
    if (o.ob) p1 = [p1[0] + o.ob[0], p1[1] + o.ob[1]];
    let pts = [p0, ...via, p1];
    if (!via.length && p0[0] !== p1[0] && p0[1] !== p1[1]) {
      const hz = s => s === 'l' || s === 'r';
      const ha = sa ? hz(sa) : (sb ? hz(sb) : true), hb = sb ? hz(sb) : ha;
      if (ha && hb) { const mx = o.mx ?? (p0[0] + p1[0]) / 2; pts = [p0, [mx, p0[1]], [mx, p1[1]], p1]; }
      else if (ha && !hb) pts = [p0, [p1[0], p0[1]], p1];
      else if (!ha && hb) pts = [p0, [p0[0], p1[1]], p1];
      else { const my = o.my ?? (p0[1] + p1[1]) / 2; pts = [p0, [p0[0], my], [p1[0], my], p1]; }
    }
    geo.paths.push({ pts, from: A.n ? A.n.id : null, to: B.n ? B.n.id : null, label: o.label || '' });
    out.push(`<path class="ln${o.dash ? ' dash' : ''}" d="${rounded(pts)}"${o.noArrow ? '' : ` marker-end="url(#${mid})"`}${o.both ? ` marker-start="url(#${mid})"` : ''}/>`);
    const seg = pts.slice(1).map((p, i) => ({ a: pts[i], b: p, len: Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]) }));
    let li = 0; seg.forEach((s, i) => { if (s.len > seg[li].len) li = i; });
    if (o.ls != null) li = o.ls < 0 ? Math.max(0, seg.length + o.ls) : Math.min(o.ls, seg.length - 1);
    if (o.label) {
      let lx, ly, anc;
      if (o.lp) { [lx, ly] = o.lp; anc = o.la || 'middle'; }
      else { const s = seg[li], mx = (s.a[0] + s.b[0]) / 2, my = (s.a[1] + s.b[1]) / 2; if (s.a[1] === s.b[1]) { lx = mx; ly = my - 6 - (lines(o.label).length - 1) * 12; anc = 'middle'; } else { const left = o.lside === 'l'; lx = mx + (left ? -7 : 7); ly = my + 4; anc = left ? 'end' : 'start'; } }
      lines(o.label).forEach((t, i) => { over.push(`<text class="el" x="${lx}" y="${ly + i * 12}" text-anchor="${anc}">${esc(t)}</text>`); tbox(geo, lx, ly + i * 12, t, 'el', anc, 'edge:' + (A.n ? A.n.id : '') + '>' + (B.n ? B.n.id : ''), 'edge'); });
    }
    if (o.step != null) {
      let sx, sy;
      if (o.sp) [sx, sy] = o.sp;
      else { const s = seg[0], f = (o.label && li === 0 && !o.lp) ? 0.2 : 0.5; sx = s.a[0] + (s.b[0] - s.a[0]) * f; sy = s.a[1] + (s.b[1] - s.a[1]) * f; }
      over.push(`<circle class="sb" cx="${sx}" cy="${sy}" r="9"/><text class="st" x="${sx}" y="${sy + 3.6}" text-anchor="middle">${esc(o.step)}</text>`);
    }
  }
  for (const n of Object.values(nodes)) {
    if (n.o.dash) out.push(`<rect class="nb" x="${n.x - (n.o.bw || 104) / 2}" y="${n.y - 30}" width="${n.o.bw || 104}" height="${bottomOf(n) - n.y + 32}" rx="8"/>`);
    const size = n.o.size || 40;
    out.push(use(n.icon, n.x, n.y, size));
    geo.icons.push({ id: n.id, x0: n.x - size / 2, y0: n.y - size / 2, x1: n.x + size / 2, y1: n.y + size / 2 });
    let y = n.y + 22 + 13;
    for (const t of lines(n.label)) { out.push(`<text class="nl" x="${n.x}" y="${y}" text-anchor="middle">${esc(t)}</text>`); tbox(geo, n.x, y, t, 'nl', 'middle', n.id, 'node'); y += 13; }
    y -= 1;
    for (const t of lines(n.sub)) { out.push(`<text class="ns" x="${n.x}" y="${y}" text-anchor="middle">${esc(t)}</text>`); tbox(geo, n.x, y, t, 'ns', 'middle', n.id, 'node'); y += 12; }
    if (n.o.badge) { const bw = 10 + String(n.o.badge).length * 5.5; out.push(`<rect class="bd${n.o.bcls ? ' bd-' + n.o.bcls : ''}" x="${n.x + 12}" y="${n.y - 27}" width="${bw}" height="14" rx="7"/><text class="bt" x="${n.x + 12 + bw / 2}" y="${n.y - 16.8}" text-anchor="middle">${esc(n.o.badge)}</text>`); }
  }
  for (const b of spec.badges || []) over.push(`<circle class="${b[3] === 'w' ? 'sbw' : 'sb'}" cx="${b[0]}" cy="${b[1]}" r="9"/><text class="st" x="${b[0]}" y="${b[1] + 3.6}" text-anchor="middle">${esc(b[2])}</text>`);
  // pills: [x, y, text, cls] with x,y the left/centre-line of the pill
  for (const p of spec.pills || []) { const [x, y, str, cls] = p; const pw = 14 + String(str).length * 5.7; over.push(`<rect class="pl${cls ? ' pl-' + cls : ''}" x="${x}" y="${y - 8}" width="${pw}" height="16" rx="8"/><text class="plt${cls ? ' plt-' + cls : ''}" x="${x + pw / 2}" y="${y + 3.6}" text-anchor="middle">${esc(str)}</text>`); geo.texts.push({ x0: x, y0: y - 8, x1: x + pw, y1: y + 8, str, cls: 'plt', owner: 'pill:' + str, kind: 'pill' }); }
  out.push(over.join('\n'));
  for (const t of spec.texts || []) { const [x, y, str, o = {}] = t; lines(str).forEach((s, i) => { out.push(`<text class="${o.cls || 'tx'}" x="${x}" y="${y + i * 14}" text-anchor="${o.a || 'start'}">${esc(s)}</text>`); tbox(geo, x, y + i * 14, s, o.cls || 'tx', o.a || 'start', o.owner || 'text', 'text'); }); }
  out.push('</svg>');
  return { svg: out.join('\n'), geo };
}

export function sprite() {
  const items = [...used].sort().map(k => `<image id="i-${k}" width="40" height="40" href="${iconData(k)}"/>`);
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>${items.join('')}</defs></svg>`;
}
