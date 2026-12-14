// Static preview of a project's out/ folder (the dossier pages, the one-file version, the diagram sheet), for visual QA.
//   node serve.mjs <project-dir> [port]      (default port 8799)
// Every request for an .html page first re-runs build.mjs, so a reload always shows the latest edit.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const dir = path.resolve(process.argv[2] || '.');
const port = Number(process.argv[3] || process.env.PORT || 8799);
const out = path.join(dir, 'out');
const TYPES = { '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json' };

http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') {
    // the dossier pages first, then the one-file version and the diagram sheet
    const walk = (d, pre = '') => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(path.join(d, e.name), pre + e.name + '/') : e.name.endsWith('.html') && e.name !== 'index.html' ? [pre + e.name] : [])) : []);
    const files = [...walk(path.join(out, 'dossier'), 'dossier/'), ...(fs.existsSync(out) ? fs.readdirSync(out).filter(f => f.endsWith('.html')) : [])];
    res.writeHead(200, { 'content-type': TYPES['.html'] });
    return res.end(`<!doctype html><meta charset="utf-8"><title>Preview</title><body style="font:15px system-ui;padding:24px"><h1 style="font-size:20px">${path.basename(dir)}</h1><ul>${files.map(f => `<li><a href="/${f.split('/').map(encodeURIComponent).join('/')}">${f}</a></li>`).join('')}<li><a href="/qa.txt">qa.txt</a></li></ul></body>`);
  }
  if (p.endsWith('.html')) {
    try { execFileSync(process.execPath, [path.join(HERE, 'build.mjs'), dir, '--quiet'], { stdio: 'ignore' }); } catch { /* serve the last good build */ }
  }
  const f = path.join(out, path.normalize(p).replace(/^([/\\])+/, ''));
  if (!f.startsWith(out) || !fs.existsSync(f)) { res.writeHead(404); return res.end('not found'); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
  fs.createReadStream(f).pipe(res);
}).listen(port, () => console.log(`preview: http://localhost:${port}/`));
