// Worked example: a fictional retailer, Contoso, audited with the reference method.
// The prose is the reference audit's own, anonymised, at the density of the delivered document:
//   texts-s0.mjs     the as-is, seven sections (diagrams in diagrams/s0.mjs)
//   texts-s12.mjs    scenario 1, and the helpers and paragraphs the three scenarios share
//   texts-s2.mjs     scenario 2 (reuses the functions of scenario 1 for Dev/IT apps and the GPU server)
//   texts-s3.mjs     scenario 3
//   texts-cicd.mjs   the "How apps are built and delivered" section of the three scenarios
//   texts-common.mjs section 2 "What changes and what lasts", the ontology layer and the AI gateway of the three scenarios
//   this file        header, synthesis, and `target`, which fills the scenario diagrams of scripts/scenarios.mjs
// Build: node <skill>/scripts/build.mjs <skill>/examples/contoso
import s0 from './texts-s0.mjs';
import { s1, e, CHECKED, APIGW } from './texts-s12.mjs';
import s2 from './texts-s2.mjs';
import s3 from './texts-s3.mjs';

const list = (...items) => ({ t: 'list', items });
const small = html => ({ t: 'small', html });
const para = html => ({ t: 'p', html });
const cards = items => ({ t: 'cards', items });
const P = ['1 &middot; Full on-prem', '2 &middot; Hybrid', '3 &middot; Full cloud'];

// The synthesis only repeats facts already written in the scenarios, and its totals are those of each Cost section.
const synthesis = {
  id: 'synthesis', short: 'Synthesis', title: 'The three scenarios side by side',
  thesis: `The three scenarios build, deliver and secure apps the same way. They differ in where apps and models run, and so in what Contoso must buy, operate and accept on confidentiality.`,
  subs: [
    { title: 'What changes from one scenario to the next', short: 'Comparison', blocks: [{ t: 'table', cls: 'cmp', head: ['', ...P], rows: [
      ['Where apps run', 'Two Kubernetes clusters on 12 Contoso VMs, plus a physical GPU server', 'Dev/IT apps on two Kubernetes clusters on 11 Contoso VMs, plus the GPU server of scenario 1, and vibe-coded apps on Azure Container Apps, one spoke per department', 'Azure Container Apps, in a hub-and-spoke landing zone'],
      ['Where models run', 'An NVIDIA GPU server with two cards, one for the data pipeline and embeddings and one for a chat model of 20 billion parameters at most, then four cards. Microsoft Foundry, OpenRouter and OpenAI serve the rest, ShopAssist included at first.', 'Small and medium models on the GPU server of scenario 1, for both worlds. Big ones on Microsoft Foundry, OpenRouter and OpenAI, ShopAssist included at first.', 'Microsoft Foundry first, then OpenRouter and OpenAI'],
      ['Confidential data', 'Stays in the Contoso data centre', 'Stays in the Contoso data centre, on the local models, whichever world calls them', 'Stays in the Microsoft cloud, in the European data zone, protected by contract and region'],
      ['App databases', 'PostgreSQL or MongoDB in containers, with an operator and a persistent volume', 'Dev/IT apps as in scenario 1, and vibe-coded apps on managed Azure services in their department spoke', 'Managed Azure services, PostgreSQL flexible server and DocumentDB'],
      ['If the internet link drops', 'Local models keep answering', 'Dev/IT apps keep their local models. Vibe-coded apps keep running in Azure but lose their models and Contoso systems with the VPN', 'Apps and models are in the cloud, so a Contoso site without internet can no longer reach them'],
      ['Code and pipelines', 'GitHub, with runners in the data centre', 'GitHub, with runners in the data centre and a GitHub-hosted runner in Azure for vibe-coded apps', 'GitHub, with GitHub-hosted runners in the network of the common spoke'],
      ['Images and secrets', 'Harbor, the registry of the data centre, and sealed files that only the target cluster can open', 'Azure Container Registry and Azure Key Vault for every app, which the clusters reach over the link to Azure', 'Azure Container Registry, and Azure Key Vault read by each container app with its own identity'],
      ['Disaster recovery', 'Rebuild at the recovery site in about one working day', 'Dev/IT apps as in scenario 1, and vibe-coded apps on three zones, then a second region', 'Three zones, then a rebuild in a second region in about one working day'],
      ['Charge-back per department', 'Possible, because the observability layer measures the usage and cost of each app, local GPU included', 'Built in for vibe-coded apps, with one subscription per department, and to organise for Dev/IT apps from the gateway counters', 'Built in, with one subscription per department'],
      ['Hardware to buy', `A GPU server with two cards for ${e('40', '55k')}, then ${e('15', '18k')} for two more cards, and VM capacity of ${e('0', '175k')} if needed`, `The GPU server of scenario 1 for ${e('40', '55k')}, and VM capacity of ${e('0', '170k')} if needed`, 'None'],
      ['Platform team', 'Two to three engineers, one of them with an MLOps profile', 'Two and a half to three and a half engineers, one of them with an MLOps profile, on two platforms', 'One and a half to two engineers'],
      ['AI gateway', 'LiteLLM in the clusters, with Presidio and Nemotron Safety Guard on the GPU server', 'LiteLLM in the data centre for both worlds, which vibe-coded apps reach over the VPN', 'Azure AI Gateway in the common spoke, with API Management as a relay for the private entry and real-time voice at first'],
      ['Ontology', 'Graph and MCP server on the production cluster, behind the AI gateway', 'As in scenario 1, reached by vibe-coded apps over the VPN', 'Graph and MCP server as container apps in the common spoke, published by Azure AI Gateway'],
      { total: true, cells: ['Build, one-off', e('0.44', '0.79M'), e('0.51', '0.89M'), e('0.32', '0.47M')] },
      { total: true, cells: ['Run, per year', e('0.29', '0.69M'), e('0.35', '0.79M'), e('0.27', '0.57M')] }
    ] }, small(`Amounts repeat the totals of each scenario's Cost section, on the same basis. They are orders of magnitude excluding VAT, to be replaced by quotes, with public prices checked between ${CHECKED} and 3 December 2026. Moving scenario 1 to four cards adds ${e('15', '18k')} to its build and about ${e('14', '17k')} a year to its run. "To organise" means the scenario has no built-in mechanism, and charge-back is then built from the gateway counters and agreed keys. The ontology layer is not in the totals.`)] },

    { title: 'What does not change', short: 'Common ground', blocks: [para(`The foundation below stays the same whichever scenario is chosen. It carries most of the value, and Contoso can start it before the hosting choice is made.`), list(
      `<b>Each app has a GitHub repository, created from the Contoso template, and two pipelines.</b> The dev pipeline delivers after each merge, and the prod pipeline delivers on a version tag by promoting the image already tested.`,
      `<b>Both populations enter <code>main</code> by the same path.</b> Vibe coders push to their branches and open pull requests, which IT approves before the merge. The Contoso Dev/IT team merges its own work, but through a pull request too. Everyone delivers with Claude Code and /ship, and Claude Ship reviews every pull request without ever approving it.`,
      `<b>Agents write the documentation and the release notes.</b> They update the documentation on every pull request, freeze it at each version and draft the release note from the merged pull requests.`,
      `<b>Every change goes through automatic checks</b>, run by the conformity agent and its rule book, Trivy, CodeRabbit and the slot machine, which plays each user story three times.`,
      `<b>Staff sign in with Entra ID and outsiders with External ID</b>, both with MFA. The in-house sign-in service is retired, and the back end checks every request as well.`,
      `<b>The template brings one stack</b>, with React and TypeScript, FastAPI or Node.js, PostgreSQL or MongoDB, and one Docker image per service.`,
      `<b>Apps share one AI gateway.</b> Only it holds the provider keys, gives each app a budget, applies the rules and the guardrails and picks the destination from the class of the data.`,
      APIGW,
      `<b>Snowflake is the single master.</b> Apps read data products through the API gateway, each with its own subscription, and never write to Snowflake.`,
      `<b>Each app has its own database</b>, backed up continuously and restorable alone, to the minute.`,
      `<b>An ontology sits between the models and the data.</b> The knowledge graph, the glossary and the metrics in Snowflake semantic views describe the business once, and agents query them through an MCP server, which reads data through the API gateway.`,
      `<b>Users and models change, the foundation lasts.</b> The ontology, the data and the systems belong to Contoso and are built for the long term, while a model is replaced at the AI gateway without touching the apps.`
    )] },

    { title: 'Use cases by scenario', short: 'Use cases', blocks: [{ t: 'table', cls: 'cmp', head: ['Use case', ...P], rows: [
      ['ShopAssist for 3,000 to 5,000 sellers', 'Chat and voice stay on Microsoft Foundry at first, and the app opens to the internet through the DMZ. Cards 3 and 4 bring it in-house once its bill justifies them.', 'A Dev/IT app, so as in scenario 1, with the DMZ entry and chat and voice on Foundry at first.', 'A department spoke behind the shared public entry, with chat and voice on Foundry.'],
      ['Lease and contract analysis', 'The local chat and vision model on card 2, so documents never leave the data centre.', 'The local model on the GPU server, as in scenario 1, whether a Dev/IT or a vibe-coded app calls it.', 'Foundry only, in the European data zone, on a private path.'],
      ['Product search and photo processing', 'The pipeline card, with EmbeddingGemma 2, Nemotron Rerank and BiRefNet, at about 1,500 images per second.', 'The pipeline card, as in scenario 1.', 'Embeddings and small models in the app, on CPU, as today.'],
      ['ContentStudio content generation', 'OpenRouter for videos and images, with image editing brought in-house once cards 3 and 4 arrive.', 'OpenRouter for videos and images through the AI gateway in the data centre, wherever the app runs.', 'Foundry for images and OpenRouter for video, with a budget per app.'],
      ['Apps vibe-coded by business teams', 'The template, the two pipelines, IT approval before <code>main</code> and the conformity agent.', 'The same chain, delivered to the spoke of their department in Azure, with models over the VPN.', 'As in scenario 1.'],
    ] }] },

    { title: 'Decisions and points to confirm', short: 'Decisions', blocks: [para(`These points come from the scenario sections. Each of them changes the choice or the estimate, so they are worth settling early.`), cards([
      ['One Entra app registration per app', `All three scenarios create one Entra app registration per app, which the Azure team has not allowed so far.`],
      ['GPU server (scenarios 1 and 2)', `The GPU server is a bare-metal node, independent of the hypervisor. It starts with two cards and takes four. The hosting provider must plan about 1.5 kW at the start and close to 2 kW with four cards. Prices are unstable, and manufacturers ask 25 to 45% more at delivery on orders already signed.`],
      ['GPU validation (scenarios 1 and 2)', `The RTX PRO 5000 is a workstation card, absent from the support matrix of NVIDIA AI Enterprise 8.1, which lists only the RTX PRO 6000 and 4500 Server Edition. NVIDIA must confirm in writing, before the purchase, that NIM, Dynamo and the driver are supported on this card. The 1,500 images per second of the pipeline and the 10 to 15 concurrent users must also be measured on the real card, with a benchmark of the language model in French and English.`],
      ['ShopAssist at the start (scenarios 1 and 2)', `Two cards cannot carry the 5,000 sellers of ShopAssist, who stay on Microsoft Foundry, paid per token. Cards 3 and 4 bring them in-house when their bill passes what two more cards cost, about ${e('14', '17k')} a year.`],
      ['Shared cluster (scenarios 1 and 2)', `Apps opened to sellers and suppliers share the production cluster with staff-only apps, in scenario 2 for the Dev/IT apps opened to outsiders. The security team must accept this, or a third cluster is needed.`],
      ['API gateway in the clusters (scenarios 1 and 2)', `With the integration team, Contoso chooses between an open-source gateway run from a pinned copy, such as Kong Gateway, Gravitee or Apache APISIX, and the MuleSoft platform it already governs. The governance rules are the same in both cases.`],
      ['API gateway product (scenario 2)', `Dev/IT apps use the gateway of the clusters and vibe-coded apps API Management, so two products publish one catalogue. Contoso can keep both, with the catalogue and its rules kept in Git, or run API Management in both places through its self-hosted gateway in the clusters, whose availability on the chosen tier is still to confirm.`],
      ['Who builds each app (scenario 2)', `The team that builds an app decides where it runs, so each of the 20 to 30 apps is to classify as Dev/IT or vibe-coded, and the departments that vibe-code are to name. An app that changes hands changes platform and database, so the rule for the Dev/IT team taking over a vibe-coded app is worth setting early.`],
      ['Link to Azure (scenario 2)', `A site-to-site VPN is enough at the start. Because it carries the models, tools and access to Contoso systems of vibe-coded apps, and the images and secrets of Dev/IT apps, its redundancy, or a move to ExpressRoute, has to be decided.`],
      ['Registry and secrets of Dev/IT apps (scenario 2)', `Placed in Azure, they make new versions depend on the link to Azure, while the RKE2 registry mirror covers pod restarts. If Contoso refuses this dependency, Dev/IT apps go back to the Harbor registry and the sealed files of scenario 1, on one more VM.`],
      ['App exposure (scenario 3)', `Each app has a protected public address. If the security team wants staff-only apps unreachable from outside, a private entry is needed.`],
      ['Microsoft contract (scenario 3)', `Splitting shared costs assumes an Enterprise Agreement or a Microsoft Customer Agreement.`],
      ['Snowflake account (scenario 3)', `The cloud and region of the account decide whether the path to Snowflake can stay private.`],
      ['Code hosting (all three scenarios)', `Claude Ship works in full only on github.com, with GitHub Enterprise Cloud. The code is then stored in the United States, and Claude Code Review and PR Steward read it on Anthropic's infrastructure. GitHub's data residency option keeps the code in the EU, and Claude Code Review works there, but /ship does not open the pull request there and PR Steward and Claude Approvals are not documented for it. In scenario 1, the code of the apps therefore leaves the data centre.`],
      ['Two AI reviewers (all three scenarios)', `CodeRabbit and Claude Code Review both review every pull request, which gives two opinions, two bills and duplicate comments. We advise keeping both for three months, then only one. Claude Code Review starts ahead, because PR Steward acts directly on its important findings, while it takes only lint and bugs from other reviewers.`],
      ['Merge kept for IT (all three scenarios)', `GitHub does not state in so many words that its "Restrict updates" rule stops a vibe coder from merging an approved pull request, so this has to be tested on the first repository. If it does not, the required approval of IT still protects <code>main</code>, but the vibe coder is the one who merges.`],
      ['AI gateway (all three scenarios)', `We recommend LiteLLM in scenarios 1 and 2 and Azure AI Gateway in scenario 3, with API Management as a relay until its private entry and real-time voice are available. Whether Nemotron Safety Guard fits on one of the two cards is to test on the bench, and the security team decides whether budget alerts and guardrails per team justify the Enterprise edition of LiteLLM.`],
      ['Ontology (all three scenarios)', `The ontology layer is not costed yet. Contoso names a data owner per domain, starting with product, and the BI team decides which Power BI measures move first to Snowflake semantic views.`]
    ])] },

    { title: 'Recommendation', short: 'Recommendation', blocks: [{ t: 'story', paras: [
      `<b>Start the common ground now.</b> The template, the two pipelines with IT approval, the conformity agent, Entra sign-in, the two gateways and the ontology of the product domain do not depend on where the apps run. They remove most of the weak points of the as-is, and they turn any later move into a redeployment rather than a rewrite.`,
      `<b>Move production off the end-of-life server first.</b> Whatever the scenario, the first apps to migrate are those that cannot survive its shutdown, ShopAssist and the apps that share its database.`,
      `<b>We recommend scenario 1</b>, because the platform team ranks data security first and the infrastructure team favours the on-premises option. It keeps leases, HR files and the product pipeline on Contoso hardware, starts with two cards for ${e('40', '55k')} and grows card by card as usage is measured, while large models and ShopAssist stay on Foundry. NVIDIA must first confirm in writing that it supports the RTX PRO 5000. <b>Choose scenario 2</b> if business teams are to publish their vibe-coded apps themselves and Contoso wants that code away from its systems. It keeps confidential data on the local models, at the price of two platforms and the highest run of the three. Scenario 3 has the lowest build and the smallest team, and it fits once the Azure team allows one app registration per app and the security team accepts public, protected app addresses.`,
      `<b>Then decide</b> the confidentiality rule for leases and HR files, the support of the GPU card, who builds each app, the product of the API gateway and the owners of the ontology.`
    ] }] }
  ]
};

export default {
  lang: 'en', file: 'contoso-architecture-audit.html',
  title: 'Contoso AI Platform Audit',
  h1: 'Target architecture of the <em class="hl">AI platform</em>',
  lede: `This document presents the AI platform as it runs today, then three target scenarios, full on-prem, hybrid and full cloud. Each scenario is described in the same nine sections, always in the same order, so that they can be compared at a glance, and a synthesis puts them side by side.`,
  foot: `Azure icons are Microsoft's official architecture icons. Other logos belong to their owners and only identify the products named. Vendor information was checked between ${CHECKED} and 3 December 2026. The as-is draws on workshops with the BI, e-commerce, product, platform and stores teams.`,
  target: {
    client: 'Contoso', domain: 'ai.contoso.com',
    staff: ['Contoso staff', 'office network or VPN'], externals: ['Sellers, suppliers', 'internet'],
    master: { sources: [['sap', 'SAP'], ['diamond', 'PIM'], ['salesforce', 'Commerce Cloud'], ['store', 'Tills'], ['users', 'CRM']] },
    sites: { dc: 'Contoso data centre', hq: 'Contoso headquarters', dr: 'Contoso recovery site' },
    usage: 'Today the apps use about 200 GB on one server.',
    apps: { count: '20 to 30', examples: ['ShopAssist', 'ContentStudio'] },
    departments: ['Retail', 'Marketing'], systems: [['sap', 'SAP'], ['diamond', 'PIM'], ['store', 'Tills']],
    ontology: { graph: 'products, brands, stores, suppliers', langs: 'in French and English', example: ['"Store" and "shop" are one site type,', '"SKU" and "item" one product level.'], metric: 'Net sales' }
  },
  parts: [s0, s1, s2, s3, synthesis]
};
