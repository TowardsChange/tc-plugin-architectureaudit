# Architecture audit · intake questionnaire

Send this to the client before the workshops, or fill it during them. Answer what you know; write "unknown" for the rest. Give the completed file to Claude with `/tc-plugin-architectureAudit:architecture-audit` and it will only ask for the gaps.

## 0 · Engagement
- Company, sector, size (people, sites, countries):
- Platform audited (AI apps, data platform, app estate…):
- Deliverable language (FR / EN):
- Readers (IT leadership, platform builders, both):
- Domain the apps live under (e.g. ai.company.com):
- Deadlines, budget envelope, machines reaching end of life:

## 1 · Overview and users
- Number of apps, users per app, the 3 to 5 key apps:
- Who uses them (staff, sellers, suppliers, partners, customers, public):
- From where (office network/VPN, internet, stores, mobile):

## 2 · Compute and hosting
- Where production runs (own data centre, hosting provider, cloud):
- Each machine: role, CPU, RAM, disk, GPU, age, end of life:
- Virtualisation (VMware, Proxmox, Hyper-V, Nutanix, KVM, none):
- Containers (Docker alone, Compose, Kubernetes + distribution, none):
- Second site / recovery site:
- Cloud tenants and what runs there (Azure, AWS, GCP):

## 3 · Network and access
- Entry point (reverse proxy, load balancer):
- Internet exposure (none, DMZ with WAF, cloud front door):
- VPN, site links, data-centre-to-cloud link:
- Outbound control (firewall allow-list or open):
- App naming (one host per app, one path per app):

## 4 · Identity and security
- Staff sign-in (Entra ID, Okta, Keycloak, in-house, local accounts):
- External users' sign-in:
- Is every API call authenticated?
- Where secrets live:
- Security team constraints:

## 5 · Inference and models
- Every place a model runs or is called, and which app calls it:
- Providers and contracts (Azure OpenAI/Foundry, OpenAI, Google, Anthropic, Mistral, OpenRouter…):
- Model types used (chat, embeddings, vision, speech, real-time voice, image, video):
- AI gateway, budgets per app, monthly token spend:
- Guardrails the security team requires (personal data, prompt hijacking, answer filtering):
- Data that must never leave the company (contracts, HR, health, customers):
- GPUs owned (model, memory, location, dev or prod):

## 6 · Software and apps
- Stack per app (front end, back end, database):
- Who builds each app (Dev/IT team, or which business department in vibe coding, or a vendor):
- Apps opened to internet users, and to whom:
- App template or conventions:
- Monitoring, logs, alerts:

## 7 · Data
- Master-data platform (Snowflake, Fabric, Databricks, BigQuery, warehouse, none):
- Source systems feeding it (SAP, CRM, PIM, tills, e-commerce, HR…):
- How apps get master data today:
- Business domains and their data owners; terms with synonyms or several codes; key indicators and where they are defined (BI models, views):
- App databases (shared or one per app, engine, size, replicas):
- Files and media storage:
- Backup tool, frequency, retention, last tested restore, RPO/RTO:

## 8 · CI/CD and delivery
- Forge (GitLab, GitHub, Bitbucket, Azure DevOps):
- Pipelines and runners:
- Environments and the path to production, approvals:
- Code review and scanning tools:
- Image registry:

## 9 · Use cases (optional)
| Use case | Team | Users (count, internal/external) | Data class | Model needs | Volume | Status (idea, pilot, live) |
|---|---|---|---|---|---|---|

## 10 · Constraints and preferences for the target
- Data residency, sovereignty:
- Team size and skills (has the infrastructure team run containers?):
- Contracts in place (Microsoft EA/MCA, GitLab, NVIDIA…):
- Preferred forge, cloud region, definition of "hybrid":
