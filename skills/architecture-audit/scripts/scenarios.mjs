// The three target scenarios of the reference architecture, as parameterised board diagrams. Always three:
//   s1  Full on-prem : two Kubernetes clusters on client VMs and one bare-metal GPU server, a node of the production
//                      cluster. Small models and the data pipeline run locally (GPU 1: embeddings, rerank, document
//                      reading, image preparation; GPU 2: one language model of 20B parameters at most, for users,
//                      behind NVIDIA Dynamo). The largest models, video and high-volume apps go to the cloud
//                      (Microsoft Foundry, OpenRouter, OpenAI) through the AI gateway. An observability layer gives
//                      usage and cost per app, local GPU included, up to the ROI of each project.
//   s2  Hybrid       : apps split by the team that builds them. Apps of the client Dev/IT team run on the two on-prem
//                      clusters of scenario 1, GPU server included (Dev/IT apps opened to outsiders keep the DMZ); apps
//                      built in vibe coding by business teams run on Azure Container Apps in a hub-and-spoke landing
//                      zone, one spoke per department. Small and medium models run on the GPU server, big ones on
//                      Microsoft Foundry, OpenRouter and OpenAI. One AI gateway (LiteLLM) in the data centre serves both
//                      worlds; vibe-coded apps reach it over the site-to-site VPN. API Management in the shared spoke is
//                      the API gateway of vibe-coded apps; Dev/IT apps keep the API gateway of their cluster.
//   s3  Full cloud   : one Azure landing zone (hub, one spoke per department, a common spoke, an API gateway spoke),
//                      Azure Container Apps, managed databases, Foundry first, Azure AI Gateway as the AI gateway.
// Every scenario also draws the path from users to systems (<s>-flow: users and models change often, the ontology,
// the data and the systems last) and the ontology layer between the data and the models (<s>-ontology).
// Diagrams, same vocabulary everywhere, in the order of the sections:
//   s1: arch, flow, compute, inference, observability, cicd, cicd-rules, data, ontology, software
//   s2: arch, flow, compute, zone, inference, cicd, cicd-rules, data, ontology, software
//   s3: arch, flow, compute, inference, cicd, cicd-rules, data, ontology, software
// Code lives on GitHub Enterprise Cloud in all three, so that Claude Ship works in full; only the runners, the
// registry and the secrets change (s1 Harbor and sealed secrets, s2 and s3 Azure Container Registry and Key Vault).
// Every client-specific word comes from `target` (see DEFAULTS and references/target-stack.md).
// Diagram text stays in English in every deliverable, as in the reference document (vendor vocabulary).

export const DEFAULTS = {
  client: 'Client',
  domain: 'ai.client.com',
  region: 'France Central',
  staff: ['Client staff', 'office network or VPN'],
  externals: ['Partners, suppliers', 'internet'],          // null when no external user reaches the apps
  idp: ['Microsoft Entra ID', 'staff, MFA'],
  extIdp: ['Entra External ID', 'outsiders'],
  master: {
    name: 'Snowflake', icon: 'snowflake', kind: 'snow', what: 'master data',
    sources: [['sap', 'SAP'], ['diamond', 'PIM'], ['users', 'CRM']],
    readers: [['gauge', 'Power BI', 'reports'], ['users', 'Analysts', 'ask with their own rights']],
    bi: ['gauge', 'Power BI']                               // where the ROI per project is read (s1 observability)
  },
  forge: 'github',                                         // GitHub Enterprise Cloud (Claude Ship); 'gitlab' only if the client insists
  review: ['CodeRabbit', 'code review'],
  apps: { count: '20 to 30', examples: ['App A', 'App B'] },
  sites: { dc: 'Client data centre', hq: 'Client headquarters', dr: 'Client recovery site' },
  hosts: 3,
  k8s: 'RKE2',
  sizes: {
    cp: '4 vCPU, 16 GB', worker: '16 vCPU, 128 GB',
    devcp: '4 vCPU, 16 GB', devworker: '8 vCPU, 64 GB', runner: '8 vCPU, 32 GB', registry: '4 vCPU, 16 GB',
    forge: '8 vCPU, 32 GB'                                  // only with a self-managed GitLab
  },
  workers: 3, devWorkers: 2, runners: 2,
  // Scenario 1 GPU server: a bare-metal node of the production cluster, two cards on day one, room for four.
  gpu: {
    card: 'RTX PRO 5000 Blackwell', mem: '48 GB', cards: 2, slots: 4,
    server: '2 CPUs, 64 cores, 512 GB',
    max: '20B',                                             // largest language model on one card
    users: '10 to 15 users at a time',
    // GPU 1, the data pipeline: [icon, label, sub]
    pipeline: [['search', 'Embeddings', 'EmbeddingGemma 2, text and images'], ['checklist', 'Rerank', 'Nemotron Rerank'], ['filecode', 'Document reading', 'Nemotron OCR and Parse'], ['photo', 'Image preparation', 'BiRefNet, background removal']],
    rate: 'about 1,500 images a second',
    // GPU 2, the users: one language model that also reads images
    chat: ['chat', 'Language model', 'Gemma 4 12B or Ministral 3 14B'],
    dev: ['nvidia', 'DGX Spark', 'development inference'] // null when there is no development GPU box
  },
  foundry: ['foundry', 'Microsoft Foundry', 'EU data zone, paid per token'],
  // role of Foundry in scenario 1, where it is the first cloud provider rather than the default place
  foundryRole1: 'For the largest models and the high-volume apps at first, and as the fallback when the GPU server stops.',
  outside: [
    // [icon, label, sub, role when the local GPU is first, role when Foundry is first, contract terms]
    ['route', 'OpenRouter', 'one contract, many model makers', 'For video, image generation and other makers\' models.', 'For what Foundry does not carry: video generation, models from Google, ByteDance and others.', 'European route, zero retention, allowed providers listed, one key and one budget per app.'],
    ['openai', 'OpenAI', 'direct contract', 'For real-time voice end to end, as an option.', 'For the few OpenAI features not yet on Foundry, and as the fallback when Foundry is down.', 'European project, no training on client data, one project and one budget per app.']
  ],
  foundryModels: [['chat', 'Chat and reasoning', 'assistants, agents, document extraction'], ['eye', 'Vision', 'scanned documents, product photos'], ['mic', 'Speech', 'voice, in and out'], ['photo', 'Images', 'generate and edit']],
  // The AI gateway: LiteLLM on-prem (scenario 1, and scenario 2 for both worlds), Azure AI Gateway in scenario 3, with
  // API Management as the interim relay for its private entry and real-time voice.
  gateway: { onprem: 'LiteLLM, pinned copy', cloud: 'Azure AI Gateway', relay: 'API Management' },
  // The API gateway is the only way from an app to a system, to the master-data platform or to another app.
  apiGateway: { onprem: 'open-source gateway, pinned copy', cloud: 'API Management' },
  // Scenario 2: the departments that build apps in vibe coding (one spoke each, the first two drawn). Scenario 3: every
  // department (one spoke each, the first two drawn).
  departments: ['Department A', 'Department B'],
  // The ontology layer between the data and the models, in all three scenarios (<s>-ontology, <s>-flow).
  ontology: {
    graph: 'products, customers, sites, suppliers',          // what the knowledge graph links
    langs: 'in the working languages',                       // glossary languages, e.g. 'FR and EN'
    metrics: null,                                           // where metrics are defined; default '<master> semantic views'
    store: 'Apache Jena Fuseki',                             // the graph server
    example: ['"Client" and "customer" are one concept,', '"store" and "shop" one site type.'],
    metric: 'Net sales',                                     // the metric named in the worked question
    models: { onprem: 'Mistral, Gemini, Gemma', cloud: 'Mistral, Gemini, open models' } // "other models" in <s>-flow
  },
  systems: [['sap', 'SAP'], ['diamond', 'PIM'], ['server', 'Other systems']], // systems of record that stay on-prem
  usage: null,                                              // measured load today, e.g. 'Today the apps use about 200 GB on one server.'
  saas: []                                                  // extra SaaS shown in the overview: [icon, label, sub]
};

const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
function merge(a, b) { const o = { ...a }; for (const k of Object.keys(b || {})) o[k] = isObj(a[k]) && isObj(b[k]) ? merge(a[k], b[k]) : b[k]; return o; }
export const withDefaults = t => merge(DEFAULTS, t || {});

const N = (id, icon, label, sub, o) => [id, icon, label, sub || '', o || {}];
const forgeOf = (T, s) => (typeof T.forge === 'string' ? T.forge : (T.forge[s] || 'github'));
const FORGE = {
  github: { name: 'GitHub', icon: 'github', run: 'ghactions', project: 'GitHub repository', change: 'Pull request', changeSub: 'the only way into main', ci: '.github/workflows/', ciSub: 'calls the two shared pipelines', saasSub: 'one repo per app, Claude Ship', self: false },
  gitlab: { name: 'GitLab', icon: 'gitlab', run: 'terminal', project: 'GitLab project', change: 'Merge request', changeSub: 'the only way into main', ci: '.gitlab-ci.yml', ciSub: 'includes the two shared pipelines', saasSub: 'one project per app', self: true }
};
const short = s => String(s).split(/[ ,]/)[0];
const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '');
const WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];
const Cap = s => s[0].toUpperCase() + s.slice(1);
const andList = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
const idpPanel = T => ({ kind: 'azure', id: 'idp', label: 'Microsoft cloud, sign-in', icon: 'azure', nodes: [N('entra', 'entra', T.idp[0], T.idp[1]), ...(T.externals ? [N('extid', 'entraext', T.extIdp[0], T.extIdp[1])] : [])] });
const masterPanel = (T, sub) => ({ kind: T.master.kind || 'snow', id: 'master', label: T.master.name, icon: T.master.icon, sub: T.master.what, span: 0.85, nodes: [N('mdp', 'grid', 'Data products', sub || 'fed by ' + T.master.sources.map(x => x[1]).join(', '))] });

// ---------------------------------------------------------------- overview, scenario 1
function archS1(T) {
  const F = FORGE[forgeOf(T, 's1')], M = T.master, G = T.gpu;
  const cloud = [N('fnd', T.foundry[0], 'Foundry', 'Microsoft, EU data zone'), ...T.outside.map((o, i) => N('out' + i, o[0], o[1], o[2]))];
  const deliv = F.self
    ? [N('proj', F.icon, F.name, 'one project per app'), N('drun', 'terminal', 'Runners', 'dev and prod'), N('pdev', 'checklist', 'Dev pipeline', 'on every change'), N('pprod', 'rocket', 'Prod pipeline', 'on a version tag')]
    : [N('drun', F.run, 'Runners', 'outbound to ' + F.name), N('reg', 'harbor', 'Harbor', 'images and manifests'), N('pdev', 'checklist', 'Dev pipeline', 'on every change'), N('pprod', 'rocket', 'Prod pipeline', 'on a version tag')];
  return {
    id: 's1-arch',
    aria: `Scenario 1 on one page. Everything ${T.client} builds runs in the ${T.sites.dc} on two Kubernetes clusters made of virtual machines, and on one bare-metal GPU server that is a node of the production cluster. The GPU server starts with ${WORD[G.cards]} cards: the first runs the data pipeline (embeddings, reranking, document reading, image preparation), the second serves users one language model of ${G.max} parameters at most, behind NVIDIA Dynamo. The AI gateway sends each call to the local server first and reaches Microsoft Foundry, ${andList(T.outside.map(o => o[1]))} for the largest models, video and high-volume apps. Confidential data stays local. Staff and outsiders sign in with Microsoft Entra. Apps never call a system directly: the API gateway in the production cluster is the only way to the ${T.client} systems of record, to the data products of ${M.name}, which apps read and never write, and to other apps' APIs. ${F.name} holds one repository per app; ${F.self ? 'its runners' : 'two runner machines in the data centre'} run the dev and prod pipelines${F.self ? '' : ', and Harbor keeps the images and the manifests the clusters pull'}. An observability layer records usage and cost per app. Backups go to object storage and are copied to the recovery site.`,
    rows: [
      [{ w: 150 }, idpPanel(T), masterPanel(T), { w: 260 }],
      [{ w: 150, rows: [
          [{ id: 'usersp', items: [{ gap: 64 }, { nodes: [N('staff', 'laptop', T.staff[0], T.staff[1], { alignY: 'gwi' }), ...(T.externals ? [N('extu', 'phone', T.externals[0], T.externals[1], { alignY: 'fw' })] : [])], cols: 1 }] }],
          [{ kind: 'ext', id: 'saas', label: 'SaaS', icon: 'world', grow: true, nodes: [N('cr', 'chat', T.review[0], T.review[1]), ...T.saas.map((x, i) => N('saas' + i, x[0], x[1], x[2])), ...(F.self ? [] : [N('gh', F.icon, F.name, F.saasSub, { alignY: 'drun' })])], cols: 1 }]] },
        { kind: 'onprem', id: 'dc', label: T.sites.dc, icon: 'building', rows: [
          [...(T.externals ? [{ kind: 'zone', id: 'dmz', label: 'DMZ', icon: 'shield', w: 150, items: [{ gap: 72 }, { nodes: [N('fw', 'firewall', 'Firewall + WAF', 'reverse proxy'), N('gwx', 'traefik', 'Gateway', 'external entry')], cols: 1 }] }] : []),
            { kind: 'k8s', id: 'prod', label: 'Production cluster', icon: 'k8s', sub: `${3 + T.workers} VMs and 1 GPU server`, nodes: [N('gwi', 'traefik', 'Gateway', 'internal entry'), N('apps', 'stack', 'Apps', 'React + API, one namespace each'), N('aigw', 'router', 'AI gateway', 'one address, one key per app'), null, N('apigw', 'plug', 'API gateway', 'the only way to systems and data'), null], cols: 3, rows: [[
              { kind: 'zone', label: 'App data', icon: 'database', span: 0.8, nodes: [N('pg', 'postgres', 'PostgreSQL', 'per app'), N('mongo', 'leaf', 'MongoDB', 'per app')] },
              { kind: 'zone', id: 'gpusrv', label: 'GPU server', icon: 'nvidia', sub: `bare metal, ${G.cards} GPUs, then ${G.slots}`, span: 1.3, nodes: [N('pipe', 'search', 'Data pipeline', 'GPU 1: embeddings, OCR'), N('dyn', 'split', 'Dynamo', `GPU 2: chat, ${G.max} max`)] }]] }],
          [{ kind: 'zone', id: 'deliv', label: 'Delivery', icon: F.run, nodes: deliv, cols: 2 },
            { kind: 'k8sdev', id: 'dev', label: 'Development cluster', icon: 'k8s', sub: `${1 + T.devWorkers} VMs`, span: 1.1, nodes: [N('dapps', 'stack', 'Apps in dev', 'same images as prod'), N('slot', 'slot', 'Test slots', 'AI test agents, three draws'), N('ddb', 'database', 'Dev databases', 'test data only'), N('dgw', 'router', 'AI gateway', 'dev keys')] }],
          [{ kind: 'zone', label: 'Shared by both clusters', icon: 'eye', nodes: [N('mon', 'otel', 'Observability', 'usage and cost per app, logs, traces, GPU'), N('bkp', 'backup', 'Backups', `databases, volumes, cluster state, ${F.self ? F.name : 'Harbor, repo mirrors'}`), N('obj', 'nas', 'Object storage', 'S3, versioned')] }]] },
        { w: 260, rows: [
          [{ kind: 'ext', id: 'outside', label: 'Cloud model providers', icon: 'world', nodes: cloud, notes: ['For the largest models, video and high-volume apps, by the AI gateway only.', '**Confidential data never takes this road. It stays on the GPU server.'] }],
          [{ kind: 'onprem', id: 'systems', label: `${T.client} systems`, icon: 'server', sub: 'of record', nodes: T.systems.map((x, i) => N('sys' + i, x[0], x[1], '')), cols: 3, notes: ['_Reached through the API gateway only.'] }],
          ...(G.dev ? [[{ kind: 'onprem', id: 'hq', label: T.sites.hq, icon: 'building', nodes: [N('devbox', G.dev[0], G.dev[1], G.dev[2])] }]] : []),
          [{ kind: 'onprem', id: 'drsite', label: T.sites.dr, icon: 'building', nodes: [N('dr', 'backup', 'Off-site copies', 'restore, then rebuild')] }]] }]
    ],
    edges: [
      ['staff', 'gwi'], ...(T.externals ? [['extu', 'fw'], ['fw', 'gwx'], ['gwx', '@prod']] : []),
      ['gwi', 'apps'], ['apps', 'aigw'], ['apps', 'apigw'], ['apigw:r', '@systems', { label: 'systems of record', ls: 0 }],
      ['aigw', '@gpusrv', { label: 'local first' }],
      ['@prod', '@idp', { label: 'sign-in' }],
      ['@prod', '@master', { label: 'data products, by the API gateway' }],
      ['aigw:r', '@outside', { label: 'large models', ls: 0 }],
      ...(F.self ? [['proj', 'cr', { dash: true }]] : [['drun', 'gh'], ['gh', 'cr', { dash: true }]]),
      ['@deliv', '@prod', { label: 'prod pipeline' }], ['@deliv', '@dev'],
      ...(G.dev ? [['dgw:r', 'devbox:l', { mx: '@dc:r+7' }]] : [['dgw:r', '@outside', { dash: true, label: 'same providers, dev keys', ls: 0 }]]),
      ['bkp', 'obj'], ['obj:r', 'dr:l', { mx: '@dc:r+7' }]
    ]
  };
}

// ---------------------------------------------------------------- overview, scenario 2 (hybrid)
const deptsOf = T => (T.departments && T.departments.length ? T.departments : DEFAULTS.departments);
function archS2(T) {
  const F = FORGE[forgeOf(T, 's2')], M = T.master, G = T.gpu, D = deptsOf(T), c = short(T.client), gw = short(T.gateway.onprem);
  const spoke = (d, i) => ({ kind: 'vnet', id: 'ds' + i, label: d + ' spoke', icon: 'vnet', items: [
    { row: [{ kind: 'k8s', label: 'Container Apps', icon: 'acaenv', nodes: [N('sa' + i, 'aca', 'Apps', 'vibe-coded by ' + d + ', prod and dev')] }] },
    { nodes: [N('sdb' + i, 'azpg', 'Databases', 'managed'), N('skv' + i, 'keyvault', 'Key Vaults', 'one per app')], cols: 2, minCell: 70 }] });
  return {
    id: 's2-arch',
    aria: `Scenario 2 on one page. Apps are split by the team that builds them. Apps built by the ${T.client} Dev/IT team run in the ${T.sites.dc} as in scenario 1, on two Kubernetes clusters made of virtual machines, with the GPU server of scenario 1 as a bare-metal node of the production cluster: its first card runs the data pipeline, its second serves users one language model of ${G.max} parameters at most, behind NVIDIA Dynamo. ${T.externals ? 'Dev/IT apps opened to outsiders keep their entry in the DMZ. ' : ''}Apps built in vibe coding by business teams run on Azure Container Apps in a hub-and-spoke landing zone in ${T.region}, one spoke per department (${andList(D.slice(0, 2))} as examples), each with its own subscription, network, managed databases and Key Vaults; their users enter through Application Gateway and its web application firewall in the hub. One AI gateway, ${gw}, runs in the production cluster and serves both worlds: Dev/IT apps call it in the data centre, vibe-coded apps over the site-to-site VPN. It sends small and medium models to the GPU server, and big ones to Microsoft Foundry in the shared spoke, over the VPN, and to ${andList(T.outside.map(o => o[1]))} over the internet. Dev/IT apps reach the ${T.client} systems and the data products of ${M.name} through the API gateway of their cluster; vibe-coded apps through API Management in the shared spoke. The shared spoke also holds the GitHub runner that deploys vibe-coded apps, one container registry for every image and the Key Vaults of Dev/IT apps. Everyone signs in with Microsoft Entra. ${F.name} holds one repository per app.`,
    rows: [
      // Fixed widths keep the sign-in and data lines right of the data-centre label, and the outside panel over the data centre.
      [{ ...idpPanel(T), w: 384 }, { ...masterPanel(T, 'read through the API gateways'), w: 206 },
        { kind: 'ext', id: 'outside', label: 'Models outside Azure', icon: 'world', span: 0.95, nodes: T.outside.map((o, i) => N('out' + i, o[0], o[1], o[2])) },
        { kind: 'lane', id: 'inet', label: 'Internet', icon: 'world', sub: 'users of vibe-coded apps', span: 1.1, nodes: [N('iu', 'laptop', T.staff[0], 'business teams'), ...(T.externals ? [N('iext', 'phone', T.externals[0], 'when an app is opened to them')] : [])] }],
      [{ w: 130, rows: [
          [{ id: 'usersp', items: [{ gap: 64 }, { nodes: [N('staff', 'laptop', T.staff[0], T.staff[1], { alignY: 'gwi' }), ...(T.externals ? [N('extu', 'phone', T.externals[0], 'Dev/IT apps opened to them', { alignY: 'fw' })] : [])], cols: 1 }] }],
          [{ kind: 'ext', id: 'saas', label: 'SaaS', icon: 'world', grow: true, nodes: [N('cr', 'chat', T.review[0], T.review[1]), ...T.saas.map((x, i) => N('saas' + i, x[0], x[1], x[2])), N('gh', F.icon, F.name, F.saasSub, { alignY: 'drun' })], cols: 1 }],
          [{ kind: 'onprem', id: 'drsite', label: 'Recovery site', icon: 'building', nodes: [N('dr', 'backup', 'Off-site copies', 'restore, then rebuild')] }]] },
        { kind: 'onprem', id: 'dc', label: T.sites.dc, icon: 'building', span: 1.1, rows: [
          [...(T.externals ? [{ kind: 'zone', id: 'dmz', label: 'DMZ', icon: 'shield', w: 104, items: [{ gap: 72 }, { nodes: [N('fw', 'firewall', 'Firewall + WAF', 'reverse proxy'), N('gwx', 'traefik', 'Gateway', 'external entry')], cols: 1 }] }] : []),
            { kind: 'k8s', id: 'prod', label: 'Production cluster', icon: 'k8s', sub: `${3 + T.workers} VMs + GPU server`, nodes: [N('gwi', 'traefik', 'Gateway', 'internal entry'), N('apps', 'stack', 'Dev/IT apps', 'React + API, one namespace each'), N('apigw', 'plug', 'API gateway', 'systems and data'), null, N('aigw', 'router', 'AI gateway', `${gw}, both worlds`), null], cols: 3, rows: [[
              { kind: 'zone', label: 'Data', icon: 'database', span: 0.7, nodes: [N('pg', 'postgres', 'PostgreSQL', 'per app'), N('mongo', 'leaf', 'MongoDB', 'per app')], cols: 1 },
              { kind: 'zone', id: 'gpusrv', label: 'GPU server', icon: 'nvidia', span: 1.3, nodes: [N('pipe', 'search', 'Data pipeline', 'GPU 1: embeddings, OCR'), N('dyn', 'split', 'Dynamo', `GPU 2: chat, ${G.max} max`)], cols: 1 }]] },
            { kind: 'zone', id: 'systems', label: 'Systems', icon: 'server', w: 96, nodes: T.systems.slice(0, 3).map((x, i) => N('sys' + i, x[0], x[1], '')), cols: 1 }],
          [{ kind: 'zone', id: 'deliv', label: 'Delivery', icon: F.run, nodes: [N('drun', F.run, 'Runners', 'outbound to ' + F.name), N('pdev', 'checklist', 'Dev pipeline', 'on every change'), N('pprod', 'rocket', 'Prod pipeline', 'on a version tag')] }],
          [{ kind: 'k8sdev', id: 'dev', label: 'Development cluster', icon: 'k8s', sub: `${1 + T.devWorkers} VMs`, nodes: [N('dapps', 'stack', 'Apps in dev', 'same images as prod'), N('slot', 'slot', 'Test slots', 'AI test agents, three draws'), N('ddb', 'database', 'Dev databases', 'test data only'), N('dgw', 'router', 'AI gateway', G.dev ? 'dev keys, ' + G.dev[1] : 'dev keys')] }],
          [{ kind: 'zone', label: 'Shared by both clusters', icon: 'eye', nodes: [N('obj', 'nas', 'Object storage', 'S3, versioned'), N('bkp', 'backup', 'Backups', 'databases, volumes, cluster state, repo mirrors'), N('mon', 'otel', 'Observability', 'usage and cost per app, both worlds, GPU')] }]] },
        { kind: 'azure', id: 'lz', label: 'Azure landing zone', icon: 'azure', span: 1.15, rows: [
          [{ kind: 'sub', id: 'hub', label: 'Hub', icon: 'vnet', sub: 'one way in, one way out', nodes: [N('vpn', 'vpngw', 'VPN gateway', `site link to ${c}`), N('agw', 'appgw', 'Application Gateway', 'web firewall'), N('pdns', 'dnsresolver', 'Private DNS', 'private names'), N('fw2', 'azfw', 'Firewall', 'outbound allow-list')] }],
          [{ kind: 'sub', id: 'spokes', label: 'One spoke per department', icon: 'subscription', sub: 'vibe-coded apps, own bill', rows: [[...D.slice(0, 2).map(spoke), { w: 86, nodes: [N('nextd', 'vnet', 'Next department', 'same spoke template', { dash: true })] }]], notes: [`_No public address in a spoke. To ${c}: the gateways only, over the VPN.`] }],
          [{ kind: 'sub', id: 'shared', label: 'Shared spoke', icon: 'subscription', sub: 'kept by IT', nodes: [N('run', 'ghactions', 'Runner', 'deploys the vibe-coded apps'), N('acr', 'acr', 'Registry', 'every app image'), N('ikvs', 'keyvault', 'Key Vaults', 'Dev/IT app secrets'), N('xapim', 'apim', 'API gateway', `${c} systems, one quota per app`), N('fnd', T.foundry[0], T.foundry[1], `called by ${gw}`)], cols: 5 }],
          [{ kind: 'sub', label: 'Management', icon: 'mg', nodes: [N('amon', 'monitor', 'Monitoring', 'logs, metrics'), N('cost', 'cost', 'Cost Management', 'one bill per department'), N('pol', 'policy', 'Policy', 'on every spoke'), N('def', 'defender', 'Defender', 'security posture'), N('abkp', 'backup', 'Backups', 'databases, files')] }]] }]
    ],
    edges: [
      ['staff', 'gwi'], ...(T.externals ? [['extu', 'fw'], ['fw', 'gwx'], ['gwx', '@prod']] : []),
      ['gwi', 'apps'], ['apps', 'apigw'], ['apigw:r', '@systems'], ['apps', 'aigw'], ['aigw', '@gpusrv', { label: 'local first' }],
      ['@prod:t:' + (T.externals ? 0.32 : 0.53), '@idp', { label: 'sign-in' }], ['@prod', '@master', { label: 'data products' }],
      ['@dc', '@outside', { label: 'big models, by the AI gateway' }],
      ['@dc', 'vpn:l', { both: true, label: 'VPN' }],
      ['iu:b', 'agw:t', { my: '@lz:t-7' }], ...(T.externals ? [['iext:b', 'agw:t', { my: '@lz:t-7' }]] : []), ['agw', '@spokes', { label: 'one address per app' }],
      ['@spokes', 'vpn', { label: 'models', lside: 'l' }], ['@spokes', 'xapim', { label: `${c} systems` }],
      ['run', 'acr'],
      ['drun', 'gh'], ['gh', 'cr', { dash: true }],
      ['@deliv', '@prod', { label: 'deploys' }], ['@deliv', '@dev'], ['pprod:r', 'run:l', { mx: '@dc:r+7' }],
      ['bkp', 'obj'], ['obj', 'dr']
    ]
  };
}

// ---------------------------------------------------------------- overview, full cloud (s3)
function archCloud(T) {
  const F = FORGE[forgeOf(T, 's3')], M = T.master;
  const spoke = (d, i) => ({ kind: 'vnet', label: d + ' spoke', icon: 'vnet', items: [
    { row: [{ kind: 'k8s', label: 'Container Apps', icon: 'acaenv', nodes: [N('app' + i, 'aca', 'Apps', T.apps.examples[i] ? T.apps.examples[i] + ' and others' : 'one per app')] }] },
    { nodes: [N('db' + i, 'azpg', 'Databases', 'one per app'), N('kv' + i, 'keyvault', 'Key Vaults', 'one per app')], cols: 2, minCell: 70 }] });
  return {
    id: 's3-arch',
    aria: `Scenario 3 on one page. Everything ${T.client} builds runs in one Azure landing zone, built as a hub and spokes, in ${T.region}. Users enter through one public entry, Application Gateway with its web application firewall, and every app has its own address under ${T.domain}. Each department has its own spoke, which is its own subscription and its own bill, with Container Apps environments, one database and one Key Vault per app. Apps sign users in with Microsoft Entra. The API gateway spoke is the only way from an app to the systems that stay in the ${T.sites.dc}, to the data products of ${M.name}, which apps read and never write, and to other apps' APIs. The common spoke holds shared apps, the registry, the network of the ${F.name}-hosted runners, Microsoft Foundry and the AI gateway, ${T.gateway.cloud}, the only component that reaches the outside model providers. The hub and platform services are shared: firewall, site link, monitoring, cost management, policy and backups copied to a second region.`,
    rows: [
      [{ w: 150 }, idpPanel(T), masterPanel(T), { w: 260 }],
      [{ w: 150, rows: [
          [{ nodes: [N('staff', 'laptop', T.staff[0], 'office, store or home'), ...(T.externals ? [N('extu', 'phone', T.externals[0], T.externals[1])] : [])], cols: 1 }],
          [{ kind: 'ext', label: 'SaaS', icon: 'world', nodes: [N('forge', F.icon, F.name, F.saasSub), N('cr', 'chat', T.review[0], T.review[1]), ...T.saas.map((x, i) => N('saas' + i, x[0], x[1], x[2]))], cols: 1 }]] },
        { kind: 'azure', id: 'lz', label: 'Azure landing zone', icon: 'azure', sub: T.region, rows: [
          [{ kind: 'sub', id: 'entry', label: 'One public entry', icon: 'world', w: 150, nodes: [N('agw', 'appgw', 'Application Gateway', 'web firewall, one address per app'), N('dns', 'dns', 'DNS zone', '*.' + T.domain)], cols: 1 },
            { kind: 'sub', id: 'spokes', label: 'Department spokes', icon: 'subscription', sub: 'own subscription, own bill', span: 2, rows: [T.departments.slice(0, 2).map(spoke)] },
            { kind: 'sub', id: 'apimspoke', label: 'API gateway spoke', icon: 'subscription', nodes: [N('apim', 'apim', 'API gateway', 'API Management')], notes: ['**The only way to systems and data.', `${T.client} systems, ${M.name} data products, other apps.`, '_One product per system, one subscription per app.'] }],
          [{ kind: 'sub', id: 'common', label: 'Common spoke', icon: 'subscription', nodes: [N('run', F.run, 'Runners', `${F.name}-hosted, private network`), N('reg', 'acr', 'Registry', 'versioned images'), N('sapp', 'aca', 'Shared apps', 'used by every department'), N('fnd', T.foundry[0], T.foundry[1], 'EU data zone'), N('aigw', 'aigw', 'AI gateway', T.gateway.cloud + ', budgets, guardrails')] }],
          [{ kind: 'sub', label: 'Hub and platform services', icon: 'vnet', sub: 'shared by every spoke', nodes: [N('fw', 'azfw', 'Firewall', 'outbound allow-list'), N('vpn', 'vpngw', 'Site link', 'VPN, ExpressRoute later'), N('mon', 'monitor', 'Monitoring', 'apps, gateways, model usage'), N('cost', 'cost', 'Cost Management', 'one bill per department'), N('pol', 'policy', 'Policy', 'rules on every subscription'), N('bkp', 'backup', 'Backups', 'databases and files')] }]] },
        { w: 260, rows: [
          [{ kind: 'onprem', id: 'dc', label: T.sites.dc, icon: 'building', nodes: T.systems.map((x, i) => N('sys' + i, x[0], x[1], '')), notes: ['Systems of record stay where they are.', '**Reached by the API gateway only.', '_Nothing else in Azure has a route to this network.'] }],
          [{ kind: 'ext', id: 'outside', label: 'Outside model providers', icon: 'world', nodes: T.outside.map((o, i) => N('out' + i, o[0], o[1], o[2])), notes: ['_By the AI gateway only. Never confidential data.'] }],
          [{ kind: 'azure', id: 'region2', label: 'Azure, second region', icon: 'azure', nodes: [N('dr', 'backup', 'Backup copies', 'restore, then rebuild')] }]] }]
    ],
    edges: [
      ['staff', 'agw'], ...(T.externals ? [['extu', 'agw']] : []),
      ['agw', '@spokes'],
      ['@spokes', '@idp', { label: 'sign-in' }],
      ['@spokes', '@apimspoke'],
      ['@apimspoke', '@master', { label: 'data products, read-only' }],
      ['apim', '@dc', { label: 'site link' }],
      ['aigw', 'fnd', { label: 'Foundry first' }],
      ['aigw:r', '@outside', { label: 'outside models', ls: 0 }],
      ['forge:r', '@common'], ['run', 'reg'], ['forge', 'cr', { dash: true }],
      ['bkp:r', 'dr:l', { mx: '@lz:r+7' }]
    ]
  };
}

// ---------------------------------------------------------------- compute: Kubernetes and VMs (s1, s2)
// Physical hosts are vertical columns crossing the three bands (production, development, delivery), as in the
// reference drawing: one control plane and one worker per host. In scenario 1 the GPU server is a bare-metal
// node of the production cluster, framed on its own on the right of the production band.
function computeOnprem(T, s) {
  const gpu = true, hybrid = s === 's2', H = T.hosts, F = FORGE[forgeOf(T, s)], Z = T.sizes, G = T.gpu;
  const harbor = !hybrid && !F.self;              // s1 keeps images in Harbor; s2 keeps them in Azure
  const ext = !!T.externals;                      // in s2, Dev/IT apps opened to outsiders keep the DMZ
  const cols = H + (gpu ? 1 : 0);
  const colNodes = Array.from({ length: cols }, () => []);
  const grid = items => {
    const rows = [];
    for (const [n, c] of items) { let r = 0; while (rows[r] && rows[r][c]) r++; rows[r] = rows[r] || Array(cols).fill(null); rows[r][c] = n; colNodes[c].push(n[0]); }
    return rows.flat();
  };
  const prod = grid([
    ...Array.from({ length: 3 }, (_, i) => [N('pcp' + i, 'k8s', 'Control-plane VM', Z.cp), i % H]),
    ...(gpu ? [[N('pgpu', 'nvidia', 'GPU server', `${G.server}, ${G.cards} GPUs of ${G.mem}, ${G.slots} slots`), H]] : []),
    ...Array.from({ length: T.workers }, (_, i) => [N('pw' + i, 'k8s', 'Worker VM', Z.worker), i % H])
  ]);
  const gpuCol = gpu ? colNodes[H].slice() : [];
  colNodes[H] = [];
  const dev = grid([[N('dcp', 'k8s', 'Control-plane VM', Z.devcp), 0], ...Array.from({ length: T.devWorkers }, (_, i) => [N('dw' + i, 'k8s', 'Worker VM', Z.devworker), (i + 1) % H])]);
  const delivItems = [
    ...(F.self ? [[N('glvm', F.icon, `${F.name} VM`, Z.forge), 0]] : harbor ? [[N('hbvm', 'harbor', 'Harbor VM', Z.registry), 0]] : []),
    ...Array.from({ length: T.runners }, (_, i) => [N('rn' + i, F.run, `Runner VM, ${i ? 'prod' : 'dev'}`, Z.runner), (i + (F.self || harbor ? 1 : 0)) % H])
  ];
  const deliv = grid(delivItems);
  const nProd = 3 + T.workers, nDev = 1 + T.devWorkers, nDel = delivItems.length, total = nProd + nDev + nDel;
  const sz = k => { const m = /(\d+)\s*vCPU\D+(\d+)\s*GB/.exec(Z[k] || ''); return m ? [+m[1], +m[2]] : [0, 0]; };
  const tally = [['cp', 3], ['worker', T.workers], ['devcp', 1], ['devworker', T.devWorkers], ['forge', F.self ? 1 : 0], ['registry', harbor ? 1 : 0], ['runner', T.runners]]
    .reduce((a, [k, n]) => [a[0] + sz(k)[0] * n, a[1] + sz(k)[1] * n], [0, 0]);
  const band = (kind, id, label, icon, sub, notes, nodes) => ({ kind, id, label, icon, rows: [[{ w: 150, notes: [...(sub ? ['**' + sub] : []), ...notes] }, { nodes, cols }]] });
  const columns = [
    ...Array.from({ length: H }, (_, i) => ({ label: 'Host ' + (i + 1), icon: 'server', nodes: colNodes[i], top: 'prodband', bottom: 'delivband' })),
    ...(gpu ? [{ label: 'GPU server', icon: 'nvidia', sub: 'bare metal', nodes: gpuCol, top: 'prodband', bottom: 'prodband' }] : [])
  ].filter(c => c.nodes.length);
  const right = G.dev ? [[{ kind: 'onprem', label: T.sites.hq, icon: 'building', nodes: [N('devbox', G.dev[0], G.dev[1], 'development inference and research')] }]] : [];
  const az = hybrid ? [{ kind: 'azure', id: 'az', label: 'Azure landing zone', icon: 'azure', sub: 'site-to-site VPN', w: 330, nodes: [N('hub', 'vpngw', 'Hub', 'VPN gateway, firewall'), N('vib', 'aca', 'Vibe-coded apps', 'one spoke per department'), N('acr', 'acr', 'Registry', 'every image'), N('kvs', 'keyvault', 'Key Vaults', 'Dev/IT app secrets')], cols: 2 }] : [];
  return {
    id: s + '-compute',
    aria: `Scenario ${s.slice(1)} Kubernetes and virtual machines${hybrid ? ' for Dev/IT apps' : ''}. ${total} virtual machines run on ${H} hosts of the existing ${T.client} virtualisation platform${gpu ? `, and one new bare-metal GPU server joins the production cluster as a node reserved for models: ${G.server}, ${G.cards} GPUs of ${G.mem} on ${G.slots} slots` : '. There is no GPU'}. The production cluster uses ${nProd} virtual machines, one control-plane machine and one worker on each host. The development cluster uses ${nDev}: one control-plane machine and ${T.devWorkers} workers. ${F.self ? `${F.name} and its runners are` : harbor ? 'Harbor, the image registry, and the pipeline runners are' : 'The pipeline runners are'} ${nDel} more virtual machines outside the clusters. A perimeter firewall, ${ext ? 'a reverse proxy in the DMZ, ' : ''}one virtual address per cluster, replicated volume storage and object storage complete the platform. ${G.dev ? `The ${G.dev[1]} stays at ${T.sites.hq} for development inference. ` : ''}${hybrid ? 'The firewall also carries a site-to-site VPN to the Azure hub, where the registry and the Key Vaults of Dev/IT apps live, and where vibe-coded apps run, one spoke per department.' : ''} Backups are copied to the ${T.sites.dr}. Inside each cluster, every app has its own namespace with a front end, an API, a database in a persistent volume and its secrets.`,
    rows: [
      [{ kind: 'onprem', id: 'dc', label: T.sites.dc, icon: 'building', sub: 'production site, existing virtualisation platform', span: 4, items: [
          { gap: 26 },
          { row: [band('band', 'prodband', 'Production cluster', 'k8s', `${nProd} VMs${gpu ? ' + 1 server' : ''}`, [`_One control plane and one worker on each host. Any one of the ${WORD[H] || H} can fail.`, ...(hybrid ? ['_Dev/IT apps only. Vibe-coded apps run in Azure.'] : []), ...(ext ? [hybrid ? '_Dev/IT apps opened to outsiders keep their own entry.' : '_Apps opened to outsiders run here too, behind their own entry.'] : []), ...(gpu ? ['_The GPU server is a physical node, outside the hypervisor.'] : [])], prod)] },
          { row: [band('banddev', 'devband', 'Development cluster', 'k8s', `${nDev} VMs`, ['_Small on purpose. Same images and same manifests as production.', ...(gpu && G.dev ? [`_Development inference runs on the ${G.dev[1]}.`] : [])], dev)] },
          { row: [band('bandvm', 'delivband', 'Delivery', F.self ? F.icon : F.run, '', [F.self ? `_${F.name} and its runners sit outside the clusters.` : harbor ? '_The registry and the runners sit outside the clusters. Runners call GitHub outbound only.' : '_The runners sit outside the clusters and call GitHub outbound only. Images go to Azure.'], deliv)] },
          { row: [{ kind: 'zone', label: 'Network and storage', icon: 'lan', nodes: [N('fw', 'firewall', 'Perimeter firewall', hybrid ? 'outbound allow-list, VPN to the Azure hub' : 'outbound allow-list'), ...(ext ? [N('waf', 'shield', 'DMZ reverse proxy', hybrid ? 'WAF, for Dev/IT apps opened to the internet' : 'WAF, for apps opened to the internet')] : []), N('vip', 'haproxy', 'Virtual addresses', ext ? 'one entry per cluster, internal and external' : 'one internal entry per cluster'), N('vol', 'nas', 'Volume storage', 'replicated across the worker VMs'), N('obj', 'backup', 'Object storage', 'S3, for backups and files')] }] }] },
        { w: 250, rows: [
          ...right,
          [{ kind: 'onprem', label: T.sites.dr, icon: 'building', nodes: [N('dr', 'backup', 'Backup copies', `databases, volumes, cluster state${harbor ? ', Harbor' : ''}, repo mirrors`)] }],
          [{ kind: 'ext', label: 'Starting sizes', icon: 'gauge', notes: [
            `**Production cluster, ${nProd} VMs`, `_3 control planes: ${Z.cp}`, `_${T.workers} workers: ${Z.worker}`,
            ...(gpu ? ['**GPU server, bare metal', `_${G.server}`, `_${G.cards} GPUs of ${G.mem}, room for ${G.slots}`] : []),
            `**Development cluster, ${nDev} VMs`, `_1 control plane: ${Z.devcp}`, `_${T.devWorkers} workers: ${Z.devworker}`,
            `**Delivery, ${nDel} VMs`, ...(F.self ? [`_${F.name}: ${Z.forge}`] : harbor ? [`_Harbor: ${Z.registry}`] : []), `_${T.runners} runners: ${Z.runner}`,
            '**Total', `_${total} VMs, ${tally[0]} vCPU, ${tally[1]} GB of memory, plus disks, and the GPU server.`, ...(hybrid ? ['_Images and secrets live in Azure: no registry VM.', '_Vibe-coded apps run in Azure: the production workers may shrink.'] : []),
            '_Starting points, to re-size after the app inventory.', ...(T.usage ? ['_' + T.usage] : [])] }]] }],
      [{ kind: 'k8s', label: 'Inside each cluster', icon: 'k8s', sub: 'the same in development and in production', nodes: [N('ns', 'box', 'One namespace per app', 'closed to the others'), N('ife', 'template', 'Front end', 'container'), N('iapi', 'api', 'API', 'container, 2 or more copies'), N('idb', 'postgres', 'Database', 'container, run by an operator'), N('ivol', 'nas', 'Persistent volume', 'replicated, backed up'), N('isec', 'lock', 'Kubernetes Secrets', hybrid ? 'synced from Key Vault' : 'opened from sealed files'), N('igw', 'plug', 'API gateway', 'own namespace: the only way out to systems and data')] }, ...az]
    ],
    columns,
    edges: [['obj:r', 'dr:l', { mx: '@dc:r+7' }], ['ife', 'iapi'], ['iapi', 'idb'], ['idb', 'ivol'], ...(hybrid ? [['fw:b', '@az:t', { my: '@dc:b+7' }]] : [])]
  };
}

// ---------------------------------------------------------------- landing zone for vibe-coded apps (s2)
function zoneS2(T) {
  const D = deptsOf(T), c = short(T.client), gw = short(T.gateway.onprem);
  const spoke = (d, i) => ({ kind: 'sub', id: 'ds' + i, label: d + ' spoke', icon: 'subscription', sub: i ? 'same template' : 'one per department', rows: [
    [{ kind: 'k8s', label: 'Production', icon: 'acaenv', nodes: [N('pa' + i, 'aca', 'Apps', 'vibe-coded, two copies or more'), N('pd' + i, 'azpg', 'Databases', 'one per app, managed'), N('pk' + i, 'keyvault', 'Key Vaults', 'one per app')] }],
    [{ kind: 'k8sdev', label: 'Development', icon: 'acaenv', nodes: [N('da' + i, 'aca', 'Apps', 'dev and test revisions'), N('dd' + i, 'azpg', 'Databases', 'test data only'), N('dk' + i, 'keyvault', 'Key Vaults', 'dev secrets')] }]],
    notes: [i ? '_A new department: a new spoke, same template.' : `_No public address. To ${c}: the gateways only.`] });
  return {
    id: 's2-zone',
    aria: `Scenario 2 landing zone, for vibe-coded apps only, in ${T.region}. The landing zone is a hub and two kinds of spoke, each in its own subscription. The hub holds what every spoke shares: Application Gateway with its web application firewall as the only public entry, the public DNS zone for ${T.domain}, the outbound firewall, private DNS and the VPN gateway to the ${T.sites.dc}. Each department that builds apps in vibe coding has its own spoke (${andList(D.slice(0, 2))} as examples), with a production and a development Container Apps environment, each with the apps of the department, one managed database and one Key Vault per app. A new department gets a new spoke from the same template. The shared spoke is kept by IT: Microsoft Foundry on a private endpoint, called by the AI gateway ${gw} in the data centre over the VPN; API Management, the API gateway through which vibe-coded apps reach the ${T.client} systems; the Key Vaults of Dev/IT apps, which the clusters sync; the GitHub-hosted runner that deploys vibe-coded apps; and the registry of every image. Vibe-coded apps call models through ${gw} in the data centre, over the VPN, which meters tokens per app for both worlds. Management holds monitoring, cost management, budgets, policy, security posture and backups copied to a second region.`,
    rows: [
      [{ kind: 'azure', id: 'lz', label: 'Azure landing zone', icon: 'azure', sub: T.region + ', three availability zones, vibe-coded apps only', span: 4, rows: [
          [{ kind: 'sub', id: 'hub', label: 'Hub', icon: 'vnet', sub: `what every spoke shares: one way in, one way out, one link to ${c}`, nodes: [N('agw', 'appgw', 'Application Gateway', 'web firewall, the only public entry'), N('dns', 'dns', 'Public DNS', '*.' + T.domain), N('fw', 'azfw', 'Firewall', 'outbound allow-list'), N('pdns', 'dnsresolver', 'Private DNS', 'names of private services'), N('vpn', 'vpngw', 'VPN gateway', 'site link, ExpressRoute later')] }],
          [...D.slice(0, 2).map(spoke),
            { kind: 'sub', id: 'shared', label: 'Shared spoke', icon: 'subscription', sub: 'kept by IT', span: 0.85, nodes: [N('fnd', T.foundry[0], T.foundry[1], `private endpoint, called by ${gw}`), N('apim', 'apim', 'API gateway', 'one product per system, no public address'), N('ikvs', 'keyvault', 'Key Vaults', 'Dev/IT apps, synced on-prem'), N('run', 'ghactions', 'Runner', 'GitHub-hosted, deploys the vibe-coded apps'), N('acr', 'acr', 'Registry', 'every app image, Dev/IT and vibe-coded')], cols: 2 }],
          [{ kind: 'sub', label: 'Management', icon: 'mg', sub: 'one place to watch, to budget and to audit', nodes: [N('mon', 'monitor', 'Monitoring', 'logs, metrics, traces'), N('cost', 'cost', 'Cost Management', 'cost per subscription, so per department'), N('bud', 'budgets', 'Budgets', 'alerts per department'), N('pol', 'policy', 'Policy', 'rules applied to every subscription'), N('def', 'defender', 'Defender', 'security posture'), N('bkp', 'backup', 'Backups', 'databases and files')] }]] },
        { w: 240, rows: [
          [{ kind: 'onprem', id: 'dc', label: T.sites.dc, icon: 'building', nodes: [N('dcgw', 'router', 'AI gateway', `${gw}, local models`), N('sys', 'server', `${c} systems`, T.systems.map(x => x[1]).join(', ') + ', Dev/IT apps')] }],
          [{ kind: 'azure', label: 'Azure, second region', icon: 'azure', nodes: [N('dr', 'backup', 'Backup copies', 'databases and files, locked against deletion')] }],
          [{ kind: 'box', label: 'How the bill is split', icon: 'cost', notes: ['**Department spoke', '_Its subscription is the bill of one department: apps, databases and vaults, dev and prod.', '**Hub, shared spoke, management', '_Kept by IT, or split between departments by a yearly key.', '**Model tokens', `_Metered per app by ${gw} in the data centre, for Dev/IT and vibe-coded apps alike.`, '**Dev/IT apps', `_Run on ${c} hardware, outside this bill.`, '_Every resource carries two tags, app and owner.'] }]] }],
      [{ kind: 'k8s', label: 'Inside each container app', icon: 'aca', sub: 'the same in development and in production', nodes: [N('icopy', 'copy', 'Two or more copies', 'in separate zones, more under load'), N('ife', 'template', 'Front end', 'container'), N('iapi', 'api', 'API', 'container, in the same copy'), N('idb', 'azpg', 'Database', 'managed service, private endpoint'), N('ikv', 'keyvault', 'Key Vault', 'secrets, read by the app only'), N('iid', 'mi', 'Managed identity', 'no password to the database, the vault or the gateways')] }]
    ],
    edges: [
      ...D.slice(0, 2).map((d, i) => ['@hub', '@ds' + i, { both: true, label: 'peering' }]), ['@hub', '@shared', { both: true, label: 'peering' }],
      ['vpn', '@dc', { label: 'VPN' }], ['pa0', 'pd0'], ['da0', 'dd0'], ['run', 'acr'],
      ['bkp:r', 'dr:l', { mx: '@lz:r+7' }], ['ife', 'iapi'], ['iapi', 'idb']
    ]
  };
}

// ---------------------------------------------------------------- compute: landing zone (s3)
function computeCloud(T) {
  const F = FORGE[forgeOf(T, 's3')];
  return {
    id: 's3-compute',
    aria: `Scenario 3 landing zone and Container Apps. The landing zone is a hub and three kinds of spoke, each in its own subscription, in ${T.region}. The hub holds Application Gateway with its web application firewall as the only public entry, the public DNS zone for ${T.domain}, the firewall with its outbound allow-list, private DNS and the site link to the ${T.sites.dc}. A department spoke holds two Container Apps environments, production and development, with one container app, one managed database and one Key Vault per app. The common spoke holds shared apps, the AI gateway, Microsoft Foundry, the network of the ${F.name}-hosted runners and the registry. The API gateway spoke holds API Management with no public address: the only way from an app to the systems in the data centre, to the master-data products and to other apps' APIs. Management holds monitoring, cost management, budgets, policy, security posture and backups copied to a second region.`,
    rows: [
      [{ kind: 'azure', id: 'lz', label: 'Azure landing zone', icon: 'azure', sub: T.region + ', three availability zones', span: 4, rows: [
          [{ kind: 'sub', id: 'hub', label: 'Hub', icon: 'vnet', sub: 'one way in, one way out, one link to the data centre', nodes: [N('agw', 'appgw', 'Application Gateway', 'web firewall, the only public entry'), N('dns', 'dns', 'Public DNS', '*.' + T.domain), N('fw', 'azfw', 'Firewall', 'outbound allow-list'), N('pdns', 'dnsresolver', 'Private DNS', 'names of private services'), N('vpn', 'vpngw', 'Site link gateway', 'VPN, ExpressRoute later')] }],
          [{ kind: 'sub', id: 'dspoke', label: 'Department spoke', icon: 'subscription', sub: 'one per department', span: 1.1, rows: [
              [{ kind: 'k8s', label: 'Production', icon: 'acaenv', nodes: [N('papp', 'aca', 'Container apps', 'one per app'), N('pdb', 'azpg', 'Databases', 'PostgreSQL or MongoDB'), N('pkv', 'keyvault', 'Key Vaults', 'one per app')] }],
              [{ kind: 'k8sdev', label: 'Development', icon: 'acaenv', nodes: [N('dapp', 'aca', 'Container apps', 'dev and test revisions'), N('ddb', 'azpg', 'Databases', 'test data only'), N('dkv', 'keyvault', 'Key Vaults', 'dev secrets')] }]], notes: ['_No public address in a spoke. Private endpoints only.'] },
            { kind: 'sub', id: 'cspoke', label: 'Common spoke', icon: 'subscription', sub: 'shared apps and services', span: 1.1, rows: [
              [{ kind: 'k8s', label: 'Production', icon: 'acaenv', nodes: [N('sapp', 'aca', 'Shared apps', 'used by everyone'), N('aigw', 'aigw', 'AI gateway', T.gateway.cloud + ', the only way to models'), N('fnd', T.foundry[0], T.foundry[1], 'models in the EU data zone')] }],
              [{ kind: 'k8sdev', label: 'Development', icon: 'acaenv', nodes: [N('sdapp', 'aca', 'Shared apps', 'dev and test revisions'), N('run', F.run, 'Runners', `${F.name}-hosted, one per job`), N('reg', 'acr', 'Registry', 'images, by version')] }]], notes: ['_Paid by all: split between departments by an agreed key.'] },
            { kind: 'sub', id: 'aspoke', label: 'API gateway spoke', icon: 'subscription', span: 0.6, nodes: [N('apim', 'apim', 'API gateway', 'API Management, no public address')], notes: ['**One product per system and per data product.', 'One identity and one subscription per calling app.', 'Development apps reach test systems only.', '_The only spoke routed to the data centre, and the only way from an app to systems and data.'] }],
          [{ kind: 'sub', label: 'Management', icon: 'mg', sub: 'one place to watch, to budget and to audit', nodes: [N('mon', 'monitor', 'Monitoring', 'logs, metrics, traces'), N('cost', 'cost', 'Cost Management', 'per subscription and per app'), N('bud', 'budgets', 'Budgets', 'alerts per department and app'), N('pol', 'policy', 'Policy', 'rules on every subscription'), N('def', 'defender', 'Defender', 'security posture'), N('bkp', 'backup', 'Backups', 'databases and files')] }]] },
        { w: 240, rows: [
          [{ kind: 'onprem', id: 'dc', label: T.sites.dc, icon: 'building', nodes: [N('sys', 'server', `${T.client} systems`, T.systems.map(x => x[1]).join(', '))] }],
          [{ kind: 'azure', label: 'Azure, second region', icon: 'azure', nodes: [N('dr', 'backup', 'Backup copies', 'locked against deletion')] }],
          [{ kind: 'box', label: 'How the bill is split', icon: 'cost', notes: ['**Department spoke', '_Its subscription is its bill: apps, databases and vaults, dev and prod.', '**Common spoke', '_Split between departments by a key agreed once a year.', '**Model tokens', '_Metered per app by the AI gateway, charged to the department of the app.', '_Every resource carries two tags, app and owner.'] }]] }],
      [{ kind: 'k8s', label: 'Inside each container app', icon: 'aca', sub: 'the same in development and in production', nodes: [N('icopy', 'copy', 'Two or more copies', 'in separate zones, more under load'), N('ife', 'template', 'Front end', 'container'), N('iapi', 'api', 'API', 'container, in the same copy'), N('idb', 'azpg', 'Database', 'managed service, private endpoint'), N('ikv', 'keyvault', 'Key Vault', 'secrets, read by the app only'), N('iid', 'mi', 'Managed identity', 'no password to the database or the gateways')] }]
    ],
    edges: [
      ['@hub', '@dspoke', { both: true, label: 'peering' }], ['@hub', '@cspoke', { both: true, label: 'peering' }], ['@hub', '@aspoke', { both: true, label: 'peering' }],
      ['vpn', '@dc', { label: 'site link' }], ['papp', 'pdb'], ['dapp', 'ddb'], ['aigw', 'fnd'], ['run', 'reg'],
      ['bkp:r', 'dr:l', { mx: '@lz:r+7' }], ['ife', 'iapi'], ['iapi', 'idb']
    ]
  };
}

// ---------------------------------------------------------------- inference
// s1 and s2 share the GPU server and LiteLLM in the data centre; in s2 vibe-coded apps call it from Azure over the VPN.
// s3 has no GPU: Azure AI Gateway in the common spoke, Foundry first.
function inference(T, s) {
  const local = s !== 's3', hybrid = s === 's2', cloud = s === 's3', C = T.client, G = T.gpu;
  const outNames = T.outside.map(o => o[1]);
  const names = ['Foundry', ...outNames];
  const callers = { kind: 'lane', label: 'Who calls a model', icon: 'users', w: 220, cols: 1, nodes: hybrid
    ? [N('capps', 'stack', 'Dev/IT apps', 'data centre network'), N('vapps', 'aca', 'Vibe-coded apps', 'Azure spokes, over the VPN'), N('cpipe', 'agent', 'Pipeline agents', 'conformity review, tests, release notes'), N('cdev', 'terminal', 'Development', 'apps in dev, developers')]
    : [N('capps', cloud ? 'aca' : 'stack', 'Apps in production', cloud ? 'in every spoke' : 'internal and external'), N('cpipe', 'agent', 'Pipeline agents', 'conformity review, tests, release notes'), N('cdev', 'terminal', 'Development', 'apps in dev, developers')] };
  const gateway = { kind: cloud ? 'azure' : 'onprem', id: 'gwp', label: 'AI gateway', icon: cloud ? 'aigw' : 'router', sub: cloud ? `${T.gateway.cloud}, common spoke` : hybrid ? `${short(T.gateway.onprem)}, in the data centre` : `${short(T.gateway.onprem)}, one per cluster`, w: 300,
    nodes: [N('gw', cloud ? 'aigw' : 'router', 'One address for every app', 'speaks the OpenAI API, models and tools')],
    notes: ['**On every call',
      cloud ? 'Checks the identity of the calling app.' : hybrid ? 'Checks the key of the calling app. Vibe-coded apps keep it in their Key Vault.' : 'Checks the key of the calling app.',
      'Applies its budget, its quota and its guardrails.',
      local ? 'Picks the place from the class of the data and the size of the job.' : 'Picks the provider from the class of the data.',
      local ? 'Records usage and cost per app, with its tags.' : 'Records tokens and cost per app.',
      'Keeps no prompt and no answer.',
      '**The only way out',
      'Provider keys exist here only. Tool calls to MCP servers pass here too, one grant per app.',
      cloud ? `Only the gateway may reach the providers outside Azure, and ${WORD[outNames.length]} names only: ${andList(outNames)}.`
        : hybrid ? `Only the gateway calls Foundry, over the VPN, and ${WORD[outNames.length]} names on the internet: ${andList(outNames)}.`
          : `Only the gateway may reach the internet for models, and only ${WORD[names.length]} names: ${andList(names)}.`,
      ...(cloud ? [`_${T.gateway.relay} relays the private entry and real-time voice until ${T.gateway.cloud} covers them.`] : []),
      '**One dialect',
      local ? `Dynamo, NIM, ${andList(names)} all speak the OpenAI API. An app changes model by changing a name.`
        : `The ${WORD[names.length]} providers speak the OpenAI API. An app changes model by changing a name.`] };
  const outRole = o => (local ? o[3] : o[4] || o[3]);
  const outside = local
    ? { kind: 'ext', id: 'outside', label: hybrid ? `Cloud · Foundry over the VPN, ${andList(outNames)} over the internet` : `Cloud · ${WORD[names.length]} providers, for what the server does not carry`, icon: 'world',
        rows: [[{ nodes: [N('ofnd', T.foundry[0], T.foundry[1], hybrid ? 'shared spoke, private endpoint' : T.foundry[2])], notes: ['**' + T.foundryRole1, '_Models sold by Microsoft, European data zone, no training on client data.'] },
          ...T.outside.map((o, i) => ({ nodes: [N('out' + i, o[0], o[1], o[2])], notes: ['**' + outRole(o), '_' + (o[5] || 'One key and one budget per app. No training on client data.')] }))]] }
    : { kind: 'ext', id: 'outside', label: `Outside Azure · ${WORD[outNames.length]} more providers, direct contracts`, icon: 'world',
        rows: [T.outside.map((o, i) => ({ nodes: [N('out' + i, o[0], o[1], o[2])], notes: ['**' + outRole(o), '_' + (o[5] || 'One key and one budget per app. No training on client data.')] }))] };
  let first;
  if (local) {
    first = { kind: 'onprem', id: 'local', label: 'Local · GPU server, a bare-metal node of the production cluster', icon: 'nvidia',
      rows: [[
        { kind: 'band', id: 'gpu1', label: `GPU 1 · data pipeline · ${G.mem}`, icon: 'gpu', nodes: [N('queue', 'refresh', 'Work queue', 'documents, photos, product sheets'), ...G.pipeline.map((m, i) => N('pm' + i, m[0], m[1], m[2]))], cols: 2, notes: [`_Batch work, ${G.rate} as a target. It waits when users need the card.`] },
        { kind: 'band', id: 'gpu2', label: `GPU 2 · users · ${G.mem}`, icon: 'gpu', nodes: [N('dyn', 'split', 'NVIDIA Dynamo', 'one OpenAI address, routes and scales'), N('llm', G.chat[0], G.chat[1], G.chat[2])], cols: 1, notes: [`_One model of ${G.max} parameters at most, which also reads images, for ${G.users}.`] }]],
      notes: ['The KAI Scheduler puts users first. If the users\' card fails, the model restarts on the pipeline card and the pipeline waits in its queue.',
        ...(hybrid ? ['Vibe-coded apps use these models too, over the VPN. If the link drops, their model calls stop.'] : []),
        '!Day one has one card per role. If the server stops, standard calls go to the cloud and confidential work waits.'] };
  } else {
    first = { kind: 'azure', id: 'local', label: 'Azure · Microsoft Foundry, in the common spoke', icon: 'foundry',
      nodes: T.foundryModels.map((m, i) => N('fm' + i, m[0], m[1], m[2])),
      notes: ['The default place. Paid per token on the Azure invoice: nothing to buy, nothing to run.', 'Models sold by Microsoft run in the European data zone: prompts stay in the EU and are not used for training.', 'Only the gateway may call it, on a private path, with its Azure identity. There is no key to keep.',
        '!Capacity is shared with other customers: at peak hours, requests can be throttled.', '_Reserved capacity removes that risk for a fixed monthly price, once the real volume is known.'] };
  }
  const dev = local
    ? (G.dev
      ? { kind: 'zone', label: 'Development · the ' + G.dev[1], icon: 'flask', rows: [[{ w: 150, nodes: [N('devbox', G.dev[0], G.dev[1], 'at ' + T.sites.hq)] }, { notes: ['NIM runs on it with the same API as production, and the same language model can be loaded. It is slower, and it stands alone.', 'It serves the development cluster, the test slots and research.', '**Production never calls it.'] }]] }
      : { kind: 'zone', label: 'Development', icon: 'flask', notes: ['Development calls the same places through its own gateway, with its own keys and small budgets.'] })
    : { kind: 'lane', label: 'Development · same providers, separate budgets', icon: 'flask', rows: [[{ w: 150, nodes: [N('dbud', 'gauge', 'Dev budgets', 'small, per app')] }, { notes: [`Development apps call the same ${WORD[names.length]} providers, through the same gateway, with their own identities and small budgets.`, 'Test revisions and pipeline agents use them too.', G.dev ? `**No ${G.dev[1]} and no GPU anywhere.` : '**No GPU anywhere.'] }]] };
  const which = { kind: 'lane', label: local ? 'Which place answers' : 'Which provider answers', icon: 'split', span: 1.05, pills: local
    ? [['confidential', 'x', 'Local only. The request never leaves the data centre.'], ['standard', 'i', hybrid ? 'Local first, for small and medium models. Foundry when the server is busy or stopped.' : 'Local first. Foundry when the server is busy or stopped.'], ['too big for the server', '', 'Cloud: the largest models, video, real-time voice, high-volume apps.']]
    : [['confidential', 'x', 'Foundry only: models sold by Microsoft, European data zone.'], ['standard', 'i', `Foundry first. ${andList(outNames.slice().reverse()).replace(' and ', ' or ')} when Foundry is down.`], ['not on Foundry', '', outNames.length === 2 ? `${outNames[0]} for other makers. ${outNames[1]} for its newest features.` : `${andList(outNames)}, by the gateway only.`]] };
  const bottom = local
    ? [{ kind: 'lane', label: 'The NVIDIA stack on the GPU server, layer by layer', icon: 'stack', nodes: [N('l1', 'server', 'GPU server', `bare metal, ${G.slots} slots, ${G.cards} used`), N('l2', 'nvidia', 'GPU Operator', 'pinned driver, GPU metrics'), N('l3', 'k8s', 'KAI Scheduler', 'users first, the pipeline waits'), N('l4', 'nvidia', 'NIM Operator', 'caches and serves each model'), N('l5', 'split', 'NVIDIA Dynamo', 'routes and scales the language model'), N('l6', 'router', 'AI gateway', 'one address, keys, budgets, guardrails'), N('l7', 'certificate', 'AI Enterprise', 'licence per GPU, long-term branch')] },
       { kind: 'lane', label: 'How it grows, without changing the software', icon: 'gauge', nodes: [N('g1', 'server', 'Day one', `${G.cards} cards: pipeline and users`), N('g2', 'gpu', 'Step 2', `cards ${G.cards + 1} and ${G.slots}, in the free slots`), N('g3', 'server2', 'Step 3', 'a second identical server: redundancy, then more')] }]
    : [{ kind: 'lane', label: 'How the cost of models reaches the right department', icon: 'cost', nodes: [N('c1', 'aca', 'App', 'calls with its own identity'), N('c2', 'aigw', 'AI gateway', 'counts tokens per app and per model'), N('c3', 'budgets', 'Monthly budget', 'per app: an alert, then a stop'), N('c4', 'appinsights', 'Usage log', 'who, which model, how many tokens'), N('c5', 'certificate', `${Cap(WORD[names.length])} invoices`, `${andList(['Azure', ...outNames])}: checked against the log`), N('c6', 'cost', 'Monthly statement', 'tokens and price, per app'), N('c7', 'building', 'Department', 'pays for its apps')] }];
  const chain = (p, n) => Array.from({ length: n - 1 }, (_, i) => [p + (i + 1), p + (i + 2)]);
  return {
    id: s + '-inference',
    aria: `Scenario ${s.slice(1)} inference. ${hybrid ? 'Dev/IT apps in the data centre, vibe-coded apps in their Azure spokes over the VPN, the pipeline agents and development' : 'Apps in production, the pipeline agents and development'} all call one AI gateway, ${cloud ? `${T.gateway.cloud} in the common spoke,` : `${short(T.gateway.onprem)}${hybrid ? ' in the data centre' : ''},`} which speaks the OpenAI API, checks the calling app, applies its budget, its quota and its guardrails, picks the place from the class of the data and records the cost. Tool calls to MCP servers pass through it too, one grant per app. ${local
      ? `The local place is one bare-metal GPU server, a node of the production cluster, with ${WORD[G.cards]} ${G.card} cards of ${G.mem}. GPU 1 runs the data pipeline from a work queue: ${andList(G.pipeline.map(m => m[1].toLowerCase()))}. GPU 2 serves users one language model of ${G.max} parameters at most, which also reads images, behind NVIDIA Dynamo, for ${G.users}. The KAI Scheduler puts users first. Confidential data stays local. Microsoft Foundry${hybrid ? ', reached over the VPN,' : ''} ${andList(outNames)} serve what the server does not carry: the largest models, video, real-time voice and high-volume apps.${G.dev ? ` Development uses the ${G.dev[1]} at ${T.sites.hq} with the same API.` : ''} The NVIDIA stack is built in layers: GPU server, GPU Operator, KAI Scheduler, NIM Operator, Dynamo, the AI gateway, under the NVIDIA AI Enterprise licence. Capacity grows to ${G.slots} cards, then to a second identical server, without changing the software.`
      : `No model runs on a machine that ${C} operates. Microsoft Foundry, in the common spoke, deployed in the European data zone and paid per token, is the default place and the only one for confidential data, for ${andList(T.foundryModels.map(m => m[1].toLowerCase()))}. ${andList(outNames)} serve what Foundry does not, reached by the gateway only. ${T.gateway.relay} relays the private entry and real-time voice until ${T.gateway.cloud} covers them. The cost of models reaches the right department in a chain, from the app identity to a monthly statement.`}`,
    rows: [[callers, gateway, { span: 1, rows: [[first], [outside]] }], [dev, which], ...bottom.map(b => [b])],
    edges: [
      ...['capps', ...(hybrid ? ['vapps'] : []), 'cpipe', 'cdev'].map(id => [id + ':r', 'gw:l', { mx: '@gwp:l-8', dash: id === 'cdev' }]),
      ['gw:r', '@local', local ? { label: 'local first', ls: 0 } : {}],
      ['gw:r', '@outside'],
      ...(local ? [['queue', 'pm0'], ['dyn', 'llm'], ...chain('l', 7), ...chain('g', 3)] : chain('c', 7))
    ]
  };
}

// ---------------------------------------------------------------- observability, usage and cost per app, up to ROI (s1)
function observability(T) {
  const M = T.master, bi = M.bi || ['gauge', 'Power BI'], gw = short(T.gateway.onprem);
  return {
    id: 's1-observability',
    aria: `Scenario 1 observability, from each model call to the ROI of each project. Every call from an app or an agent carries tags (app, use case, feature, a pseudonymised user, environment, data class, business object), set by the model client of the template; the AI gateway refuses a call without them. The AI gateway, ${gw}, gives each app one key and one budget and records for every call the app, the tags, the model, the tokens, the audio seconds or images, the latency and the cost; local models get an internal price per token, minute or image, set from the real cost of the GPUs. Calls go to the GPU server (Dynamo and NIM) or to the outside providers, paid per token. Dynamo and NIM know the model, not the app: only the gateway knows who called. The gateway sends traces and logs to an OpenTelemetry collector, which masks the content and passes them to Langfuse and Loki; Prometheus reads the counters of the gateway, Dynamo, NIM and the GPUs; Grafana shows usage, cost, latency and GPU per app. Confidential calls keep counters only. Each month OpenCost splits the full cost of the GPUs (depreciation, measured energy, licences, people) between the models, which gives the internal price, then the cost per app, local and outside. Usage and cost per app are loaded every night into ${M.name}, with no prompt, and ${bi[1]} crosses them with the business data and the value file of each project to give its ROI.`,
    rows: [
      [{ kind: 'lane', id: 'o1', label: '1 · Every call is tagged', icon: 'tag', nodes: [N('oapps', 'stack', 'Apps and agents', 'through the model client of the template')],
          mono: [['app', 'from the app key'], ['use_case', 'contract-reading'], ['feature', 'draft-reply'], ['user', 'a pseudonymised id'], ['env', 'dev or prod'], ['data_class', 'confidential, standard'], ['business_id', 'an order, a ticket']],
          notes: ['**A call without tags is refused.', '_The template sets the tags: no app code has to think of it.'] },
        { kind: 'onprem', id: 'o2', label: '2 · AI gateway', icon: 'router', sub: gw, nodes: [N('ogw', 'router', 'AI gateway', 'one key and one budget per app')],
          notes: ['**For every call it records', 'app, tags, model, tokens, audio seconds, images, latency and cost.', '**Local models have a price', 'an internal price per token, minute or image, set from the real cost of the GPUs.', '_Counters to Prometheus, traces to the collector.'] },
        { kind: 'onprem', id: 'o3', label: '3 · Models', icon: 'nvidia', items: [{ nodes: [N('oloc', 'nvidia', 'GPU server', 'Dynamo and NIM')] }, { gap: 70 }, { nodes: [N('oext', 'world', 'Outside providers', `Foundry, ${andList(T.outside.map(o => o[1]))}, per token`)] },
          { notes: ['_Dynamo and NIM know the model, not the app: only the gateway knows who called. DCGM gives load and energy per card; the pipeline, its queue and rate.'] }] },
        { kind: 'onprem', id: 'o4', label: '4 · Collect', icon: 'otel', items: [{ nodes: [N('otel', 'otel', 'OpenTelemetry Collector', 'traces and logs, masks the content')] }, { gap: 70 }, { nodes: [N('prom', 'prometheus', 'Prometheus', 'gateway, Dynamo, NIM and DCGM metrics')] },
          { notes: ['_Confidential calls: counters only, never the prompt or the answer.', '_Other calls: content masked, kept 30 days, for debugging and tests. Owner access only.'] }] },
        { kind: 'onprem', id: 'o5', label: '5 · Store and read', icon: 'eye', items: [{ nodes: [N('lf', 'eye', 'Langfuse', 'traces, sessions, users, scores')] }, { gap: 70 }, { nodes: [N('graf', 'grafana', 'Grafana', 'usage, cost, latency and GPU, per app')] }, { nodes: [N('loki', 'filecode', 'Loki', 'app and gateway logs')] }] }],
      [{ kind: 'lane', id: 'o6', label: '6 · From cost to ROI, project by project', icon: 'percent', nodes: [N('gpuc', 'gpu', 'Cost of the GPUs', 'depreciation, energy from DCGM, licences, people'), N('ocost', 'percent', 'OpenCost', 'splits it by model'), N('price', 'tag', 'Internal price', 'per token, minute or image, in the gateway'), N('cost', 'gauge', 'Cost per app', 'local and outside, every month'), N('omd', M.icon, M.name, 'usage and cost, nightly, no prompts'), N('bi', bi[0], bi[1], 'ROI per project, with the business data')],
        rows: [[{ span: 5, notes: ['**ROI of a project = (value it creates − what it costs) ÷ what it costs.', 'What it costs: outside tokens, plus its share of the GPUs, plus its share of the platform. Idle GPU time is shown apart, as platform cost.', 'Value: agreed with the business owner before launch, against a baseline or a control group: hours saved, sales, tickets avoided.', `_${M.name} receives counters, never prompts.`] }, { nodes: [N('value', 'checklist', 'Value file', 'per project: indicator, baseline, owner')] }]] }]
    ],
    edges: [
      ['oapps', 'ogw', { label: 'tagged call' }], ['ogw', 'oloc'], ['ogw', 'oext'],
      ['ogw:t', 'otel:t', { my: '@o2:t+40', label: 'traces and logs' }], ['oloc', 'prom', { label: 'metrics', ls: 0 }],
      ['otel', 'lf'], ['prom', 'graf'], ['otel:r', 'loki:l'],
      ['gpuc', 'ocost'], ['ocost', 'price'], ['price', 'cost'], ['cost', 'omd'], ['omd', 'bi'], ['value', 'bi', { label: 'value' }]
    ]
  };
}

// ---------------------------------------------------------------- CI/CD: the chain
// Two populations (business vibe coders, the client Dev/IT team), one repository per app from the client template,
// Claude Code and /ship for both, the client IT approval before main, the dev and prod pipelines, agent-written docs.
const DELIVERY = {
  s1: { lane: 'onprem', deploy: 'what each cluster must run, sealed secrets', ddep: 'after the merge, the cluster pulls it itself', pdep: 'pulled by the cluster, automatic rollback',
    dev: { kind: 'k8sdev', label: 'Development cluster', icon: 'k8s', nodes: T => [N('dns', 'stack', `app.dev.${T.domain}`, 'test slots, then the dev namespace of the app')] },
    prod: { kind: 'k8s', label: 'Production cluster', icon: 'k8s', nodes: T => [N('pns', 'stack', `app.${T.domain}`, 'one namespace per app')] },
    twice: F => `The image that runs in production is the one tested in development: nothing is built twice. Each cluster pulls its own changes from Harbor: no pipeline holds a cluster key, and no cluster reaches ${F.name}.` },
  s2: { lane: 'onprem', deploy: 'cluster values or Azure parameters, no secrets', ddep: 'the cluster pulls it, or a runner in Azure deploys it', pdep: 'cluster pull or new revision, rollback',
    dev: { kind: 'k8sdev', label: 'Development', icon: 'k8s', sub: 'two targets', nodes: () => [N('dint', 'k8s', 'Dev cluster', 'Dev/IT apps'), N('dext', 'aca', 'Dept spoke, dev', 'vibe-coded apps')] },
    prod: { kind: 'k8s', label: 'Production', icon: 'k8s', sub: 'two targets', nodes: () => [N('pint', 'k8s', 'Prod cluster', 'Dev/IT apps'), N('pext', 'aca', 'Dept spoke, prod', 'vibe-coded apps')] },
    twice: F => `The image that runs in production is the one tested in development: nothing is built twice. A cluster pulls the changes of a Dev/IT app. A vibe-coded app is deployed to the spoke of its department by a ${F.name} runner inside Azure.` },
  s3: { lane: 'azure', deploy: 'parameters for dev and prod, no secrets', ddep: 'after the merge, a new revision, by digest', pdep: 'new revision, instant rollback',
    dev: { kind: 'k8sdev', label: 'Development environment', icon: 'acaenv', nodes: T => [N('dns', 'aca', `app.dev.${T.domain}`, 'a test revision, then the dev revision')] },
    prod: { kind: 'k8s', label: 'Production environment', icon: 'acaenv', nodes: T => [N('pns', 'aca', `app.${T.domain}`, 'one container app per app')] },
    twice: () => 'The image that runs in production is the one tested in development: nothing is built twice. The pipeline signs in to Azure with a short-lived token: no password anywhere.' }
};
function cicd(T, s) {
  const F = FORGE[forgeOf(T, s)], C = T.client, c = short(C), D = DELIVERY[s];
  const it = `${c} IT`;
  return {
    id: s + '-cicd',
    aria: `Scenario ${s.slice(1)} delivery chain, for two populations. Vibe coders from the business teams and the ${C} Dev/IT team both write code with Claude Code and deliver it with the /ship command, which commits, pushes the branch, opens the ${F.change.toLowerCase()} and watches it. Every app has one ${F.project}, created from the ${C} template, which carries the CI and the CD: front end, back end, deployment ${s === 's1' ? 'values' : 'settings'}, documentation and tests live in one monorepo. Nobody pushes to main: the ${F.change.toLowerCase()} is the only way in. On ${F.name}, Claude Code Review comments on every ${F.change.toLowerCase()} and PR Steward fixes failing checks; neither approves nor merges. The dev pipeline runs on every push to a ${F.change.toLowerCase()}: the ${C} conformity agent reviews the change, ${T.review[0]} reviews the code and Trivy scans it, one image per service is built and named by convention, an agent updates the documentation on the branch, AI test agents play each user story three times, and ${it} must approve a vibe coder's change before the merge. After the merge the app goes to development. The prod pipeline runs when ${it} tags a version at the request of the app owner: the same image is promoted without a rebuild and scanned again, an agent writes the release note, the documentation is frozen with the version, the owner approves, with IT for an app opened to outsiders, and the app is deployed to production. ${D.twice(F)}`,
    rows: [
      [{ kind: 'lane', label: `1 · Two populations, one ${F.project} per app, from the ${c} template`, icon: F.icon, rows: [[
        { span: 1.15, nodes: [N('vibe', 'users', 'Vibe coders', 'business teams: branches and PRs only'), N('claude', 'terminal', 'Claude Code + /ship', 'writes, reviews, opens and watches the PR'), N('branch', 'branch', 'Own branch', 'main is protected: no one pushes to it'), N('itdev', 'usercheck', `${c} Dev/IT team`, 'approves, merges, tags versions'), null, N('mr', 'pr', F.change, F.changeSub)], cols: 3,
          rows: [[{ span: 2, notes: ['**Claude Ship, on ' + F.name, '_Claude Code Review comments on every pull request. PR Steward fixes failing checks. Neither approves nor merges.'] }, {}]] },
        { kind: 'box', label: `The ${c} template: what every project starts with`, icon: 'template', mono: [['frontend/', 'React, TypeScript'], ['backend/', 'FastAPI, or Node.js with TypeScript'], ['deploy/', D.deploy], ['docs/', 'kept current by the docs agent'], ['tests/', 'unit tests, user stories for the test agents'], [F.ci, F.ciSub], ['AGENTS.md', `the ${c} rules for coding assistants`], ['CODEOWNERS', `${it} approval before any merge`], ['CHANGELOG.md', 'written by the release agent']], notes: ['_One template, two shared pipelines: a fix to a pipeline or to a rule reaches every app at once. Created and owned by ' + it + '.'] }]] }],
      [{ kind: D.lane, id: 'devp', label: `2 · Dev pipeline: on every push to a ${F.change.toLowerCase()}, then on the merge to main`, icon: 'checklist', rows: [[
        { span: 4, nodes: [N('conf', 'agent', 'Conformity review', `the ${c} agent checks the change`), N('vuln', 'trivy', `${T.review[0]}, Trivy`, 'code review, vulnerability scan'), N('build', 'package', 'Build and version', 'one image per service, named by convention'), N('docs', 'filecode', 'Documentation', 'an agent updates docs/ on the branch'), N('slot', 'slot', 'Slot machine', 'AI test agents play each story three times'), N('gate', 'usercheck', `${it} approval`, "required to merge a vibe coder's change"), N('ddep', 'rocket', 'Deploy to dev', D.ddep)],
          notes: [`_A blocking finding stops the pipeline. The agent posts the reason and a proposed fix on the ${F.change.toLowerCase()}.`, `_${it} reads every finding before approving. Without its approval, a vibe coder's change never reaches main.`] },
        { kind: D.dev.kind, id: 'devenv', label: D.dev.label, icon: D.dev.icon, sub: D.dev.sub, nodes: D.dev.nodes(T), cols: D.dev.nodes(T).length, minCell: 70 }]] }],
      [{ kind: D.lane, id: 'prodp', label: `3 · Prod pipeline: runs when ${it} tags a version, at the request of the app owner`, icon: 'rocket', rows: [[
        { span: 4, nodes: [N('tag', 'tag', 'Version tag', `v1.5.0 on main, set by ${it}`), N('promo', 'copy', 'Same image, promoted', 'never rebuilt, scanned again'), N('notes', 'history', 'Release note', 'written by an agent from the merged PRs'), N('pdocs', 'filecode', 'Versioned docs', 'frozen and published with the release'), N('appr', 'usercheck', 'Approval', 'the app owner, plus IT for apps opened to outsiders'), N('pdep', 'rocket', 'Deploy to prod', D.pdep)],
          notes: ['_' + D.twice(F), '_Each version ships with its release note and its docs: in ' + F.name + ', on the docs site, and to the users of the app.'] },
        { kind: D.prod.kind, id: 'prodenv', label: D.prod.label, icon: D.prod.icon, sub: D.prod.sub, nodes: D.prod.nodes(T), cols: D.prod.nodes(T).length, minCell: 70 }]] }]
    ],
    edges: [
      ['vibe', 'claude'], ['itdev', 'claude'], ['claude', 'branch'], ['branch', 'mr'], ['mr', '@devp'],
      ['conf', 'vuln'], ['vuln', 'build'], ['build', 'docs'], ['docs', 'slot'], ['slot', 'gate'], ['gate', 'ddep', { label: 'merge' }], ['ddep', '@devenv'],
      ['ddep', '@prodp', { label: 'the owner asks\nfor a release', lside: 'l' }],
      ['tag', 'promo'], ['promo', 'notes'], ['notes', 'pdocs'], ['pdocs', 'appr'], ['appr', 'pdep'], ['pdep', '@prodenv']
    ]
  };
}

// ---------------------------------------------------------------- CI/CD: the rules of the chain
const RULES = {
  s1: { authz: 'Every API route checks token and role.', calls: ['Models, systems', 'By the AI gateway and the API gateway only.'], secretRule: 'None in code, image or pipeline.',
    reg: ['harbor', 'Harbor registry', 'in the data centre'], pull: ['k8s', 'Both clusters', 'pull by digest'], regNote: 'Open source, on one VM. Scans with Trivy, locks release tags, keeps the manifests that Flux reads.', test: 'test slot, deleted after 7 days',
    secrets: { title: 'Secrets: sealed in Git, opened by the cluster', icon: 'lock', nodes: [N('sf', 'filecode', 'Sealed file', 'encrypted, in deploy/'), N('sc', 'key', 'Controller', 'holds the cluster key'), N('ks', 'lock', 'Kubernetes Secret', 'in the app namespace')], edges: [['sf', 'sc'], ['sc', 'ks']],
      lines: ['One key per cluster: a dev secret cannot open in prod.', 'Encrypted at rest. Read by the app namespace only.', 'Never in code, in an image or in a pipeline variable.', 'Changed by pull request. Cluster keys are backed up offline.'] } },
  s2: { authz: 'Every API route checks token and role.', calls: ['Outside calls', 'Models and systems: by the gateways only.'], secretRule: 'In Key Vault. None in code or pipeline.',
    reg: ['acr', 'Container Registry', 'Azure, shared spoke'], pull: ['k8s', 'Clusters and spokes', 'pull by digest'], regNote: 'Every app image, Dev/IT or vibe-coded, on a private path only. Clusters pull over the site link; their nodes share cached images.', test: 'test slot, deleted after 7 days',
    secrets: { title: 'Secrets: Azure Key Vault, for every app', icon: 'keyvault', nodes: [N('ks', 'lock', 'Kubernetes Secret', 'Dev/IT app namespace'), N('se', 'key', 'External Secrets', 'in each cluster, federated identity'), N('kv', 'keyvault', 'Key Vault', 'one per app and environment'), N('ca', 'aca', 'Container app', 'vibe-coded apps, managed identity')], edges: [['kv', 'se'], ['se', 'ks'], ['kv', 'ca']],
      lines: ['The app owner writes each value once, in the vault of the app.', 'One vault per app and per environment: dev cannot open prod.', 'A cluster signs in to Azure with a federated identity: no key to keep.', 'If the site link drops, the last synced value stays in the cluster.'] } },
  s3: { authz: 'Every API route checks identity and role.', calls: ['Outside calls', 'Models and systems: by the gateways only.'], secretRule: 'In Key Vault. None in code or pipeline.',
    reg: ['acr', 'Container Registry', 'Azure, common spoke'], pull: ['aca', 'Container apps', 'pull by digest'], regNote: 'Private path only. Each container app pulls with its own managed identity. Release tags are locked.', test: 'test revision, deleted after 7 days',
    secrets: { title: 'Secrets: Azure Key Vault', icon: 'keyvault', nodes: [N('so', 'usercheck', 'App owner', 'writes the value'), N('kv', 'keyvault', 'Key Vault', 'one per app and environment'), N('ca', 'aca', 'Container app', 'reads it with its managed identity')], edges: [['so', 'kv'], ['ca', 'kv']],
      lines: ['One vault per app and per environment: dev cannot open prod.', 'Database, registry and gateways need no secret at all.', 'Never in code, in an image or in a pipeline variable.', 'The pipeline signs in to Azure with a short-lived token.'] } }
};
function cicdRules(T, s) {
  const F = FORGE[forgeOf(T, s)], C = T.client, c = short(C), R = RULES[s], S = R.secrets;
  const host = s === 's1' ? `registry.${T.domain}` : `${slug(c)}ai.azurecr.io`;
  const app = slug(T.apps.examples[0] || 'app') || 'app';
  const mono = t => ({ notes: [{ t, cls: 'mono' }] });
  return {
    id: s + '-cicd-rules',
    aria: `Scenario ${s.slice(1)} rules of the delivery chain, in four parts. First, what the ${C} conformity agent checks on every pull request: authentication, authorisation, tech stack, data, ${R.calls[0].toLowerCase()}, secrets, containers and documentation, from a rule book kept as a versioned file in ${F.name}. Second, what agents write: the docs agent updates the docs folder on every pull request, published on a private documentation site with one version per release, and the release agent writes the release note on the version tag, which becomes a ${F.name} release, a line in the changelog and a short message to the users of the app. Third, images: the dev pipeline builds and pushes to ${R.reg[1]}, ${R.reg[2]}, and ${R.pull[1].toLowerCase()} pull by digest; an image is named registry, apps, app, service and version, never rebuilt, never overwritten. Fourth, secrets: ${S.title.replace('Secrets: ', '').toLowerCase()}.`,
    rows: [
      [{ kind: 'box', id: 'rb1', label: 'What the conformity agent checks', icon: 'agent', rows: [[
          { span: 2.2, kv: [['Authentication', 'Entra ID sign-in. No local accounts.'], ['Authorisation', R.authz], ['Tech stack', 'React. FastAPI or Node.js with TypeScript.'], ['Data', 'Own database only: PostgreSQL or MongoDB.'], R.calls, ['Secrets', R.secretRule], ['Container', 'Non-root, health checks, pinned base image.'], ['Documentation', 'The docs/ folder matches the code.']] },
          { nodes: [N('ragent', 'agent', 'Conformity agent', 'runs on every pull request')], notes: [`_The rule book is a versioned file in ${F.name}. Blocking rules stop the pipeline. A rule changes by pull request, approved by ${c} IT.`] }]] },
        { kind: 'box', id: 'rb2', label: 'Written by agents: documentation and release note', icon: 'sparkles', nodes: [N('dag', 'agent', 'Docs agent', 'on every pull request'), N('dfo', 'filecode', 'docs/ folder', 'committed on the branch, reviewed with the code'), N('dsi', F.icon, 'Docs site', 'private, one version per release'), N('rag', 'agent', 'Release agent', 'on the version tag'), N('rno', 'history', 'Release note', `a ${F.name} release and CHANGELOG.md`), N('rus', 'users', 'App users', 'a short "what is new" message')], cols: 3,
          notes: ['_The docs agent writes the architecture, the API reference from the OpenAPI file, the deployment, the data model and the user guide. The release note has a business part for users and a technical part for IT.', '_Docs and release notes live in Git: they are reviewed like code.'] }],
      [{ kind: 'box', id: 'rb3', label: 'Images: name, version and registry', icon: 'tag', items: [
          { nodes: [N('ib', 'package', 'Dev pipeline', 'builds and pushes'), N('ir', R.reg[0], R.reg[1], R.reg[2]), N('ip', R.pull[0], R.pull[1], R.pull[2])] },
          { notes: ['_' + R.regNote] },
          mono(`${host}/apps/<app>/<service>:<version>`),
          { kv: [['Pull request', R.test]] }, mono(`.../apps/${app}/backend:pr218-3f9c2ab1`),
          { kv: [['Development', 'on every merge to main']] }, mono(`.../apps/${app}/backend:dev-3f9c2ab1`),
          { kv: [['Release', 'the dev image, with a new tag']] }, mono(`.../apps/${app}/backend:1.5.0`),
          { notes: ['Never rebuilt, never overwritten, never "latest". Deployed by digest.', '_Labels on each image record commit, pipeline and date.'] }] },
        { kind: 'box', id: 'rb4', label: S.title, icon: S.icon, nodes: S.nodes, notes: S.lines }]
    ],
    edges: [['dag', 'dfo'], ['dfo', 'dsi'], ['rag', 'rno'], ['rno', 'rus'], ['ib', 'ir'], ['ir', 'ip'], ...S.edges]
  };
}

// ---------------------------------------------------------------- data
function data(T, s) {
  const M = T.master, cloud = s === 's3', hybrid = s === 's2', C = T.client;
  const rules = ['PostgreSQL by default. MongoDB when the app stores documents. Nothing else.',
    cloud ? 'One database per app. Only that app connects, with its managed identity.' : 'One database per app. Only that app connects to it.',
    ...(cloud ? ['No database runs as a container: Container Apps are for stateless services.'] : hybrid ? ['A vibe-coded app gets a managed database in the spoke of its department, never a container.'] : []),
    'Schema changes are migrations kept in the monorepo.',
    `Master data is read from ${M.name} through the API gateway. An app may keep a search index of it, never a second master.`,
    cloud ? 'Files and media go to Blob Storage, not to the database.' : 'Files and media go to object storage, not to the database.',
    'Development databases hold test data only.'];
  const fam2cloud = { kind: 'sub', label: hybrid ? 'Vibe-coded app, its department spoke' : 'One app, one resource group', icon: hybrid ? 'subscription' : 'rg', nodes: [N('api', 'aca', 'Container app', 'FastAPI or Node.js'), N('dbc', 'azpg', 'PostgreSQL', 'managed by Azure, by default'), N('mdb', 'leaf', 'MongoDB', 'as Azure DocumentDB, for documents'), null, N('sby', 'copy', 'Standby copy', 'in another zone, for critical apps'), N('blob', 'blob', 'Blob Storage', 'files and media')], cols: 3,
    notes: ['**The data lives in a managed service, not in a container.', '_Azure patches it, backs it up and replaces a failed machine.'] };
  const fam2onprem = { kind: 'k8s', label: hybrid ? 'Dev/IT app, one namespace' : 'One app, one namespace', icon: 'k8s', nodes: [N(hybrid ? 'iapi' : 'api', 'box', 'API container', 'FastAPI or Node.js'), N(hybrid ? 'idbc' : 'dbc', 'postgres', 'Database container', 'PostgreSQL or MongoDB, run by an operator'), N('rep', 'copy', 'Replica', 'on another worker VM'), null, N('vol', 'nas', 'Persistent volume', 'replicated storage'), N('vol2', 'nas', 'Its own volume', '')], cols: 3,
    notes: ['**The data lives in the volume: not in the container, not on one machine.', '_A container can be replaced without losing a row.'] };
  const fam2 = cloud
    ? { kind: 'azure', label: 'Family 2 · App-specific data', icon: 'database', sub: 'one database per app, in the spoke of the app', rows: [
        [fam2cloud],
        [{ kind: 'box', label: 'Backup', icon: 'backup', nodes: [N('bk', 'backup', 'Automatic backups', 'up to 35 days back'), N('off', 'azure', 'Second region', 'for the apps that need it')], notes: ['Continuous, with no job to write or to watch. One app restorable alone, to a chosen minute.'] }],
        [{ kind: 'box', label: 'Rules for app data', icon: 'checklist', notes: rules }]] }
    : hybrid
      ? { kind: 'lane', label: 'Family 2 · App-specific data', icon: 'database', sub: 'one database per app, where the app runs', rows: [
          [fam2onprem], [fam2cloud],
          [{ kind: 'box', label: 'Backup, on both sides', icon: 'backup', nodes: [N('obj', 'backup', 'Object storage', 'Dev/IT apps, then the recovery site'), N('bk', 'backup', 'Automatic backups', 'vibe-coded apps, up to 35 days back')], notes: ['One app restorable alone, to a chosen minute, wherever it runs.'] }],
          [{ kind: 'box', label: 'Rules for app data', icon: 'checklist', notes: rules }]] }
      : { kind: 'onprem', label: 'Family 2 · App-specific data', icon: 'database', sub: 'one database per app, inside the cluster', rows: [
          [fam2onprem],
          [{ kind: 'box', label: 'Backup', icon: 'backup', nodes: [N('obj', 'backup', 'Object storage', 'S3, versioned, in the data centre'), N('off', 'building', 'Off-site copy', T.sites.dr)], notes: ['Change log archived every few minutes. One app restorable alone, to a chosen minute.'] }],
          [{ kind: 'box', label: 'Rules for app data', icon: 'checklist', notes: rules }]] };
  return {
    id: s + '-data',
    aria: `Scenario ${s.slice(1)} data, in two families. Family 1 is ${C} ${M.what}. The source systems ${andList(M.sources.map(x => x[1]))} load into ${M.name}, which holds the single copy as raw data, modelled data and data products. ${andList(M.readers.map(x => x[1]))} read the data products with their own rights. Apps read them only through the API gateway, which publishes each data product as a governed API, gives each app its own subscription and reads with one read-only role; a correction goes back to the source system through the API gateway too. No app writes to ${M.name}. Family 2 is app-specific data. Each app has its own database, PostgreSQL by default or MongoDB, ${cloud ? 'as a managed Azure service in the spoke of the app, reached on a private path with the managed identity of the app. No database runs as a container. Files and media go to Blob Storage. Azure backs the database up continuously, so one app can be restored alone to a chosen minute, and a copy can be kept in a second region.' : hybrid ? `run as a container by an operator for a Dev/IT app, with its data in persistent volumes and its change log archived to object storage and the ${T.sites.dr}, or as a managed Azure service in the spoke of its department for a vibe-coded app, backed up continuously by Azure. Either way one app can be restored alone to a chosen minute.` : `run as a container by an operator in the app namespace, with a replica on another worker machine and its data in persistent volumes. The change log is archived to object storage and copied to the ${T.sites.dr}, so one app can be restored alone to a chosen minute.`}`,
    rows: [[
      { kind: 'lane', label: `Family 1 · ${C} ${M.what}`, icon: M.icon, sub: 'shared, governed, read by apps', rows: [[
        { kind: 'ext', id: 'srcs', label: 'Source systems', icon: 'server', w: 140, nodes: M.sources.map((x, i) => N('src' + i, x[0], x[1], x[2] || '')), cols: 1 },
        { span: 1.4, rows: [
          [{ kind: M.kind || 'snow', id: 'mstore', label: M.name, icon: M.icon, sub: 'the single copy', nodes: [N('raw', 'database', 'Raw data', 'loaded from the sources'), N('model', 'stack', 'Modelled data', M.domains || 'one model per domain'), N('marts', 'grid', 'Data products', 'marts and semantic views')], cols: 1,
            rows: [[{ kind: 'box', label: 'Access rules', icon: 'lock', notes: ['One data-product API per product, one subscription per app.', `The API gateway reads with one read-only role: no app holds a ${M.name} credential.`, 'A person reads with their own rights, through Entra sign-in.', 'Row and column rules are set by the data owner.', `No app writes to ${M.name}.`, 'Every read is logged, at the gateway and in the platform.'] }]] }]] },
        { kind: 'box', label: 'Who reads it', icon: 'eye', w: 150, nodes: [...M.readers.map((x, i) => N('rd' + i, x[0], x[1], x[2] || '')), N('dgw', cloud ? 'apim' : 'plug', hybrid ? 'API gateways' : 'API gateway', 'data products as governed APIs'), N('apps', cloud ? 'aca' : 'stack', 'Apps', 'one subscription each, never direct')], cols: 1, notes: ['_A correction goes back to the source system through the API gateway.'] }]] },
      fam2]],
    edges: [
      ...M.sources.map((x, i) => ['src' + i, '@mstore']),
      ['raw', 'model'], ['model', 'marts'],
      ...M.readers.map((x, i) => ['marts', 'rd' + i]), ['marts', 'dgw'], ['dgw', 'apps'],
      ...(cloud ? [['api', 'dbc'], ['dbc', 'sby'], ['bk', 'off']]
        : hybrid ? [['iapi', 'idbc'], ['idbc', 'rep', { both: true }], ['idbc', 'vol'], ['rep', 'vol2'], ['api', 'dbc'], ['dbc', 'sby']]
          : [['api', 'dbc'], ['dbc', 'rep', { both: true }], ['dbc', 'vol'], ['rep', 'vol2'], ['obj', 'off']])
    ]
  };
}

// ---------------------------------------------------------------- from users to systems (section 2 of every scenario)
// Read left to right: users, models, ontology, data, systems. The first two change often, the last three are the
// foundation the client keeps for the long term. The words that differ by scenario are in HERE.
const HERE = (T, s) => {
  const O = T.ontology, M = T.master, dc = T.sites.dc;
  return {
    s1: { other: O.models.onprem, lake: 'S3, in the data centre', var: 'Here: small models on the GPU server, big ones in the cloud.', dur: 'Here: ontology and graph on the production cluster, the data lake on the object storage of the data centre.',
      where: [`Graph: ${O.store}, in a container on the production cluster.`, 'MCP server: the same cluster, behind the AI gateway.'] },
    s2: { other: O.models.onprem, lake: 'S3, in the data centre', var: 'Here: small and medium models on the GPU server, big ones in the cloud.', dur: 'Here: ontology and graph on the production cluster, reached from Azure over the VPN.',
      where: [`Graph: ${O.store}, in a container on the production cluster, as in scenario 1.`, 'MCP server: the same cluster. Vibe-coded apps reach it over the VPN.'] },
    s3: { other: O.models.cloud, lake: 'Azure Data Lake Storage', var: 'Here: every model is paid per token, Foundry first.', dur: `Here: ontology, graph and data lake in the common spoke. The systems stay in the ${dc}.`,
      where: [`Graph: ${O.store}, in a container app of the common spoke, reloaded from Blob Storage.`, 'MCP server: the same spoke, behind the AI gateway.'] }
  }[s];
};
const metricsOf = T => T.ontology.metrics || `${T.master.name} semantic views`;
function flow(T, s) {
  const H = HERE(T, s), M = T.master, c = short(T.client), n = s.slice(1);
  const col = (id, label, icon, nodes) => ({ kind: 'box', id, label, icon, nodes, cols: 1 });
  const users = [N('u1', 'laptop', T.staff[0], T.staff[1]), ...(T.externals ? [N('u2', 'phone', T.externals[0], T.externals[1])] : []), N('u3', 'agent', 'Agents', 'acting for users')];
  const models = [N('m1', 'sparkles', 'Claude', 'Anthropic'), N('m2', 'openai', 'ChatGPT', 'OpenAI'), N('m3', 'route', 'Other models', H.other), N('m4', 'box', 'Next model', 'swapped at the gateway', { dash: true })];
  const onto = [N('o1', 'network', 'Knowledge graph', T.ontology.graph), N('o2', 'tag', 'Glossary', 'business terms, ' + T.ontology.langs), N('o3', 'gauge', 'Metrics', 'each one defined once'), N('o4', 'plug', 'MCP server', 'read-only tools, cited')];
  const data = [N('d1', M.icon, M.name, 'tables, data products'), N('d2', 'nas', 'Data lake', H.lake), N('d3', 'filecode', 'Documents', 'contracts, guides')];
  const systems = T.systems.slice(0, 4).map((x, i) => N('y' + i, x[0], x[1], x[2] || ''));
  const gap = { w: 40 };
  return {
    id: s + '-flow',
    aria: `Scenario ${n}, from users to systems, read from left to right. Column 1, users: ${andList(users.map(u => u[2]))}. Column 2, models: Claude, ChatGPT, other models such as ${H.other}, and the next model, which is swapped at the AI gateway. Users reach the models through the AI gateway. Column 3, the ontology: the knowledge graph, the glossary, the metrics and the MCP server, which models reach through read-only tools that cite their sources. Column 4, data: ${M.name}, the data lake and documents; the ontology is mapped to them. Column 5, the ${T.client} systems: ${andList(T.systems.map(x => x[1]))}, which load the data and receive corrections through their APIs. The first two columns change often: new apps, new agents and a better model every few months. The last three are the durable foundation that ${T.client} owns, with named owners, designed to last ten years. ${H.dur}`,
    rows: [
      [{ kind: 'ext', id: 'often', label: 'Changes often', icon: 'refresh', sub: 'apps, agents and models', w: 460, rows: [[col('c1', '1 · Users', 'users', users), gap, col('c2', '2 · Models', 'chat', models)]] },
        gap,
        { kind: 'band', id: 'last', label: 'Built to last', icon: 'safe', sub: `owned by ${c}, with named owners`, rows: [[col('c3', '3 · Ontology', 'hex', onto), gap, col('c4', '4 · Data', 'database', data), gap, col('c5', '5 · Systems', 'server', systems)]] }],
      [{ kind: 'lane', w: 460, notes: ['**Will change, and should.', 'New apps and agents every quarter, a better model every few months.', `${c} swaps a model at the AI gateway. Apps and data do not move.`, '_' + H.var] },
        gap,
        { kind: 'lane', notes: ['**Will last ten years.', `The assets of ${c}: its words, its numbers and its facts, each with a named owner.`, 'Every model and every app plugs into the same contract. Invest here: it serves every model to come.', '_' + H.dur] }]
    ],
    edges: [
      ['@c1', '@c2', { label: 'AI\ngateway' }], ['@c2', '@c3', { label: 'MCP\ntools' }],
      ['@c3', '@c4', { label: 'mapped\nto' }], ['@c4', '@c5', { label: 'loads,\nAPIs', both: true }]
    ]
  };
}

// ---------------------------------------------------------------- the ontology layer, between the data and the models
// The MCP server reads the data through the API gateway, as the calling app: an app never reaches data directly.
function ontology(T, s) {
  const H = HERE(T, s), M = T.master, O = T.ontology, F = FORGE[forgeOf(T, s)], c = short(T.client), n = s.slice(1);
  const cloud = s === 's3', bi = (M.bi || ['gauge', 'Power BI'])[1];
  const gwSub = cloud ? T.gateway.cloud + ': models and tools' : short(T.gateway.onprem) + ': models and tools';
  return {
    id: s + '-ontology',
    aria: `Scenario ${n}, the ontology layer between the data and the models. At the top, the model layer changes often: users, the apps and agents built on the template, the AI gateway and the models. Every model call and every tool call goes through the AI gateway, which sends tool calls to the MCP server of the ontology. In the middle, the ontology layer is owned by ${T.client} and describes its business once: the ontology, written in OWL, with its concepts and relations; the knowledge graph, which links ${O.graph}; the glossary of business terms, synonyms and codes, ${O.langs}, in SKOS; the metrics, each defined once in ${metricsOf(T)}; the mappings from each concept to its table, view or file; and the access rules, which follow the role of the calling app. The ontology files live in ${F.name} and change by pull request, and each domain has a data owner. The MCP server offers read-only tools and cites its sources. It reads the data through the API gateway, as the calling app, never directly. At the bottom, the data layer holds the facts: ${M.name}, the data lake and documents. How a question is answered: the agent calls an MCP tool through the AI gateway with the ${cloud ? 'identity' : 'key'} of its app; the glossary turns the words into concepts; the metric comes from the catalogue; the query runs read-only on ${M.name}, through the API gateway, with the role of the app; the answer cites its metric, its definition and its tables. Same question, same number, whatever the model. ${H.where.join(' ')}`,
    rows: [[
      { span: 1, rows: [
        [{ kind: 'lane', id: 'mlayer', label: 'Model layer · changes often', icon: 'chat', sub: 'apps, agents and models', rows: [[
          { nodes: [N('users', 'users', 'Users', 'people and agents'), N('apps', 'stack', 'Apps and agents', 'built on the template')], cols: 2 },
          { nodes: [N('gw', cloud ? 'aigw' : 'router', 'AI gateway', gwSub, { step: 1 }), N('llm', 'sparkles', 'Models', cloud ? 'Foundry first' : 'local first, then cloud')], cols: 2 }]] }],
        [{ kind: 'band', id: 'olayer', label: 'Ontology layer · built to last', icon: 'hex', sub: `owned by ${c}`, rows: [[
          { kind: 'box', id: 'biz', label: 'The business, described once', icon: 'checklist', nodes: [N('onto', 'hex', 'Ontology', 'concepts and relations, OWL'), N('kg', 'network', 'Knowledge graph', O.graph), N('gloss', 'tag', 'Glossary', 'terms, synonyms, codes, SKOS', { step: 2 }), N('met', 'gauge', 'Metrics', 'each defined once, ' + metricsOf(T), { step: 3 }), N('map', 'split', 'Mappings', 'each concept to its table, view or file'), N('rights', 'lock', 'Access rules', 'the role of the app follows the concept')], cols: 2 },
          { items: [
            { nodes: [N('mcp', 'plug', 'MCP server', 'read-only tools, cited answers', { step: 5 }), N('apigw', 'plug', 'API gateway', 'reads as the calling app', { step: 4 })], cols: 2 },
            { row: [{ kind: 'box', label: 'Kept current', icon: 'refresh', nodes: [N('repo', F.icon, 'Ontology files', `${F.name}, by pull request`), N('owner', 'usercheck', 'Data owners', 'one per domain')], cols: 1 }, {}] }] }]] }],
        [{ kind: 'lane', id: 'dlayer', label: 'Data layer · built to last', icon: 'database', sub: 'the facts', nodes: [N('ddocs', 'filecode', 'Documents', 'contracts, guides'), N('dlake', 'nas', 'Data lake', H.lake), N('dmaster', M.icon, M.name, 'tables, data products, semantic views')] }]] },
      { w: 330, rows: [
        [{ kind: 'box', label: 'How a question is answered', icon: 'route', notes: [
          '**1 · The agent asks a tool', `It calls an MCP tool through the AI gateway, with the ${cloud ? 'identity' : 'key'} of its app.`,
          '**2 · Words become concepts', `The glossary reads the question. ${O.example.join(' ')}`,
          '**3 · The metric is looked up', `"${O.metric}" comes from the metric catalogue: one formula, one owner.`,
          '**4 · The query runs read-only', `On ${M.name}, through the API gateway, with the role of the app.`,
          '**5 · The answer cites its sources', 'Its metric, its definition and its tables.',
          '**Same question, same number, whatever the model.', `_${bi} reads the same metrics. The model never sees a raw table.`] }],
        [{ kind: 'box', label: 'Where it runs', icon: 'building', notes: [...H.where, `Metrics: ${metricsOf(T)}.`, `Ontology files: ${F.name}, reviewed like code.`] }]] }]],
    edges: [
      ['users', 'apps'], ['apps', 'gw'], ['gw', 'llm', { both: true }],
      ['gw', 'mcp'], ['mcp:l', '@biz'], ['mcp', 'apigw'], ['apigw:b', 'dmaster:t', { my: '@dlayer:t-7' }], ['map', '@dlayer'], ['repo:l', '@biz', { dash: true }]
    ]
  };
}

// ---------------------------------------------------------------- software stack
function software(T, s) {
  const cloud = s === 's3', hybrid = s === 's2', M = T.master, C = T.client;
  const entra = { kind: 'azure', id: 'idp', label: 'Microsoft Entra', icon: 'azure', nodes: [N('entra', 'entra', 'Entra ID', `${C} staff, MFA`), ...(T.externals ? [N('extid', 'entraext', 'External ID', T.externals[0].toLowerCase())] : [])] };
  const stack = [{ kind: 'lane', label: 'Accepted stack', icon: 'checklist', sub: 'what the app template gives and what the conformity agent accepts', span: 2.2, nodes: [N('fe2', 'atom', 'Front end', 'React, TypeScript'), N('be1', 'bolt', 'Back end, choice 1', 'FastAPI, Python'), N('be2', 'hex', 'Back end, choice 2', 'Node.js, TypeScript'), N('dbs', 'postgres', 'Database', 'PostgreSQL or MongoDB'), N('img', 'package', 'Packaging', 'one Docker image per service')] },
    { kind: 'xonly', label: 'Not accepted for new apps', icon: 'lock', notes: ['PHP and Laravel, Java, .NET.', 'Any other database engine.', 'Home-made sign-in or local passwords.', 'Model or provider keys inside an app.', '_Existing apps on another stack keep running. They move when they are next rewritten.'] }];
  const behind = { kind: 'lane', id: 'behind', label: 'Behind the API gateway', icon: 'lock', w: 210, cols: 1, nodes: [N('snow', M.icon, M.name, 'data products, read-only'), N('sys', 'server', `${C} systems`, T.systems.map(x => x[1]).join(', ')), N('other', 'stack', 'Other apps', 'their published APIs')], notes: ['_One subscription per app, approved by the API owner.'] };
  const runtime = cloud
    ? { kind: 'azure', id: 'runtime', label: 'Azure landing zone', icon: 'azure', items: [
        { row: [{ span: 1.25, nodes: [N('gw', 'appgw', 'Application Gateway', 'web firewall, one address per app'), N('authp', 'key', 'Built-in sign-in', 'OpenID Connect, session cookie')] },
                { kind: 'k8s', id: 'capp', label: 'One container app', icon: 'aca', sub: 'front end and API together', span: 1.35, nodes: [N('fe', 'template', 'Front end', 'serves the React app, passes /api on'), N('api', 'api', 'API', 'FastAPI or Node.js: checks every role')] },
                { span: 0.65, nodes: [N('db', 'azpg', 'Own database', 'PostgreSQL or MongoDB, managed service')] }] },
        { nodes: [null, N('aigw', 'aigw', 'AI gateway', 'app identity, budget, guardrails'), N('apigw', 'apim', 'API gateway', 'the only way to systems and data'), null], cols: 4 },
        { notes: ['**Given by the app template, the same in dev and prod', '_Sign-in settings and the Entra registration. Role check for FastAPI and Node.js. Managed identity for the database, the vault and the two gateways. Health checks, logs and traces.', '_Without a valid session, a request never reaches a container. Roles come from Entra groups, one set per app.'] }] }
    : { kind: 'k8s', id: 'runtime', label: 'Kubernetes cluster', icon: 'k8s', sub: hybrid ? 'Dev/IT apps' : 'one namespace per app', rows: [
          [{ id: 'r1', cols: 4, nodes: [N('gw', 'traefik', 'Gateway', 'TLS, one host per app'), N('authp', 'key', 'Sign-in proxy', 'OpenID Connect, session cookie'), N('api', 'api', 'API', 'FastAPI or Node.js: checks every token'), N('db', 'database', 'Own database', 'PostgreSQL or MongoDB, in a volume')] }],
          [{ cols: 4, nodes: [null, N('aigw', 'router', 'AI gateway', hybrid ? 'app key, budget, both worlds' : 'app key, budget, local first'), N('apigw', 'plug', 'API gateway', 'the only way to systems and data'), null] }]],
        notes: ['**Given by the app template', '_Gateway and proxy configuration. Token check for FastAPI and Node.js. Network policy: the API accepts traffic from the entry gateway only, and reaches nothing outside its namespace but the AI gateway and the API gateway. Role helper, health checks, logs.', hybrid ? '_A vibe-coded app uses the same stack and images in Azure Container Apps, behind Application Gateway and the built-in sign-in of Container Apps, and calls the same AI gateway over the VPN.' : '_A request without a valid token is refused, even from inside the cluster. Roles come from Entra groups, one set per app.'] };
  return {
    id: s + '-software',
    aria: `Scenario ${s.slice(1)} software stack. Three choices are accepted. The front end is React with TypeScript. The back end is FastAPI in Python, or Node.js in TypeScript. The database is PostgreSQL or MongoDB. Each service is one Docker image${cloud ? ' and the images of an app run together in one container app' : ' and runs on Kubernetes'}. The browser reaches ${cloud ? 'Application Gateway, which holds one address per app' : 'the gateway'}. ${cloud ? 'The built-in sign-in of Container Apps' : 'A sign-in proxy'} signs the user in with Entra ID or External ID through OpenID Connect and keeps a session cookie, before any app code runs. The API checks the signed token and the role on every request, then talks to its own database, to the AI gateway for models${hybrid ? `, which is ${short(T.gateway.onprem)} in the data centre,` : ''} and to the API gateway for everything else: the data products of ${M.name}, the ${C} systems and other apps' APIs. It never calls them directly.${hybrid ? ' A vibe-coded app uses the same stack and images in Azure Container Apps, behind Application Gateway and the built-in sign-in of Container Apps, and reaches the same AI gateway over the VPN.' : ''} PHP, Java, .NET, other databases, home-made sign-in and model keys inside an app are not accepted for new apps.`,
    rows: [[{ w: 200 }, entra, { span: 1.6 }], [{ kind: 'lane', label: 'Device', icon: 'laptop', w: 200, nodes: [N('user', 'laptop', 'Browser', 'React app, no token stored')] }, runtime, behind], stack],
    edges: cloud
      ? [['user', 'gw', { label: 'app.' + T.domain }], ['gw', 'authp', { label: 'private path' }], ['authp', '@idp', { label: 'sign-in: code flow with PKCE' }], ['authp', 'fe'], ['fe', 'api'], ['api', 'db'], ['api:b', 'aigw:t', { my: '@capp:b+14' }], ['api:b', 'apigw:t', { my: '@capp:b+14' }], ['apigw:r', '@behind']]
      : [['user', 'gw', { label: T.domain.length < 26 ? 'app.' + T.domain : 'https' }], ['gw', 'authp'], ['authp', '@idp', { label: 'sign-in: code flow with PKCE' }], ['authp', 'api', { label: 'request + signed token' }], ['api', 'db'], ['api:b', 'aigw:t', { my: '@r1:b+6' }], ['api:b', 'apigw:t'], ['apigw:r', '@behind']]
  };
}

// Always three scenarios, in this order, with their diagrams in the order of the sections.
export function scenarioDiagrams(T) {
  return [
    archS1(T), flow(T, 's1'), computeOnprem(T, 's1'), inference(T, 's1'), observability(T), cicd(T, 's1'), cicdRules(T, 's1'), data(T, 's1'), ontology(T, 's1'), software(T, 's1'),
    archS2(T), flow(T, 's2'), computeOnprem(T, 's2'), zoneS2(T), inference(T, 's2'), cicd(T, 's2'), cicdRules(T, 's2'), data(T, 's2'), ontology(T, 's2'), software(T, 's2'),
    archCloud(T), flow(T, 's3'), computeCloud(T), inference(T, 's3'), cicd(T, 's3'), cicdRules(T, 's3'), data(T, 's3'), ontology(T, 's3'), software(T, 's3')
  ];
}
