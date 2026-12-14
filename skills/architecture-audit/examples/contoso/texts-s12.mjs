// Reference prose, anonymised: scenario 1 of the Contoso example, at the density of the delivered document,
// and the helpers and paragraphs that scenarios 2 and 3 reuse (texts-s2.mjs, texts-s3.mjs).
// Scenario 2 runs its Dev/IT apps on the platform of scenario 1, GPU server included, so GPU, k8sCards, vmTable,
// dataBlocks, softwareBlocks, S12_GATEWAY and ONTO12 serve both: a change here changes scenario 2 too. The CI/CD section
// of all three is in texts-cicd.mjs; the flow, ontology and AI gateway blocks of all three are in texts-common.mjs.
import { cicdBlocks } from './texts-cicd.mjs';
import { flowBlocks, ONTO_ITEM, ontologyBlocks, aiGatewayBlocks } from './texts-common.mjs';

export const fig = id => ({ t: 'fig', id });
export const list = (...items) => ({ t: 'list', items });
export const small = html => ({ t: 'small', html });
export const para = html => ({ t: 'p', html });
export const h = html => ({ t: 'h', html }); // sub-heading, numbered N.1, N.2 in section N
export const e = (a, b) => (b ? `&euro;${a}&ndash;${b}` : `&euro;${a}`);
export const NONE = '&mdash;';
export const CHECKED = '30 November 2026';
// Date of the checks made for the inference, observability and costs of scenario 1.
export const CHECKED1 = '2 December 2026';
// what: the first cost lines that use public prices ('Hardware', 'Azure').
export const BASIS = what => `Amounts are orders of magnitude excluding VAT, to be replaced by quotes. Engineering is counted at &euro;900 a day, and one platform engineer at &euro;110k to &euro;120k a year, fully loaded. ${what}, licence and token lines use public prices checked on ${CHECKED}. The figures leave out Snowflake, the seats for Claude Code and Codex, and what Contoso already pays Microsoft.`;

// The nine sections of every scenario, same titles and order in all three.
export const TITLES = [
  ['The scenario on one page', 'Overview'],
  ['What changes and what lasts', 'What lasts'],
  ['Where the apps run', 'Hosting'],
  ['Where the models run', 'Inference'],
  ['How apps are built and delivered', 'CI/CD'],
  ['Two families of data, and an ontology', 'Data'],
  ['The software stack', 'Software'],
  ['What the scenario costs', 'Cost'],
  ['Advantages and drawbacks', 'Pros and cons']
];
// over: section titles that differ in one scenario, by index
export const subs = (blocks, over = {}) => TITLES.map((t, i) => ({ title: over[i] || t[0], short: t[1], blocks: blocks[i] }));
export const costTable = rows => ({ t: 'table', cls: 'cost', head: ['Cost line', 'Build, one-off', 'Run, per year', 'What it covers'], rows });
export const intro = text => (text ? [para(text)] : []);

// Paragraphs repeated word for word from one scenario to the next, so that they read the same way.
export const PIPELINES = `<b>Each app has a GitHub repository and two pipelines.</b> Vibe coders propose their changes as pull requests, and IT approves them before they enter <code>main</code>. Claude Ship opens and reviews every pull request without ever approving it. The dev pipeline delivers to development after each merge, and the prod pipeline delivers to production when IT sets a version tag. Agents write the release note and the documentation that come with each version.`;
export const APIGW = `<b>Apps reach systems and data only through the API gateway.</b> No app calls a system, another app or Snowflake directly. The API gateway publishes one governed API per system and per data product. Each app has its own subscription, approved by the API owner, with scopes, quotas and a log of every call, and only the gateway holds the credentials of the systems.`;
export const FAMILIES = `<b>Data falls into two families.</b> Contoso master data stays in Snowflake, where apps read it through the API gateway without copying it. Each app keeps its own data in its own PostgreSQL or MongoDB database.`;
export const ENTRIES = `<b>Users come in by two roads and all sign in with Microsoft Entra.</b> Staff arrive from the office network or the VPN, and sellers and suppliers from the internet, through a reverse proxy in the DMZ.`;

// The GPU server of scenarios 1 and 2, in one place. Two cards at the start (data pipeline, users), room for four.
export const GPU = {
  card: 'NVIDIA RTX PRO 5000 Blackwell',
  mem: '48 GB',
  cardPrice: '&euro;7.5k to &euro;9k',
  buy: e('40', '55k'),
  energy: e('3', '5k'),
  nvaie: e('9', '12k'),
  add2buy: e('15', '18k'),
  add2run: e('14', '17k')
};

// ---------------------------------------------------------------- What scenarios 1 and 2 share
// The AI gateway of scenarios 1 and 2: LiteLLM in the data centre, with guardrails that run locally.
export const S12_GATEWAY = sid => ({
  which: sid === 's1'
    ? `In this scenario it is LiteLLM, which runs in each cluster, next to the local models.`
    : `In this scenario it is LiteLLM, in the data centre, as in scenario 1. Vibe-coded apps call it from Azure, over the link between the two sites.`,
  conf: 'the GPU server',
  guard: `Here the guardrails run locally too. Presidio masks personal data, and Nemotron Safety Guard, an NVIDIA guard model served as a NIM on the GPU server, checks prompts and answers in French and English. A confidential call is therefore never sent to an outside service to be checked.`,
  reco: (sid === 's1'
    ? `<b>We recommend LiteLLM in this scenario.</b> The local models and the confidential data are in the data centre, and the gateway must be there too so that these calls never leave it, whereas Azure AI Gateway would send every local call through Azure. LiteLLM also serves as the counter of the observability layer described below.`
    : `<b>We recommend LiteLLM in this scenario too.</b> Small and medium models and confidential data stay in the data centre, and one gateway keeps one set of budgets, rules and guardrails for both worlds. Azure AI Gateway remains the alternative if Contoso prefers a managed service for vibe-coded apps, at the price of a second gateway to keep in line with the same rules.`)
    + ` Nemotron Safety Guard has 8 billion parameters, and whether it fits on one of the two cards is still to test on the bench. Failing that, it waits for cards 3 and 4, and Presidio alone protects personal data until then.`
});
// The ontology of scenarios 1 and 2: the graph and the MCP server on the production cluster.
export const ONTO12 = sid => ({
  graph: `It is served by Apache Jena Fuseki, in a container on the production cluster.`,
  mcp: sid === 's1'
    ? `It runs on the production cluster, and agents call it through the AI gateway, which grants each app its tools.`
    : `It runs on the production cluster. Agents call it through the AI gateway, those of vibe-coded apps over the link to Azure.`
});

// p.gpu: true when the production cluster has a GPU node (a physical server). p.count: the number of VMs, in a word.
// p.harbor: true when images are kept in Harbor, on a VM in the data centre (scenario 1), rather than in Azure.
// p.network: replaces the Network card (scenario 2 has no entry from the internet into the data centre).
export const k8sCards = p => ({ t: 'cards', items: [
  ['Clusters', `Both clusters run Kubernetes in the RKE2 distribution, at the same version. Development has one control-plane VM and two workers, and production ${p.gpu ? 'three control-plane VMs, three worker VMs and one physical GPU server, kept for the models' : 'three control-plane VMs and three workers'}. Each app has its own namespace, closed to the others by default, and the API gateway has its own.`],
  ['Virtual machines', `${p.count[0].toUpperCase() + p.count.slice(1)} VMs are planned, all built from one template. A patch becomes a new template and the VMs are replaced one by one, so nobody maintains ${p.count} systems by hand. The three control-plane VMs of production each sit on a different host.${p.gpu ? ' The GPU server is installed the same way, from a frozen system image.' : ''}`],
  ['Network', p.network || `One firewall guards the perimeter. Staff reach the internal address of the production cluster, while users from the internet go through a reverse proxy with a web application firewall in the DMZ, which forwards them to a separate external address. Outbound traffic is denied, except to a short list of named services.`],
  ['Storage and backup', `Longhorn replicates volumes across the worker VMs, so a database survives the loss of one VM. Database change logs go to object storage every few minutes, with a full copy every day and 30 days kept. One restore is tested every month.`],
  ['Recovery and growth', `Backups${p.harbor ? ', Harbor' : ''} and a mirror of every GitHub repository are copied to Contoso's recovery site. If the main site is lost, production is rebuilt there from Git and the data restored, which takes one working day, and the team rehearses it twice a year. To grow, the team adds a worker VM, then a host.${p.gpu ? ' For the models, it adds cards to the GPU server, then a second identical server.' : ''}`]
] });

export const vmTable = p => ({ t: 'table', cls: 'vm', head: ['Virtual machine', 'Count', 'Starting size', 'Role'], rows: [
  ['Production, control plane', '3', '4 vCPU, 16 GB, 100 GB disk', 'Runs Kubernetes itself, one per host, so that one host can fail.'],
  ['Production, worker', '3', '16 vCPU, 128 GB, 1 TB disk', 'Runs the apps, their databases and the gateways.'],
  ...(p.gpu ? [['Production, GPU server (physical)', '1', `2 processors, 64 cores, 512 GB of memory, 2 NVMe disks of 7.68 TB, 2 GPUs of ${GPU.mem} in 4 slots`, 'Runs the local models, as a bare-metal node of the production cluster rather than a VM.']] : []),
  ['Development, control plane', '1', '4 vCPU, 16 GB, 100 GB disk', 'One is enough, because apps in development keep running if it stops.'],
  ['Development, worker', '2', '8 vCPU, 64 GB, 300 GB disk', 'Runs every app in development, and the test slots.'],
  ...(p.harbor ? [['Harbor', '1', '4 vCPU, 16 GB, 500 GB disk', 'Registry of images and deployment manifests, with the Trivy scan.']] : []),
  ['GitHub Actions runner', '2', '8 vCPU, 32 GB, 200 GB disk', 'One runs the dev pipeline and the other the prod pipeline. They call GitHub outbound, with no inbound flow.'],
  { total: true, cells: ['Total', p.total, p.capacity, 'These sizes are starting points, to re-size after the app inventory. Today the apps use about 200 GB of memory on one server.'] }
] });

export const dataBlocks = (sid, note) => [...intro(note), fig(`${sid}-data`), { t: 'two', cols: [
  { h: 'Family 1 &middot; Contoso master data', items: [
    `<b>Snowflake holds the single copy</b> of shared data on tills, CRM, supply and products, fed by SAP, the PIM, Commerce Cloud and the tills.`,
    `<b>Apps read data products through the API gateway.</b> These are the marts and semantic views published by the BI team, each exposed as one governed API. Apps never read raw tables and never connect to Snowflake directly.`,
    `<b>Apps get access by subscription.</b> Each app subscribes to the data-product APIs it needs, and the data owner approves. The gateway reads Snowflake with one read-only role whose key only the gateway holds, so no app holds a Snowflake credential. People read with their own rights, and every read is logged, at the gateway and in Snowflake.`,
    `<b>No app writes to Snowflake.</b> A correction goes to the source system through the API gateway and comes back with the normal load.`,
    `<b>Product data is the one change from today.</b> The platform team feeds its own copy of it from the PIM, and that copy stops being a master. Product data is read from Snowflake instead, and the search app keeps only its index.`
  ] },
  { h: 'Family 2 &middot; App-specific data', items: [
    `<b>Apps use PostgreSQL by default</b>, MongoDB for documents, and no other engine.`,
    `<b>Each app has its own database</b>, run as a container by an operator, with a replica on another worker VM.`,
    `<b>The data lives in a persistent volume</b> rather than in the container or on the disk of one machine.`,
    `<b>The change log is archived every few minutes</b> to object storage, with a copy at Contoso's recovery site, so one app can be restored alone to a chosen minute.`,
    `<b>The database holds only what the app produces.</b> Master data is read from Snowflake through the API gateway, and an app may keep a search index of it, never a second master.`
  ] }
] }, small(`PostgreSQL runs with the CloudNativePG operator, and MongoDB with the Percona operator because MongoDB's own free operator has no built-in backup. Object storage is an S3-compatible service on Contoso storage, to be chosen with the infrastructure team. Checked on ${CHECKED}.`)];

export const APIGW_PRODUCT = `The API gateway is either an open-source gateway run from a pinned copy, for example Kong Gateway, Gravitee or Apache APISIX, or the integration platform Contoso already governs (MuleSoft), to be chosen with the integration team. What matters is the governance, with a catalogue of API products and their owners, a subscription per app, scopes, quotas and call logs.`;

export const softwareBlocks = (sid, note, gwNote = APIGW_PRODUCT) => [...intro(note), fig(`${sid}-software`), list(
  `<b>Apps keep to three choices.</b> They use React with TypeScript in front, FastAPI in Python or Node.js in TypeScript behind, and PostgreSQL or MongoDB for data. Each service is one Docker image.`,
  `<b>The list is short on purpose.</b> Coding assistants write these stacks best, and one stack leaves one template, one pipeline and one rule book to maintain.`,
  `<b>Users sign in at the gateway.</b> Before any app code runs, a proxy signs the user in with OpenID Connect, through Entra ID for staff and External ID for outsiders, with MFA. Contoso stores no password any more, and the in-house sign-in service is retired.`,
  `<b>The back end is authenticated too.</b> The API checks the signed token and the role on every request, and refuses any call without a token, even from inside the cluster.`,
  `<b>Each kind of call leaves through its own gateway.</b> Models are reached through the AI gateway, and systems of record, Snowflake data products and other apps' APIs only through the API gateway. A network policy lets an app reach the two gateways and nothing else outside its own namespace.`,
  `<b>The template brings all of this.</b> Sign-in, token check, health checks, logs, the model client, the pipeline files and the <code>docs</code> folder come with the project, and the conformity agent checks that they are still there.`,
  `<b>Existing apps keep running.</b> An app written on another stack stays in service and moves to the accepted stack when it is next rewritten.`
), small(gwNote)];

// ---------------------------------------------------------------- 1. Full on-prem
const s1 = {
  id: 's1', short: 'Scenario 1 &middot; Full on-prem', title: 'Full on-prem',
  thesis: `Everything Contoso builds runs on Contoso machines, in two Kubernetes clusters, a small one for development and one for production. An NVIDIA GPU server that Contoso owns starts with two cards, one for the data pipeline and its embeddings and one for the users' chat, and moves to four identical cards when the load grows. Microsoft Foundry, OpenRouter and OpenAI serve the large models and what Contoso does not host. An observability layer measures the usage and cost of each app, the code lives on GitHub, and two pipelines deliver each app from the data centre.`,
  subs: subs([
    // 1. Overview
    [fig('s1-arch'), list(
      `<b>The platform fits on two clusters, twelve virtual machines and one GPU server.</b> The small development cluster and the production cluster run on Contoso's existing virtualisation platform, and the GPU server is a bare-metal node of the production cluster. In production, apps survive the loss of one host.`,
      ENTRIES,
      `<b>The GPU server starts with two cards, each with its own role.</b> The first runs the data pipeline, which covers text and image embeddings, reading scanned documents and background removal. The second serves users one chat and vision model of 20 billion parameters at most, behind NVIDIA Dynamo, for 10 to 15 people at a time. When ingestion, users or model size grow, two identical cards are added, then a second server, with no change of software. Microsoft Foundry, OpenRouter and OpenAI serve the rest, ShopAssist included at first, and confidential data stays local.`,
      `<b>Every model call is measured.</b> The AI gateway and an observability layer record the usage and cost of each app, the local GPU included. Crossed in Power BI with business indicators, these figures give the ROI of each project.`,
      `${APIGW} Each cluster runs its own API gateway, in its own namespace.`,
      PIPELINES,
      FAMILIES,
      ONTO_ITEM
    ), small(`Eight outside services remain: Microsoft Entra for sign-in, GitHub for the code with Claude Ship, Snowflake, Microsoft Foundry, OpenRouter, OpenAI, CodeRabbit and NVIDIA's NGC catalogue, where the models come from. The build runners also fetch open-source libraries through a caching proxy, and the firewall denies everything else.`)],

    // 2. What changes and what lasts
    flowBlocks('s1', {
      models: `In this scenario, small models run on the Contoso GPU server, and big ones come from Microsoft Foundry, OpenRouter and OpenAI.`,
      where: `In this scenario, the local models run on the GPU server, the ontology on the production cluster and the data lake on the object storage of the data centre. The systems stay where they are.`
    }),

    // 3. Where the apps run
    [fig('s1-compute'), k8sCards({ gpu: true, count: 'twelve', harbor: true }), vmTable({ gpu: true, harbor: true, total: '12 VMs + 1 server', capacity: '100 vCPU, 656 GB of memory, about 5 TB of disk, plus the GPU server' }),
      small(`The GPU server is a bare-metal node, so it does not depend on the hypervisor. NVIDIA AI Enterprise validates RKE2 on bare metal, while on KVM or Nutanix it supports Kubernetes on a single node only, and Proxmox is not in its matrix. The hosting provider must plan about 1.5 kW for this server at the start and close to 2 kW with four cards, which draw 300 W each at most. Checked on ${CHECKED1}.`)],

    // 4. Where the models run, and what each app consumes
    [fig('s1-inference'), list(
      `<b>The GPU server starts with two cards and can take four.</b> It is a rack server with four double-width GPU slots, two of them filled at the start with ${GPU.card} cards of ${GPU.mem}. It has two processors, 64 cores and 512 GB of memory, more than twice the GPU memory of the full server, as the manufacturers advise. It joins the production cluster as a bare-metal node kept for the models. Each card has a role, which the table below details need by need.`,
      `<b>The first card runs the data pipeline.</b> Documents, product photos and product sheets arrive in a queue, and the card processes them in batches. EmbeddingGemma 2 places texts and images in one vector space, Nemotron Rerank refines search results, Nemotron OCR v2 and Nemotron Parse read scanned documents, and BiRefNet removes photo backgrounds. The target throughput is about 1,500 images per second. Moving from EmbeddingGemma to its version 2 means computing the existing vectors once more, which that throughput makes quick.`,
      `<b>The second card serves users.</b> It carries one language model of 20 billion parameters at most, which also reads images, for chat, extraction from confidential documents and visual analysis. Gemma 4 12B and Ministral 3 14B are the two candidates, to be settled by a benchmark in French and English on Contoso's own cases. The card is sized for 10 to 15 concurrent users.`,
      `<b>Users come before the pipeline.</b> The KAI Scheduler gives the chat model priority. If the second card fails, it restarts the model on the first one, and the pipeline stops until the repair while its queue keeps the pending work. If the whole server stops, non-confidential calls go to Microsoft Foundry and confidential work waits for its return.`,
      `<b>Dynamo stands in front of the language model.</b> NVIDIA Dynamo gives one address, compatible with the OpenAI API, for every copy of the model. Its router sends each request to the copy that already holds the start of the conversation in memory, and its planner adds copies when latency passes the target. With one copy at the start it mostly prepares what comes next, because a copy added on a new card lines up behind the same address.`,
      `<b>NIM serves the models that have one.</b> The NIM Operator downloads each model once into a local cache, then serves it as an ordinary Kubernetes service, with its metrics. The language model runs on the vLLM image of NIM, under Dynamo, and the Nemotron models in their own NIM. EmbeddingGemma 2 and BiRefNet have no NIM, so they run in a vLLM or Triton container that the pipeline builds like an app.`,
      `<b>Cards 3 and 4 arrive when a need grows.</b> Contoso always buys the same card, and each need has its answer. If ingestion grows, a card joins the pipeline and doubles its throughput. If users grow, it carries a second copy of the model behind Dynamo, which doubles capacity and covers the failure of a card. If Contoso wants a bigger model, two cards together carry a model of about 30 billion parameters, such as Gemma 4 31B. The two cards can also bring ShopAssist's voice and image editing back in-house, once their outside bill passes the ${GPU.add2run} a year that two more cards cost, licences included.`,
      `<b>Capacity grows without a change of software.</b> The driver follows a long-term support branch of NVIDIA AI Enterprise, frozen for three years, which the GPU Operator installs identically on each new card and each new server. An added card joins the pipeline or Dynamo without the apps noticing, since they always call the same gateway address. Beyond four cards, Contoso adds a second identical server, which also brings redundancy.`,
      `<b>The DGX Spark serves development.</b> Installed at headquarters, it runs NIM with the same API and can load the same chat model. It is slower, it stands alone, and not every production model exists for its Arm processor, so production never depends on it.`,
      `<b>Three outside providers complete the local server.</b> Microsoft Foundry, which Contoso already uses in its Azure tenant, serves ShopAssist at first, which keeps its current Azure models for its 5,000 sellers. Foundry also serves the largest chat models, in the European data zone, and takes over when the local GPUs stop. OpenRouter serves ContentStudio's campaign videos and images, and its image editing until that comes in-house. OpenAI, called directly, remains the option for end-to-end real-time voice in ShopAssist. Each app has its own key and budget with all three, and none of them may train on Contoso data.`,
      `<b>Only the AI gateway goes out to the model providers</b>, and it alone holds their keys. It gives each app a key and a budget, picks where each call goes from the class of the data, and measures it. Confidential data stays local.`
    ), { t: 'table', head: ['Need', 'Today', 'With two cards', 'With four cards'], rows: [
      ['Chat and extraction on confidential documents', 'A language model on the DGX Spark', 'Gemma 4 12B or Ministral 3 14B, under Dynamo, on card 2', 'A second copy of the model, or a model of about 30B on two cards'],
      ['Visual analysis of product photos', 'A vision agent on the DGX Spark', 'The same model, which also reads images, on card 2', 'As for chat'],
      ['Text and image embeddings, reranking', 'EmbeddingGemma, on the CPU of the production host', 'EmbeddingGemma 2 and Nemotron Rerank, on card 1, about 1,500 images per second', 'A second pipeline card, which doubles the throughput'],
      ['Reading scanned documents', 'An OCR, then a language model on the DGX Spark', 'Nemotron OCR v2 and Nemotron Parse, as NIM, on card 1', 'As with two cards'],
      ['Background removal on product photos', 'On the CPU of the production host', 'BiRefNet, under the MIT licence, on card 1', 'As with two cards'],
      ['ShopAssist chat, for 5,000 sellers', 'Mistral small on Azure', 'As today, on Microsoft Foundry', 'In-house, when its volume justifies it'],
      ['Speech to text and text to speech', 'Azure Speech, for ShopAssist', 'As today, Azure Speech', 'Nemotron ASR Streaming and Magpie TTS, as NIM Speech'],
      ['Image editing and variants', 'Google and OpenAI, called directly by ContentStudio', 'Through OpenRouter', 'FLUX.2 [klein] 4B, under the Apache 2.0 licence, in-house'],
      ['Campaign videos and images', 'Google and OpenAI, called directly by ContentStudio', 'Through OpenRouter', 'Through OpenRouter'],
      ['Pipeline agents for review, tests and release notes', NONE, 'The most capable models, on Microsoft Foundry, and the local model for confidential projects', 'As with two cards']
    ] }, small(`Checked on ${CHECKED1}. The RTX PRO 5000 Blackwell has 48 GB of GDDR7 memory with ECC, draws 300 W at most and can be split by MIG into two isolated halves of 24 GB, and a 72 GB version also exists. It costs ${GPU.cardPrice} each from European resellers in 2026. It is a workstation card. NVIDIA does not fit it in its RTX PRO Servers, and the support matrix of NVIDIA AI Enterprise 8.1 lists only the RTX PRO 6000 and 4500 Server Edition among the RTX PRO Blackwell cards. Supermicro qualifies it in several of its servers, some of them with four to eight cards. NVIDIA must therefore confirm in writing, before the purchase, that NIM, Dynamo and the driver branch are supported on this card. Failing that, the RTX PRO 4500 Server Edition, with 32 GB, is the closest certified option. The 1,500 images per second and the 10 to 15 concurrent users are sizing targets, to be measured on the real card with Contoso's images and cases. EmbeddingGemma 2, released in autumn 2026 under the Apache 2.0 licence, has 740 million parameters and places text, images, video and audio in one 768-dimension space, and serving it through vLLM is still to check. These cards have no NVLink, so two cards sharing one model exchange data over PCIe, which reduces the gain. There is no NIM for EmbeddingGemma or for background removal. The FLUX.1 Kontext NIM exists, but its commercial use requires a Black Forest Labs licence, which FLUX.2 [klein] 4B avoids. RMBG-2.0, often quoted for background removal, has a non-commercial licence.`),

      ...aiGatewayBlocks(S12_GATEWAY('s1')),

      h('Observability of usage and cost per app, up to ROI'),
      fig('s1-observability'), list(
        `<b>Every call goes through the AI gateway, so everything can be measured.</b> Each call carries tags for the app, the use case, the feature, the user under a pseudonymous id, the environment, the class of the data and, when there is one, the business object, such as a lease or a ticket. The model client of the template sets them by itself, and the gateway refuses a call that carries none.`,
        `<b>Measurement rests on three layers.</b> The gateway records, for each call, the app, the tags, the model, the tokens, the seconds of audio, the images, the latency and the cost. Traces from the apps and the gateway go through an OpenTelemetry collector to Langfuse, which groups them by session, user and use case. Prometheus reads the counters of the gateway, Dynamo, the NIM and the GPUs (load, memory and energy, card by card), as well as the queue and throughput of the pipeline. Grafana shows it all and Loki keeps the logs.`,
        `<b>Local calls have a price too.</b> Each month, OpenCost splits the full cost of the GPU server between the models, from depreciation, measured energy, licences and a share of the team. That cost becomes an internal price per token, per minute of audio or per image, which the gateway applies to local calls as it applies a provider's price to outside calls. The time the GPUs spend waiting is shown apart, as a platform cost.`,
        `<b>ROI is computed project by project.</b> Each project has a value sheet, approved by its owner before launch, which sets the business indicator, its starting value and how it is measured, in hours saved, sales or tickets avoided. Every night, usage and cost per app are loaded into Snowflake as one more source, without any prompt, and the BI team crosses them in Power BI with sales, CRM and store data. The ROI of a project is (value created &minus; cost) &divide; cost.`,
        `<b>Confidential data is not copied.</b> For a confidential call, only the counters are kept, without the prompt or the answer. For the others, the collector masks the content, which is then kept 30 days for debugging and tests, and only the owner of the app can see it. The whole layer runs on the production cluster, in Contoso's data centre.`
      ), { t: 'table', head: ['Question', 'Where to read the answer'], rows: [
        ['How much did the app cost this month, local GPU included?', 'Grafana, cost per app dashboard, from the gateway counters and the internal price.'],
        ['Who uses it, for which use cases, with what quality?', 'Langfuse, with sessions, users, tags and evaluation scores.'],
        ['Are the GPUs enough? What latency do users get?', 'Grafana, GPU dashboard, with DCGM, Dynamo and NIM.'],
        ['What is the ROI of each project?', 'Power BI, from Snowflake, which crosses usage and cost with the value sheet and business data.']
      ] }, small(`Checked on ${CHECKED1}. LiteLLM records, per call, the key, the team, the user, the tags and the cost, publishes these counters for Prometheus and accepts a price per token or per second for a self-hosted model, with no licence. Its Enterprise edition adds, among other things, SSO beyond five users, audit logs and budgets per tag. Langfuse is under the MIT licence when self-hosted, but server-side masking and retention rules need its Enterprise licence. Without it, the collector masks and a job purges. ClickHouse bought Langfuse in January 2026 without changing the licence. The OpenTelemetry conventions for generative AI are still in development, so their versions are pinned. Dynamo's metrics carry only the model name, so only the gateway knows which app called. LiteLLM suffered two supply-chain compromises in 2026, in March and October, so it runs from a copy pinned by digest in the Contoso registry.`)],

    // 5 to 7. CI/CD, data and ontology, software stack
    cicdBlocks('s1'), [...dataBlocks('s1'), ...ontologyBlocks('s1', ONTO12('s1'))], softwareBlocks('s1'),

    // 8. What the scenario costs
    [costTable([
      ['Capacity for the 12 virtual machines', e('0', '175k'), e('15', '30k'), 'Nothing to buy if the virtualisation platform has room for 100 vCPU, 656 GB of memory and 5 TB of disk, otherwise two to three hosts at 2026 memory prices. The run covers hosting, energy and maintenance.'],
      ['GPU server, two cards', GPU.buy, GPU.energy, `The purchase includes 5 years of on-site support. Each card costs ${GPU.cardPrice}, and the rest comes from the processors, the disks and the 512 GB of memory, whose price more than tripled in 2026. The run is energy and hosting for about 1.5 kW.`],
      ['Platform set-up', e('185', '250k'), NONE, 'About 205 to 275 days for the two clusters, storage, backup, the network entries, Harbor, the runners, sign-in, monitoring, the two gateways, the NVIDIA stack and the observability layer.'],
      ['Template, pipelines and agents', e('90', '125k'), 'within the team', 'About 100 to 140 days for the app template, the two pipelines, the GitHub rulesets, the conformity agent and its rule book, the slot machine, the documentation and release-note agents, and the set-up of Claude Ship.'],
      ['Migration of the 20 to 30 apps', e('90', '135k'), NONE, 'About 5 days per app, covering the GitHub repository with its history, its own database, the new sign-in, the manifests and the user stories.'],
      ['Training and handover', e('30', '50k'), NONE, 'More if the infrastructure team has never run containers, which is the case today.'],
      ['NVIDIA AI Enterprise, two GPUs', NONE, GPU.nvaie, 'Licence and support cost about &euro;4,600 per GPU a year on a 5-year contract, or &euro;5,800 on one year. They cover NIM, Dynamo, the operators and the long-term driver branch, and each added GPU needs one more licence. NVIDIA must confirm that this support covers the RTX PRO 5000.'],
      ['GitHub Enterprise and CodeRabbit', NONE, e('10', '25k'), 'For 20 to 30 developers, GitHub Enterprise Cloud costs $21 per user and per month, and CodeRabbit $24 or $48 per developer and per month depending on the plan. The runners are Contoso VMs, so there are no minutes to pay. Claude Ship is billed on top, on the tokens it uses, a cost to measure over the first months.'],
      ['AI gateway and observability', NONE, e('0', '30k'), 'LiteLLM, Presidio, Langfuse, OpenTelemetry, Prometheus, Grafana, Loki and OpenCost are open source and run on the production workers, and Nemotron Safety Guard comes with NVIDIA AI Enterprise. The Enterprise editions of LiteLLM and Langfuse add budget alerts, guardrails per team, retention, server-side masking, audit and SSO, are priced on request, and are worth taking if the security team requires them.'],
      ['Kubernetes support, optional', NONE, e('0', '55k'), 'RKE2 is free. SUSE Rancher Prime support is sold by blocks of 4 vCPU, at about &euro;2,100 a year at list price, or per physical server, and the price is to negotiate for twelve VMs and one server.'],
      ['Tokens on Microsoft Foundry, OpenRouter and OpenAI', NONE, e('30', '175k'), 'ShopAssist keeps its Azure models at first, chat and voice, for its 5,000 sellers, at &euro;15k to &euro;100k a year according to the platform team\'s simulation. The pipeline agents for review and the slot machine add &euro;10k to &euro;50k, and ContentStudio\'s videos, images and edits &euro;5k to &euro;25k. This is an estimate, to measure after three months. Bringing ShopAssist onto cards 3 and 4, if their capacity is enough, would remove most of it.'],
      ['Platform team', NONE, e('220', '360k'), 'Two to three engineers on call, one of them with an MLOps profile for the models and the GPUs, or an equivalent managed service.'],
      { total: true, cells: ['Total', e('0.44', '0.79M'), e('0.29', '0.69M'), `Of which &euro;40k to &euro;230k of hardware. Moving to four cards costs ${GPU.add2buy} more to buy and adds about ${GPU.add2run} a year, with depreciation over 5 years, energy and two licences. The DGX Spark, already bought, stays at headquarters for development.`] }
    ]), small(BASIS('Hardware')), small(`The ontology layer, its graph and its MCP server are not costed yet. Electricity is counted at &euro;0.17 per kWh excluding VAT, with a PUE of 1.5. Public prices for the GPU server and NVIDIA AI Enterprise were checked on ${CHECKED1}. GPU server prices move, because memory more than tripled in 2026 and manufacturers ask 25 to 45% more at delivery on orders already signed.`)],

    // 9. Advantages and drawbacks
    [{ t: 'two', cols: [
      { cls: 'pro', h: 'Advantages', items: [
        `Apps, their data, the embedding pipeline and chat on confidential documents stay on Contoso hardware, in Contoso's data centre.`,
        `Each app has its own usage and cost counter, the local GPU included, so Contoso can measure the ROI of each project and charge it back if it wishes.`,
        `One AI gateway in the data centre applies the same budgets, rules and guardrails to every app, and its guardrails run locally, so a confidential prompt is never checked outside.`,
        `Growing changes nothing in the software, since the card, the driver branch and the operators stay the same and apps always call the same address.`,
        `Starting costs little, with two cards of about &euro;8k each. Local inference has no token bill, and outside spending is capped per app.`,
        `Capacity follows measured usage. Cards 3 and 4 are bought only when ingestion, users, model size or the ShopAssist bill justify them.`,
        `Development and production look alike, with the same VM template, the same images and the same model API, while today one runs on Arm and the other on x86.`,
        `Contoso reuses its virtualisation platform and the skills of the infrastructure team, and the only new hardware is the GPU server.`,
        `The stack stays open and can move later towards scenario 2 or 3.`
      ] },
      { cls: 'con', h: 'Drawbacks', items: [
        `At the start each role has one card. If the chat card fails, the model restarts on the pipeline card, which stops. If the server stops, confidential work waits and the rest goes outside. Full redundancy comes only with the second server.`,
        `The RTX PRO 5000 is a workstation card, absent from the support matrix of NVIDIA AI Enterprise. NVIDIA must confirm its support before the purchase, or Contoso has to move to a Server Edition card.`,
        `Contoso runs everything, from two clusters, the storage, the registry and the runners to the GPU server, its models and the observability layer. That takes two to three engineers, one with an MLOps profile, while the infrastructure team has not yet run containers.`,
        `Two cards serve only 10 to 15 users at a time. ShopAssist and its 5,000 sellers therefore stay on Microsoft Foundry at first, paid per token, and their bill of &euro;15k to &euro;100k a year can exceed the cost of the GPU server until cards 3 and 4 bring them in-house.`,
        `Hardware prices move, because memory more than tripled in 2026, and each added GPU brings a licence of about &euro;4,600 a year.`,
        `The local models, of 20 billion parameters at most at the start, are far less capable than the best models on the market, so the pipeline agents and the campaign videos stay outside.`,
        `Apps opened to sellers and suppliers share the production cluster with staff-only apps, and only the reverse proxy is in the DMZ. Contoso's security team must accept this, or a third cluster becomes necessary.`,
        `The scenario is not fully on-prem, since sign-in, Snowflake, three model providers, GitHub and CodeRabbit are outside. The source code is stored by GitHub in the United States and read by CodeRabbit and Claude Ship.`,
        `Recovery means a rebuild at the second site, which takes about one working day rather than a few minutes.`
      ] }
    ] }]
  ], {
    3: 'Where the models run, and what each app consumes'
  })
};

export { s1 };
