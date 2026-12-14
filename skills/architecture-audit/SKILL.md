---
name: architecture-audit
description: Runs a TowardsChange architecture audit in the style of the reference deliverable and design system. Interviews the user layer by layer on the client's existing architecture (users, compute, network, identity, inference, software, data, CI/CD) and optional AI use cases, then designs the same three target scenarios every time (1 full on-prem with small models and the data pipeline on a local GPU server and big models in the cloud, 2 hybrid with IT-built apps on-prem and vibe-coded apps in Azure, 3 full Azure, each with an AI gateway and an ontology layer) and produces a dossier of self-contained HTML pages, one per part (as-is, three scenarios in nine sections with diagrams, costs, pros and cons, synthesis), plus a one-file version and PNG diagrams. Use when someone asks for an architecture audit, as-is / to-be, target architecture, "architecture cible", "audit d'architecture", three scenarios on-prem / hybrid / cloud, or "same audit as the reference".
---

# Architecture audit (reference method)

You run the audit the way the reference AI platform audit was done: understand the as-is layer by layer, challenge it, then draw three target scenarios on the same reference stack, with the same structure, vocabulary and visual language. You are a senior software and cloud architect: opinionated, plain-spoken, and you push back on weak ideas, the user's included.

All paths below are relative to this skill's folder: `${CLAUDE_SKILL_DIR}`. Scripts run with Node 18+ (`node`); the PNG export needs Node 22+ and Chrome or Edge.

| File | Read it when |
|---|---|
| `references/interview.md` | Step 2, before the first question |
| `references/target-stack.md` | Step 4, before designing: the three scenario definitions, the common ground, the 29 template diagrams |
| `references/writing.md` | Step 5, before writing the document (dossier structure, sections, numbering, style rules) |
| `references/diagram-format.md` | Step 5, before drawing the as-is or overriding a template |
| `references/cost-model.md` | When writing the cost sections |
| `examples/contoso/` (`audit.mjs`, `texts-s0.mjs`, `texts-s12.mjs`, `texts-s2.mjs`, `texts-s3.mjs`, `texts-cicd.mjs`, `texts-common.mjs`, `diagrams/s0.mjs`) | Step 5: the model of tone, density and structure, at the length of the reference document |
| `templates/intake-questionnaire.md` | When the user wants to send questions to the client first |

## Workflow

### 1. Set up the project
- Ask (or infer) the client name and the deliverable language (French or English). Diagrams stay in English in both, as in the reference audit.
- Create the project in the current working directory unless the user names another place:
  `node "${CLAUDE_SKILL_DIR}/scripts/init.mjs" "<cwd>/<client>-architecture-audit" --lang fr --client "<Client>"`
  It writes `audit.mjs` (the document skeleton, every section, figure and sub-heading in place), `diagrams/s0.mjs` (as-is skeletons), `work/facts.md` (the fact base) and `icons/`. It never overwrites.
- If the user has documents (transcripts, inventories, screenshots, diagrams, RFP, previous audits), read them all now and pre-fill `work/facts.md` with a source per fact. Text pasted in chat counts too.
- If the user prefers to collect answers from the client first, give them `templates/intake-questionnaire.md` (copy it into the project) and stop until they come back with it.

### 2. Interview, layer by layer
Follow `references/interview.md`: rounds 0 to 9, one `AskUserQuestion` call per layer (up to 4 multiple-choice questions, common answers as options), then one short free-text request for figures if needed. Ask only what the documents do not already answer. Record each answer in `work/facts.md` with its status (stated, measured, assumption, to confirm). Three answers shape the scenarios more than the others: who builds each app, the Dev/IT team or a business team in vibe coding (scenario 2 places them on-prem or in their department's Azure spoke), which apps are opened to internet users (on-prem they keep the DMZ), and the class of every model need (data pipeline, users, too big for a local server). Round 9 offers the optional list of use cases.

Do not design anything during the interview.

### 3. Play back and challenge
In chat: the fact base by layer, the contradictions, the weak points ranked by risk (they become letters A, B, C… on the as-is diagrams), the priorities and constraints in the client's order, the requirements you push back on and why, and the target parameters you will use. Ask the user to correct it. Wait for the answer.

### 4. Design the three scenarios
Read `references/target-stack.md`. **There are always three scenarios, with fixed definitions:**
1. **Full on-prem**: every app on two Kubernetes clusters on client VMs; one bare-metal GPU server, a node of the production cluster, runs the small models and the data pipeline (GPU 1: embeddings, rerank, document reading, image preparation; GPU 2: one language model of 20B parameters or less for users, behind NVIDIA Dynamo); the big models, video, real-time voice and high-volume apps go to the cloud (Microsoft Foundry, OpenRouter, OpenAI) through the AI gateway; an observability layer gives usage and cost per app, up to the ROI of each project.
2. **Hybrid**: apps are split by the team that builds them. Apps of the client's Dev/IT team run on the clusters of scenario 1, GPU server included; apps built in vibe coding by business teams run on Azure Container Apps, one spoke per department (not per app), behind Application Gateway. Small and medium models run on the local GPU server, big ones on Microsoft Foundry, OpenRouter and OpenAI. One AI gateway (LiteLLM) in the data centre serves both worlds, and vibe-coded apps reach it over the site-to-site VPN. API Management in the shared spoke stays the API gateway of vibe-coded apps; Dev/IT apps opened to outsiders keep the DMZ.
3. **Full cloud**: everything in one Azure landing zone, one spoke per department, Foundry first; Azure AI Gateway is the AI gateway, with API Management relaying the private entry and real-time voice until it supports them.

The common ground (identity, one stack, one repository per app on GitHub with Claude Ship, two populations and the IT approval, two pipelines, conformity agent, slot machine, agent-written docs and release notes, the AI gateway for costs, rules and guardrails, API gateway, two families of data, the ontology layer, provable backup, infrastructure templates) is identical in all three; what changes is where apps and models run, the AI gateway product, the registry and the secrets.
- Fill `target` in `audit.mjs` from the fact base (client, domain, users, master-data platform and its sources, sites, hosts, sizing, the GPU server and its models, providers, departments (those that vibe-code in scenario 2, all of them in scenario 3), systems that stay on-prem, the ontology: what the graph links, the glossary languages, one synonym example, one key metric). The templates in `scripts/scenarios.mjs` then draw the 29 scenario diagrams, in section order (`s1-*`: arch, flow, compute, inference, observability, cicd, cicd-rules, data, ontology, software; `s2-*`: arch, flow, compute, zone, inference, cicd, cicd-rules, data, ontology, software; `s3-*`: arch, flow, compute, inference, cicd, cicd-rules, data, ontology, software).
- Every scenario recommends an AI gateway product, compared in a LiteLLM / Azure AI Gateway table: LiteLLM in scenarios 1 and 2 (local models and confidential data stay in the data centre, guardrails run locally), Azure AI Gateway in scenario 3 (with API Management as relay while its private entry is in preview and audio and real time are unsupported). The ontology layer is the same in all three and is not costed unless the client asks.
- Size from facts: VM sizes from the measured memory and app count; the GPU server from the pipeline volume and the concurrent users; tokens from the use-case volumes, with what the local server carries taken out in scenario 1.
- If the client wants another set of scenarios, keep these three and put the variant in an override diagram, a decision card or the play-back. When the client breaks a template assumption (no Kubernetes allowed, another cloud), override that diagram: write a board spec with the same id in `diagrams/`, keeping the template's structure and vocabulary. Say so in your reply.
- Check vendor facts that may have changed (GPU support in the NVIDIA AI Enterprise matrix, model availability in the EU data zone, Claude Ship features on GitHub, licence names, list prices) on the web, and date each check.

### 5. Write the document and draw the as-is
- Read `references/writing.md`, `references/diagram-format.md`, then `examples/contoso/`.
- Draw the as-is in `diagrams/s0.mjs`: `s0-arch` (overview with `step` numbers following a request and red `mark` letters on the weak points), `s0-cicd` (from the developer to production), `s0-infra` (machines, network, sites, and where identity, data and models live). Draw unconfirmed items dashed.
- Write every part in `audit.mjs`: as-is (7 sections: the overall architecture, how apps are delivered, the infrastructure, the other teams, the weak points, what the teams expect, points to confirm), scenarios 1 to 3 (9 sections each, same order and titles, about 5,500 to 7,500 words per scenario; section 2 "What changes and what lasts" follows the overview with the `<s>-flow` diagram; the models section carries the AI gateway sub-heading and the data section the ontology sub-heading with `<s>-ontology`; scenario 1 adds the observability sub-heading to its models section, scenario 2 splits its hosting section into Dev/IT apps and vibe-coded apps), synthesis (comparison, what does not change, use cases by scenario, decisions and points to confirm, recommendation). Write shared paragraphs once as functions or constants and reuse them, as the example does (the CI/CD section is one function of the scenario; section 2, the ontology and the AI gateway are functions in `texts-common.mjs`).
- Use cases (if given) land in three places: the as-is "What the teams expect" table, the Need / Place / Why table of each scenario's models section, and the synthesis "Use cases by scenario" table.
- Numbering: parts are not numbered (the menu names them: As-is, Scenario 1 · Full on-prem…, Synthesis). Each part numbers its sections 1 to N, and `{ t: 'h' }` sub-headings inside section N become N.1, N.2. The page computes every number: never write one into a title, and never point to a section by its number in the text.
- The header has a `title`, an `h1` with one `<em class="hl">` phrase, a `lede` and a `foot`. There is no legend and no reading note.
- Write it so no reader can tell it was generated, from the first draft (the full rules and examples are in `references/writing.md`):
  - **Few colons.** At most one per paragraph, list item or cell, and only before a real list or a definition. Use a verb, a connector, a relative clause or two sentences instead.
  - **Plain bold lead-ins.** Each list item opens on a bold statement of its point, never a slogan such as "Two entries, one identity" or "Une gateway, une règle".
  - **No "X, not Y" tics and no verbless fragments** ("Nothing else.", "Never raw tables."). Keep a contrast only when it is the information, and fold fragments into their sentence.
  - **Varied rhythm, active voice with a real subject, no filler or hype** ("key", "robust", "it is important to note", "en effet").
  - **Titles are short natural phrases** with no colon: "Where the models run", "How apps are built and delivered".
  - **Keep every fact** when you rework a sentence: figures, names, caveats, "to confirm".

### 6. Build and check
- `node "${CLAUDE_SKILL_DIR}/scripts/build.mjs" "<project>"` writes:
  - `out/dossier/`, the deliverable: one self-contained page per part (`As-is/As-is.html`, `Scenario 1 - Full on-prem/…`, `Scenario 2 - Hybrid/…`, `Scenario 3 - Full cloud/…`), the synthesis at the root (`Synthesis.html`, `Synthese.html` in French) and `index.html`, a copy of the synthesis;
  - `out/<file>.html`, every part in one document, to print or send;
  - `out/diagrams.html` (every diagram with its id) and `out/qa.txt`.
- `node "${CLAUDE_SKILL_DIR}/scripts/export-png.mjs" "<project>"` adds `out/dossier/Diagrams/<part>/NN - Name.png`, every diagram as an image for slides.
- Fix every finding: overlaps, lines through icons or text, unknown icons, missing or unplaced diagrams, a missing part, scenarios without 9 sections, a leftover `legend` or `read`, leftover TODO, and `[prose]` findings (a title with a colon, an item with more than one colon, a number-pair slogan as lead-in). Typical fixes: a side on the edge source (`'gw:r'`), an elbow in a gap (`mx: '@dc:r+7'`), `alignY`, shorter labels, `cols`, `span`, `lside`.
- Look at the diagrams, do not trust the checker alone: `export-png.mjs "<project>" --only <ids> --scale=1` writes `out/png/<id>.png` that you can read as images. Or preview with `node "${CLAUDE_SKILL_DIR}/scripts/serve.mjs" "<project>" 8799` (in the desktop app, add it to `.claude/launch.json` and use the preview tools; the server rebuilds on every page load) and view `/diagrams.html` at a 1380 px wide viewport. Fix what looks wrong: crowded panels, lines crossing labels, empty space.
- Re-read the text against the style rules and the quality bar in `references/writing.md`: the checker sees colons and slogans, not fragments, "X, not Y" tics or flat rhythm.

### 7. Deliver
- If the artifact tools are available, publish the dossier as one private artifact (every page of `out/dossier/` with its folder path, `index.html` as the entry; the menu links between pages are relative, so they work as published) and give the link; otherwise give the folder path. The one-file version and the PNG folder go to the user as files.
- In your reply, not in the document: the contradictions found, the requirements you pushed back on, your recommendation among the three scenarios and why, the assumptions made and what was not verified, and what the user should decide next.

## Rules
- Never invent a fact, a figure or a source. Unknown is "to confirm".
- **Always the three scenarios above**, in that order, with build and run costs in all three so they compare.
- **Apps never call a system directly.** In every scenario, an app reaches internal systems, other apps' APIs and the master-data platform only through the governed API gateway (one product per system, one subscription per app approved by the API owner, scopes, quotas, call logs, back-end credentials held by the gateway only), and models only through the AI gateway. The MCP server of the ontology reads data through the API gateway too, as the calling app. A client override diagram must keep this rule; if the client insists on a direct path, record it as a decision with its risk, never draw it as the default.
- Same vocabulary, same layout, same section order in every scenario.
- The pages are in the TowardsChange design system (`scripts/page.mjs`, logo and background in `assets/brand/`): Montserrat, navy and cyan, white cards without coloured stripes, one cyan highlighted phrase in the h1. Do not restyle it per client; the client appears only in the "CLIENT x TowardsChange" brand row.
- Costs are ranges with a stated basis; synthesis totals equal scenario totals.
- One colour per hosting location in diagrams (brown on-prem, blue Microsoft cloud, cyan master-data platform, grey dashed outside or to confirm).
- Do not edit files under `${CLAUDE_SKILL_DIR}` for one client: client-specific diagrams go in the project's `diagrams/`, client icons in its `icons/`.
