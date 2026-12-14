# Writing the deliverable

## Readers and voice

Two readers: IT leadership, who must choose a scenario, and the platform builders, who must build it. Be opinionated: say what you would choose and why, and push back on weak client ideas (in your reply, and in the drawbacks and decisions sections).

Plain language, as in the reference document:
- Active voice, with a real subject (the IT team, the pipeline, Azure, the platform team).
- No unexplained acronym on first use in a part (write "web application firewall (WAF)" once, then WAF).
- Numbers with units: "16 vCPU, 128 GB", "about 200 GB", "&euro;35k to &euro;75k".
- Ranges, never single figures, for anything estimated.
- Name the client's own systems and apps (ShopAssist, SAP, the PIM), not generic placeholders.
- Bold lead-in for each list item, written as a plain statement of the item's point: `<b>Production gets one GPU server.</b> It joins the cluster as a node...`.
- French deliverable: write natural French, keep technical terms in common use in English (cluster, pipeline, landing zone, gateway, container app), and keep the diagrams in English. `page.mjs` adds the French non-breaking spaces itself; write « » for quotes.

## Style: write like a consultant, not like a model

The reader must not be able to tell the text was generated. Write it that way the first time; the build flags the two most mechanical habits (more than one colon in an item, number-pair slogans), and the rest needs a re-read. Keep every fact when you rewrite: figures, names, caveats, "to confirm".

1. **Few colons.** Keep a colon only to introduce a real list or a definition, at most one per paragraph, list item or cell. Otherwise use a verb, a connector (because, so, which, while, then; car, donc, si bien que, ce qui, alors que, puis), a relative clause, or two sentences. Do not swap colons for semicolons or dashes.
2. **Plain bold lead-ins, no slogans.** Readers skim the bold, so keep it, but make it a statement: no number-pair formulas ("Two entries, one identity", "One project, one monorepo", "Deux X, un Y", "Une gateway, une règle"), no "X for all", no verbless punchline. A noun lead-in that just names the thing ("Backup.", "Dev pipeline.") may stay when the item describes rather than claims.
3. **No "X, not Y" tics.** Avoid "X, not Y", "not X but Y", "It is not X, it is Y", "never X" used for punch. Keep a contrast only when the contrast is the information, and say it plainly ("promoted as tested, without a rebuild").
4. **No verbless fragments.** "Nothing else.", "Never raw tables.", "One per host.", "Rien d'autre." go into the sentence they belong to. Table cells may stay nominal.
5. **Rhythm.** Vary sentence length, and join short choppy sentences that belong together. One idea per sentence is a guide, not a staccato.
6. **No filler or hype.** No "it is important to note", "indeed", "key", "robust", "seamless", "leverage", "il est important de noter", "en effet", "véritable", "clé", no rhetorical questions, no em-dash flourishes. Precise and sober beats chatty.
7. **Titles** (sections, `h` sub-headings, card titles, column headers): a short natural phrase in sentence case, with no colon and no slogan. "Where the models run", not "Inference: NVIDIA on-prem, OpenRouter and OpenAI outside"; "The dev and prod pipelines", not "Two pipelines: one for dev, one for prod".

Before → after, from the worked example:
- `<b>PostgreSQL by default, MongoDB when the app stores documents.</b> Nothing else.` → `<b>Each app uses PostgreSQL</b>, or MongoDB when it stores documents, and no other engine.`
- `<b>Slot machine.</b> An AI verdict is a draw, not a proof, so every test is drawn three times.` → `<b>The slot machine plays every test three times.</b> An AI verdict can change from one run to the next, so one pass proves little.`
- `production is rebuilt there from Git and the data restored: one working day, with a drill twice a year.` → `production is rebuilt there from Git and the data restored, which takes one working day. The team rehearses it twice a year.`
- French: `<b>Une gateway, une règle.</b> Seule la gateway détient les clés des fournisseurs et sort sur internet.` → `<b>Seule la gateway sort sur internet.</b> Elle seule détient les clés des fournisseurs.`

Leave a sentence alone when it already reads naturally.

## Document structure (fixed)

The deliverable is a **dossier of self-contained pages**, one per part, as in the latest reference audit (`out/dossier/`): `As-is/As-is.html`, `Scenario 1 - Full on-prem/Scenario 1 - Full on-prem.html`, `Scenario 2 - Hybrid/…`, `Scenario 3 - Full cloud/…`, and the synthesis at the root (`Synthesis.html`, `Synthese.html` in French), with `index.html` as a copy of the synthesis so the folder can be published as it is. Each page carries its own icons and diagrams and opens offline. The build also writes every part in one file (`out/<file>.html`) for printing or sending, and `export-png.mjs` writes every diagram as a PNG in `out/dossier/Diagrams/<part>/NN - Name.png` for slides. Page paths can be renamed per part with `pages: { s0: 'Existant/Existant.html', … }` in `audit.mjs`.

Every page is in the TowardsChange design system: a navy masthead with "CLIENT x TowardsChange", the h1 with one phrase highlighted (`<em class="hl">…</em>`, cyan) and the lede, a sticky menu of the dossier's pages (the current one marked), then the part, headed by its h2 (`title`) and `thesis`, with a table of contents of its sections. **There is no legend, no reading note and no capitalised label above a title**: the diagrams explain themselves, and the lede says what the document holds. **Parts are not numbered**: the menu names them by their `short`. **Each part numbers its sections 1 to N**, and the `h` sub-headings inside section N are numbered N.1, N.2… by `page.mjs`. Never write a number into a title, and never refer to a section by number in the text ("listed by risk further on", not "listed in 0.5").

| Part | id | short (menu) | Sections |
|---|---|---|---|
| As-is | `s0` | As-is | 1 The overall architecture · 2 How apps are delivered · 3 The infrastructure · 4 The other teams · 5 The weak points · 6 What the teams expect · 7 Points to confirm |
| Full on-prem | `s1` | Scenario 1 &middot; Full on-prem | the 9 scenario sections |
| Hybrid | `s2` | Scenario 2 &middot; Hybrid | the 9 scenario sections |
| Full cloud | `s3` | Scenario 3 &middot; Full cloud | the 9 scenario sections |
| Synthesis | `synthesis` | Synthesis | Comparison · What does not change · Use cases by scenario (if use cases) · Decisions and points to confirm · Recommendation |

The dossier always holds the as-is, the three scenarios and the synthesis (the build flags a missing part). Scenarios keep their number in the menu and in the text because it is part of their name ("scenario 2"). The old part fields `n`, `badge` and `kicker` and the old header fields `eyebrow`, `read` and `legend` are ignored (the build flags `read` and `legend`).

The 9 scenario sections, same titles and order in all three scenarios (`init.mjs` writes them; French titles in `init.mjs`):

| # | Title | Content and density (reference: about 5,500 to 7,500 words per scenario, all sections together) |
|---|---|---|
| 1 | **The scenario on one page** | fig `<s>-arch`; 5 to 9 bullets (shared bullets on entries and identity, pipelines, the API gateway, the two families of data and the ontology, written once as constants and reused word for word); a `small` listing the outside services that remain. |
| 2 | **What changes and what lasts** | A `p` (the platform read left to right, users to systems); fig `<s>-flow` (Users → Models → Ontology → Data → Systems, the first two under "changes often", the last three under "built to last"); 4 bullets (users and models change, swapped at the AI gateway; the ontology, the data and the systems last and belong to the client; the ontology is the contract between the two; the effort goes into the foundation); a `small` saying where models, ontology, data and systems run in this scenario. Write it once as a function (`flowBlocks` in `examples/contoso/texts-common.mjs`). |
| 3 | **Where the apps run** | fig `<s>-compute`; `cards` (5: clusters or landing zone, virtual machines or subscriptions, network, storage and backup, recovery and growth); on-prem a `table cls:'vm'` (VM, count, starting size, role, total row); a `small` with the checked vendor facts. **Scenario 2** splits the section with two `h` sub-headings, "Dev/IT apps in the <Client> data centre" (fig `s2-compute`, the VM table with the GPU server) and "Vibe-coded apps in an Azure landing zone" (fig `s2-zone`, a table of subscriptions: hub, one spoke per department that vibe-codes, shared spoke, management, who pays). |
| 4 | **Where the models run** | fig `<s>-inference`; 6 to 7 bullets (the first place, its models, the rest of the stack, the development box, the outside providers, the gateway rule); a `table cls:'vm'` **Need / Place / Why**, one row per use case or need (this is where the use cases land); a `small` with dated vendor facts and their limits. Then, in every scenario, an `h` sub-heading "An AI gateway for costs, rules and guardrails": a `p`, six `cards` (costs, rules, guardrails, agent tools, traces, independence), a `table cls:'cmp'` LiteLLM / Azure AI Gateway (what it is, where it runs, costs, guardrails, MCP servers, local models, licence, operations), a `p` with the recommendation of this scenario (LiteLLM in 1 and 2, Azure AI Gateway with API Management as relay in 3) and a dated `small` (`aiGatewayBlocks` in `texts-common.mjs`). **Scenario 1** titles this section "Where the models run, and what each app consumes" (`subs(blocks, { 3: '…' })`): it adds a table of needs today / with two cards / with four cards, the growth path, and an `h` sub-heading "Observability of usage and cost per app, up to ROI" with fig `s1-observability`, the tags, the internal price of local models and the ROI formula. |
| 5 | **How apps are built and delivered** | Four `h` sub-headings, identical in the three scenarios apart from the last: "The same path to `main` for both populations" (fig `<s>-cicd`, the two populations and their GitHub roles, the template, Claude Ship, the rulesets), "The dev and prod pipelines" (`steps`), "Documentation and release notes, written by agents" (fig `<s>-cicd-rules`), "Images, registry and secrets" (Harbor and sealed secrets in s1, Container Registry and Key Vault with External Secrets in s2, Key Vault and managed identity in s3). Write it once as a function of the scenario (`examples/contoso/texts-cicd.mjs`). |
| 6 | **Two families of data, and an ontology** | fig `<s>-data`; `two` columns Family 1 / Family 2, 5 bullets each, including what changes from today; a `small` naming the operators or managed services. Then an `h` sub-heading "An ontology between the data and the models": a `p`, fig `<s>-ontology`, six `cards` (ontology, knowledge graph, glossary, metrics, mappings and rights, MCP server), 3 bullets (the rule, the business owns it, which domain first) and a dated `small` saying the layer is not costed (`ontologyBlocks` in `texts-common.mjs`). |
| 7 | **The software stack** | fig `<s>-software`; 7 bullets (the accepted stack, why so few choices, sign-in at the gateway, back end authenticated, **the way out of an app: the AI gateway for models, the API gateway for systems, data and other apps, never a direct call**, the template brings it all, existing apps). |
| 8 | **What the scenario costs** | `table cls:'cost'` (Cost line / Build, one-off / Run, per year / What it covers; 9 to 12 lines and a total row); `small` with the basis. Build and run in all three scenarios, so they compare. See `cost-model.md`. |
| 9 | **Advantages and drawbacks** | `two` with `cls:'pro'` and `cls:'con'`, 5 to 6 items each; drawbacks are honest and specific. |

Scenario header: `title` (the scenario's name: Full on-prem, Hybrid, Full cloud), `thesis` (3 to 4 sentences: where apps run, where models run, how code is delivered). Build the shared sections with the same functions, as `examples/contoso/texts-s12.mjs` does, and write a scenario's differences as parameters of those functions rather than as copies.

## As-is part (reference: about 1,500 words, 7 sections, 3 diagrams)

1. **The overall architecture**: fig `s0-arch` with a caption (`fig(id, cap)`), a short paragraph, and a `steps` list whose numbers match the `step` marks (cyan dots) that follow a request through the diagram. Every place a model runs or is called appears here.
2. **How apps are delivered**: fig `s0-cicd` and a `steps` list matching its `step` numbers.
3. **The infrastructure**: fig `s0-infra` (machines, network, sites, and where identity, data and models live), then a list with figures (cores, memory, disk use, uptime, end of life).
4. **The other teams**: one bullet per team or platform outside the audited scope (BI, e-commerce, other products): what it runs, its tools, how it touches the platform. Draw them in a grey band at the bottom of the overview diagram.
5. **The weak points**: a `steps` list with `warn: true` (letters A, B, C…) whose letters match the red `mark`s on the diagrams. A is the highest risk. Each item: one sentence of fact and consequence.
6. **What the teams expect**: the priorities in the client's order, then the use cases as a `table cls:'vm'` (Use case / Team / What it needs from the platform).
7. **Points to confirm**: `cards`, one per open question: what is unknown, and who can answer it.

Every as-is claim is traceable to a source (workshop, screen, document). Unconfirmed items are drawn dashed (`{ dash: true }`) and written "to confirm".

## Synthesis part

- **Comparison** `table cls:'cmp'`: rows Where apps run · Where models run · Confidential data · App databases · If the internet link drops · Code and pipelines · Images and secrets · Disaster recovery · Charge-back per department · Hardware to buy · Platform team · AI gateway · Ontology · Build (total row) · Run (total row). Figures copied from the scenario cost totals, never new ones.
- **What does not change**: the common ground, as bullets.
- **Use cases by scenario** (if use cases): `table cls:'cmp'` with one row per use case and, per scenario, where it runs and any blocker.
- **Decisions and points to confirm**: `cards`, one per decision, naming the scenario it affects (always: the GPU card's support and benchmark for scenarios 1 and 2, the confidentiality rule for documents sent to the cloud, who builds each app, the link to Azure and the API gateway product for scenario 2, the AI gateway and its guardrails, the owners of the ontology, GitHub data residency if code must stay in the EU).
- **Recommendation**: `story` with 2 to 4 paragraphs: what to start now regardless of the choice, which scenario under which condition, what to decide next. The reference document stopped at the decisions; keep the recommendation, it is what the client pays for.

## Header and footer

`title` (2 to 4 words, browser tab; each page's tab reads "<part> · <title>"), `h1` (with one `<em class="hl">` phrase), `lede` (what the document holds: the as-is, three scenarios in the same nine sections, a synthesis), `foot` (icon credits, the date vendor facts were checked, the sources of the as-is; the page prefixes it with "TowardsChange ·"). The client name in the brand row comes from `client`, or else `target.client`. Optional `pages` renames the page paths.

## Block types (in `subs[i].blocks`)

| t | fields | renders |
|---|---|---|
| `p` | `html` | intro paragraph |
| `h` | `html` | sub-heading, numbered N.1, N.2… inside section N |
| `fig` | `id`, `cap?` | diagram on a white sheet, optional caption |
| `list` | `items[]` | bullet list |
| `steps` | `items[]`, `warn?` | numbered cyan list, or lettered red list with `warn: true` |
| `cards` | `items[[title, text]]` | card grid |
| `table` | `head[]`, `rows[]` (array or `{ total: true, cells }`), `cls?` (`cost`, `vm`, `cmp`) | table |
| `small` | `html` | footnote in grey |
| `story` | `paras[]` | framed prose |
| `two` | `cols[{ h, items, cls? }]` | two columns (`pro`, `con`) |
| `read` | `paras[]` | a note in a cyan-tinted box, inside a section (rare) |

## Quality bar (check before delivering)

- The text passes the style rules above: the build reports no `[prose]` finding, and a re-read finds no slogan, fragment or "X, not Y" left.
- Every as-is claim has a source; every uncertain item says "to confirm".
- **No direct call.** No diagram and no sentence shows an app calling a system of record, another app's API, a database that is not its own, or the master-data platform directly: every such path goes through the governed API gateway (people reading the master data with their own rights are not apps). In the as-is, every direct call found is a weak point.
- No vendor claim from memory when it may have changed: check current documentation or prices (web search) and date the check (`small` lines and `foot`).
- Same vocabulary and same order in every scenario; shared paragraphs are written once and reused (constants in `audit.mjs`).
- Costs are ranges with a stated basis; the synthesis totals equal the scenario totals.
- Diagrams: no overlap (build reports 0 findings), one colour per hosting location, same layout in every scenario.
- No TODO, TBD or placeholder left (the build flags them).
