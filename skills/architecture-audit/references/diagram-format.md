# Diagram format

Two formats, same renderer, same look as the reference deliverable.

- **Board** (use this): you describe panels inside panels and the nodes in each; the engine computes every coordinate, wraps text, sizes panels and aligns siblings. All template diagrams are boards.
- **Raw**: absolute coordinates (`groups`, `nodes` with x/y, `edges`, `texts`), the format of the original generators. Use only to hand-tune a finished diagram. A spec is a board when it has `rows` or `items`.

A diagram file is `diagrams/<anything>.mjs` exporting one spec or an array, or a `.json` file. The id is what a `fig` block shows. The as-is has three: `s0-arch` (overview, with steps and weak-point marks), `s0-cicd` (from the developer to production) and `s0-infra` (machines, network, sites, and where identity, data and models live). A project diagram with a template id (e.g. `s2-inference`) replaces the template one; the 29 template ids are listed in `target-stack.md`.

## Board spec

```js
{
  id: 's0-arch',
  aria: 'One paragraph that says everything the diagram shows, for screen readers and for the reader who cannot see it.',
  w: 1280,                       // optional, default 1280
  rows: [                        // each row is an array of panels placed side by side
    [ panel, panel, ... ],
    [ panel ]
  ],
  edges: [ [from, to, options], ... ]
}
```

### Panel

```js
{
  id: 'prod',                    // needed only to point edges at the panel (`@prod`)
  kind: 'k8s',                   // colour, see below; omit for an invisible container
  label: 'Production cluster', icon: 'k8s', sub: '7 VMs',
  span: 1,                       // share of the row width (default 1); or w: 260 for a fixed width
  nodes: [ node, node, null, node ],  // a grid; null leaves a cell empty
  cols: 3,                       // grid columns (default: as many as fit, cells >= 96 px)
  rows: [ [panel, panel] ],      // child panels, below the nodes
  notes: ['plain text', '**bold line', '_small grey line', '!warning in orange'],
  kv: [['Key', 'value text'], ...],   // two-column text (bold keys)
  mono: [['frontend/', 'React'], ...],// two-column text (monospace keys)
  pills: [['confidential', 'x', 'caption'], ['standard', 'i', '...'], ['other', '', '...']],
  items: [ {nodes, cols?, minCell?}, {notes}, {row: [panels]}, {gap: 40}, ... ],  // explicit order instead of the keys above
  grow: true,                    // in a column, this panel takes the spare height (others keep theirs)
  minH: 200, fit: true           // minimum height; fit = do not stretch to the row height
}
```
Default order inside a panel when `items` is not given: nodes, child rows, kv, mono, pills, notes.

Panel kinds (one colour per hosting location, as in the reference audit): `onprem` (client hardware, brown), `zone` (dashed area inside on-prem), `host` / `hostline` (a server), `azure` (Microsoft cloud, blue), `sub` (Azure subscription/spoke), `vnet`, `subnet`, `k8s` (cluster or Container Apps environment), `k8sdev` (dev cluster, dashed), `band` / `banddev` / `bandvm` (horizontal bands), `snow` (Snowflake or master-data platform), `ext` (outside service or to confirm, grey dashed), `lane` (neutral grey lane), `box` (white box), `lab` (green), `xonly` (orange dashed: not accepted), `risk` (red dashed: a weak area).

### Node

`[id, icon, label, sub, options]` or `{ id, icon, label, sub, ...options }`.

Options: `mark: 'A'` (red weak-point letter), `step: 3` (cyan flow number), `dash: true` (dashed box: optional, later, or to confirm), `badge: 'new'` (dark chip), `span: 2` (take two grid cells), `alignY: 'otherNode'` / `alignX` (same line as another node, for straight arrows across panels), `nudge: [dx, dy]`, `size: 32`.

Text wraps by itself to the cell width; use `\n` to force a break.

### Edge

`[from, to, options]`; from/to are:
- a node id, optionally with a side: `'api'`, `'api:r'` (`l`, `r`, `t`, `b`);
- a panel: `'@prod'` (the engine picks the facing side and the point in front of the other end), `'@prod:t'`, `'@prod:t:0.3'` (side and position along it);
- a point `[x, y]` (raw coordinates; avoid in boards).

Panel to panel draws a straight line when they overlap on one axis (e.g. `['@prod', '@idp', { label: 'sign-in' }]`).

Options: `label` (`\n` for two lines), `ls` (segment carrying the label: 0 first, -1 last), `lside: 'l'` (on a vertical segment, put the label on the left of the line), `lp: [x, y]` + `la` (fixed label position), `dash`, `both` (arrow both ends), `noArrow`, `step` (cyan number on the line), `mx` / `my` (where the elbow goes: a number, or `'@panel:r+7'` = 7 px right of that panel's right edge), `via: [[x, y], ...]` (points may use `'@panel:side±n'`).

Routing defaults: an elbow sits just outside the target's panel; a line to a panel bends just before it. If a line still crosses something, give the source side (`'gw:r'`), an `mx` in a gap between panels (`'@dc:r+7'`), or move a node with `alignY`.

`alignY` moves a node after layout and does not grow its panel. When a node of a narrow side column is aligned far down (users facing the cluster entry), start that column with a `{ gap }` item so the panel already reaches that height, and give the panel below it `grow: true` so it takes the spare height.

## Icons

Keys resolve in this order: the project's `icons/<key>.svg`; the bundled logos (`assets/icons/logos`); the Azure short keys; any Azure icon as `az:<Service-Name>`.

Logos and generic icons: agent, ansible, api, argocd, atom, backup, bitbucket, bolt, box, branch, building, bytedance, ceph, certificate, chat, checklist, cilium, cloud, copy, database, desktop, diamond, door, entra, eye, filecode, firewall, flask, flux, gauge, gemini, ghactions, github, gitlab, google, gpu, grafana, grid, haproxy, harbor, hex, history, k8s, key, keycloak, lan, laptop, laravel, leaf (MongoDB), lock, mic, mulesoft, nas, network, nvidia, openai, otel, package, percent, phone, photo, plug, postgres, pr, prometheus, proxmox, rabbitmq, rancher, redis, refresh, review, rocket, route, router, safe, salesforce, sap, search, server, server2, shield, sigstore, slot, snowflake, sparkles, split, stack, store, switch, tag, template, terminal, terraform, traefik, trivy, upload, usercheck, users, vault, video, vm, world.

Azure short keys: aca, acaenv, acr, aigw, aisearch, aks, apim, appgw, appinsights, appreg, appservice, arc, arck8s, azfw, azgrafana, azlb, azlocal, azml, azopenai, azpg, azredis, azsql, azure, azusers, backupvault, bastion, blob, budgets, condaccess, cosmos, cost, databricks, datafactory, ddos, defender, dns, dnsresolver, documentdb, entraext, eventgrid, expressroute, files, fleet, foundry, frontdoor, functions, intune, keyvault, landingzone, localgw, loganalytics, mg, mi, monitor, pe, policy, privaccess, privatelink, recovery, rg, routetable, sentinel, servicebus, speech, subnet, subscription, synapse, vm, vmss, vnet, vpngw, waf.

Find any other Azure icon: `node scripts/icons.mjs <word>`. A missing key is drawn as a box and reported by the build. For a client product with no icon, use a generic one (server, database, stack, world) or drop an SVG in the project's `icons/` folder.

## Checks

Export the diagrams of the document as PNG images (slides, emails): `node scripts/export-png.mjs <project> [--scale=2]` writes `out/dossier/Diagrams/<part>/NN - Name.png`; `--only id1,id2 --scale=1` writes `out/png/<id>.png` for a quick look. It needs Chrome or Edge, and Node 22 or later.

`build.mjs` renders every diagram and reports: text on text, text on an icon, icons overlapping, lines through icons or text, text across a panel border or off the canvas, unknown icons, diagrams not placed, figures that do not exist. Text widths are estimates; always look at `out/diagrams.html` before and after a fix.
