# Deploy Vision Church (real world)

This is the **how we put the website on the internet** guide. Local `npm run dev` is not a deploy. A deploy means: visitors can open a HTTPS URL, sign in with Clerk, and the app talks to Neon + Blob.

If you have never deployed anything: start at [§1 mental model](#1-mental-model), then follow [§4 first production](#4-first-production-go-live-checklist) as a checklist. Pictures: [diagram/deployment.md](./diagram/deployment.md). Stack background: [technologies/vercel.md](./technologies/vercel.md).

**Locked host:** Vercel. Do not deploy this Next.js app to a random VPS as the primary path.

---

## 1. Mental model

```mermaid
flowchart LR
  Laptop[Your laptop] -->|git push or vercel| Vercel[Vercel]
  Vercel --> Preview["Preview URL\nbranch-xxx.vercel.app"]
  Vercel --> Prod["Production URL\nchurch.vercel.app or custom domain"]
  Preview --> ClerkDev[Clerk development]
  Preview --> NeonDev[Neon preview / branch]
  Prod --> ClerkLive[Clerk production]
  Prod --> NeonLive[Neon production]
  Prod --> Blob[Vercel Blob]
```

Three environments exist. They are **not** the same database and **not** the same Clerk keys.

| Environment | When it runs | Typical URL | Who uses it |
|---|---|---|---|
| **Development** | `npm run dev` on your machine | `http://localhost:3000` | You |
| **Preview** | Every git push to a non-production branch, or `vercel` | `https://vision-church-website-git-….vercel.app` | Staff testing a change |
| **Production** | Push to the production branch, or `vercel --prod` | Custom domain or `….vercel.app` | The church |

**Preview is the rehearsal. Production is Sunday morning.** Never skip preview the first time.

Vercel **builds** `next build` in the cloud. It does **not** run `db:push` or `db:seed`. Schema and lookup rows are **your** job against the matching Neon database.

Rolling back **code** does not undo a bad SQL change. See [§12 rollback](#12-rollback-and-promote).

---

## 2. What must exist before a real deploy

| Piece | Why production dies without it |
|---|---|
| GitHub (or GitLab) repo | Git-connected deploys are the real-world default |
| Vercel account + project | Hosts the Next.js app |
| Neon project | `DATABASE_URL` |
| Clerk application | Login |
| Env vars on Vercel | Build and runtime secrets |
| Schema pushed + seeded on **that** Neon | Empty roles = empty nav after login |
| Clerk URLs allow the Vercel domain | Redirect loops / “blocked origin” |
| Vercel Blob (if you upload files) | `BLOB_READ_WRITE_TOKEN` |

Optional until you send mail: Resend. Optional until webhooks: `CLERK_WEBHOOK_SECRET` (first-login sync still works).

Accounts: one Vercel team for the church is better than a personal hobby project you lose when a volunteer leaves.

---

## 3. Install the Vercel CLI (all OS)

You need Node 22+ (see [.agents/phases/phase-0.md](../.agents/phases/phase-0.md)).

```bash
npm i -g vercel
vercel --version
vercel login
vercel whoami
```

If `vercel` is not on `PATH`, use `npx vercel` everywhere below.

**Windows:** close and reopen the terminal after a global install.

**Link this folder to a Vercel project** (once per machine):

```bash
cd vision-church-website
vercel link
```

That creates `.vercel/project.json` (gitignored). Commands must be run from this repo root.

If you are on the wrong team: `vercel teams switch`.

---

## 4. First production go-live checklist

Do these **in order**. Stopping in the middle is how you get “build succeeded but login loops”.

### Step A — Local proof

```bash
npm install
npm test
npm run lint -- --fix
npm run build
```

If `build` fails on your laptop, Vercel will fail the same way.

### Step B — Create / link the Vercel project

**Option 1 (recommended): Git integration**

1. Push the repo to GitHub.
2. [vercel.com/new](https://vercel.com/new) → Import the repo.
3. Framework: **Next.js** (auto-detected). Root directory: repo root (not a subfolder).
4. Do **not** add a second build command. Vercel runs `npm run build` from `package.json`.
5. Set **Production Branch** (usually `main`). This church’s rule is: do not commit directly to `main` from agents; humans merge PRs.

**Option 2: CLI only**

```bash
vercel link
vercel          # first preview
```

Git integration is still what you want long-term so every PR gets a URL.

### Step C — Marketplace / integrations

From the linked project:

```bash
vercel integration add neon
vercel integration add clerk
```

Or in the Vercel dashboard: Storage / Marketplace → Neon; Clerk integration.

Then **Storage → Blob** → create a store and connect it so `BLOB_READ_WRITE_TOKEN` appears.

Pull to confirm names exist:

```bash
vercel env ls
vercel env pull .env.local --yes
```

`vercel env pull` **overwrites** `.env.local`. Keep local-only notes in `.env.development.local` if you must.

### Step D — Environment variables (all three scopes)

Set every key from [`.env.example`](../.env.example) on Vercel for **Production**, **Preview**, and **Development** as needed.

| Variable | Production | Preview | Notes |
|---|---|---|---|
| `DATABASE_URL` | Production Neon | Prefer a **Neon branch** or a separate DB | Never point preview at production church data if you can avoid it |
| `CLERK_SECRET_KEY` | **`sk_live_…`** | **`sk_test_…`** | Mixing live/test causes mysterious auth bugs |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | **`pk_live_…`** | **`pk_test_…`** | `NEXT_PUBLIC_` is in the browser. Still not a password, but it must **match** the secret instance |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | `/sign-in` | `/sign-in` | |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | `/sign-up` | `/sign-up` | |
| `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL` | `/dashboard` | `/dashboard` | |
| `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL` | `/dashboard` | `/dashboard` | |
| `CLERK_WEBHOOK_SECRET` | Webhook signing secret for the **prod** endpoint | Separate webhook for preview **or** leave empty | Not the same as `CLERK_SECRET_KEY` |
| `BLOB_READ_WRITE_TOKEN` | Production Blob | Same store is OK for early days | |
| `RESEND_API_KEY` / `RESEND_FROM` | When email is on | Optional | Verify the sending domain in Resend |

**Do not** put `DATABASE_URL` or `CLERK_SECRET_KEY` in a `NEXT_PUBLIC_` variable.

Add via dashboard or:

```bash
printf '%s' 'your-value' | vercel env add DATABASE_URL production
```

After changing env, **redeploy**. Env is baked/read at build and runtime; an old deployment will not pick up new keys until it is rebuilt.

Clerk keys: after adding `NEXT_PUBLIC_*`, you **must** redeploy because they are inlined into the client bundle.

### Step E — Database for that environment

Point `.env.local` (or a one-off URL) at the **target** Neon, then:

```bash
npm run db:push
npm run db:seed
```

Do this **once per database** (preview branch DB and production DB are two databases).

`db:push` applies `src/db/schema.ts`. `db:seed` inserts statuses, roles, permissions, finance lookups.

The **first Clerk user** to sign in against an empty `user_roles` table becomes `super_admin`. Seed **before** that login if you want roles to exist; bootstrap still grants super_admin only when `user_roles` is empty (`src/lib/clerk-sync.ts`).

### Step F — Clerk Dashboard (this is where most first deploys fail)

Open [dashboard.clerk.com](https://dashboard.clerk.com) for the **correct instance** (Development vs Production).

**Paths** (must match the app):

- Sign-in: `/sign-in`
- Sign-up: `/sign-up`
- After sign-in: `/dashboard`
- After sign-up: `/dashboard`

**Allowed origins / redirect URLs** must include:

- `http://localhost:3000` (dev)
- `https://<your-preview>.vercel.app`
- `https://<your-production-domain>`

Add **both** `www` and apex if you use both (`https://vision.church` and `https://www.vision.church`).

For next-intl, also allow locale prefixes if Clerk redirects to them: `/en/sign-in`, `/ko/sign-in`. The app sets locale-aware URLs in `src/app/[locale]/layout.tsx`.

**Webhook** (production):

1. Clerk → Webhooks → Add endpoint  
   `https://<production-domain>/api/webhooks/clerk`
2. Events: `user.created`, `user.updated`
3. Copy the signing secret into Vercel `CLERK_WEBHOOK_SECRET` (Production)
4. Redeploy

`src/proxy.ts` does **not** require a user session on `/api`, so Clerk’s servers can POST. The route verifies **Svix** signatures.

### Step G — Deploy preview, then production

**Preview (always first):**

```bash
vercel
```

Or: open a PR → Vercel comments a Preview URL.

Walk [§9 smoke test](#9-smoke-test-after-every-deploy).

**Production:**

```bash
vercel --prod
```

Or: merge to the production branch (Git integration).

Prefer **promoting a tested preview** over a blind `--prod` from a dirty laptop:

```bash
vercel promote <preview-deployment-url>
```

`promote` re-points production to that **already built** artifact. No rebuild. Use it when pastors have clicked the preview.

### Step H — Custom domain (church URL)

1. Vercel project → **Domains** → add `www.yourchurch.org` (or apex).
2. At your DNS host (where you bought the domain), add the records Vercel shows (usually `A` / `CNAME`).
3. Wait for HTTPS (Vercel issues the certificate).
4. Add the same domain to **Clerk** allowed origins and webhook URL.
5. Optional: redirect apex → `www` or the reverse — pick one canonical URL so sessions do not bounce between hosts.

Do not mix `http://` production. Clerk cookies and PWA install want **HTTPS**.

---

## 5. Two ways to deploy day-to-day

### A. Git (real-world default)

```mermaid
flowchart LR
  Feature[feature/fix-calendar] -->|PR| Preview[Preview URL]
  Preview -->|pastor clicks OK| Merge[Merge to main]
  Merge --> Prod[Production]
```

1. Branch `feature/…` or `bugfix/…`
2. Push → Preview URL
3. Smoke test
4. Merge PR → Production deploy

Never force-push `main`. Never skip preview for finance or RBAC changes.

### B. CLI from the laptop

```bash
vercel              # preview of the current folder
vercel --prod       # production (use only when you mean it)
vercel ls           # recent deployments
vercel inspect <url>
vercel logs <url>
vercel logs <url> --follow
```

CLI deploys the **files on disk**, including uncommitted changes. Git deploys the **commit**. For church production, prefer Git so you know *which commit* is live.

---

## 6. What Vercel actually builds

```mermaid
flowchart LR
  Clone[Clone commit] --> Ci[npm ci]
  Ci --> Build[npm run build]
  Build --> Tsc[TypeScript]
  Build --> Out[.next output]
  Out --> Fn[Fluid Compute functions]
  Out --> Static[Static assets CDN]
```

- **Server Components, Server Actions, `/api/webhooks/clerk`** become Functions (Node / Fluid Compute — not legacy Edge).
- **Client JS/CSS** go to the CDN.
- **Timeout** is long enough for modest Excel/Blob; huge files should not go through a Server Action forever.

There is no `vercel.json` in this repo today. Next.js defaults are enough. Do not add a `output: export` static export — this app **needs** a server (Clerk, Drizzle, Blob).

---

## 7. Database in production (do not improvise)

| Action | Command | When |
|---|---|---|
| Apply schema | `DATABASE_URL=<prod> npm run db:push` | First go-live; after approved `schema.ts` changes |
| Lookups | `npm run db:seed` | First go-live; when permissions/roles change |
| App deploy | Git / `vercel --prod` | Does **not** migrate the DB |

Safer long-term: Neon **branch** for preview, production branch for live data. `db:push` on production should be rare and **asked** (`AGENTS.md` / `src/db/`).

If `drizzle-kit` fails with pooler errors, use Neon’s **direct** (non-pooler) URL for push only; the app can keep the HTTP/pooled URL in `DATABASE_URL` via `getDb()`.

**Never** run seed against production as a weekly habit — understand whether seed is idempotent before repeating it.

---

## 8. Clerk production vs development (common trap)

```mermaid
flowchart TB
  subgraph test [Development instance]
    pk_test
    sk_test
    UsersTest[Fake / volunteer test accounts]
  end
  subgraph live [Production instance]
    pk_live
    sk_live
    UsersLive[Real pastors and members]
  end
```

- `pk_test` + `sk_live` on the same deploy = broken login.
- Users created in **Development** do not exist in **Production**. The first real pastor to sign in on production is a **new** `users` row. Grant roles on **production** Neon.
- Disable public sign-up in Clerk when the church is live if you want invite-only (product intent).

Webhook URL must be the **public** HTTPS origin, not `localhost`, unless you use a tunnel for debugging.

---

## 9. Smoke test (after every deploy)

Open the deployment URL (not only localhost).

| Check | Expected |
|---|---|
| `/` | Vietnamese home, language switch works (`/en`, `/ko`) |
| `/news` | Public news; no login wall |
| `/sign-in` | Clerk form (email + phone) |
| After login | `/dashboard`, not a redirect loop |
| Nav | Roles from **this** database (seeded) |
| `/people` | Staff with `people.read` see the list |
| `/finance` | Treasurer/pastor only; a member must get empty / forbidden — not the books |
| Upload (if Blob) | Document appears; public file only if visibility is public |
| PWA | HTTPS + manifest; “Add to Home Screen” on a phone |
| Webhook (prod) | Clerk dashboard delivery **succeeded** |

If login loops: Clerk paths, allowed origins, and `localhost` vs `127.0.0.1` style mismatches (on Vercel: `www` vs apex). See [troubleshooting.md](./troubleshooting.md).

---

## 10. Custom domain, DNS, email, PWA

**DNS:** follow Vercel’s records exactly. TTL can take minutes to hours.

**Email (Resend):** verify the church domain (SPF/DKIM) before production sends. `RESEND_FROM` must be a domain you own, not a random `@gmail.com`.

**PWA:** `src/app/manifest.ts` needs HTTPS. After the domain is live, install on a staff phone and confirm `start_url` / language.

**SEO / sharing:** `metadata` in the locale layout; add the real domain in Clerk and any future `NEXT_PUBLIC_SITE_URL` if you introduce one.

---

## 11. Logs and “it works locally”

```bash
vercel ls
vercel logs <deployment-url>
vercel logs <deployment-url> --follow
```

Dashboard: Project → Deployments → click deploy → **Logs** / **Functions**.

Typical production-only bugs:

| Symptom | Likely cause |
|---|---|
| Build OK, runtime `DATABASE_URL is not set` | Env not on Production scope; forgot redeploy |
| Clerk missing publishable key | `NEXT_PUBLIC_` not set on that environment |
| Empty dashboard after login | Seed not run on **prod** Neon; no `user_roles` |
| Webhook 400 Invalid signature | Wrong secret; or JSON parsed before verify |
| Upload fails | Blob token missing on Production |
| Preview sees real member data | Preview `DATABASE_URL` is production — **fix this** |

---

## 12. Rollback and promote

```bash
vercel rollback                          # previous production
vercel rollback <deployment-url-or-id>   # specific
vercel promote <preview-url>             # make this preview live
```

**Code rollback ≠ database rollback.** If you pushed a breaking schema, restore Neon (branch / backup / point-in-time if the plan allows) **and** roll back the app, or the old code will query missing columns.

Do not “fix production” with `db:push` from a laptop at 11pm without a backup mindset. Prefer: Neon branch → test `db:push` → merge.

---

## 13. GitHub Actions (optional)

Git-connected Vercel **already** deploys. Extra CI is useful to **fail tests before** production.

Minimum idea: on pull request, run `npm test` and `npm run build`. Let Vercel still host Preview.

If you later deploy from Actions yourself, you need secrets (never commit them):

- `VERCEL_TOKEN`
- `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID` from `.vercel/project.json`

Use `--yes` in CI. Prefer `vercel pull` → `vercel build --prod` → `vercel deploy --prebuilt --prod` so tests can run between build and deploy.

You do **not** need this to go live the first time.

---

## 14. Who is allowed to deploy (church ops)

| Action | Who |
|---|---|
| Preview from a PR | Developers |
| Production merge / `vercel --prod` | Named owner (pastor + tech volunteer), not every intern |
| `db:push` on production | Same, after backup / ask |
| Clerk live keys | Password manager, not a Slack message |
| Domain DNS | Whoever owns the domain registrar |

When a volunteer leaves: remove them from Vercel team, Clerk, GitHub, Neon. Rotate `CLERK_SECRET_KEY` / Blob token if they had dashboard access.

---

## 15. Command cheat sheet

```bash
# Identity
vercel login
vercel whoami
vercel link

# Env
vercel env ls
vercel env pull .env.local --yes

# Database (against the URL in .env.local)
npm run db:push
npm run db:seed

# Deploy
vercel                 # preview
vercel --prod          # production
vercel promote <url>
vercel rollback

# Observe
vercel ls
vercel inspect <url>
vercel logs <url>
```

Local still:

```bash
npm run dev
```

---

## 16. Official docs

- [Vercel deployments](https://vercel.com/docs/deployments)
- [Vercel CLI](https://vercel.com/docs/cli)
- [Environment variables](https://vercel.com/docs/environment-variables)
- [Custom domains](https://vercel.com/docs/domains)
- [Clerk + Next.js](https://clerk.com/docs/nextjs)
- [Neon](https://neon.tech/docs)

Related in this repo: [troubleshooting.md](./troubleshooting.md), [technologies/clerk.md](./technologies/clerk.md), [technologies/neon-postgres.md](./technologies/neon-postgres.md), [technologies/vercel-blob.md](./technologies/vercel-blob.md), [diagram/deployment.md](./diagram/deployment.md).
