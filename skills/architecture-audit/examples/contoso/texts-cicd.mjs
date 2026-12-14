// The "How apps are built and delivered" section of the three scenarios (diagrams <s>-cicd and <s>-cicd-rules).
// The chain is the same everywhere: two populations, one GitHub repository per app created from the Contoso template,
// one dev pipeline and one prod pipeline, documentation and release notes written by agents. Code lives on
// GitHub Enterprise Cloud (github.com) so that Claude Ship works in full. Only the deployment target, the image
// registry, the secret store and the place of the runners change from one scenario to the next.
const fig = id => ({ t: 'fig', id });
const list = (...items) => ({ t: 'list', items });
const small = html => ({ t: 'small', html });
const para = html => ({ t: 'p', html });
const h = html => ({ t: 'h', html });

// Dates of the checks made for this section: RKE2 on 2 December, GitHub and Claude Ship on 3 December.
const CHECKED_RKE2 = '2 December 2026';
const CHECKED_GH = '3 December 2026';

const CODERABBIT = `CodeRabbit is a cloud service plugged into GitHub as a GitHub App, so it reads the pull request on GitHub rather than in the data centre.`;
const TRIVY = `Trivy and its vulnerability database run from copies kept in the registry and pinned by digest, because in March 2026 attackers replaced official Trivy releases for several hours.`;

const V = {
  s1: {
    deploy: 'deployment values',
    devAfter: `rebuilds the image from <code>main</code>, delivers it to the development cluster and publishes the documentation`,
    calls: 'models',
    slot: `The change runs in a throw-away test slot, where AI test agents play each user story in a real browser.`,
    prodDeploy: `The production cluster then pulls the version and rolls back by itself if the health checks fail.`,
    regH: 'Images, registry and secrets',
    registry: `<b>Harbor is the registry.</b> A VM in the data centre runs Harbor, the open-source registry of the CNCF. Harbor scans every image with Trivy, locks release tags and also keeps the deployment manifests, which the pipeline publishes there as an OCI artefact. Each cluster pulls its images and manifests from Harbor by digest, so no cluster needs to reach GitHub.`,
    secrets: `<b>Secrets are sealed files</b>, kept in the <code>deploy</code> folder, that only the target cluster can open into Kubernetes Secrets. Each cluster has its own key, so a dev secret cannot open in prod, and no pipeline holds a cluster key.`,
    note: `Checked on ${CHECKED_GH}. Each cluster pulls its own changes with Flux, which reads the manifests in Harbor, so no pipeline holds a cluster key. The two GitHub Actions runners are VMs in the data centre that call GitHub outbound on port 443 and open no inbound flow. A mirror of every repository is backed up each night with the rest, so the code stays in the data centre if GitHub is unavailable. The sealed files rely on the Sealed Secrets controller. ${TRIVY}`
  },
  s2: {
    intro: `This scenario keeps the chain of scenario 1, with two targets and two Azure services. A Dev/IT app is delivered to a cluster in the data centre, and a vibe-coded app to the spoke of its department. Every image goes to one Azure Container Registry and every secret to Azure Key Vault.`,
    deploy: 'cluster values or Azure parameters',
    devAfter: `rebuilds the image from <code>main</code>, delivers it to development, on the cluster for a Dev/IT app or in the department spoke for a vibe-coded app, and publishes the documentation`,
    calls: 'outside calls',
    slot: `The change runs in a throw-away test slot, where AI test agents play each user story in a real browser.`,
    prodDeploy: `For a Dev/IT app, the production cluster pulls the version and rolls back by itself if the health checks fail. A vibe-coded app is deployed as a new revision by a GitHub-hosted runner placed in the network of the shared spoke, and the previous revision stays ready for an instant rollback.`,
    regH: 'Images, registry and secrets in Azure for every app',
    registry: `<b>One Azure Container Registry holds every image.</b> It sits in the shared spoke, reachable on a private path only, and receives the images of Dev/IT and vibe-coded apps alike. The runners in the data centre push to it with a short-lived Azure token and no password. The clusters pull over the link between the site and Azure, and the container apps pull with their own identity. Since nothing is copied from one registry to another, the image that was tested is the one that reaches production, wherever it runs. Release tags are locked.`,
    secrets: `<b>Secrets live in Azure Key Vault.</b> Each app has one vault per environment, so a dev secret cannot open in prod, and the app owner writes each value once. A vibe-coded app reads its vault, in its department spoke, with its own Azure identity. For a Dev/IT app, the vaults sit in the shared spoke, and External Secrets Operator, which runs in each cluster, copies the value into a Kubernetes Secret in the namespace of the app. The cluster signs in to Azure with a federated identity, so it keeps no key, and no cluster key needs an offline backup any more.`,
    link: `<b>Apps already deployed keep running when the link to Azure drops</b>, because their images are on the nodes and their secrets remain Kubernetes Secrets. The registry mirror built into RKE2 lets a node fetch an image that another node of the cluster already holds, so a pod restarted after the loss of a machine comes back without the link. Only a new version and a cluster rebuilt from scratch have to wait for it. If Contoso refuses this dependency for Dev/IT apps, they can go back to the Harbor registry and the sealed files of scenario 1, at the price of one more VM, two registries and two ways to handle secrets.`,
    note: `Checked on ${CHECKED_GH}. For a Dev/IT app, each cluster pulls its own changes with Flux, which reads the manifests published in the registry, so no pipeline holds a cluster key. The two GitHub Actions runners in the data centre call GitHub outbound and open no inbound flow. Container Apps does not fetch its new versions, so a vibe-coded app is deployed by a GitHub-hosted runner, which GitHub's Azure private networking places in the shared spoke and which signs in to Azure with OpenID Connect, without a password. That private networking works only with the "larger runners", billed by the minute. External Secrets Operator reads Key Vault with Microsoft Entra workload identity federation, in which the cluster publishes the public key of its tokens and Entra trusts it without a shared secret. The RKE2 registry mirror relies on Spegel. It is off by default and is switched on in the server configuration (checked on ${CHECKED_RKE2}). ${TRIVY}`
  },
  s3: {
    deploy: 'deployment parameters',
    devAfter: `rebuilds the image from <code>main</code>, delivers it to the development environment in the spoke of the app and publishes the documentation`,
    calls: 'outside calls',
    slot: `The change runs as a test revision of the app, which exposes the whole new version at its own address with no user traffic. AI test agents play each user story in a real browser.`,
    prodDeploy: `The version is deployed as a new revision, which receives the traffic as soon as its health checks pass. The previous revision stays ready, so a rollback is a simple switch, with no rebuild.`,
    regH: 'Images, registry and secrets',
    registry: `<b>Azure Container Registry holds the images.</b> It sits in the common spoke and can be reached on a private path only. The runners push images to it with a short-lived token, and each container app pulls its own with its Azure identity. Release tags are locked.`,
    secrets: `<b>Secrets live in Azure Key Vault.</b> Each app has one vault per environment, which the container app reads with its own Azure identity, so a dev secret cannot open in prod. The database, the registry and the gateways need no secret at all, and the pipeline holds no password because it signs in to Azure with a short-lived token.`,
    note: `Checked on ${CHECKED_GH}. Pipeline jobs run on GitHub-hosted runners, which GitHub's Azure private networking places in the common spoke. They reach the registry and the environments on the private network, with no port open to the internet. Each job gets a fresh machine that is destroyed after it, so the scenario has no virtual machine left to run. That private networking works only with the "larger runners", billed by the minute. The pipeline signs in to Azure with OpenID Connect and no password, because Azure trusts the token that GitHub signs for this repository and this environment. ${TRIVY} Test revisions use revision labels, which are generally available, and not the newer deployment labels, which are still in preview.`
  }
};

// What holds for the three scenarios: GitHub Enterprise Cloud, the rulesets and Claude Ship.
const COMMON_NOTE = ` On GitHub (checked on ${CHECKED_GH}), the required approvals before production and a private documentation site need GitHub Enterprise Cloud, at $21 per user and per month, rather than the Team plan. On github.com, the code is stored in the United States. Two organisation rulesets protect <code>main</code> in every repository. The first allows no exception: it requires a pull request and a green pipeline and forbids force pushes and deletion. The second requires code-owner approval and keeps the merge for the Contoso Dev/IT team, the only one allowed to bypass it, which lets that team merge its own pull requests without a second approval. GitHub's documentation does not state in so many words that its "Restrict updates" rule also blocks the merge of a pull request, so this has to be tested at the start; failing that, the required approval of IT is enough to protect <code>main</code>. Because the production environment accepts version tags only, a job started from a branch cannot deploy. The pipeline agents push with the token of a Contoso GitHub App with narrow rights, because a commit pushed with the default workflow token would not trigger the checks again. On Claude Ship (checked the same day), the /ship command opens the pull request itself only on github.com, and not on GitHub Enterprise Server or on a fork. Claude Code Review and PR Steward go through the Claude GitHub App and run on Anthropic's infrastructure, which reads the code for the duration of the task. They require a Claude Team or Enterprise plan, are billed on the tokens they use on top of the seats, and are not offered to organisations under zero data retention. PR Steward and Claude Approvals are in public beta.`;

// The CI/CD section of one scenario.
export function cicdBlocks(sid) {
  const v = V[sid];
  if (!v) throw new Error('CI/CD: unknown scenario ' + sid);
  return [
    ...(v.intro ? [para(v.intro)] : []),
    fig(`${sid}-cicd`),

    h('The same path to <code>main</code> for both populations'),
    list(
      `<b>Each app has its GitHub repository, created from the Contoso template.</b> The template carries the CI and the CD, so the GitHub Actions workflows of an app are a few lines that call the two shared pipelines, versioned by IT. A fix to a pipeline or to a rule therefore reaches every app at once. Front end, back end, ${v.deploy}, documentation and tests live in the same monorepo.`,
      `<b>Vibe coders propose changes.</b> In GitHub, business teams have the Write role, with which they push to their own branches and open pull requests. The organisation rules forbid them to push to <code>main</code>, to merge and to set a version tag.`,
      `<b>IT approves the pull requests of vibe coders.</b> A vibe coder's pull request enters <code>main</code> only with the approval of a member of the Contoso Dev/IT team, named by the <code>CODEOWNERS</code> file of the template. An approval is dismissed as soon as a new commit arrives, so IT always approves the latest version. It approves after the agents, whose findings it reads on the pull request before deciding.`,
      `<b>The Contoso Dev/IT team follows the same path.</b> With the Maintain role, it merges its own pull requests when the pipeline is green and sets the version tags. It never pushes to <code>main</code> directly either, so no change escapes the pipeline.`,
      `<b>Both populations code with Claude Code and deliver with /ship.</b> Claude Code follows the rules file <code>AGENTS.md</code>. The /ship command commits, pushes the branch, opens the pull request and reviews it, then watches it, fixing failed checks and answering comments. It never merges, because the merge belongs to a person.`,
      `<b>Claude Ship also works on the GitHub side.</b> Claude Code Review reviews every pull request on top of CodeRabbit and ranks its findings by severity. PR Steward fixes failed checks, conflicts and review comments and pushes its fixes, so IT approves after it. Neither approves or merges. Claude Approvals, still in beta, stays off, because a mistake in its policy can let a pull request through without a human review and IT approval must remain a GitHub rule.`
    ),
    { t: 'table', cls: 'vm', head: ['Who can do what', 'Vibe coders', 'Contoso Dev/IT team', 'Agents and pipeline'], rows: [
      ['Push to a working branch', 'Yes', 'Yes', 'The docs agent and PR Steward, on the branch of the pull request'],
      ['Push to <code>main</code>', 'No', 'No', 'No'],
      ['Open a pull request', 'Yes, with /ship', 'Yes, with /ship', '&mdash;'],
      ['Approve a pull request', 'No', 'Yes, and required for a vibe coder\'s pull request', 'No, the agents comment and fix without approving'],
      ['Merge into <code>main</code>', 'No', 'Yes, once the pipeline is green', 'No'],
      ['Set a version tag', 'No', 'Yes, at the request of the app owner', 'No'],
      ['Approve the release to production', 'Yes, when they own the app', 'Yes, on top of the owner, for an app opened to outsiders', 'No']
    ] },

    h('The dev and prod pipelines'),
    list(
      `<b>The dev pipeline runs on every push to a pull request.</b> It runs the conformity review, CodeRabbit and Trivy, the build, the documentation and the slot machine. After the merge, it ${v.devAfter}.`,
      `<b>A Contoso agent reviews conformity.</b> It reads the change against a versioned rule book that covers authentication, authorisation, tech stack, data, ${v.calls}, secrets, container and documentation. A blocking finding stops the pipeline, and the agent proposes the fix.`,
      `<b>Trivy and CodeRabbit look for vulnerabilities.</b> Trivy scans libraries, images, deployment files and secrets, while CodeRabbit reviews the code and runs its own security checks. ${CODERABBIT}`,
      `<b>The slot machine plays every test three times.</b> An AI verdict can change from one run to the next, so one pass proves little. ${v.slot} A story passes only when all three runs pass, and a person decides when the results are split. Ordinary unit tests run first and remain the baseline.`,
      `<b>The prod pipeline runs when IT sets a version tag on <code>main</code></b>, at the request of the app owner. It promotes the tested image as it is, without a rebuild, scans it again and produces the release note and the documentation of the version. The owner approves in the production environment of GitHub, joined by IT for an app opened to outsiders. ${v.prodDeploy}`
    ),

    h('Documentation and release notes, written by agents'),
    list(
      `<b>An agent updates the documentation on every pull request.</b> In the <code>docs</code> folder, it keeps the architecture, the API reference generated from the OpenAPI file, the deployment, the data model and the user guide up to date. It commits on the branch of the pull request, so IT reviews the documentation together with the code, and the conformity agent checks that it matches the code.`,
      `<b>The documentation is published at every step.</b> After each merge it goes to GitHub Pages with private access, which only people with access to the repository can read. At each release it is frozen under the version number, so the documentation of the version running in production can always be read.`,
      `<b>An agent writes the release note on the version tag.</b> It drafts it from the pull requests merged since the previous version, with a business part for users and a technical part for IT. The note becomes the GitHub release of the version and is added to <code>CHANGELOG.md</code>, and a short "what is new" message goes to the users of the app.`
    ),

    fig(`${sid}-cicd-rules`),
    h(v.regH),
    list(
      `<b>Every image follows one name.</b> It is called <code>registry/apps/app/service:version</code>, and a release is simply the tested image under a new tag. An image is never rebuilt, overwritten or published as "latest", and it is deployed by its digest.`,
      v.registry,
      v.secrets,
      ...(v.link ? [v.link] : [])
    ),
    small(v.note + COMMON_NOTE)
  ];
}
