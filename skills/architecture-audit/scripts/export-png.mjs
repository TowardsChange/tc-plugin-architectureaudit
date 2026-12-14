// Exports the diagrams of the deliverable as PNG images, one folder per part, for slides and emails:
//   out/dossier/Diagrams/As-is/01 - Architecture.png
//   out/dossier/Diagrams/Scenario 1 - Full on-prem/01 - Architecture.png  ...
// Numbered in the order they appear in the page, drawn with the pages' style on a white sheet.
//   node export-png.mjs <project-dir> [--scale=2]
//   node export-png.mjs <project-dir> --only s1-arch,s2-zone [--scale=1]   one image per id in out/png/, for visual QA
// Needs Chrome or Edge installed (or its path in the CHROME environment variable) and Node 22 or later; nothing to
// npm install: the script drives a headless browser through the DevTools protocol with Node's own WebSocket.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { render, sprite, missing, used } from './lib.mjs';
import { layoutBoard, isBoard } from './layout.mjs';
import { STYLE, figuresOf, pagePath } from './page.mjs';
import { loadProject } from './project.mjs';

const args = process.argv.slice(2);
const oi = args.indexOf('--only');
const only = oi >= 0 ? args[oi + 1].split(',') : null;
const dir = path.resolve(args.find((a, i) => !a.startsWith('--') && (oi < 0 || i !== oi + 1)) || '.');
const SCALE = Number((args.find(a => a.startsWith('--scale=')) || '--scale=2').slice(8)) || 2;
const PAD = 16; // white margin around each diagram, in CSS pixels

// File name of a diagram, from its id without the part prefix (s1-cicd-rules -> CI-CD rules).
const NAME = {
  arch: 'Architecture', infra: 'Infrastructure', cicd: 'CI-CD', compute: 'Kubernetes and VMs', zone: 'Landing zone',
  inference: 'Inference', observability: 'Observability', 'cicd-rules': 'CI-CD rules', data: 'Data', software: 'Software stack',
  flow: 'What changes and what lasts', ontology: 'Ontology'
};
const nameOf = id => (id === 's3-compute' ? 'Landing zone' : NAME[id.replace(/^s\d+-/, '')] || id);

function findChrome() {
  const pf = [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean);
  const list = [process.env.CHROME,
    ...pf.map(p => path.join(p, 'Google', 'Chrome', 'Application', 'chrome.exe')),
    ...pf.map(p => path.join(p, 'Microsoft', 'Edge', 'Application', 'msedge.exe')),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge'];
  const f = list.find(p => p && fs.existsSync(p));
  if (!f) throw new Error('Chrome or Edge not found: set CHROME to its path');
  return f;
}

// A minimal DevTools protocol client over one page.
async function openBrowser() {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-png-'));
  const proc = spawn(findChrome(), ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
    '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--force-color-profile=srgb', 'about:blank'], { stdio: 'ignore' });
  const portFile = path.join(profile, 'DevToolsActivePort');
  let port;
  for (let i = 0; i < 200 && !port; i++) {
    if (fs.existsSync(portFile)) port = fs.readFileSync(portFile, 'utf8').split('\n')[0].trim();
    if (!port) await new Promise(r => setTimeout(r, 50));
  }
  if (!port) { proc.kill(); throw new Error('the browser did not start'); }
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((ok, ko) => { ws.onopen = ok; ws.onerror = ko; });
  let seq = 0;
  const pending = new Map(), waiters = new Map();
  ws.onmessage = m => {
    const msg = JSON.parse(m.data);
    if (msg.id && pending.has(msg.id)) { const [ok, ko] = pending.get(msg.id); pending.delete(msg.id); msg.error ? ko(new Error(msg.error.message)) : ok(msg.result); }
    else if (msg.method && waiters.has(msg.method)) { waiters.get(msg.method)(msg.params); waiters.delete(msg.method); }
  };
  const send = (method, params = {}) => new Promise((ok, ko) => { const id = ++seq; pending.set(id, [ok, ko]); ws.send(JSON.stringify({ id, method, params })); });
  const once = method => new Promise(ok => waiters.set(method, ok));
  const close = () => { try { ws.close(); } catch {} proc.kill(); setTimeout(() => fs.rmSync(profile, { recursive: true, force: true }), 500); };
  return { send, once, close };
}

const { DOC, specs } = await loadProject(dir);
const out = path.join(dir, 'out');
const ROOT = only ? path.join(out, 'png') : path.join(out, 'dossier', 'Diagrams');
const draw = id => { const s = specs.get(id); if (!s) throw new Error('missing diagram ' + id); const raw = isBoard(s) ? layoutBoard(s) : s; return { w: raw.w || 1280, svg: render(raw).svg }; };

// One page holding every diagram, each in its own block; the export shows one block at a time.
used.clear();
const shots = [];
if (only) for (const id of only) shots.push({ id, file: path.join(ROOT, id + '.png'), ...draw(id) });
else for (const part of DOC.parts || []) {
  const ids = figuresOf(part);
  if (!ids.length) continue;
  const page = pagePath(DOC, part), folder = page.includes('/') ? path.posix.dirname(page) : (part.short || part.id);
  ids.forEach((id, i) => shots.push({ id, file: path.join(ROOT, ...folder.split('/'), `${String(i + 1).padStart(2, '0')} - ${nameOf(id)}.png`), ...draw(id) }));
}
if (!shots.length) { console.log('no diagram is placed in the document: nothing to export'); process.exit(0); }
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>${STYLE}
body{margin:0;padding:0;background:#FFFFFF}
.shot{display:none;padding:${PAD}px;background:#FFFFFF}
.shot.on{display:block}
.shot svg.dg{min-width:0}
</style></head><body>${sprite()}
${shots.map((s, i) => `<div class="shot" id="x-${i}" style="width:${s.w + 2 * PAD}px">${s.svg}</div>`).join('\n')}
</body></html>`;
const tmp = path.join(os.tmpdir(), `audit-diagrams-${process.pid}.html`);
fs.writeFileSync(tmp, html);

const b = await openBrowser();
try {
  await b.send('Page.enable');
  const loaded = b.once('Page.loadEventFired');
  await b.send('Page.navigate', { url: pathToFileURL(tmp).href });
  await loaded;
  // Stale images from an earlier export (a renamed or removed diagram) would otherwise stay behind.
  if (!only) fs.rmSync(ROOT, { recursive: true, force: true });
  for (const [i, s] of shots.entries()) {
    fs.mkdirSync(path.dirname(s.file), { recursive: true });
    const r = await b.send('Runtime.evaluate', {
      expression: `(async () => {
        document.querySelectorAll('.shot.on').forEach(e => e.classList.remove('on'));
        const e = document.getElementById('x-${i}'); e.classList.add('on');
        await document.fonts.ready;
        await Promise.all([...document.querySelectorAll('image')].map(i => i.decode ? i.decode().catch(() => {}) : 0));
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        const b = e.getBoundingClientRect(); return [Math.ceil(b.width), Math.ceil(b.height)];
      })()`, awaitPromise: true, returnByValue: true });
    const [width, height] = r.result.value;
    await b.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: SCALE, mobile: false });
    await b.send('Runtime.evaluate', { expression: 'new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))', awaitPromise: true });
    const { data } = await b.send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width, height, scale: 1 } });
    fs.writeFileSync(s.file, Buffer.from(data, 'base64'));
    console.log(path.relative(out, s.file), `${width * SCALE}x${height * SCALE}`);
  }
} finally {
  b.close();
  fs.rmSync(tmp, { force: true });
}
console.log(`${shots.length} diagrams exported to ${ROOT} at scale ${SCALE}`, '| missing icons:', [...missing].join(' ') || 'none');
