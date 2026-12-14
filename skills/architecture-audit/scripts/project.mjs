// Loads a project folder: the document (audit.mjs or audit.json), the client icons, and every diagram spec
// (the scenario templates first, then the project's own, which win on the same id). Shared by build and export-png.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { addIconDir } from './lib.mjs';
import { scenarioDiagrams, withDefaults } from './scenarios.mjs';

async function load(file) {
  if (file.endsWith('.json')) return JSON.parse(fs.readFileSync(file, 'utf8'));
  const m = await import(pathToFileURL(file).href + '?t=' + Date.now());
  return m.default;
}

export async function loadProject(dir) {
  const docFile = ['audit.mjs', 'audit.json'].map(f => path.join(dir, f)).find(f => fs.existsSync(f));
  if (!docFile) throw new Error('No audit.mjs or audit.json in ' + dir);
  const DOC = await load(docFile);
  addIconDir(path.join(dir, 'icons'));
  const specs = new Map();
  if (DOC.target && DOC.templates !== false) for (const s of scenarioDiagrams(withDefaults(DOC.target))) specs.set(s.id, s);
  const own = [...(DOC.diagrams || [])];
  const ddir = path.join(dir, 'diagrams');
  if (fs.existsSync(ddir)) for (const f of fs.readdirSync(ddir).sort()) if (/\.(mjs|json)$/.test(f)) { const d = await load(path.join(ddir, f)); own.push(...(Array.isArray(d) ? d : [d])); }
  for (const s of own) specs.set(s.id, s);
  return { DOC, specs };
}
