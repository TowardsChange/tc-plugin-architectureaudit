// Reference prose, anonymised: scenario 3 (full cloud) of the Contoso example, at the density of the delivered document.
// Same nine sections, titles and shared paragraphs as scenarios 1 and 2 (texts-s12.mjs); CI/CD in texts-cicd.mjs,
// section 2, the ontology and the AI gateway in texts-common.mjs.
import { fig, list, small, e, NONE, CHECKED, costTable, subs, PIPELINES, FAMILIES, APIGW, BASIS } from './texts-s12.mjs';
import { cicdBlocks } from './texts-cicd.mjs';
import { flowBlocks, ONTO_ITEM, ontologyBlocks, aiGatewayBlocks } from './texts-common.mjs';

export default {
  id: 's3', short: 'Scenario 3 &middot; Full cloud', title: 'Full cloud',
  thesis: `Everything Contoso builds runs in one Azure landing zone, with no server and no cluster to operate. Each department has its own spoke, which is its own subscription and its own bill, and every app becomes a container app with its own address. Models come from Microsoft Foundry first, then from OpenRouter and OpenAI. The code lives on GitHub, which delivers every app through two pipelines.`,
  subs: subs([
    // 1. Overview
    [fig('s3-arch'), list(
      `<b>Each department has its own spoke, linked to the hub.</b> A common spoke holds what everyone shares, and the API gateway has a spoke of its own. The hub holds the single way in, the single way out and the link to Contoso's data centre.`,
      `<b>Each spoke has its own bill.</b> A spoke is an Azure subscription, and Azure reports the cost of each subscription on its own line, so charging a department back comes down to reading one number.`,
      `<b>Apps share one public entry, and each keeps its own address.</b> Staff, sellers and suppliers all pass through Application Gateway and its web application firewall, and an app is reached at an address such as <code>shopassist.ai.contoso.com</code>. Everyone signs in with Microsoft Entra, and Traefik is retired with its routing by path.`,
      `<b>Contoso runs nothing underneath the apps.</b> Each app is a container app on Azure Container Apps, and Contoso has no Kubernetes cluster, no server and no database engine to patch.`,
      `<b>Microsoft Foundry receives model calls first.</b> The AI gateway sends each call to Foundry first, then to OpenRouter or OpenAI, and confidential data goes only to Foundry.`,
      `${APIGW} API Management runs in its own spoke, the only one routed to Contoso's data centre, where SAP, the PIM and the tills stay.`,
      PIPELINES,
      FAMILIES,
      ONTO_ITEM
    ), small(`Five outside services remain: Snowflake, OpenRouter, OpenAI, GitHub with Claude Ship, and CodeRabbit. Microsoft Entra and Microsoft Foundry belong to the same Microsoft cloud as the landing zone, and the firewall denies every other destination. The department names in the diagrams are only examples.`)],

    // 2. What changes and what lasts
    flowBlocks('s3', {
      models: `In this scenario, every model comes from Microsoft Foundry, OpenRouter or OpenAI, and Contoso runs none of them.`,
      where: `In this scenario, the ontology and the MCP server run as container apps in the common spoke, and the data lake on Blob Storage. The systems stay in the Contoso data centre, reached through API Management.`
    }),

    // 3. Where the apps run
    [fig('s3-compute'), { t: 'cards', items: [
      ['Spokes', `Each department gets an Azure subscription, created from one template that provides the network, two environments, the budget and the access rights. The common spoke holds what everyone uses, and the API gateway spoke is the only one linked to Contoso's data centre.`],
      ['Container apps', `Each app is one container app, in which its front end and its API run side by side and scale together. Production keeps at least two copies in separate zones, while development stops when nobody uses it and then costs nothing. Azure runs and patches the machines underneath.`],
      ['Network', `Application Gateway, in the hub, is the only public entry. It filters each request and passes it to the right environment over the private network. No spoke has a public address, and outbound traffic goes through the hub firewall, which denies everything except a short list of named services.`],
      ['Storage and backup', `Container Apps is made for services that keep no data, so databases are managed services, backed up continuously with 30 days kept. Files go to Blob Storage with versioning, and one restore is tested every month.`],
      ['Recovery and growth', `The three zones absorb the loss of a building. If the whole region is lost, the landing zone is rebuilt from code in a second region and the data restored from the copies kept there. This takes one working day, and the team rehearses it twice a year. Growth needs no purchase.`]
    ] }, { t: 'table', cls: 'vm', head: ['Subscription', 'Count', 'What it holds', 'Who pays'], rows: [
      ['Hub', '1', 'Application Gateway and its web application firewall, the public DNS zone, the outbound firewall, private DNS and the gateway of the link to the site.', 'Shared, split between departments on the agreed key, or kept by IT.'],
      ['Department spoke', '1 per department', 'Two Container Apps environments, file storage and, for each app and environment, a container app, a database and a Key Vault.', 'The department, whose bill is the total of the subscription.'],
      ['Common spoke', '1', 'Shared apps, the AI gateway, Microsoft Foundry, the image registry and the network of the GitHub runners.', 'Shared on the agreed key, with tokens following the gateway counter.'],
      ['API gateway spoke', '1', 'API Management, and the only route to Contoso\'s data centre.', 'Shared, on the agreed key or by number of calls.'],
      ['Management', '1', 'Logs and metrics, cost reports and budgets, policies, security posture and backup copies.', 'Shared, or kept by IT.'],
      { total: true, cells: ['Total', 'departments + 4', 'Five departments give nine subscriptions, all created from the same templates.', 'Start with the departments that carry several apps, and let the others use the common spoke.'] }
    ] }, small(`Billing, checked on ${CHECKED}. Microsoft's guidance takes the subscription as the unit of management and cost and accepts one subscription per business unit. It also plans one subscription per environment by default. Here development and production share the department's subscription, in separate environments, resource groups and vaults, so that each department has one bill. The cost of a shared subscription is split by a cost allocation rule in Azure Cost Management, with fixed percentages. This feature exists for Enterprise Agreement and Microsoft Customer Agreement contracts, so Contoso's contract type is still to confirm. Azure budgets send alerts and do not stop spending.`),
    small(`Entry, checked on ${CHECKED}. The public entry is Application Gateway, which Microsoft documents in front of a private Container Apps environment. Azure Front Door was set aside because Microsoft states that it does not support Server-Sent Events, the usual way for an AI app to stream its answer to the browser. Application Gateway supports them once response buffering is turned off. Microsoft usually advises one gateway per application, in its spoke. Here one gateway in the hub serves every app, because one team runs them all. It carries about fifty apps, each with a development and a production address, and holds one certificate for every address under ai.contoso.com, kept in Key Vault and renewed once a year. Protection of its public address against flooding attacks is optional, for about &euro;180 a month.`),
    small(`Container Apps, checked on ${CHECKED}. France Central has three availability zones, and Container Apps spreads the copies of an app across them at no extra cost. Apps in one environment can reach each other on the network, and Microsoft calls an environment a "shared trust boundary". Each app is therefore protected by authentication more than by a network wall, and an app that needs its own wall gets its own environment. Microsoft usually advises one container app per service, but Contoso apps are small and ship front end and API together. Each runs in one container app, and an app whose API must scale alone is split in two. A request is limited to 240 seconds by default, so longer work runs as a job. Container Apps Express, a lighter variant released in September 2026, is not used, because it has neither built-in authentication nor multi-container apps.`)],

    // 4. Where the models run
    [fig('s3-inference'), list(
      `<b>Contoso runs no model.</b> The platform has no GPU, no model server and no licence for a model stack. The DGX Spark leaves the platform and stays a research tool at headquarters.`,
      `<b>Microsoft Foundry is the default destination.</b> A Foundry resource in the common spoke, paid per token on the Azure bill, serves chat, vision on documents, voice and images. Apps and Foundry share one cloud and one region, so these calls never cross the internet.`,
      `<b>Confidential data goes only to Foundry</b>, and only to the models that Microsoft sells itself, in the European data zone. Prompts are processed in the EU, are not passed to the model publisher and are not used for training. Their protection rests on the contract and the region, where scenario 1 relied on where the hardware stands.`,
      `<b>OpenRouter and OpenAI complete Foundry.</b> OpenRouter brings what Foundry does not offer, video generation and the models of Google, ByteDance and other publishers. OpenAI, called directly, covers the few features not yet on Foundry. Each takes over when Foundry is unavailable.`,
      `<b>Only the AI gateway reaches the two outside providers.</b> It is Azure AI Gateway, in the common spoke, and alone holds the provider keys. It recognises each app by its Azure identity, applies its budget and picks the provider from the class of the data.`,
      `<b>Tokens are charged back like the rest.</b> The gateway counts tokens per app and per model. Each month, the three bills are matched against this count, and each department pays for its own apps.`,
      `<b>Development uses the same gateway</b>, with its own identities and small budgets. No machine is kept for development models any more.`
    ), { t: 'table', cls: 'vm', head: ['Need', 'Provider', 'Why'], rows: [
      ['Chat and extraction on confidential documents', 'Foundry, European data zone', 'Leases, contracts and HR files stay in the Microsoft cloud, under Contoso\'s Microsoft contract.'],
      ['Reading scanned documents and product photos', 'Foundry', 'A vision model, billed per page read.'],
      ['Everyday assistants and agents', 'Foundry first, then OpenAI or OpenRouter', 'Foundry serves by default, and the other two take over during an outage.'],
      ['Embedding search and small models', 'In the app, on CPU', 'As today, this is app code rather than a platform service, and it needs no GPU.'],
      ['Image generation', 'Foundry', 'For ContentStudio, the image models of OpenAI and FLUX are in the European data zone.'],
      ['Video, and Google or ByteDance models', 'OpenRouter', 'ContentStudio campaigns. Foundry does not offer these models, and this marketing content holds no personal data.'],
      ['Real-time voice', 'Foundry, France Central', 'ShopAssist keeps the Azure voice it uses today, processed in the region of the resource. A real-time voice model is also offered in the European data zone.'],
      ['Pipeline agents for review, tests and release notes', 'Foundry or OpenAI', 'Review and tests need the most capable models, and source code is not customer data.']
    ] }, small(`Checked on ${CHECKED}. The European data zone of Foundry processes prompts within the EU Data Boundary and costs 10 to 20% more than the global price, depending on the model. It covers the models that Microsoft sells itself, such as those of OpenAI and Mistral, in France Central and Sweden Central. Claude on Foundry, operated by Anthropic, has no European zone and is therefore not meant for confidential data. Microsoft may keep samples of prompts in Europe for abuse monitoring, and turning this off requires its approval. The European route of OpenRouter covers chat models but not image or video generation, so those requests leave Europe carrying only marketing content. OpenAI grants data residency in Europe on request.`),
    small(`Whether a gateway can count the tokens of a real-time voice session is still to confirm. If it cannot, the voice of ShopAssist is charged back from the Foundry bill.`),
    ...aiGatewayBlocks({
      which: `In this scenario it is Azure AI Gateway, in the common spoke, run by Microsoft.`,
      conf: 'Foundry, in the European data zone',
      guard: `Here the guardrails are those of Azure AI Gateway, built on Azure AI Content Safety. Whether they mask personal data as Presidio does is still to check, and LiteLLM can add Presidio in front if they do not.`,
      reco: `<b>We recommend Azure AI Gateway in this scenario, with API Management as a relay at first.</b> Every model is in Azure, and a managed service fits a scenario with no server to run. Its private entry is still in preview and it does not handle audio or real time. Until it does, API Management, in the API gateway spoke, carries the same rules and the voice of ShopAssist with its llm-token-limit and llm-content-safety policies. LiteLLM in a container app remains possible if Contoso wants the same gateway as in scenarios 1 and 2.`
    })],

    // 5. How apps are built and delivered
    cicdBlocks('s3'),

    // 6. Two families of data, and an ontology
    [fig('s3-data'), { t: 'two', cols: [
      { h: 'Family 1 &middot; Contoso master data', items: [
        `<b>Snowflake holds the single copy</b> of shared data on tills, CRM, supply and products, fed by SAP, the PIM, Commerce Cloud and the tills.`,
        `<b>Apps read data products through the API gateway.</b> These are the marts and semantic views published by the BI team, each exposed as one governed API in API Management. Apps never read raw tables and never connect to Snowflake directly.`,
        `<b>Apps get access by subscription.</b> Each app subscribes to the data-product APIs it needs, and the data owner approves. API Management reads Snowflake with one read-only role and signs in with its Azure identity, so no key is kept anywhere and no app holds a Snowflake credential. People read with their own rights, and every read is logged, at the gateway and in Snowflake.`,
        `<b>No app writes to Snowflake.</b> A correction goes to the source system through the API gateway and comes back with the normal load.`,
        `<b>Product data is the one change from today.</b> The platform team feeds its own copy of it from the PIM, and that copy stops being a master. Product data is read from Snowflake instead, and the search app keeps only its index.`
      ] },
      { h: 'Family 2 &middot; App-specific data', items: [
        `<b>Each app uses PostgreSQL</b>, or MongoDB when it stores documents, and no other engine.`,
        `<b>Each app has its database as a managed Azure service</b>, in its spoke. Azure patches it and replaces a failed machine. The small apps of a department share one database server, each with its own database and access, while a critical app has its own server, with a standby copy in another zone.`,
        `<b>No database runs in a container.</b> Container Apps is made for services that keep no data, so a database cannot live there. This is where scenario 3 differs most from the other two.`,
        `<b>Azure backs up each server continuously</b>, up to 35 days back, and one app can be restored alone to a chosen minute. Apps that need it keep a copy in a second region.`,
        `<b>An app stores only what it produces.</b> Master data is read from Snowflake through the API gateway, and an app may keep a search index of it, never a second master. Files and media go to Blob Storage.`
      ] }
    ] }, small(`Checked on ${CHECKED}. PostgreSQL means Azure Database for PostgreSQL, flexible server, versions 14 to 18. Microsoft keeps its cheapest tier, Burstable, for non-production use, so production uses General Purpose, which is why small apps share a server. A restore always creates a new server, from which the database of the app concerned is recovered. MongoDB means Azure DocumentDB, a Microsoft service that speaks the MongoDB protocol, versions 5 to 8. It is compatible with MongoDB without being MongoDB, so each app is tested on it first, with MongoDB Atlas, paid on the Azure bill, as the fallback. Snowflake has accepted an Azure managed identity for a service user since August 2025, which is how API Management signs in. The cloud and region of Contoso's Snowflake account are still to confirm, because they decide whether the path to Snowflake can be private.`),
      ...ontologyBlocks('s3', {
        graph: `It is served by Apache Jena Fuseki, in a container app of the common spoke, with its data on a managed disk.`,
        mcp: `It runs as a container app in the common spoke, and Azure AI Gateway publishes it and grants each app its tools.`
      })],

    // 7. The software stack
    [fig('s3-software'), list(
      `<b>Apps keep to three choices.</b> They use React with TypeScript in front, FastAPI in Python or Node.js in TypeScript behind, and PostgreSQL or MongoDB for data. Each service has its Docker image.`,
      `<b>The list is short on purpose.</b> Coding assistants write these stacks best, and one stack leaves one template, one pipeline and one rule book to maintain.`,
      `<b>Sign-in happens before the app code.</b> Container Apps signs the user in with OpenID Connect before the request reaches a container, through Entra ID for staff and External ID for outsiders, with MFA. There is no sign-in proxy to run, Contoso stores no password any more, and the in-house sign-in service is retired.`,
      `<b>The back end makes its own checks too.</b> The API receives the verified identity and checks the role on every request. It cannot be reached from outside its container app, and a call from another app must carry that app's Azure identity and go through the API gateway.`,
      `<b>Each kind of call leaves through its own gateway.</b> Models are reached through the AI gateway, and systems of record, Snowflake data products and other apps' APIs only through API Management, in its own spoke. The network rules of the spokes and the hub firewall allow no other path.`,
      `<b>Services exchange no password.</b> Each app has an Azure identity, which its database, its vault, the registry and the two gateways recognise, so most apps hold no secret at all.`,
      `<b>The template brings all of this.</b> Sign-in, the role check, health checks, logs, the model client, the pipeline file and the <code>docs</code> folder come with the project, and the conformity agent checks that they are still there.`,
      `<b>Existing apps keep running.</b> An app written on another stack moves to the accepted stack when it is next rewritten.`
    ), small(`Checked on ${CHECKED}. The built-in authentication of Container Apps runs beside each copy of an app and intercepts every request. The entry gateway passes the address of the app unchanged, as Microsoft advises, so that authentication sends the user back to the right place. With Entra External ID, this is documented for Azure App Service, which uses the same engine, and is still to confirm on Container Apps before the first external app. The template creates one Entra app registration per app, which the Azure team has not allowed so far, and that decision must be taken early.`)],

    // 8. What the scenario costs
    [costTable([
      ['Hardware', 'none', 'none', 'Nothing to buy, for the apps or for the models.'],
      ['Platform set-up', e('115', '170k'), NONE, 'About 130 to 190 days for the landing zone and its rules, the hub, the spoke template, the public entry, the two gateways, the Foundry resource, the registry, the network of the GitHub runners, sign-in, monitoring, cost reports and backup.'],
      ['Template, pipelines and agents', e('90', '125k'), 'within the team', 'About 100 to 140 days for the app template, the two pipelines, the GitHub rulesets, the conformity agent and its rule book, the slot machine, the documentation and release-note agents, and the set-up of Claude Ship.'],
      ['Migration of the 20 to 30 apps', e('90', '135k'), NONE, 'About 5 days per app, covering the GitHub repository with its history, its own database, the new sign-in, the deployment parameters and the user stories. Data moves to a managed database and files to Blob Storage.'],
      ['Training and handover', e('20', '35k'), NONE, 'There is one platform to learn and no cluster, and the Azure team and the product team already work on Azure.'],
      ['Azure, shared platform', NONE, e('30', '55k'), 'A fixed cost, whatever the number of apps, for the public entry, the firewall, the link to the site, API Management at about &euro;7.5k, the registry and monitoring. Azure AI Gateway is free up to 10,000 requests a month and billed from 1 January 2027, at a price still to confirm. The range comes mostly from the firewall tier.'],
      ['Azure, apps and data', NONE, e('35', '100k'), 'This follows the number of apps and lands in each department\'s subscription. A typical app with two copies costs about &euro;650 a year to run, and a database server with its standby copy about &euro;3.6k a year. The top of the range is one server per app.'],
      ['Licences and subscriptions', NONE, e('12', '35k'), 'GitHub Enterprise Cloud, CodeRabbit and the minutes of the GitHub-hosted runners, for 20 to 40 developers. Claude Ship is billed on top, on the tokens it uses.'],
      ['Tokens on Foundry, OpenRouter and OpenAI', NONE, e('25', '140k'), 'ShopAssist uses &euro;15k to &euro;100k a year according to the platform team\'s simulation, and all the other apps &euro;10k to &euro;40k a year, an estimate to measure after three months.'],
      ['Platform team', NONE, e('165', '240k'), 'One and a half to two engineers, since there is no cluster, server or GPU to keep running.'],
      { total: true, cells: ['Total', e('0.32', '0.47M'), e('0.27', '0.57M'), 'There is no hardware, and about &euro;30k to &euro;55k a year of fixed costs. The rest follows usage and is charged back per department.'] }
    ]), small(BASIS('Cloud')), small(`Azure prices are France Central list prices on ${CHECKED}, before any discount from Contoso's Microsoft agreement. The ontology layer, its graph and its MCP server are not costed yet. They assume five department spokes, 20 to 30 apps of about 50 users each, and ShopAssist at 5,000 sellers. An idle development app costs nothing, while a production app pays for its two copies even when nobody uses it, at a reduced idle rate.`)],

    // 9. Advantages and drawbacks
    [{ t: 'two', cols: [
      { cls: 'pro', h: 'Advantages', items: [
        `Operations shrink to the minimum, with no cluster, server, database engine or GPU, and Azure patches everything under the containers.`,
        `Charge-back is built in, because each department has its subscription and Azure reports its cost on a line of its own. Tokens follow the gateway counter.`,
        `Each app has its own address behind one protected entry. The browser treats it as a site of its own, which removes today's weakness of one address shared by every app.`,
        `Capacity follows demand across three zones. The 5,000 sellers of ShopAssist need no sizing in advance, and a development environment costs nothing at rest.`,
        `There are fewer secrets, because an app reaches its database, its vault and the gateways with an Azure identity, API Management reads Snowflake the same way, and the pipeline stores no password.`,
        `This is the fastest start, since there is nothing to buy, which fits the shutdown of the current server. The images, GitHub repositories and pipelines are those of scenarios 1 and 2, so a later change of course touches only the last step.`
      ] },
      { cls: 'con', h: 'Drawbacks', items: [
        `The monthly bill follows usage and needs an owner. About &euro;30k to &euro;55k a year is owed for the entry, the firewall, the link to the site and the gateways before the first app runs.`,
        `Each app has an address on the internet, protected by the web application firewall and by sign-in. If Contoso's security team wants staff-only apps unreachable from outside, a private entry must be added, and staff then depend on the link to the site.`,
        `The apps of one department share an environment and can reach each other on its network, so each is protected by sign-in more than by a wall of its own.`,
        `Every prompt and every document is processed in the cloud. Protection of confidential cases rests on the contract and the region rather than on location, and no local model is left as a fallback.`,
        `Contoso depends on one provider and its outages. Container Apps and its built-in authentication exist only in Azure, so leaving would mean hosting the same images elsewhere and adding a sign-in proxy.`,
        `One spoke per department mirrors the organisation chart, so a reorganisation moves apps from one subscription to another. Databases are managed services here, where scenarios 1 and 2 run them as containers, and MongoDB becomes a compatible service to test app by app.`
      ] }
    ] }]
  ])
};
