// Text that the three scenarios share word for word, around three additions to the method:
//   flowBlocks      section 2 "What changes and what lasts", around the <s>-flow diagram
//   ontologyBlocks  the ontology layer, in the data section, around the <s>-ontology diagram
//   aiGatewayBlocks the AI gateway for costs, rules and guardrails, in the models section (no diagram of its own)
// Each takes the few words that differ by scenario as parameters. Product facts checked on ONTO_CHECKED.
const fig = id => ({ t: 'fig', id });
const list = (...items) => ({ t: 'list', items });
const small = html => ({ t: 'small', html });
const para = html => ({ t: 'p', html });
const h = html => ({ t: 'h', html });

export const ONTO_CHECKED = '14 December 2026';

// ---------------------------------------------------------------- What changes and what lasts (section 2)
// p.models: where the models run in this scenario. p.where: where the ontology, the data and the systems run.
export const flowBlocks = (sid, p) => [
  para(`The platform reads from left to right, from users to the Contoso systems. The first two links will change often. The next three form the foundation that Contoso builds for the long term.`),
  fig(`${sid}-flow`),
  list(
    `<b>Users and models change.</b> New uses, new apps and new agents will arrive every quarter, and a better model comes out every few months from Anthropic, OpenAI, Mistral or Google. Contoso changes model at the AI gateway, without touching the apps or the data. ${p.models}`,
    `<b>The ontology, the data and the systems last.</b> The ontology describes the business of Contoso, its products, brands, stores, suppliers and indicators, with their rules. The data and the systems hold the facts. These three links belong to Contoso, have named owners and are designed to last ten years.`,
    `<b>The ontology is the contract between the two.</b> A model never reaches the data directly. It goes through the ontology, which turns business words into data, applies the rights of the app and cites its sources. Replacing one model with another therefore changes neither the numbers nor the rules.`,
    `<b>The effort goes into the foundation.</b> What Contoso invests in the ontology, in the quality of its data and in the APIs of its systems serves every model to come. Work tied to one model ages with it.`
  ),
  small(p.where)
];

// One sentence for the overview of each scenario.
export const ONTO_ITEM = `<b>An ontology sits between the models and the data.</b> It holds the knowledge graph, the glossary and the metrics of Contoso, and agents query it through an MCP server instead of reading tables.`;

// ---------------------------------------------------------------- The ontology layer (data section)
// p.graph: where the graph runs. p.mcp: where the MCP server runs and who calls it.
export const ontologyBlocks = (sid, p) => [
  h('An ontology between the data and the models'),
  para(`The two families of data say where the facts are, not what they mean. A product sold in one store in November appears in several tables, under different codes, and each app computes its own indicators today. We therefore propose an ontology layer, placed between the data and the models, which apps and agents query instead of the tables.`),
  fig(`${sid}-ontology`),
  { t: 'cards', items: [
    ['Ontology', `It describes the concepts of the Contoso business, such as the product, the SKU, the brand, the collection, the store, the seller, the customer, the supplier or the price, and the links between them. It is written in OWL, the W3C standard, reuses schema.org and lives in a GitHub repository, where it is reviewed by pull request like code.`],
    ['Knowledge graph', `It links the real objects according to the ontology, each SKU to its brand, its collection, its images, its suppliers and its stores. A pipeline rebuilds it from Snowflake and the data lake, so it stays a serving copy and never a master. ${p.graph}`],
    ['Glossary', `Each business term has its definition, its synonyms in French and English and its codes, for example product types, life-cycle statuses or store formats. It is published in the SKOS standard, and a model uses it to understand the question of a user.`],
    ['Metrics', `Each indicator, such as net sales, margin or conversion rate, is defined once, with its formula, its grain, its filters and its owner, in Snowflake semantic views. Power BI and the agents read the same definition and therefore give the same number.`],
    ['Mappings and rights', `Each concept is linked to the table, view or file that holds it, in the R2RML standard. Rights follow the concept, so an app sees through the ontology only what its own subscriptions let it read.`],
    ['MCP server', `Agents query neither Snowflake nor the app databases directly. An MCP server offers them read-only tools to find a concept, explain a term, compute an indicator or walk the graph, and each answer cites the indicator and the tables used. It reads the data through the API gateway, as the calling app, like any other app. ${p.mcp}`]
  ] },
  list(
    `<b>The rule fits in one sentence.</b> The ontology is the contract, the metrics are the only source of numbers, and a model reaches data only through governed, read-only tools that cite their sources.`,
    `<b>The business owns it.</b> Each domain, whether product, sales, stores or suppliers, has a data owner who approves its concepts and definitions. The BI team keeps the metric catalogue, and IT runs the graph and the MCP server.`,
    `<b>Product comes first.</b> This domain already feeds search and most apps. Sales and stores follow, reusing the measures that the BI team already wrote in Power BI.`
  ),
  small(`Checked on ${ONTO_CHECKED}. Snowflake semantic views keep the tables, relationships, dimensions and metrics of a semantic model in the database, and Cortex Analyst uses them. Since 18 August 2026, their Autopilot tool imports a Power BI model with its DAX measures and their descriptions, in general availability. It does not yet take the measures defined in a report or time-intelligence functions such as TOTALYTD. Apache Jena Fuseki is an open-source SPARQL server under the Apache 2.0 licence. The ontology, the graph and the MCP server are not costed yet.`)
];

// ---------------------------------------------------------------- The AI gateway (models section)
// p.which: the gateway of the scenario. p.conf: where confidential data may go. p.guard: where the guardrails run.
// p.reco: the recommendation, with its reason.
export const aiGatewayBlocks = p => [
  h('An AI gateway for costs, rules and guardrails'),
  para(`Every app, every agent and every environment calls the models through one AI gateway, which speaks the OpenAI API. It is the one place where Contoso sets what each app costs, what it may call and what must neither enter a model nor leave it. ${p.which}`),
  { t: 'cards', items: [
    ['Costs', `Each app has its key or its identity, a monthly budget and a token quota per minute. The gateway counts the tokens, images and seconds of audio of each call, warns when the budget nears its limit and blocks beyond it. Its counters give the cost of each app and the ROI of each project.`],
    ['Rules', `Each app calls only the models opened to it. The class of the data picks the destination, so confidential data goes only to ${p.conf}. The gateway fails over to the next provider during an outage and can cache the answers to repeated questions.`],
    ['Guardrails', `Before the model, the gateway masks personal data and blocks attempts to hijack the prompt. After the model, it filters forbidden content and secrets out of the answer. ${p.guard}`],
    ['Agent tools', `The gateway also publishes the MCP servers, the one of the ontology among them, and opens to each app only the tools granted to it. An agent thus goes through the same door to call a model and to read data.`],
    ['Traces', `Each call is logged with the app, the model, the cost, the latency and the decision of the guardrails. For a confidential call, only the counters are kept, without the prompt or the answer.`],
    ['Independence', `Apps call an address and a model name, never a provider. Changing model or provider is set in the gateway, without changing a line of app code.`]
  ] },
  { t: 'table', cls: 'cmp', head: ['', 'LiteLLM', 'Azure AI Gateway'], rows: [
    ['What it is', 'An open-source proxy under the MIT licence, which Contoso installs and runs in a container', 'An Azure service for models and agent tools, run by Microsoft, separate from API Management since November 2026'],
    ['Where it runs', 'Wherever a container runs, in the data centre as in Azure', 'In Azure, in the Contoso tenant. Its private entry is still in preview'],
    ['Costs', 'Key, budget and quota per app, per team or per tag, and an internal price for local models', 'Budgets and quotas per app, usage tracked per app and per model'],
    ['Guardrails', 'Presidio for personal data, and guard models called before and after the model, locally or in Azure', 'Built-in content guardrails, against harmful content and attempts to hijack the prompt'],
    ['MCP servers', 'Access granted per key, per team and tool by tool', 'Federates MCP servers and turns existing APIs into MCP tools'],
    ['Local models', 'Called directly, with an internal price per token', 'Reachable, but every local call then goes through Azure'],
    ['Licence', 'Free. The Enterprise edition, priced on request, adds SSO, audit, budget alerts and guardrails per team, among other things', '10,000 free requests a month, then billing from 1 January 2027, at a price still to confirm'],
    ['Operations', 'By the platform team, which updates it from a pinned copy in the registry', 'By Microsoft. Audio and real time are not supported yet']
  ] },
  para(p.reco),
  small(`Checked on ${ONTO_CHECKED}. LiteLLM relies on Presidio, from Microsoft, to mask personal data, and can call Azure AI Content Safety, which combines Prompt Shields against prompt hijacking with text moderation. Budgets per model and per key, budget alerts and guardrails per key or per team belong to its Enterprise edition, which the security team should compare with the free edition. Since version 1.78 it grants access to MCP servers tool by tool. Azure AI Gateway became a service in its own right at its general availability, announced at Microsoft Ignite on 17 November 2026, and Microsoft advises keeping business APIs in API Management and sending the traffic of models and tools through the AI gateway. Sources disagree on whether the 10,000 free requests count per gateway or per subscription. API Management offers the same functions as policies. Its llm-token-limit policy sets a token quota per app and counts the prompt before sending it, and its llm-content-safety policy sends each prompt to Azure AI Content Safety, which returns a 403 error when it judges the prompt harmful, MCP exchanges included since Build 2026. Azure AI Content Safety reads 10,000 characters at a time, so a long document is split before it is checked.`)
];
