// Creates an audit project folder with the fixed structure.
//   node init.mjs <project-dir> [--lang fr|en] [--client "Name"]
// Writes: audit.mjs (document skeleton: the as-is in 7 sections, the three scenarios in 9 sections each with their
//         figures and sub-headings, the synthesis; TODO markers the build will flag), diagrams/s0.mjs (as-is diagram
//         skeletons: s0-arch, s0-cicd, s0-infra), work/facts.md (fact base), icons/ (empty).
// Never overwrites an existing file.
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const dir = path.resolve(args.find(a => !a.startsWith('--')) || 'architecture-audit');
const opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : null; };
const lang = opt('lang') === 'fr' ? 'fr' : 'en';
const client = opt('client') || 'Client';

const L = {
  en: {
    // Section titles of the reference document: the same nine in every scenario, plain phrases without a colon.
    titles: [['The scenario on one page', 'Overview'], ['What changes and what lasts', 'What lasts'], ['Where the apps run', 'Hosting'], ['Where the models run', 'Inference'], ['How apps are built and delivered', 'CI/CD'], ['Two families of data, and an ontology', 'Data'], ['The software stack', 'Software'], ['What the scenario costs', 'Cost'], ['Advantages and drawbacks', 'Pros and cons']],
    asis: [['The overall architecture', 'Architecture'], ['How apps are delivered', 'CI/CD'], ['The infrastructure', 'Infrastructure'], ['The other teams', 'Other teams'], ['The weak points', 'Weak points'], ['What the teams expect', 'Expectations'], ['Points to confirm', 'To confirm']],
    synth: [['What changes from one scenario to the next', 'Comparison'], ['What does not change', 'Common ground'], ['Use cases by scenario', 'Use cases'], ['Decisions and points to confirm', 'Decisions'], ['Recommendation', 'Recommendation']],
    // Titles and sub-headings that differ in one scenario.
    s1models: 'Where the models run, and what each app consumes',
    obs: 'Observability of usage and cost per app, up to ROI',
    // Sub-headings every scenario has: the AI gateway in the models section, the ontology in the data section.
    gw: 'An AI gateway for costs, rules and guardrails',
    gwHead: ['', 'LiteLLM', 'Azure AI Gateway'],
    onto: 'An ontology between the data and the models',
    s2h: [`Dev/IT apps in the ${client} data centre`, 'Vibe-coded apps in an Azure landing zone'],
    cicdh: ['The same path to <code>main</code> for both populations', 'The dev and prod pipelines', 'Documentation and release notes, written by agents', 'Images, registry and secrets'],
    need: ['Need', 'Place', 'Why'],
    // Rows of the comparison table, in the reference order.
    rows: ['Where apps run', 'Where models run', 'Confidential data', 'App databases', 'If the internet link drops', 'Code and pipelines', 'Images and secrets', 'Disaster recovery', 'Charge-back per department', 'Hardware to buy', 'Platform team', 'AI gateway', 'Ontology'],
    build: 'Build, one-off', run: 'Run, per year',
    // Parts are not numbered: the menu names them. Scenarios keep their number because it is part of their name.
    parts: ['As-is', 'Scenario 1 &middot; Full on-prem', 'Scenario 2 &middot; Hybrid', 'Scenario 3 &middot; Full cloud', 'Synthesis'],
    cols: ['1 &middot; Full on-prem', '2 &middot; Hybrid', '3 &middot; Full cloud'],
    ptitle: ['The platform today', 'Full on-prem', 'Hybrid', 'Full cloud', 'The three scenarios side by side'],
    pro: 'Advantages', con: 'Drawbacks', costHead: ['Cost line', 'Build, one-off', 'Run, per year', 'What it covers'], total: 'Total',
    usecase: ['Use case', 'Team', 'Needs']
  },
  fr: {
    titles: [['Le scénario en une page', 'Vue d\'ensemble'], ['Ce qui change et ce qui dure', 'Ce qui dure'], ['Où tournent les apps', 'Hébergement'], ['Où tournent les modèles', 'Inférence'], ['Comment les apps sont construites et livrées', 'CI/CD'], ['Deux familles de données, et une ontologie', 'Données'], ['La stack logicielle', 'Stack'], ['Ce que coûte le scénario', 'Coûts'], ['Avantages et inconvénients', 'Avantages et limites']],
    asis: [['L\'architecture d\'ensemble', 'Architecture'], ['Comment les apps sont livrées', 'CI/CD'], ['L\'infrastructure', 'Infrastructure'], ['Les autres équipes', 'Autres équipes'], ['Les points faibles', 'Points faibles'], ['Ce que les équipes attendent', 'Attentes'], ['Les points à confirmer', 'À confirmer']],
    synth: [['Ce qui change d\'un scénario à l\'autre', 'Comparaison'], ['Ce qui ne change pas', 'Socle commun'], ['Les cas d\'usage par scénario', 'Cas d\'usage'], ['Décisions et points à confirmer', 'Décisions'], ['Recommandation', 'Recommandation']],
    s1models: 'Où tournent les modèles, et ce que chaque app consomme',
    obs: 'Observabilité de l\'usage et du coût de chaque app, jusqu\'au ROI',
    gw: 'Une AI gateway pour les coûts, les règles et les garde-fous',
    gwHead: ['', 'LiteLLM', 'Azure AI Gateway'],
    onto: 'Une ontologie entre les données et les modèles',
    s2h: [`Les apps Dev/IT dans le data center ${client}`, 'Les apps vibe-codées dans une landing zone Azure'],
    cicdh: ['Le même chemin vers <code>main</code> pour les deux populations', 'Les pipelines de dev et de prod', 'La documentation et la release note, écrites par des agents', 'Images, registre et secrets'],
    need: ['Besoin', 'Où', 'Pourquoi'],
    rows: ['Où tournent les apps', 'Où tournent les modèles', 'Données confidentielles', 'Bases des apps', 'Si le lien internet tombe', 'Code et pipelines', 'Images et secrets', 'Reprise après sinistre', 'Refacturation par direction', 'Matériel à acheter', 'Équipe plateforme', 'AI gateway', 'Ontologie'],
    build: 'Build (une fois)', run: 'Run (par an)',
    parts: ['Existant', 'Scénario 1 &middot; Full on-prem', 'Scénario 2 &middot; Hybride', 'Scénario 3 &middot; Full cloud', 'Synthèse'],
    cols: ['1 &middot; Full on-prem', '2 &middot; Hybride', '3 &middot; Full cloud'],
    ptitle: ['La plateforme aujourd\'hui', 'Full on-prem', 'Hybride', 'Full cloud', 'Les trois scénarios côte à côte'],
    pro: 'Avantages', con: 'Inconvénients', costHead: ['Poste', 'Build (une fois)', 'Run (par an)', 'Ce que cela couvre'], total: 'Total',
    usecase: ['Cas d\'usage', 'Équipe', 'Besoins']
  }
}[lang];

const J = v => JSON.stringify(v);
// Section 2: users and models change, the ontology, the data and the systems last.
const flow = n => `[para('TODO: the platform from left to right, from users to systems'), fig('s${n}-flow'), list('TODO: what changes, what lasts, the ontology as the contract, where the effort goes'), small('TODO: where the models, the ontology, the data and the systems run in this scenario')]`;
// Section 3: scenario 2 shows the two worlds, each under its own sub-heading.
const hosting = n => (n === 2
  ? `[h(${J(L.s2h[0])}), fig('s2-compute'), list('TODO'), h(${J(L.s2h[1])}), fig('s2-zone'), list('TODO')]`
  : `[fig('s${n}-compute'), list('TODO')]`);
// Section 4: every scenario has the AI gateway (LiteLLM recommended in 1 and 2, Azure AI Gateway in 3);
// scenario 1 adds the observability of usage and cost, up to ROI.
const gateway = n => `h(${J(L.gw)}), para('TODO: one gateway for every app and agent, and which one in this scenario'), cards([['TODO: costs, rules, guardrails, agent tools, traces, independence', 'TODO']]), { t: 'table', cls: 'cmp', head: ${J(L.gwHead)}, rows: [['TODO', 'TODO', 'TODO']] }, para('TODO: the recommendation for scenario ${n}')`;
const models = n => `[fig('s${n}-inference'), list('TODO'), { t: 'table', cls: 'vm', head: ${J(L.need)}, rows: [['TODO', 'TODO', 'TODO']] }, ${gateway(n)}${n === 1 ? `, h(${J(L.obs)}), fig('s1-observability'), list('TODO')` : ''}]`;
// Section 6: the two families of data, then the ontology layer and its diagram.
const data = n => `[fig('s${n}-data'), list('TODO'), h(${J(L.onto)}), para('TODO'), fig('s${n}-ontology'), cards([['TODO: ontology, knowledge graph, glossary, metrics, mappings and rights, MCP server', 'TODO']]), list('TODO: the rule, who owns it, which domain first'), small('TODO: vendor facts and date; the layer is not costed unless the client asks')]`;
const scen = n => `{
  id: 's${n}', short: ${J(L.parts[n])}, title: ${J(L.ptitle[n])},
  thesis: 'TODO: three or four sentences: where apps run, where models run, how code is delivered.',
  subs: subs([
    [fig('s${n}-arch'), list('TODO')],
    ${flow(n)},
    ${hosting(n)},
    ${models(n)},
    cicd('s${n}'),
    ${data(n)},
    [fig('s${n}-software'), list('TODO')],
    [costTable([['TODO', 'TODO', 'TODO', 'TODO'], { total: true, cells: [${J(L.total)}, 'TODO', 'TODO', 'TODO'] }]), small('TODO: basis of the estimate')],
    [two(['TODO'], ['TODO'])]
  ]${n === 1 ? `, { 3: ${J(L.s1models)} }` : ''})
}`;

const audit = `// ${client} architecture audit. Build: node <skill>/scripts/build.mjs <this folder>
// Structure, block types and writing style: <skill>/references/writing.md. Worked example: <skill>/examples/contoso/.
// One page per part in out/dossier/. Parts are not numbered. Each part numbers its sections 1 to N; h('...')
// sub-headings in section N become N.1, N.2...
const fig = (id, cap) => ({ t: 'fig', id, cap });
const h = html => ({ t: 'h', html });
const list = (...items) => ({ t: 'list', items });
const steps = (...items) => ({ t: 'steps', items });
const warn = (...items) => ({ t: 'steps', warn: true, items });
const small = html => ({ t: 'small', html });
const para = html => ({ t: 'p', html });
const cards = items => ({ t: 'cards', items });
const two = (pro, con) => ({ t: 'two', cols: [{ cls: 'pro', h: ${J(L.pro)}, items: pro }, { cls: 'con', h: ${J(L.con)}, items: con }] });
const costTable = rows => ({ t: 'table', cls: 'cost', head: ${J(L.costHead)}, rows });
const TITLES = ${J(L.titles)};
// titles: section titles that differ in one scenario, by index
const subs = (blocks, titles = {}) => TITLES.map((t, i) => ({ title: titles[i] || t[0], short: t[1], blocks: blocks[i] }));
// The CI/CD section is the same in the three scenarios apart from images and secrets: write it once.
const CICD_H = ${J(L.cicdh)};
const cicd = sid => [
  h(CICD_H[0]), fig(sid + '-cicd'), list('TODO: the two populations, the template, Claude Ship, the IT approval before main'),
  h(CICD_H[1]), steps('TODO: the dev pipeline, then the prod pipeline'),
  h(CICD_H[2]), list('TODO'), fig(sid + '-cicd-rules'),
  h(CICD_H[3]), list('TODO: registry and secrets of this scenario')
];
const CHECKED = 'TODO: date vendor facts were checked';

const s0 = {
  id: 's0', short: ${J(L.parts[0])}, title: ${J(L.ptitle[0])},
  thesis: 'TODO: what this portrait is built from (workshops, screens, documents). Everything drawn dashed is still to confirm.',
  subs: ${J(L.asis)}.map((t, i) => ({ title: t[0], short: t[1], blocks: [
    [fig('s0-arch', 'TODO caption'), para('TODO'), steps('TODO: one item per blue step on the diagram')],
    [fig('s0-cicd'), steps('TODO')],
    [fig('s0-infra'), list('TODO: machines, network, sites, identity, data, inference')],
    [list('TODO: one bullet per team or platform outside the audited scope: what it runs and how it touches the platform')],
    [warn('TODO: one item per red letter on the diagrams, A = highest risk')],
    [list('TODO: priorities, in the order the client gave them'), { t: 'table', cls: 'vm', head: ${J(L.usecase)}, rows: [['TODO', 'TODO', 'TODO']] }],
    [cards([['TODO: topic', 'TODO: what is unknown and who can answer']])]
  ][i] }))
};

const s1 = ${scen(1)};
const s2 = ${scen(2)};
const s3 = ${scen(3)};

const synthesis = {
  id: 'synthesis', short: ${J(L.parts[4])}, title: ${J(L.ptitle[4])},
  thesis: 'TODO',
  subs: ${J(L.synth)}.map((t, i) => ({ title: t[0], short: t[1], blocks: [
    [{ t: 'table', cls: 'cmp', head: ['', ...${J(L.cols)}], rows: [
      ...${J(L.rows)}.map(r => [r, 'TODO', 'TODO', 'TODO']),
      { total: true, cells: [${J(L.build)}, 'TODO', 'TODO', 'TODO'] },
      { total: true, cells: [${J(L.run)}, 'TODO', 'TODO', 'TODO'] }] }, small('TODO: the totals repeat the Cost section of each scenario, on the same basis')],
    [list('TODO')],
    [{ t: 'table', cls: 'cmp', head: ['', ...${J(L.cols)}], rows: [['TODO', 'TODO', 'TODO', 'TODO']] }],
    [cards([['TODO', 'TODO']])],
    [{ t: 'story', paras: ['TODO'] }]
  ][i] }))
};

export default {
  lang: '${lang}', file: '${client.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-architecture-audit.html',
  title: ${J(client + (lang === 'fr' ? ' Audit architecture' : ' Architecture Audit'))},
  h1: 'TODO: a title with one <em class="hl">highlighted phrase</em>', lede: 'TODO',
  foot: 'TODO: icon credits, date vendor facts were checked, sources of the as-is.',
  // Scenario parameters: see references/target-stack.md (Adapting to the client). Defaults = reference stack.
  target: {
    client: ${J(client)}, domain: 'TODO.example.com',
    staff: [${J(client + ' staff')}, 'office network or VPN'], externals: ['Partners, suppliers', 'internet'],
    master: { name: 'Snowflake', icon: 'snowflake', sources: [['sap', 'SAP'], ['users', 'CRM']] },
    sites: { dc: ${J(client + ' data centre')}, hq: ${J(client + ' headquarters')}, dr: ${J(client + ' recovery site')} },
    // scenario 1: the GPU server (cards, models of the data pipeline, the language model for users); see target-stack.md
    gpu: { cards: 2, slots: 4 },
    apps: { count: 'TODO', examples: ['TODO'] },
    // departments: the spokes of scenario 3, and in scenario 2 those that build apps in vibe coding
    departments: ['TODO'], systems: [['server', 'TODO']],
    // the ontology layer of every scenario: what the graph links, the glossary languages, one synonym example, one metric
    ontology: { graph: 'TODO: products, customers, sites, suppliers', langs: 'TODO: in the working languages', example: ['TODO: "A" and "B" are one concept.'], metric: 'TODO: a key indicator' }
  },
  parts: [s0, s1, s2, s3, synthesis]
};
`;

const s0 = `// As-is diagrams, in the board format (references/diagram-format.md). Model: <skill>/examples/contoso/diagrams/s0.mjs
// Blue \`step\` numbers follow a request and match the numbered list of the as-is architecture section.
// Red \`mark\` letters are the weak points and match the lettered list of the as-is weak points section, ordered by risk.
const N = (id, icon, label, sub, o) => [id, icon, label, sub || '', o || {}];

const arch = {
  id: 's0-arch', aria: 'TODO: the whole diagram in one paragraph.',
  rows: [
    [{ kind: 'onprem', label: 'TODO hosting', icon: 'building', nodes: [N('todo', 'box', 'TODO', 'to confirm', { dash: true })] }]
  ],
  edges: []
};
const cicd = { id: 's0-cicd', aria: 'TODO: from the developer to production.', rows: [[{ kind: 'lane', label: 'TODO', icon: 'refresh', nodes: [N('dev', 'users', 'TODO', '')] }]], edges: [] };
const infra = { id: 's0-infra', aria: 'TODO: machines, network, sites, and where identity, data and models live.', rows: [[{ kind: 'onprem', label: 'TODO', icon: 'server', nodes: [N('srv', 'server', 'TODO', '')] }]], edges: [] };

export default [arch, cicd, infra];
`;

const facts = `# Fact base · ${client}

Status: stated (the client said it) · measured (seen in a screen, log or export) · assumption (ours, say why) · to confirm.

## Layer 0 · Engagement
| Fact | Status | Source |
|---|---|---|

## Layer 1 · Overview and users
| Fact | Status | Source |
|---|---|---|

## Layer 2 · Compute and hosting
| Fact | Status | Source |
|---|---|---|

## Layer 3 · Network and access
| Fact | Status | Source |
|---|---|---|

## Layer 4 · Identity and security
| Fact | Status | Source |
|---|---|---|

## Layer 5 · Inference and models
| Fact | Status | Source |
|---|---|---|

## Layer 6 · Software and apps
| Fact | Status | Source |
|---|---|---|

## Layer 7 · Data
| Fact | Status | Source |
|---|---|---|

## Layer 8 · CI/CD and delivery
| Fact | Status | Source |
|---|---|---|

## Layer 9 · Use cases and constraints
Class each model need: data pipeline (batch, GPU 1 in scenario 1), users (one model of 20B or less, GPU 2), or too big for the server (cloud).
| Use case | Team | Users | Data class | Model needs | Class | Volume | Status |
|---|---|---|---|---|---|---|---|

## Who builds each app (scenario 2: Dev/IT apps stay on-prem, vibe-coded apps go to their department's Azure spoke)
| App | Built by (Dev/IT or department) | Opened to the internet (keeps the DMZ) | Users | Status |
|---|---|---|---|---|

## Ontology and AI gateway
Business domains and their data owners, glossary terms and synonyms, key metrics and where they are defined today (BI models), guardrails the security team requires.
| Fact | Status | Source |
|---|---|---|

## Contradictions
## Weak points, ranked (A = highest risk)
## Priorities and constraints, in the client's order
`;

const write = (f, c) => { const p = path.join(dir, f); fs.mkdirSync(path.dirname(p), { recursive: true }); if (fs.existsSync(p)) { console.log('kept   ' + p); return; } fs.writeFileSync(p, c); console.log('wrote  ' + p); };
write('audit.mjs', audit);
write('diagrams/s0.mjs', s0);
write('work/facts.md', facts);
fs.mkdirSync(path.join(dir, 'icons'), { recursive: true });
console.log(`\nproject ready (${lang}). Build with: node "${path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), 'build.mjs')}" "${dir}"`);
