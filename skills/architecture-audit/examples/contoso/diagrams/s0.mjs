// Contoso as-is, drawn in the board format (worked example): s0-arch, s0-cicd and s0-infra.
// Numbers (`step`, cyan dots) follow a request through the platform and match the numbered steps of the section.
// Red letters (`mark`) are the weak points and match the lettered list of the Weak points section.
// Dashed nodes and grey "ext" panels are what is still to confirm or outside the platform.
const N = (id, icon, label, sub, o) => [id, icon, label, sub || '', o || {}];

const arch = {
  id: 's0-arch',
  aria: 'As-is architecture. Users on the internal network or VPN reach Traefik on a single production host at HostCo, which routes by path to about 20 apps in about 100 Docker containers. An in-house sign-in service signs users in, with Entra SSO just connected and Google sign-in planned. All apps share one PostgreSQL, one Redis and the local disks, and the host is up for 600 days and due to be shut down. Small models run on the CPU, language models on the DGX Spark at head office, and ShopAssist and ContentStudio call Azure, Google and OpenAI directly, so models are called from five places. Product data is synchronised from the PIM every two hours and photos come from FTP servers each night. A separate CI/CD virtual machine with four runners builds the images and deploys them to the host. Snowflake, Salesforce Commerce Cloud, the new-product app on Azure, MuleSoft, SAP and the store tills sit outside the AI platform, and the platform has no access to Snowflake.',
  rows: [
    [{ w: 150 }, { kind: 'azure', id: 'msc', label: 'Microsoft cloud', icon: 'azure', nodes: [N('entra', 'entra', 'Microsoft Entra ID', 'SSO, just connected')] },
      { kind: 'ext', label: 'External', icon: 'world', span: 0.6, nodes: [N('google', 'google', 'Google sign-in', 'planned', { dash: true })] }, { w: 250 }],
    [{ w: 150, grow: true, nodes: [N('hq', 'laptop', 'HQ and brand teams', 'internal network or VPN only', { alignY: 'traefik' }), N('sellers', 'phone', 'Store sellers', 'ShopAssist pilot')], cols: 1 },
      { kind: 'onprem', id: 'hosting', label: 'Contoso hosting', icon: 'building', sub: 'HostCo data centre', span: 2.1, rows: [
        [{ kind: 'host', id: 'prodhost', label: 'HostCo prod host', icon: 'server', sub: 'former SAP dev server', span: 2.4, nodes: [
            N('mc', 'eye', 'Ops dashboard', 'monitoring, deployments, logs', { mark: 'J' }), N('cpu', 'server2', 'Models on CPU', 'Embedding Gemma, background removal', { mark: 'E', step: 5 }), N('auth', 'usercheck', 'Sign-in service', 'in-house, passwords, tokens', { mark: 'C', step: 3 }), N('eol', 'history', 'Up 600 days', 'end of life, about 100 containers', { mark: 'A' }),
            N('traefik', 'traefik', 'Traefik', 'one host name, one path per app', { step: 1 }), N('apps', 'stack', 'About 20 apps', 'one origin for all, about 50 users each', { mark: 'B', step: 2 }), null, null,
            N('pg', 'postgres', 'PostgreSQL', 'central, over 200 GB, no SSD, no replica', { mark: 'H' }), N('disk', 'nas', 'Local disks', 'media and 4K video, 87 to 90% full', { mark: 'D', step: 4 }), N('redis', 'redis', 'Redis', 'shared'), N('pipe', 'refresh', 'Data pipelines', 'PIM sync, image embedding')], cols: 4 },
          { rows: [
            [{ kind: 'zone', id: 'hqsite', label: 'Contoso head office', icon: 'nvidia', nodes: [N('dgx', 'nvidia', 'DGX Spark', 'dev server and GPU for production LLMs', { mark: 'F', step: 6 })] }],
            [{ kind: 'host', id: 'cihost', label: 'CI/CD VM', icon: 'server2', sub: 'separate', nodes: [N('civm', 'bitbucket', '4 runners', 'build images, run deploy jobs')] }]] }],
        [{ kind: 'zone', label: 'Other Contoso systems', icon: 'server2', nodes: [N('pim', 'diamond', 'PIM', 'sync every 2 hours', { step: 8 }), N('ftp', 'upload', 'FTP servers', 'photos, nightly batch')] }]] },
      { w: 250, rows: [
        [{ kind: 'azure', id: 'azsc', label: 'Azure, used by ShopAssist', icon: 'azure', nodes: [N('speech', 'speech', 'Azure Speech', 'both directions', { step: 7 }), N('mistral', 'foundry', 'Foundry', 'Mistral small')] }],
        [{ kind: 'ext', id: 'apis', label: 'APIs called by ContentStudio', icon: 'world', nodes: [N('gemini', 'gemini', 'Google Gemini', 'images, video'), N('oai', 'openai', 'OpenAI', 'images')] }]] }],
    [{ kind: 'lane', label: 'Other Contoso platforms, outside the AI platform', icon: 'building', nodes: [
      N('snow', 'snowflake', 'Snowflake + Power BI', 'BI on tills, CRM and SAP data', { mark: 'I' }), N('sfcc', 'salesforce', 'Salesforce Commerce Cloud', 'e-commerce sites'), N('fab', 'laravel', 'New-product app', 'product team, Laravel and Vue on Azure'),
      N('mule', 'mulesoft', 'MuleSoft', 'integration'), N('sap', 'sap', 'SAP', 'moved to RISE'), N('hrz', 'server', 'Store tills', 'till software on Proxmox')] }]
  ],
  edges: [
    ['hq', 'traefik'], ['sellers:r', 'traefik:l'],
    ['traefik', 'apps'], ['apps:r', 'auth:b'], ['auth:t', '@msc', { label: 'SSO' }],
    ['apps', 'disk'], ['apps:t', 'cpu:b'],
    ['apps:r', 'dgx:l'], ['civm:l', '@prodhost', { label: 'deploys' }],
    ['@hosting', '@azsc', { label: 'ShopAssist' }], ['@hosting', '@apis', { label: 'ContentStudio' }],
    ['pim:t', 'pipe:b'], ['ftp:t', 'pipe:b'],
    ['fab', 'mule'], ['mule', 'sap']
  ]
};

const cicd = {
  id: 's0-cicd',
  aria: 'As-is CI/CD. One person writes the code and pushes it to Bitbucket. Bitbucket Pipelines run on a CI/CD virtual machine at HostCo, separate from the production host, with four runners called global, global-ci, brand and seo. That machine builds each image once per processor type, x86-64 for production and Arm for the DGX Spark. From the same machine, a deploy job sends the pre-built image to the target machine and starts it, adding secrets at launch, and the ops dashboard can launch it. Development deployments land on the DGX Spark and production deployments on the single production host, with no staging in between. Deployment by pull, signed images, a staging environment, infrastructure as code and model evaluation are not in place today, and where images are kept is to confirm. Each other team has its own chain, with a different forge or coding assistant.',
  rows: [
    [{ kind: 'onprem', id: 'ai', label: 'AI platform', icon: 'building', sub: 'built and run by one person', rows: [
      [{ kind: 'lane', label: 'Code', icon: 'filecode', span: 0.9, nodes: [N('dev', 'users', 'Developer', 'one person', { mark: 'J', step: 1 }), N('bb', 'bitbucket', 'Bitbucket', 'repositories and pipelines')] },
        { kind: 'host', id: 'civm', label: 'CI/CD VM', icon: 'server2', sub: 'separate VM at HostCo, 15.6 GB RAM', span: 2, nodes: [
          N('pipe', 'refresh', 'Bitbucket Pipelines', '4 runners, global, global-ci, brand, seo', { step: 2 }), N('build', 'split', 'Image build', 'x86-64 for prod, Arm for the DGX Spark', { step: 3 }), N('job', 'terminal', 'Deploy job', 'sends the pre-built image, adds secrets', { mark: 'G', step: 4 })] }],
      [{ kind: 'lane', id: 'targets', label: 'Deploy', icon: 'rocket', nodes: [
        N('mc', 'eye', 'Ops dashboard', 'deployments, errors, manual Docker clean-up'), N('dgx', 'nvidia', 'DGX Spark', 'development, 115 containers', { mark: 'F', step: 5 }), N('prod', 'server', 'HostCo prod host', 'production, about 100 containers', { mark: 'A', step: 6 })] }],
      [{ kind: 'lane', label: 'Not in place today', icon: 'lock', nodes: [
        N('m1', 'pr', 'Deployment by pull'), N('m2', 'sigstore', 'Signed images'), N('m3', 'k8s', 'Staging environment'),
        N('m4', 'terraform', 'Infrastructure as code'), N('m5', 'gauge', 'Model evaluation'), N('m6', 'box', 'Image registry', 'to confirm', { dash: true })] }]] }],
    [{ kind: 'lane', label: 'Other teams, each with its own delivery chain', icon: 'users', nodes: [
      N('t1', 'salesforce', 'E-commerce', 'Jira, Bitbucket, Claude Code, QA cell of four', { mark: 'K' }), N('t2', 'laravel', 'Product team', 'Claude Code, monorepo, 2,000 tests, staging on Azure'),
      N('t3', 'gitlab', 'Stores team', 'GitLab CI, SonarQube, GitHub Copilot'), N('t4', 'snowflake', 'BI', 'Cortex Code and Claude on Snowflake')] }]
  ],
  edges: [
    ['dev', 'bb'], ['bb', 'pipe'], ['pipe', 'build'], ['build', 'job'],
    ['job:b', 'dgx:t'], ['job:b', 'prod:t'], ['dgx', 'prod', { label: 'no staging' }],
    ['mc:t', '@civm:b:0.06', { label: 'can launch', dash: true }]
  ]
};

const infra = {
  id: 's0-infra',
  aria: 'As-is infrastructure. The production host is an HPE server at HostCo, a former SAP development server due to be shut down within months, with 1.5 TB of RAM of which about 200 GB are used and a core count to confirm. It runs Docker with about 100 containers, has been up for 600 days, and two of its three volumes are 87 to 90 percent full. It also holds the central PostgreSQL, the models on CPU and Traefik, reachable from the internal network and VPN only. The DGX Spark at head office has 20 Arm cores and 120 GB with its swap full, runs 115 of 129 containers, serves the GPU for production and has two containers down. A separate CI/CD virtual machine at HostCo, with 15.6 GB of RAM, runs four Bitbucket runners that build and deploy the images. Other Contoso systems are the PIM, the FTP servers and an internal-only network. The Azure tenant holds Entra ID, Azure Speech, Foundry with Mistral small and a few machines, and Google Gemini and OpenAI are called as external APIs. Contoso also has two data centres run by HostCo, the new-product app on Azure, Proxmox for the till software, Snowflake, Salesforce Commerce Cloud and SAP on RISE.',
  rows: [
    [{ kind: 'onprem', label: 'AI platform hosting', icon: 'building', span: 3.2, rows: [[
        { kind: 'host', label: 'HostCo prod host', icon: 'server', sub: 'HPE, former SAP dev server', span: 1.45, cols: 3, nodes: [
          N('spec', 'server', '1.5 TB of RAM', 'about 200 GB used, core count to confirm'), N('dock', 'box', 'Docker', 'about 100 containers'), N('up', 'history', 'Up 600 days', 'end of life, shut down within months', { mark: 'A' }),
          N('d1', 'nas', '/var/lib/docker', '768 GB, 89.6% full', { mark: 'D' }), N('d2', 'nas', '/srv/data', '768 GB, 86.9% full', { mark: 'D' }), N('d3', 'nas', '/ (sda3)', '64% full'),
          N('pg', 'postgres', 'PostgreSQL', 'over 200 GB, no SSD, no replica', { mark: 'H' }), N('cpu', 'server2', 'Models on CPU', 'Embedding Gemma, background removal'), N('tr', 'traefik', 'Traefik', 'internal network and VPN only')] },
        { span: 1, rows: [
          [{ kind: 'host', label: 'DGX Spark', icon: 'nvidia', sub: 'at head office', cols: 2, nodes: [
            N('ds', 'server', '20 Arm cores, 120 GB', 'swap 100% used'), N('dc', 'box', '115 of 129', 'containers running, dev environments'),
            N('di', 'sparkles', 'GPU for production', 'local LLMs for leases and content apps', { mark: 'F' }), N('de', 'bolt', '2 containers down', 'exit codes 137 and 127')] }],
          [{ kind: 'host', label: 'CI/CD VM', icon: 'server2', sub: 'separate VM at HostCo', cols: 2, nodes: [
            N('cs', 'server2', '15.6 GB RAM', '4 containers'), N('cr', 'bitbucket', '4 runners', 'build images, run deploy jobs')] }]] },
        { kind: 'zone', label: 'Other Contoso systems', icon: 'server2', span: 0.6, cols: 1, nodes: [
          N('pim', 'diamond', 'PIM', 'vendor product on a Contoso server, slow under load'), N('ftp', 'upload', 'FTP servers', 'several, product photos'), N('net', 'lock', 'Internal only', 'LAN or VPN, outbound through a proxy')] }]] },
      { w: 230, rows: [
        [{ kind: 'azure', label: 'Azure tenant', icon: 'azure', cols: 2, nodes: [
          N('entra', 'entra', 'Entra ID', 'SSO'), N('speech', 'speech', 'Azure Speech'), N('mis', 'foundry', 'Foundry', 'Mistral small'), N('vms', 'vm', 'A few machines', 'already there')] }],
        [{ kind: 'ext', label: 'External APIs', icon: 'world', cols: 2, nodes: [N('gem', 'gemini', 'Google Gemini', '', { mark: 'E' }), N('oai', 'openai', 'OpenAI')] }]] }],
    [{ kind: 'lane', label: 'Other Contoso hosting seen in the workshops', icon: 'building', nodes: [
      N('odc', 'building', '2 HostCo data centres', 'run by HostCo, owned by Contoso'), N('fabk', 'aks', 'New-product app', 'product team, on Azure, Kubernetes to confirm', { dash: true }),
      N('prox', 'proxmox', 'Proxmox', 'servers of the till software'), N('snow', 'snowflake', 'Snowflake', 'BI data platform'),
      N('sfcc', 'salesforce', 'Salesforce', 'Commerce Cloud'), N('sap', 'sap', 'SAP', 'moved to RISE')] }]
  ],
  edges: []
};

export default [arch, cicd, infra];
