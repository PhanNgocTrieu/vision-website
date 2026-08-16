# Vercel (hosting and Fluid Compute)

## What is it?

**Vercel** is the cloud that **builds and hosts** this Next.js app. A git push (or `vercel` CLI) produces:

- A **Preview** URL per branch/PR
- A **Production** URL when you promote/deploy to production

Your Server Components and Server Actions run as **Vercel Functions** on **Fluid Compute**: Node.js in a region, instance **reuse** across requests, Active CPU pricing, default timeout 300s.

This is **not** “only a static host”. The database calls in `src/server/` run here.

```mermaid
flowchart LR
  Git[GitHub / laptop] --> Build[Vercel build: next build]
  Build --> CDN[Static assets]
  Build --> Fn[Functions: pages, actions, route.ts]
  Fn --> Neon
  Fn --> Clerk
  Fn --> Blob
```

## Why this project uses it

- Native path for Next.js, Marketplace Neon + Clerk + Blob
- Preview deploys for pastors to click before go-live
- No SSH boxes to patch

**Not used:** a VPS with `nginx` + `pm2` as the primary host, Netlify as the locked choice, AWS DIY.

## How to install (CLI)

CLI is often **not** in the repo; install globally:

```bash
npm i -g vercel
vercel login
cd vision-church-website
vercel link
```

Then:

```bash
vercel env pull .env.local --yes
vercel          # preview deploy
vercel --prod   # production (only when a human wants it)
```

Marketplace:

```bash
vercel integration add neon
vercel integration add clerk
```

Pull env again after integrations so `DATABASE_URL` and Clerk keys appear.

## How to use — basic

| Command | Meaning |
|---|---|
| `vercel` | Deploy current dir to Preview |
| `vercel logs` | Runtime logs |
| `vercel env ls` | Env names (not secret values) |
| `vercel domains` | Custom domain (church.org) |

Local remaining source of truth: `npm run dev`. Vercel is for shared URLs and production.

## How to use — this repo (intermediate)

### Env per environment

Set the same keys as `.env.example` in Vercel **Development**, **Preview**, and **Production** as needed. Preview Clerk apps need the `*.vercel.app` URL in Clerk allowed origins.

### `vercel.ts` vs `vercel.json`

Platform docs now recommend `vercel.ts` with `@vercel/config` for typed config. This repo currently uses Next defaults (`next.config.ts` only). Do not add a random `vercel.json` that conflicts with App Router.

### Fluid Compute implications

- Module-level `let db` in `getDb()` is **good** (reuse).
- Do not assume `/tmp` files survive.
- Do not write member files to the serverless filesystem; use Blob.

### Cron (later)

Announcements / notification drain could use `crons` in Vercel config. Not required until a queue exists.

## How to use — advanced / real world

- **Rolling Releases:** gradual production rollout when the church is live.
- **Attack Mode / WAF:** if the public site is scraped; see Vercel Firewall skill when needed.
- **OIDC / vercel env:** production can use Vercel-managed secrets; never paste secrets into client code.
- **Node version:** Vercel default Node is current LTS (24 mentioned in platform updates). Pin in dashboard if a package needs 22.
- **Do not** enable legacy Edge runtime for this app; Clerk + Drizzle + Node APIs want **Node**.

### Deploy checklist (Phase 0 still open)

1. `vercel link`
2. Integrations + `env pull`
3. `db:push` / `db:seed` against the **preview** Neon if you use a branch
4. Clerk production instance + webhook URL `https://<domain>/api/webhooks/clerk`
5. Walk sign-in → dashboard on the preview URL

## Example in this project

There is no custom `vercel.json` required for Hello World. `src/app/api/webhooks/clerk/route.ts` becomes a Function automatically. `uploadDocument` Server Action becomes a Function that can run up to the plan timeout — enough for a modest Blob upload.

## How to fix it

| Problem | Fix |
|---|---|
| Build OK locally, fail on Vercel | Env missing on Vercel; Node version; `DATABASE_URL` at **build** if something imports db at build time |
| Preview login fails | Add Vercel URL to Clerk |
| Function timeout | Huge Excel; stream or cap rows |
| “Works on my machine” | `.env.local` not in Vercel |

**Real-world go-live (preview, production, domain, Clerk URLs, rollback):** [../deploy.md](../deploy.md).

More: [../troubleshooting.md](../troubleshooting.md), [vercel-blob.md](./vercel-blob.md).
