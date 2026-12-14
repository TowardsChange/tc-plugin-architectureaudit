# Interview guide: collecting the as-is, layer by layer

The interview fills `work/facts.md`. Every fact gets a source and a status. Nothing is designed until the fact base is reviewed with the user.

## Rules

- **Read before you ask.** If the user gives documents (workshop transcripts, inventories, diagrams, screenshots, previous audits, RFPs), read them all first, pre-fill `facts.md`, and ask only for the gaps. Never ask a question the documents already answer; ask to confirm it instead.
- **One layer per round.** A round is one `AskUserQuestion` call (up to 4 multiple-choice questions, the user can always pick "Other" and type) followed, when needed, by one short free-text request for the figures the options cannot carry (counts, sizes, names). Show the layer name in the question header.
- **Offer the common answers as options**, most likely first. Keep option labels short; put the nuance in the description.
- **"Unknown" is a valid answer.** Record it as `to confirm` and move on. The deliverable draws it dashed and lists it in the decisions section.
- **Never invent a figure.** A number in the deliverable is either from the user, from a document (cite it), or a stated assumption marked `assumption`.
- **Fast path.** If the user says "go fast" or answers in bulk, accept a pasted inventory or the filled questionnaire (`templates/intake-questionnaire.md`) and skip to the gaps.
- **Stop after layer 9 and play back.** Show the fact base summary by layer, the contradictions found, and the weak points you see, ranked. Ask the user to correct it before any target design.

## Fact base format (`work/facts.md`)

```
## Layer 2 · Compute and hosting
| Fact | Status | Source |
| Production runs on one HPE server at the hosting provider, 20 cores, 1.5 TB RAM | stated | platform workshop 00:14:20 |
| Hypervisor of the main data centre | to confirm | — |
| About 200 GB of RAM used | measured | screenshot of the ops dashboard |
```
Status is one of: `stated` (the client said it), `measured` (seen in a screen, log or export), `assumption` (yours, say why), `to confirm`.

## The rounds

### Round 0 · Engagement framing (always first)
Ask:
1. **Client and scope** (free text): client name, sector, size (people, sites, countries), what platform is audited (an AI platform, a data platform, an app estate…).
2. **Language of the deliverable**: French / English. (The diagrams stay in English in both, as in the reference deliverable.)
3. **Sources available**: documents to read (paths), workshop transcripts, nothing yet.
4. **Readers**: IT leadership choosing a scenario, platform builders, both.

Also capture: the domain the apps live under (e.g. `ai.client.com`), the cloud provider of reference (Azure by default, same as the reference audit), deadlines and budget envelope if any.

### Round 1 · Overview and users
- Who uses the apps: staff only / staff + external users (sellers, suppliers, partners, customers) / public.
- From where: office network or VPN only / internet / both.
- How many apps, how many users per app, the 3 to 5 most important apps by name.
- **Who builds each app**: the client's Dev/IT team, or a business team in vibe coding (which department). In scenario 2, Dev/IT apps stay on-prem and vibe-coded apps go to their department's Azure spoke, so name the departments that vibe-code (`departments`).
- **Which apps are opened to internet users** (sellers, suppliers, customers): name each one, its users and their number. On-prem they keep the DMZ entry.
- What the platform is for, in the client's words.

### Round 2 · Compute and hosting
- Where production runs: own data centre / hosted by a provider (name) / public cloud (which) / mixed.
- Machines: list each machine (role, CPU, RAM, disk, GPU, age, end of life?).
- Virtualisation: VMware vSphere / Proxmox / Hyper-V / Nutanix / KVM / none. (The scenario 1 GPU server is bare metal, outside the hypervisor, so this no longer decides GPU support; it decides where the 12 VMs go.)
- Room for one GPU server: rack space, power (about 1.5 kW for two cards), cooling, and who hosts it (the client's room or the hosting provider).
- Containers: Docker without orchestrator / Docker Compose / Kubernetes (which distribution) / none.
- Second site or recovery site: yes (where) / no.
- Cloud tenants already owned: Azure / AWS / GCP / none, and what runs there.

### Round 3 · Network and access
- Entry: one reverse proxy (Traefik, Nginx, HAProxy…) / load balancer / direct.
- Internet exposure: none / DMZ with WAF / cloud front door.
- VPN and site links; link between data centre and cloud (VPN, ExpressRoute, none).
- Outbound control: firewall allow-list / open.
- DNS and domain naming of apps: one host per app / one path per app.

### Round 4 · Identity and security
- Sign-in: Microsoft Entra ID / Okta / Keycloak / in-house service / local accounts per app.
- External users' identity: Entra External ID / B2C / local accounts / none.
- Back-end authentication: every API checks a token / only the front end is protected / unknown.
- Secrets: vault (which) / environment variables / in code or images / unknown.
- Constraints from the security team (e.g. "one app registration per app not allowed", "no internet exposure").

### Round 5 · Inference and models
- Where models run today: list every place (local CPU, local GPU, which GPU box, cloud API) and which app calls it.
- Providers and contracts: Azure OpenAI / Microsoft Foundry / OpenAI direct / Google / Anthropic / Mistral / OpenRouter / other.
- Model types used: chat, embeddings, vision, speech (in/out), real-time voice, image, video.
- Is there an AI gateway (LiteLLM, APIM, Azure AI Gateway, Kong…)? Budgets per app? Token spend per month?
- Guardrails the security team requires: masking personal data, blocking prompt hijacking, filtering answers, which ones must run locally.
- Data classes: what must never leave the data centre (contracts, HR, health, customer data)?
- GPUs owned: model, memory, where, used for dev or prod.
- **Class every model need** for scenario 1, with the user: **data pipeline** (batch work: embeddings, rerank, document reading, image preparation, with a volume per day or a rate per second), **users** (chat, extraction, vision on one model of 20B parameters or less, with the number of concurrent users) or **too big for the server** (the largest models, video, real-time voice, an app with very high volume). Record the class in the use-case table.

### Round 6 · Software and apps
- Stacks per app: front end, back end, database (React, Vue, Angular / FastAPI, Django, Node.js, Laravel, .NET, Java / PostgreSQL, MongoDB, MySQL, SQL Server…).
- Who builds: one developer / a team / business "vibe coders" with Claude Code or Codex / a vendor.
- App template or conventions: none / informal / a template repository.
- Monitoring and logs: tool, coverage, alerts.

### Round 7 · Data
- Master data platform: Snowflake / Microsoft Fabric / Databricks / BigQuery / a data warehouse (which) / none.
- Source systems feeding it: SAP, CRM, PIM, tills, e-commerce, HR… (names).
- How apps get master data today: read the platform / copy it themselves / call source systems.
- Business vocabulary and metrics (for the ontology layer): the main business domains and their data owners, terms that mean the same thing (synonyms, codes, languages), the key indicators and where they are defined today (Power BI or other BI models, SQL views, spreadsheets), and whether two teams compute the same indicator differently.
- **How apps reach internal systems and other apps' APIs today**: direct database or API calls / an integration platform (MuleSoft, Boomi, webMethods…) / an API gateway (which one). If there is a gateway: is it governed (catalogue, API owners, subscriptions per app, quotas, call logs), and who runs it? List every direct call you find: each one becomes a weak point.
- App databases: one shared database / one per app; engine; size; replicas.
- Files and media: local disk / NAS / object storage.
- Backup and restore: tool, frequency, retention, last tested restore, recovery objectives (RPO/RTO).

### Round 8 · CI/CD and delivery
- Forge: GitLab (self-managed or SaaS) / GitHub / Bitbucket / Azure DevOps / none. (The target is GitHub Enterprise Cloud in all three scenarios, for Claude Ship; ask whether code must stay in the EU, which calls for GitHub's data-residency option and limits Claude Ship.)
- Who writes code: business vibe coders, the Dev/IT team, both; with which assistant (Claude Code, Codex, Copilot).
- Pipelines: tool, where runners run, what they do (build, test, scan, deploy).
- Environments: dev / acceptance / prod; how a version reaches production; who approves.
- Code review and scanning: none / human review / CodeRabbit / SonarQube / Trivy / other.
- Registry for images.

### Round 9 · Use cases (optional) and constraints for the target
- Ask: "Do you have a list of AI use cases the company has identified? Paste it, give a file, or skip."
  For each use case capture: name, owning team, users (count, internal/external), data class (confidential/standard), model needs (chat, vision, voice, image, video), class for scenario 1 (pipeline, users, too big), volume, status (idea, pilot, live).
- Value: for the use cases that will go live, the business indicator that would show the value (hours saved, sales, tickets avoided) and its owner. It feeds the value file and the ROI of the scenario 1 observability.
- Integration: is there a governed API or integration platform the target must reuse (MuleSoft, Azure API Management, Kong, Apigee), and who owns the APIs of each system?
- Constraints for the target: data residency, sovereignty, budget envelope, team size and skills (has the infra team run containers? an MLOps profile?), contracts in place (Microsoft EA/MCA, GitHub or GitLab licences…), deadlines (end-of-life machines).
- Preferences: cloud region. The three scenario definitions are fixed (see `target-stack.md`); if the client has its own idea of "hybrid" or "on-prem", record it and discuss it at the play-back rather than changing the set.

## Play-back (end of the interview)

Present, in chat, in this order:
1. The fact base summary, one short paragraph per layer, with the count of `to confirm` items.
2. Contradictions between what the user said and the documents.
3. The weak points you see, ranked by risk, each in one line (they become the red letters A, B, C… on the as-is diagrams).
4. The priorities and constraints you will design against, in the client's order.
5. The target parameters you will use (`target` in `audit.mjs`), in plain words: client name, domain, sites, sizing, the GPU server and which needs it carries (pipeline, users) versus the cloud, who builds each app and which departments vibe-code, the apps opened to the internet, providers, departments, systems that stay on-prem, the AI gateway of each scenario and the ontology parameters.

Then ask one question: "Is this right? Correct anything before I design the three scenarios."
