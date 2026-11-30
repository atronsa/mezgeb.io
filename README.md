# mezgeb.io

The website for [Mezgeb](https://github.com/atronsa/mezgeb), the open-source
double-entry ledger.

| Part | URL | Stack | Status |
|---|---|---|---|
| `apps/site` | [mezgeb.io](https://mezgeb.io) | Astro + Starlight | Landing, docs, API reference |
| `apps/app` | app.mezgeb.io | Next.js (BFF) | Not started: waits for the login and API-key ADR in the mezgeb repo |

## Where the content comes from

The mezgeb repo is the source of truth. This repo never edits docs by hand.
`scripts/sync-mezgeb.mjs` copies `docs/`, `SECURITY.md` and
`openapi/mezgeb.v1.yaml` from mezgeb at the ref in [`mezgeb.version`](mezgeb.version),
before every dev run and build. On the way, it turns relative Markdown links
into site routes, or into GitHub links for files that are not published
(crates, migrations). The synced files are git-ignored.

To publish a new release of the docs, change `mezgeb.version` to its tag in
a one-line PR.

## Develop

Requirements: Node 24, pnpm 11 (`corepack enable`).

```sh
pnpm install
pnpm dev                        # docs at the pinned ref
MEZGEB_DIR=../mezgeb pnpm dev   # docs from your local mezgeb checkout
pnpm build                      # static site in apps/site/dist, with link check
pnpm check                      # type check
```

Dependencies must be at least 14 days old (`minimumReleaseAge` in
`pnpm-workspace.yaml`), and are pinned to exact versions.

## Deploy

The Cloudflare Worker `mezgeb-io` (Workers Builds) is connected to this
repo. It builds and deploys `main` to mezgeb.io, and gives every pull
request a preview URL. It serves `apps/site/dist` as static files, as set
in [`wrangler.jsonc`](wrangler.jsonc). Its build settings:

| Setting | Value |
|---|---|
| Build command | `pnpm run build` |
| Deploy command | `pnpm exec wrangler deploy` |
| Version command (PR previews) | `pnpm exec wrangler versions upload` |
| Root directory | `/` (repo root) |
| Build variables | `NODE_VERSION=24`, `PNPM_VERSION=11.28.11`, `CI=true` |

Keep `NODE_VERSION` and `PNPM_VERSION` in step with `.nvmrc` and
`packageManager` in `package.json`.

Wrangler is a pinned dev dependency (root `package.json`), so the build
uses the copy pnpm installed from the lockfile. Earlier the commands ran
`npx wrangler@…`, which downloads Wrangler separately; a corrupted npm
cache in Workers Builds then broke every preview build with `EINTEGRITY`.
To upgrade Wrangler, change its version in `package.json` (the 14-day
release age rule applies) and run `pnpm install`.

`.github/workflows/site.yml` runs the same sync, type check and link check
on every pull request, as a required check.

## Release-notes signups

The footer form posts to `/api/subscribe`. That one path runs
[`worker/index.ts`](worker/index.ts); every other request is served straight
from `apps/site/dist`. The Worker validates the address, drops bot
submissions (hidden `company` field), allows 5 signups a minute per IP, and
stores the address in the D1 database `mezgeb-subscribers`
(schema: [`migrations/`](migrations)). It stores no IP addresses. It only
collects the list: nothing sends email yet.

One-time setup, before the first deploy that includes the Worker:

```sh
pnpm exec wrangler login
pnpm exec wrangler d1 create mezgeb-subscribers      # copy the database_id it prints
#   paste it into "database_id" in wrangler.jsonc
pnpm exec wrangler d1 migrations apply mezgeb-subscribers --remote
```

Run `d1 migrations apply ... --remote` again whenever a new file lands in
`migrations/`.

Try it locally (no Cloudflare account needed):

```sh
pnpm build
pnpm exec wrangler d1 migrations apply mezgeb-subscribers --local
pnpm exec wrangler dev                                   # http://localhost:8787
```

Read the list:

```sh
pnpm exec wrangler d1 execute mezgeb-subscribers --remote \
  --command "SELECT email, created_at FROM subscribers WHERE unsubscribed_at IS NULL"
```

`pnpm dev` (Astro alone) has no Worker, so the form shows its fallback
message there.

## License

Apache-2.0, like Mezgeb.
