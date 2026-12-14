# Cost model

Every scenario has one cost table: **Cost line · Build, one-off · Run, per year · What it covers**, one line per item, a total row, then a `small` paragraph with the basis. Ranges only. **Build and run in all three scenarios**, so they compare; the synthesis repeats the totals, never new figures. (A reference deliverable once costed scenario 1 as run-only because the client had already budgeted the build; its own synthesis then had to warn that the comparison was uneven. Do not do that: if part of the build is already paid, keep the line and say so in it.)

## Basis (state it under every table; adapt rates if the user gives theirs)

> Order of magnitude, excluding VAT, to be replaced by quotes. Engineering is counted at €900 a day and one platform engineer at €110k to €120k a year, fully loaded. Hardware, licence and token lines use public prices checked on <date>. Not included: <master-data platform>, the seats for coding assistants, and what <client> already pays Microsoft.

Scenarios 1 and 2 add: electricity counted at €0.17 per kWh excluding VAT with a PUE of 1.5; GPU server prices move, because server memory more than tripled in 2026 and manufacturers revise quotes at delivery.

Ask the user for their day rate and loaded engineer cost if the audit is for a client who will compare against internal costs; otherwise use the reference basis above and say so.

## Lines and reference ranges (20 to 30 apps; in scenario 2, two to four departments building 10 to 15 apps in vibe coding)

Scale linearly with the app count and the VM count; re-check every vendor price on the web and date it.

| Line | S1 on-prem | S2 hybrid | S3 cloud | How to size |
|---|---|---|---|---|
| VM capacity | build €0–175k, run €15–30k (12 VMs) | build €0–170k, run €13–26k (11 VMs) | — | Nothing to buy if the virtualisation platform has room for the VM total; otherwise 2 to 3 hosts at 2026 memory prices. Run: hosting, power, maintenance. |
| GPU server, two cards | build €40–55k, run €3–5k (energy and hosting, about 1.5 kW) | same server, same prices | — | Bare-metal server (2 CPUs, 64 cores, 512 GB) with 5 years of on-site support and two 48 GB cards; four slots. Cards 3 and 4 later: about €15–18k to buy, plus their licences and energy. Low = integrator, high = manufacturer list. |
| NVIDIA AI Enterprise | run about €4.6k per GPU a year on a 5-year contract (€5.8k on one year) | same (€9–12k for two GPUs) | — | One licence per GPU; covers NIM, Dynamo, the operators and the long-term driver branch. Check that the chosen card is in the support matrix. |
| Platform set-up | build €185–250k (205–275 days) | build €250–345k (280–385 days, two worlds) | landing zone €115–170k | S1: clusters, storage, backup, network entries, Harbor, runners, sign-in, monitoring, the two gateways, the NVIDIA stack and the observability layer. S2: the clusters with the GPU server and the NVIDIA stack, the AI gateway and observability, plus the hub, VPN, department spoke template, public entry, API Management, Foundry, registry. S3: landing zone, hub, spoke template, entry, Azure AI Gateway and API Management, Foundry, registry. |
| Template, pipelines and agents | build €90–125k (100–140 days) | build €100–135k (two deployment targets) | build €90–125k | App template, two pipelines, GitHub rulesets, conformity agent and rule book, slot machine, docs and release-note agents, set-up of Claude Ship. |
| Migration of the apps | ~5 days per app (€90–135k for 20–30 apps) | same | ~3–4 days per app | GitHub repository with history, own database, new sign-in, manifests or deployment parameters, user stories. |
| Training and handover | €30–50k | €30–50k (two platforms and a GPU server) | €20–40k | More if the infra team has never run containers. |
| API gateway and API products | build: gateway in the platform set-up, then ~3–5 days per system or data-product API; run: included, or a commercial licence | the cluster gateway for Dev/IT apps, API Management for vibe-coded apps (in the Azure shared base) | API Management in the Azure fixed run; ~3–5 days per API | Count the systems and data products the use cases need. One API product per system, not per app. |
| GitHub Enterprise and CodeRabbit | run €10–25k | in licences | in licences | GitHub Enterprise Cloud at $21 per user a month; CodeRabbit $24 or $48 per developer a month. Self-hosted runners in S1 (no minutes); GitHub-hosted minutes in S2 and S3. Claude Ship is billed on top, on its tokens. |
| Licences and subscriptions | optional Kubernetes support €0–55k (SUSE Rancher Prime by blocks of 4 vCPU) | run €15–45k (GitHub, CodeRabbit, runner minutes, paid API gateway edition, optional Kubernetes support) | run €15–35k | Name what is optional. |
| AI gateway and observability | run €0–30k | run €0–30k | in the Azure shared platform | S1 and S2: LiteLLM, Presidio, Langfuse, OpenTelemetry, Prometheus, Grafana, Loki and OpenCost are open source on the production workers, Nemotron Safety Guard comes with NVIDIA AI Enterprise; Enterprise editions of LiteLLM (budget alerts, per-team guardrails) and Langfuse (retention, server-side masking, audit, SSO) are priced on request. S3: Azure AI Gateway is free to 10,000 requests a month and billed from 1 January 2027 (price to confirm); API Management, its relay, is in the shared platform. |
| Azure, shared base | — | run €20–45k | run €30–55k | S2: public entry, firewall (the tier drives the range), VPN, API Management (about €7.5k), registry, monitoring, owed before the first vibe-coded app. S3: hub, firewall, Application Gateway, API Management, Azure AI Gateway, monitoring, backup. |
| Azure, vibe-coded apps | — | run €15–55k | (in the departments' spokes) | Grows with the number of vibe-coded apps and is charged to their department's subscription: a typical app with two copies about €650 a year, a database server with a standby copy about €3.6k, shared by the small apps of a department. |
| Model tokens | run €30–175k (cloud models only: large models, high-volume apps kept on Azure models at first, pipeline agents) | run €30–175k (as S1) | run €25–140k | From the use cases: volume × price per model. Real-time voice dominates when present. In S1, every need the GPU server carries leaves this line. |
| Platform team | run €220–360k (2–3 engineers, one with an MLOps profile) | run €240–400k (2.5–3.5, one MLOps, on two platforms) | run €165–240k (1.5–2) | Or the equivalent managed service. |
| Ontology layer | not costed | not costed | not costed | Graph server, MCP server and the modelling work of each domain. Say "not costed" under the table unless the client asks for a figure; then count the modelling days per domain with the data owners. |
| **Total (reference)** | build €0.44–0.79M, run €0.29–0.69M | build €0.51–0.89M, run €0.35–0.79M | build €0.32–0.47M, run €0.27–0.57M | |

## Token estimate from use cases

For each use case with model needs: users × sessions per day × tokens (or minutes, images, seconds of video) per session × working days × unit price. Give low and high. Mark use cases with no volume as "not costed" rather than guessing. In scenarios 1 and 2, class each need first: data pipeline (GPU 1, no token cost), users with a model of 20B or less (GPU 2, no token cost), too big for the server (cloud, token cost).

## Cost of a local GPU, for the internal price (scenarios 1 and 2)

Monthly cost of the GPUs = depreciation over 5 years + measured energy × price × PUE + NVIDIA licences + the share of the platform team's time. OpenCost splits it by model from the GPU time each one used; divided by the tokens, minutes or images served, it gives the internal price the AI gateway applies to local calls. Idle GPU time is shown apart, as platform cost, never hidden in the apps' bills.
