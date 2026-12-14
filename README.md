# tc-plugin-architectureAudit

Runs an architecture audit the way the reference AI platform audit was done, and renders the deliverable in the TowardsChange design system.

## What it does
1. **Interviews you layer by layer** on the client's existing architecture: users, compute and hosting, network, identity, inference and models, software, data, CI/CD. It reads any documents you give first (transcripts, inventories, screenshots) and only asks for the gaps. Optionally it takes the list of AI use cases the client has identified.
2. **Plays back** the fact base, the contradictions and the weak points ranked by risk, and lets you correct them.
3. **Designs the same three target scenarios every time**, on the reference stack:
   - **1 · Full on-prem**: Kubernetes on client VMs and one bare-metal GPU server, a node of the production cluster. Small models and the data pipeline run locally (GPU 1: embeddings, rerank, document reading, image preparation; GPU 2: one model of 20B parameters or less for users, behind NVIDIA Dynamo). The big models, video, real-time voice and high-volume apps go to the cloud (Microsoft Foundry, OpenRouter, OpenAI) through the AI gateway. An observability layer gives usage and cost per app, up to the ROI of each project.
   - **2 · Hybrid**: apps split by the team that builds them. Apps of the client's Dev/IT team stay on the clusters of scenario 1, GPU server included; apps built in vibe coding by business teams run on Azure Container Apps, one spoke per department, behind Application Gateway. Small and medium models run on the local GPU server, big ones on Microsoft Foundry, OpenRouter and OpenAI. One AI gateway (LiteLLM) in the data centre serves both worlds, and vibe-coded apps reach it over a site-to-site VPN. API Management in a shared spoke stays the API gateway of vibe-coded apps, and Dev/IT apps opened to outsiders keep the DMZ.
   - **3 · Full cloud**: an Azure landing zone, one spoke per department, Container Apps, Foundry first, Azure AI Gateway with API Management as an interim relay.

   The common ground is identical in all three: Entra sign-in, one stack, one GitHub repository per app with Claude Ship, two populations (vibe coders and the IT team) with IT approval before `main`, two pipelines, conformity agent, slot machine, documentation and release notes written by agents, an AI gateway for costs, rules and guardrails (LiteLLM in scenarios 1 and 2, Azure AI Gateway in scenario 3), a governed API gateway as the only way to systems and data, two families of data, an ontology layer between the data and the models (ontology, knowledge graph, glossary, metrics in semantic views, mappings and access rules, an MCP server), provable backup.
4. **Draws and writes a dossier of self-contained pages**, one per part: the as-is (7 sections, numbered flow and lettered weak points), each scenario in 9 sections (overview, what changes and what lasts, where the apps run, where the models run with the AI gateway, CI/CD, data with the ontology, software stack, cost, pros and cons) with 9 or 10 diagrams, and a synthesis (comparison with the AI gateway and the ontology, common ground, use cases by scenario, decisions, recommendation). The synthesis doubles as `index.html`, so the folder can be published as it is. It also writes the whole document as one file, and every diagram as a PNG for slides. The look is the TowardsChange design system: Montserrat, navy masthead with "CLIENT x TowardsChange", a cyan highlighted phrase in the title, a sticky menu of the pages, no legend. Parts are not numbered; each part numbers its sections 1 to N and their sub-headings N.1, N.2. Light and dark themes, readable on a phone, printable, diagrams as inline SVG with the official Azure icons. French or English text, written to read like a consultant's (the build flags colon chains and slogan lead-ins); diagrams in English.

## Use
- `/tc-plugin-architectureAudit:architecture-audit`, or just ask: "audit the architecture of ACME", "fais-moi l'architecture cible en trois scénarios", "redo the reference audit for this client".
- To send questions to the client first: ask for the intake questionnaire (`skills/architecture-audit/templates/intake-questionnaire.md`).

## Inside
- `skills/architecture-audit/SKILL.md` — the workflow.
- `references/` — interview guide, the three scenarios and the good practices of the reference stack, writing rules, diagram format, cost model.
- `scripts/` — `init.mjs` (new project), `build.mjs` (render and check), `export-png.mjs` (diagrams as PNG), `serve.mjs` (preview), `icons.mjs` (find an icon); `project.mjs` (loads a project), `lib.mjs` (renderer from the original generator), `layout.mjs` (auto-layout of nested panels), `scenarios.mjs` (the 29 parameterised scenario diagrams), `check.mjs` (overlap checker), `prose.mjs` (writing-habit checker), `page.mjs` (pages and TowardsChange stylesheet).
- `examples/contoso/` — a fictional client, Contoso, built from the reference audit as a worked example: `node scripts/build.mjs examples/contoso`.
- `assets/icons/` — Azure architecture icons and product logos.
- `assets/brand/` — the TowardsChange logo and navy background, embedded in the page as data URIs. Without them the page still renders, with a plain navy masthead and the wordmark only.

Requires Node.js 18 or later; the PNG export needs Node.js 22 or later and Chrome or Edge.
