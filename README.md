# DNS Explorer

A small Next.js App Router application for inspecting A, AAAA, CNAME, MX, NS,
TXT, SOA, and CAA records. Built with TypeScript, Tailwind CSS, and local shadcn/ui
components. No database, authentication, API keys, or external services.

## Run locally

Use Node.js 22 LTS or newer and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Submit a domain or choose an example. URLs such as
`/?domain=example.com` can be bookmarked or shared. Light, dark, and system themes
are available in the header; the preference stays in your browser.

## Check and build

```sh
npm run check
npm start
```

`check` runs ESLint, Next.js route generation and TypeScript, unit tests, and the
production build. Individual commands: `npm run lint`, `npm run typecheck`,
`npm test`, and `npm run build`. Tests use Node's test runner through `tsx` and
cover hostname validation, DNS length limits, IDNs, and every record normalizer,
including TXT chunks, TTLs, CAA flags, missing data, and DNS errors. Unit tests
do not depend on live DNS.

In an Amp orb, run `npm ci && npm run build`, then `amp orb services ensure` to
start the declared production preview and print its portal URL.

## DNS behavior and boundaries

- Only the submitted hostname is queried. No subdomain enumeration, reverse
  lookups, HTTP requests, port scans, or connections to resolved addresses.
  Returned hostnames, IPs, and CAA URLs are inert text, never follow-up targets.
  Example links disable prefetching so they do not trigger unsolicited queries.
- The server trims whitespace, lowercases names, removes one trailing root dot,
  and converts international names to ASCII. URLs, IP literals, malformed labels,
  and single-label names are rejected before querying. Subdomains are accepted.
- A React Server Component uses `node:dns/promises` in the explicit Node.js
  runtime. Eight independent queries run through `Promise.allSettled`, so one
  failure cannot hide the other answers. Suspense streams loading skeletons.
- A request-scoped resolver uses a 2-second timeout and one try per query. A
  3-second overall deadline cancels outstanding queries. Missing record types
  show empty states; failed types show errors. An all-NXDOMAIN result identifies
  a nonexistent domain. The total counts DNS records, not individual TXT chunks
  or SOA fields. A/AAAA TTLs and SOA intervals are in seconds.
- Resolution uses the deployment's configured recursive resolver. Recursive DNS
  may follow CNAMEs internally; this app never issues follow-up target queries.
  Answers can vary by resolver, location, and cache state. Submitting again runs
  a fresh server lookup; the application does not cache results.
- Domain names live in the URL and may appear in browser history and hosting
  request logs. This is a small public tool without application-level rate
  limiting; use hosting-level protection if exposing it to heavy traffic.

## Deploy to Vercel

The existing `hello-vercel` project connects to `st3fan/hello-vercel`, with `main`
as the previously used production branch. **This replaces a static HTML site
with a server-rendered Next.js application.** Vercel still reports **Other** as
the project's framework. The included `vercel.json` overrides that preset with
**Next.js** for this repository's deployments, without changing shared settings.
Before publishing, check for any remaining static-site overrides:

| Setting | DNS Explorer |
| --- | --- |
| Framework Preset | **Next.js**, set by `vercel.json` instead of **Other** |
| Root Directory | Repository root |
| Install Command | Default (`npm install`, using the lockfile) |
| Build Command | Default (`next build`) or `npm run build` |
| Output Directory | Default Next.js output; remove any static-root override |
| Node.js | A supported LTS version, 22 or newer |

Do not use a static export or the Edge runtime: DNS requires a Node.js server.
Vercel supplies this without additional infrastructure or environment variables.
After committing and pushing, the existing Git integration should build the
production branch automatically. Confirm the new commit and **Ready** state in
Deployments; check Settings → Git if no build starts. This implementation does
not change Vercel's shared settings or trigger a deployment.

Previously documented project address: https://hello-vercel-two-alpha.vercel.app.
Deployment Protection may require the owner's Vercel sign-in. Public access is
a separate setting; this app does not change it.
