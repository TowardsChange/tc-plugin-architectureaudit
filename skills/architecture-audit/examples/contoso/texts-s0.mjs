// Reference prose, anonymised: the as-is of the Contoso example, in seven sections.
// The diagrams s0-arch, s0-cicd and s0-infra are in diagrams/s0.mjs, in English.
// The numbered steps (1 to 8, then 1 to 6) follow the `step` marks of s0-arch and s0-cicd, and the weak points
// (A to K) follow the red `mark` letters drawn on the three diagrams.
const fig = (id, cap) => ({ t: 'fig', id, cap });
const steps = (...items) => ({ t: 'steps', items });
const warn = (...items) => ({ t: 'steps', warn: true, items });
const list = (...items) => ({ t: 'list', items });
const para = html => ({ t: 'p', html });

export default {
  id: 's0', short: 'As-is', title: 'The platform today',
  thesis: `The diagrams below show the platform as it runs today from three angles, the architecture, the delivery chain and the infrastructure. They combine the screens of the ops dashboard and the sign-in service, the first notes and five workshops, held with the BI and stores teams, then with the e-commerce, product and platform teams. Anything drawn dashed is still to confirm.`,
  subs: [
    { title: 'The overall architecture', short: 'Architecture', blocks: [
      fig('s0-arch', `One server carries the whole AI platform, and apps call models in five different places. A separate CI/CD virtual machine builds and deploys the images. The band at the bottom shows the other Contoso platforms mentioned in the workshops, and the red letters point to the weak points listed further down.`),
      para('The blue numbers follow a request through the diagram.'),
      steps(
        `Users reach <b>ai.contoso.com</b> from the internal network or the VPN. Nothing is exposed to the internet, which is a problem for store sellers who are not on the network.`,
        `Traefik routes each request by its path, such as /shopassist/ or /buyassist/, to one of about twenty apps running in about a hundred containers. Most of them have around 50 users.`,
        `Apps send the user to the <b>in-house sign-in service</b>. Entra SSO was connected to it just before the workshop, but sign-in by email and password remains as a fallback, and Google sign-in is planned for one entity. Each night, a sync with the directory disables the accounts of people who have left.`,
        `All apps share one central PostgreSQL and one Redis on the same server, and write their media to its local disks.`,
        `Embedding Gemma and background removal run on the server's CPU, because it has no GPU.`,
        `The local language models used by the leases and content apps run on the <b>DGX Spark</b> at head office, which is also the development server.`,
        `ShopAssist calls Azure for speech and for Mistral small, while ContentStudio calls Google and OpenAI directly. In all, apps call models in five different places.`,
        `The platform syncs product data from the PIM every two hours and fetches photos from FTP servers at night. It has no access to Snowflake.`
      )
    ] },
    { title: 'How apps are delivered', short: 'CI/CD', blocks: [
      fig('s0-cicd', `One person builds and deploys the AI platform with Bitbucket Pipelines, from a dedicated virtual machine. Each of the other teams has its own chain, with a different forge or coding assistant.`),
      steps(
        `One person writes the code and pushes it to <b>Bitbucket</b>.`,
        `Bitbucket Pipelines run on a <b>CI/CD virtual machine</b> hosted by HostCo, separate from the production server. It carries four runners, called global, global-ci, brand and seo.`,
        `This machine builds each image once per processor type, x86-64 for production and Arm for the DGX Spark.`,
        `From the same machine, a deploy job sends the pre-built image to the target machine and starts it, adding the secrets at launch. The ops dashboard can trigger this job.`,
        `Development deployments land on the DGX Spark.`,
        `Production deployments land on the single production server, with no staging step in between.`
      )
    ] },
    { title: 'The infrastructure', short: 'Infrastructure', blocks: [
      fig('s0-infra', `Three machines carry the AI platform, and the production one is due to be shut down within months. The band at the bottom lists the hosting Contoso already has elsewhere.`),
      list(
        `<b>Production runs on a former SAP development server</b>, an HPE machine hosted by HostCo. It has no GPU and 1.5 TB of RAM, of which about 200 GB are used, and runs Docker with no orchestrator. Its core count is still to confirm, because the ops dashboard shows "20 cores" under all three machines, the CI/CD virtual machine included.`,
        `<b>This server is at end of life.</b> It has been up without a break for 600 days, two of its three volumes are 87 to 90% full, and its shutdown is planned in the coming months.`,
        `<b>The DGX Spark</b>, at head office, has 20 Arm cores and 120 GB of memory. Its swap is full and 115 containers run on it.`,
        `<b>The CI/CD machine is a separate virtual machine</b>, hosted by HostCo, with 15.6 GB of RAM and four runners. It builds the images and launches the deployments, which the production server does not do.`,
        `<b>The rest of the estate</b> includes two data centres run by HostCo and an Azure tenant with a few machines. Contoso has no AWS account.`
      )
    ] },
    { title: 'The other teams', short: 'Other teams', blocks: [list(
      `<b>BI works on Snowflake and Power BI</b>, with till, CRM and SAP data. The team uses Cortex Code and a Cortex chatbot, and its AI bill now equals its compute bill.`,
      `<b>E-commerce runs the sites on Salesforce Commerce Cloud</b>, with Jira, Bitbucket and Claude Code. Its main limit today is testing capacity. Its delivery automation project, meant to automate the delivery of the sites and later that of the other teams, has its own runner on the CI/CD virtual machine of the AI platform.`,
      `<b>The product team has three developers.</b> It built the new-product app, which handles the creation of new products with about a hundred suppliers, from briefs and supplier answers to samples, then prices and quantities per store cluster against the budget. Written entirely with Claude Code in Laravel and Vue, the app runs on Azure. A back-office user sends approved products to SAP through a MuleSoft API.`,
      `<b>The stores team maintains the till software</b>, a desktop application of 600,000 lines of code in one monorepo, surrounded by back-office web apps. The team of about ten developers hosts it on Proxmox containers and delivers it with GitLab CI. At the end of the chain, SonarQube and two AI agents review the code. The developers code with GitHub Copilot, and no other workshop mentioned SonarQube.`
    )] },
    { title: 'The weak points', short: 'Weak points', blocks: [
      para(`The red letters match those on the diagrams. One letter can appear on several diagrams when the weakness shows up in several places.`),
      warn(
        `<b>One machine carries the whole production</b>, and it has to be shut down within months.`,
        `<b>All apps share one browser origin</b>, so a flaw in one app can reach the sessions of the others.`,
        `<b>The identity service is home-built and still accepts passwords</b>, and the Azure team does not yet allow one Entra app registration per app.`,
        `<b>The disks are nearly full</b>, and generated 4K video lands on them.`,
        `<b>Models run in five places and apps call them directly</b>, with no single view of keys, usage or cost.`,
        `<b>The DGX Spark, a desk-side machine, serves production</b> and every development container, with a processor type that differs from production's.`,
        `<b>A pipeline job pushes each release onto a machine</b>, with no staging, and Git keeps no record of what actually runs.`,
        `<b>The central PostgreSQL runs on non-SSD disks with no replica.</b> Locks were reported, and nobody mentioned a backup.`,
        `<b>The platform cannot read Snowflake</b>, so it keeps its own copy of product data, and the PIM slows down during the sync.`,
        `<b>One person built and runs everything</b>, and the infrastructure team says it has little hold on it.`,
        `<b>Each team has its own chain</b>, with its forge, Bitbucket or GitLab, and its AI assistant, Claude Code, GitHub Copilot or Cortex Code.`
      )
    ] },
    { title: 'What the teams expect', short: 'Expectations', blocks: [list(
      `<b>The platform team ranks data security first</b>, then resilience, then cost, then scalability and maintainability.`,
      `<b>ShopAssist must serve 3,000 to 5,000 sellers on their phones</b>, at a bearable cost per session.`,
      `<b>The Azure administrator wants managed services</b> and as few virtual machines to patch as possible.`,
      `<b>The infrastructure team is most interested in the on-premises scenario.</b>`,
      `<b>The platform's developer wants to keep local research and inference</b> for confidential cases.`,
      `<b>The stores team does not want to depend on one AI provider.</b>`
    ), { t: 'table', cls: 'vm', head: ['Use case', 'Team', 'What it needs from the platform'], rows: [
      ['ShopAssist for 3,000 to 5,000 sellers', 'Platform', 'Access from the internet for sellers, real-time voice and a cost per session that holds at scale.'],
      ['Lease and contract analysis', 'Platform', 'Confidential documents processed without leaving the company, and vision on scanned pages.'],
      ['Product search and photo processing', 'Platform', 'Text and image embeddings and background removal on large batches of product photos and sheets.'],
      ['ContentStudio content generation', 'Marketing', 'Image and video models, with a budget per app.'],
      ['Apps vibe-coded by business teams', 'All', 'A safe road from a laptop to production, with review and sign-in built in.']
    ] }] },
    { title: 'Points to confirm', short: 'To confirm', blocks: [{ t: 'cards', items: [
      ['Backups', `Nobody mentioned a backup or a restore test for PostgreSQL. What exists has to be checked.`],
      ['Shutdown date', `The exact shutdown date of the production server, and the HostCo site that hosts it, have to be confirmed.`],
      ['Production server cores', `The ops dashboard shows "20 cores" under all three machines, the 15.6 GB CI/CD virtual machine included. The real number of processors, cores and threads of the production server has to be asked of HostCo.`],
      ['Forge and images', `Bitbucket Pipelines was named only once, so where the platform team's repositories live and where the images are stored are still to confirm.`],
      ['Sellers off the network', `How ShopAssist will reach sellers outside the internal network is still open.`],
      ['Model keys and data', `Who holds the Azure, Google and OpenAI keys, and which data goes to each, is still to find out.`],
      ['Product team hosting', `The repository mentions Kubernetes and a managed PostgreSQL on Azure, which the team has not confirmed.`],
      ['Product counts', `The stated figure is 600,000 SKUs with history, of which 50,000 to 60,000 are on sale. The figure of 160,000 active items, also quoted, is still unclear.`]
    ] }] }
  ]
};
