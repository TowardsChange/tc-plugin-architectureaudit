// Reference prose, anonymised: scenario 2 (hybrid) of the Contoso example.
// Apps are split by the team that builds them. Apps of the Contoso Dev/IT team stay on the two clusters of scenario 1,
// GPU server included; apps built in vibe coding by business teams run on Azure Container Apps, in a hub-and-spoke
// landing zone with one spoke per department. Models are split the same way: small and medium ones on the GPU server
// of scenario 1, big ones on Microsoft Foundry, OpenRouter and OpenAI. One AI gateway, LiteLLM, in the data centre,
// serves both worlds. The sections that describe the data centre call the functions of texts-s12.mjs, so they follow
// scenario 1 when it changes.
import { fig, list, small, para, h, e, NONE, CHECKED, costTable, subs, PIPELINES, FAMILIES, APIGW, BASIS, GPU, k8sCards, vmTable, dataBlocks, softwareBlocks, S12_GATEWAY, ONTO12 } from './texts-s12.mjs';
import { cicdBlocks } from './texts-cicd.mjs';
import { flowBlocks, ONTO_ITEM, ontologyBlocks, aiGatewayBlocks } from './texts-common.mjs';

// What decides where an app runs, said once.
const AUTHORS = `An app built by the Contoso Dev/IT team runs in the data centre. An app built in vibe coding by a business team runs in Azure. The team that builds the app decides, not its users, so the two worlds follow the two delivery paths described in the CI/CD section.`;

// The data-centre network: that of scenario 1, plus the VPN to the Azure hub.
const NETWORK = `One firewall guards the perimeter and also carries the site-to-site VPN to the Azure hub. Staff reach the internal address of the production cluster. A Dev/IT app opened to sellers or suppliers keeps, as in scenario 1, the reverse proxy in the DMZ and its external address. Outbound traffic is denied, except to the Azure hub and a short list of named services.`;

// Code is on GitHub and images in the Azure registry of the shared spoke, so there is no registry VM. The GPU server stays.
const vms = vmTable({ gpu: true, harbor: false, total: '11 VMs + 1 server', capacity: '96 vCPU, 640 GB of memory, about 4.5 TB of disk, plus the GPU server' });
const k8s = k8sCards({ gpu: true, count: 'eleven', harbor: false, network: NETWORK });

// The data of the apps: family 2 of scenario 1, rewritten for the two places.
const FAMILY2 = [
  `<b>Each app uses PostgreSQL</b>, or MongoDB if it stores documents, and no other engine.`,
  `<b>The database of a Dev/IT app is run as in scenario 1.</b> It runs as a container under an operator, with a replica on another worker VM. The data lives in a persistent volume, and the change log goes every few minutes to object storage, then to the recovery site.`,
  `<b>The database of a vibe-coded app is a managed Azure service</b>, in the spoke of its department, either Azure Database for PostgreSQL or Azure DocumentDB for MongoDB. Container Apps is designed for services that keep no data, so a database cannot live there. Azure patches the service, replaces a failed machine and backs it up continuously, up to 35 days back. The small apps of a department share one database server, each with its own database and access.`,
  `<b>One app can be restored alone to a chosen minute</b> on both sides.`,
  `<b>The database holds only what the app produces.</b> Master data is read from Snowflake through the API gateway, and an app may keep a search index of it, never a second master. A vibe-coded app reaches Contoso systems only through API Management, and by no other path.`
];
const SUBSCRIBE = `<b>Apps get access by subscription.</b> Each app subscribes to the data-product APIs it needs, and the data owner approves. A Dev/IT app subscribes on the API gateway of the clusters, and a vibe-coded app on API Management. Each gateway reads Snowflake with its own read-only role. The gateway of the clusters keeps its key in Key Vault, synced into a Kubernetes Secret, and API Management signs in with its Azure identity, with no key. No app holds a Snowflake credential. People read with their own rights, and every read is logged, at the gateway and in Snowflake.`;

const data = (() => {
  const blocks = dataBlocks('s2', `Master data and the data of Dev/IT apps are handled exactly as in scenario 1. The database of a vibe-coded app becomes a managed Azure service, in the spoke of its department, and a vibe-coded app reads data products through API Management.`);
  const two = blocks.find(b => b.t === 'two');
  if (!two || two.cols.length !== 2) throw new Error('two-families block not found in dataBlocks');
  const sub = two.cols[0].items.findIndex(i => i.startsWith('<b>Apps get access by subscription.</b>'));
  if (sub < 0) throw new Error('subscription item not found in dataBlocks');
  two.cols[0] = { ...two.cols[0], items: two.cols[0].items.map((i, n) => (n === sub ? SUBSCRIBE : i)) };
  two.cols[1] = { ...two.cols[1], items: FAMILY2 };
  return [...blocks, small(`Checked on ${CHECKED}. On the Azure side, PostgreSQL means Azure Database for PostgreSQL, flexible server, in the General Purpose tier for production, and a restore there always creates a new server. MongoDB means Azure DocumentDB, a Microsoft service that speaks the MongoDB protocol. Each vibe-coded app that uses MongoDB is therefore tested on it first, with MongoDB Atlas, paid on the Azure bill, as the fallback. Snowflake accepts an Azure managed identity for a service user, which is how API Management signs in.`),
    ...ontologyBlocks('s2', ONTO12('s2'))];
})();

const GW_NOTE = `In the clusters, the API gateway is either an open-source gateway run from a pinned copy, for example Kong Gateway, Gravitee or Apache APISIX, or the integration platform Contoso already governs (MuleSoft). In Azure, API Management plays this role for vibe-coded apps. Both publish the same catalogue of API products, kept in Git, with the same owners, subscriptions, scopes, quotas and call logs. Whether one product should cover both places is a decision for Contoso, listed with the others in the synthesis.`;

export default {
  id: 's2', short: 'Scenario 2 &middot; Hybrid', title: 'Hybrid',
  thesis: `In this scenario each app runs where the team that builds it can best look after it. Apps of the Contoso Dev/IT team stay on Contoso's infrastructure, in the two Kubernetes clusters of scenario 1. Apps built in vibe coding by business teams run in Contoso's Azure tenant, on Azure Container Apps, in a hub-and-spoke landing zone with one spoke per department. Models are split the same way. Small and medium models run at Contoso, on the GPU server of scenario 1, and big ones on Microsoft Foundry, OpenRouter or OpenAI, where they are paid per token.`,
  subs: subs([
    // 1. Overview
    [fig('s2-arch'), list(
      `<b>A simple rule separates the two worlds.</b> ${AUTHORS}`,
      `<b>Dev/IT apps stay on the platform of scenario 1</b>, which means two clusters on Contoso's existing virtualisation platform, with eleven virtual machines and the GPU server. In production, apps survive the loss of one host. A Dev/IT app opened to sellers or suppliers keeps the DMZ entry of scenario 1.`,
      `<b>Vibe-coded apps run apart, in Azure.</b> Each department that builds apps in vibe coding has its own spoke, with its subscription, its network, its development and production environments, its databases and its Key Vaults. Code written with an assistant and approved by IT thus runs away from Contoso's systems, and the bill of a department reads on one line. Everyone signs in with Microsoft Entra.`,
      `<b>Small and medium models run at Contoso.</b> The GPU server of scenario 1 starts with two cards, one for the data pipeline and its embeddings, the other for a chat model of 20 billion parameters at most. With four cards it carries a model of about 30 billion. Big models come from Microsoft Foundry, OpenRouter or OpenAI, and confidential data stays local.`,
      `<b>One AI gateway serves both worlds.</b> LiteLLM, in the data centre, alone holds the provider keys, sets the budget of each app, applies the rules and guardrails and chooses between the local GPU and the outside models. Vibe-coded apps call it over the link to Azure.`,
      `<b>A site-to-site VPN links the data centre to the hub.</b> It carries the model and tool calls of vibe-coded apps and their access to Contoso systems through API Management. It also carries the images and secrets that the clusters fetch from the shared spoke, and the calls of the AI gateway to Foundry.`,
      `${APIGW} Dev/IT apps keep the API gateway of the clusters, and vibe-coded apps use API Management in the shared spoke, which publishes the same API products under the same rules.`,
      `${PIPELINES} A Dev/IT app is delivered to a cluster, and a vibe-coded app to the spoke of its department.`,
      `${FAMILIES} The database of a Dev/IT app runs as a container, while that of a vibe-coded app is a managed Azure service.`,
      ONTO_ITEM
    ), small(`Six outside services remain: GitHub for the code with Claude Ship, Snowflake, OpenRouter, OpenAI, CodeRabbit and NVIDIA's NGC catalogue, where the local models come from. Microsoft Entra and Microsoft Foundry belong to the Microsoft cloud, like the landing zone. The build runners also fetch open-source libraries through a caching proxy, and the firewalls of the data centre and the hub deny everything else. The department names in the diagrams are only examples.`)],

    // 2. What changes and what lasts
    flowBlocks('s2', {
      models: `In this scenario, small and medium models run on the Contoso GPU server, and big ones come from Microsoft Foundry, OpenRouter and OpenAI.`,
      where: `In this scenario, the local models run on the GPU server, the ontology on the production cluster and the data lake on the object storage of the data centre. Vibe-coded apps reach them from Azure over the VPN. The systems stay where they are.`
    }),

    // 3. Where the apps run
    [para(`The data centre keeps scenario 1, GPU server included, without the registry VM. On the Azure side, a landing zone holds the vibe-coded apps only, and a site-to-site VPN links the two.`),
      h('Dev/IT apps in the Contoso data centre'),
      fig('s2-compute'), k8s, vms,
      small(`The GPU server is that of scenario 1, a bare-metal node of the production cluster, independent of the hypervisor. Since vibe-coded apps run in Azure, the production workers carry less load than in scenario 1, and their size is to review after the app inventory.`),
      h('Vibe-coded apps in an Azure landing zone'),
      fig('s2-zone'), { t: 'cards', items: [
        ['Spokes', `Each department that builds apps in vibe coding gets an Azure subscription, created from one template that holds the network, two Container Apps environments, the databases, the Key Vaults, the budget and the access rights. Retail and Marketing are the first two, and a new department gets its spoke from the same template.`],
        ['Container apps', `Each app is one container app, whose front end and API run side by side and scale together. Production keeps at least two copies in separate zones and adds more when the load rises. Development stops when nobody uses it and then costs nothing.`],
        ['Network', `Application Gateway, in the hub, is the only public entry, for staff and outsiders alike. No department spoke has a public address. It reaches the data centre only at the address of the AI gateway, through the hub firewall, and Contoso systems only through the API gateway of the shared spoke. Other outbound traffic also goes through the hub firewall.`],
        ['Shared spoke', `It holds API Management, the API gateway to Contoso systems, and Microsoft Foundry, which the AI gateway reaches through a private endpoint across the VPN. It also holds the registry of every image, the Key Vaults of Dev/IT apps, which the clusters sync into Kubernetes Secrets, and the network of the GitHub-hosted runner that deploys vibe-coded apps.`],
        ['Recovery and growth', `Databases are managed services, backed up continuously, and the three zones absorb the loss of a building. If the whole region is lost, the landing zone is rebuilt from code in a second region and the data restored from the copies kept there, which takes one working day. Growth needs no purchase.`]
      ] }, { t: 'table', cls: 'vm', head: ['Subscription', 'Count', 'What it holds', 'Who pays'], rows: [
        ['Hub', '1', 'Application Gateway and its web application firewall, the public DNS zone, the outbound firewall, private DNS and the VPN gateway to the data centre.', 'IT, or a split between departments on an agreed key.'],
        ['Department spoke', '1 per department that vibe-codes', 'Two Container Apps environments with, for each app, its container app, its database and its Key Vault, plus file storage.', 'The department, whose bill is the total of the subscription.'],
        ['Shared spoke', '1', 'API Management, Microsoft Foundry, the registry of every image, the Key Vaults of Dev/IT apps and the network of the deployment runner.', 'IT. Tokens are split per app, Dev/IT and vibe-coded alike, from the counter of the AI gateway.'],
        ['Management', '1', 'Logs and metrics, cost reports and budgets, policies, security posture and backup copies.', 'IT.'],
        { total: true, cells: ['Total', 'departments + 3', 'Three departments that vibe-code give six subscriptions, all created from the same templates.', 'A Dev/IT app has no subscription, since it runs on Contoso hardware.'] }
      ] }, small(`Entry, checked on ${CHECKED}. The public entry is Application Gateway, which Microsoft documents in front of a private Container Apps environment. Azure Front Door was set aside because Microsoft states that it does not support Server-Sent Events, the usual way for an AI app to stream its answer. Application Gateway supports them once response buffering is turned off. Microsoft usually advises one gateway per application, in its spoke. Here one gateway in the hub serves every vibe-coded app, because one platform team runs them all. It holds one certificate for the addresses under ai.contoso.com, kept in Key Vault.`),
      small(`Subscriptions, checked on ${CHECKED}. Microsoft's guidance takes the subscription as the unit of management and cost and accepts one subscription per business unit. With one subscription per department, each has its own bill and its own network boundary, with no split rule. Microsoft also plans one subscription per environment by default. Here development and production share the subscription of the department, in separate environments, resource groups and vaults. The apps of one environment can reach each other on its network, so each is protected by sign-in, and an app that needs its own wall gets its own environment.`)],

    // 4. Where the models run
    [fig('s2-inference'), list(
      `<b>The GPU server is that of scenario 1.</b> It starts with two ${GPU.card} cards of ${GPU.mem} and can take four. The first card runs the data pipeline, which covers embeddings, reading scanned documents and background removal. The second serves users one chat and vision model of 20 billion parameters at most, behind NVIDIA Dynamo, for 10 to 15 people at a time. The table and notes of the models section of scenario 1 hold here unchanged.`,
      `<b>Small and medium models run locally, for both worlds.</b> Gemma 4 12B or Ministral 3 14B serves chat, extraction from confidential documents and visual analysis, whether a Dev/IT app or a vibe-coded app calls it. With four cards, two cards together carry a model of about 30 billion parameters, such as Gemma 4 31B.`,
      `<b>Big models are paid per token.</b> Microsoft Foundry, in the shared spoke, serves ShopAssist and its 5,000 sellers at first, the largest chat models, and takes over when the local GPUs stop. OpenRouter serves ContentStudio's campaign videos and images, and OpenAI end-to-end real-time voice. Confidential data stays local.`,
      `<b>The AI gateway is in the data centre.</b> LiteLLM runs next to the local models. Dev/IT apps call it on the data-centre network, and vibe-coded apps from their spoke, over the VPN, with one key per app kept in their Key Vault. The gateway reaches Foundry through the private endpoint of the shared spoke, across the same VPN, and OpenRouter and OpenAI through the data-centre firewall.`,
      `<b>Every call is measured, as in scenario 1.</b> The gateway and the observability layer of scenario 1, with OpenTelemetry, Langfuse, Prometheus, Grafana and OpenCost, give the usage and cost of each app, the local GPU included, whether it runs in the data centre or in Azure.`,
      `<b>The VPN carries the models of vibe-coded apps.</b> If it drops, they keep running but no model answers them and they lose access to Contoso systems. Dev/IT apps keep their local models, and lose only Foundry, OpenRouter and OpenAI if the internet drops too.`,
      `<b>The DGX Spark serves development</b>, as in scenario 1. The development environments of vibe-coded apps call the same gateway, with development keys and small budgets.`
    ), ...aiGatewayBlocks(S12_GATEWAY('s2'))],

    // 5. How apps are built and delivered
    cicdBlocks('s2'),

    // 6. Two families of data, and an ontology
    data,

    // 7. The software stack
    [...softwareBlocks('s2', `Both worlds share the same stack and the same template. Only the entry changes for a vibe-coded app, which goes through Application Gateway and then the built-in authentication of Container Apps, in place of the gateway and the sign-in proxy of the cluster. Its calls to Contoso systems and data products go through API Management, in place of the API gateway of the clusters, and its model calls reach the same AI gateway over the VPN.`, GW_NOTE),
      small(`Checked on ${CHECKED}. The built-in authentication of Container Apps intercepts every request before it reaches a container. With Entra External ID, this is documented for Azure App Service, which uses the same engine, and is still to confirm on Container Apps before the first vibe-coded app opened to outsiders. In a spoke, the network rules of the spoke and the hub firewall play the part of the network policy. The template can produce both targets, Kubernetes manifests for a Dev/IT app and Container Apps parameters for a vibe-coded app.`)],

    // 8. What the scenario costs
    [costTable([
      ['Capacity for the 11 virtual machines', e('0', '170k'), e('13', '26k'), 'Nothing to buy if the virtualisation platform has room for 96 vCPU, 640 GB of memory and 4.5 TB of disk, otherwise two to three hosts at 2026 memory prices. The run covers hosting, energy and maintenance.'],
      ['GPU server, two cards', GPU.buy, GPU.energy, `The server of scenario 1, bought with 5 years of on-site support. The run is energy and hosting for about 1.5 kW. Moving to four cards costs ${GPU.add2buy} more to buy.`],
      ['NVIDIA AI Enterprise, two GPUs', NONE, GPU.nvaie, 'Licence and support per GPU, as in scenario 1. Each added GPU needs one more licence, and NVIDIA must confirm that this support covers the RTX PRO 5000.'],
      ['Platform set-up', e('250', '345k'), NONE, 'About 280 to 385 days. In the data centre, this covers two clusters, the GPU server and the NVIDIA stack, storage, backup, the entries, the runners, sign-in, the AI gateway and observability. In Azure, it covers the hub, the VPN, the spoke template, the public entry, API Management, the Foundry resource, the registry, the network of the GitHub runner, and the cost rules and reports.'],
      ['Template, pipelines and agents', e('100', '135k'), 'within the team', 'About 110 to 150 days for the app template with its two targets, the two pipelines, the GitHub rulesets, the conformity agent and its rule book, the slot machine, the documentation and release-note agents, and the set-up of Claude Ship.'],
      ['Migration of the 20 to 30 apps', e('90', '135k'), NONE, 'About 5 days per app, covering the GitHub repository with its history, its own database, the new sign-in, the manifests or deployment parameters and the user stories.'],
      ['Training and handover', e('30', '50k'), NONE, 'There are two platforms and a GPU server to learn. The infrastructure team has never run containers, while the Azure team and the product team already work on Azure.'],
      ['Azure, shared base', NONE, e('20', '45k'), 'A fixed cost, whatever the number of vibe-coded apps, for the public entry, the firewall, the VPN, API Management at about &euro;7.5k, the registry and monitoring. The range comes mostly from the firewall tier.'],
      ['Azure, vibe-coded apps', NONE, e('15', '55k'), 'This grows with the number of vibe-coded apps and is charged to the subscription of their department. A typical app with two copies costs about &euro;650 a year, and a database server with its standby copy about &euro;3.6k, which the small apps of a department share.'],
      ['Licences and subscriptions', NONE, e('15', '45k'), 'GitHub Enterprise Cloud, CodeRabbit, the minutes of the GitHub runner that deploys to Azure, the API gateway of the clusters if Contoso takes a paid edition, and optional Kubernetes support. Claude Ship is billed on top, on the tokens it uses.'],
      ['AI gateway and observability', NONE, e('0', '30k'), 'LiteLLM, Presidio, Langfuse, OpenTelemetry, Prometheus, Grafana, Loki and OpenCost are open source and run on the production workers. The Enterprise editions of LiteLLM and Langfuse are priced on request, and worth taking if the security team requires them.'],
      ['Tokens on Foundry, OpenRouter and OpenAI', NONE, e('30', '175k'), 'As in scenario 1. ShopAssist keeps its Azure models at first, &euro;15k to &euro;100k a year according to the platform team\'s simulation, to which the pipeline agents and ContentStudio\'s videos and images add. Cards 3 and 4 can bring most of it in-house.'],
      ['Platform team', NONE, e('240', '400k'), 'Two and a half to three and a half engineers on call, one of them with an MLOps profile for the GPU server, covering both platforms, or an equivalent managed service.'],
      { total: true, cells: ['Total', e('0.51', '0.89M'), e('0.35', '0.79M'), 'Of which &euro;40k to &euro;225k of hardware, the GPU server included. About &euro;20k to &euro;45k a year is owed to Azure before the first vibe-coded app, and the rest follows usage.'] }
    ]), small(BASIS('Hardware, Azure')), small(`Azure prices are those of scenario 3, taken from the France Central catalogue on ${CHECKED}, before any discount from Contoso's Microsoft agreement. They assume two to four departments that build 10 to 15 apps in vibe coding between them. The GPU server and its licences take the prices of scenario 1. The ontology layer, its graph and its MCP server are not costed yet.`)],

    // 9. Advantages and drawbacks
    [{ t: 'two', cols: [
      { cls: 'pro', h: 'Advantages', items: [
        `Each team delivers on the platform that suits it. The Dev/IT team keeps its apps, its databases and its skills on Contoso hardware, and business teams publish their vibe-coded apps in Azure without touching the data centre.`,
        `Code written with an assistant runs away from Contoso's systems. A vibe-coded app is isolated in the spoke of its department and reaches the data centre only through the AI gateway and the API gateway.`,
        `Confidential data stays in the data centre, since small and medium models run on the Contoso GPU server, and local inference has no token bill.`,
        `Vibe-coded apps follow demand with no sizing in advance, a development environment costs nothing at rest, and each department reads its bill on one line.`,
        `One AI gateway measures the usage and cost of every app, the local GPU included, and applies the same budgets, rules and guardrails everywhere.`,
        `Foundry and the landing zone fit into the Microsoft agreement and the Azure tenant that Contoso already has.`
      ] },
      { cls: 'con', h: 'Drawbacks', items: [
        `Contoso has to run two platforms and a GPU server, with two sets of skills, two deployment targets in the template and an MLOps profile. Its run cost is the highest of the three scenarios.`,
        `The Azure base of entry, firewall, VPN and API Management costs about &euro;20k to &euro;45k a year, owed before the first vibe-coded app.`,
        `The VPN between the data centre and Azure becomes vital. It carries the models, the tools and the access to systems of vibe-coded apps, and the images and secrets of Dev/IT apps. Without it, the registry mirror built into RKE2 restarts a version already deployed but cannot deliver a new one.`,
        `An app changes world when it changes hands. A vibe-coded app that the Dev/IT team takes over leaves its spoke for a cluster, and its database moves from a managed service to a container. Data is handled two ways.`,
        `A Dev/IT app opened to sellers or suppliers keeps the DMZ entry of scenario 1 and shares the production cluster with staff-only apps, which the security team must accept.`,
        `The RTX PRO 5000 is a workstation card that NVIDIA must confirm before the purchase, and two cards serve only 10 to 15 users at a time. ShopAssist therefore stays on Microsoft Foundry at first, paid per token.`
      ] }
    ] }]
  ])
};
