# Vision Church — Agent Skills Map

Read this file at the start of every coding session. It tells you **which docs and skills to load** so work stays on the locked stack, the current phase, and the church data model.

This is not the data model and not the build plan. Those live in the files below.

---

## 1. Read order (every session)

1. This file — skill routing and hard rules
2. [workflows.md](./workflows.md) — **current phase** and next actions
3. [implementation.md](./implementation.md) — stack, pages, phase trackers
4. [architecture.md](./architecture.md) — containers, folders, request path
5. [database.md](./database.md) — tables, SQL, what not to invent
6. [features.md](./features.md) — product notes (may be incomplete)
7. Root [AGENTS.md](../AGENTS.md) — commands, ask-first, never-do
8. [phases/](./phases/README.md) — **per-phase install docs** (packages, OS setup, env)

Do not start Phase N+1 while Phase N is unchecked. Update trackers in `implementation.md` when a phase task is done: `[ ]` → `[~]` → `[x]`.

---

## 2. Locked stack (do not substitute)

| Layer | Use | Do not use |
|---|---|---|
| App | Next.js App Router + TypeScript on Vercel | Pages Router, WordPress, Remix, a second repo |
| UI | Tailwind + shadcn/ui (Radix) | MUI, Ant, Chakra |
| Forms | React Hook Form + Zod | Client-only validation |
| Data | Neon Postgres + Drizzle + `getDb()` | Mongo, Prisma, `@vercel/postgres`, DB `Proxy` wrapper |
| Auth | Clerk (`@clerk/nextjs` v7) | Password column, bcrypt, Auth.js unless user asks |
| Files | Vercel Blob; URL on `documents` | Files on disk, binaries in Postgres |
| i18n | next-intl; default locale `vi` | Hardcoded UI strings |
| Cache / rate limit | Upstash Redis (Phase 4+) | Redis on a VM |
| Mobile | Responsive + PWA (Phase 5), Expo later | Native app before Phase 5 is in real use |

One Postgres schema. `people` is the center. Login is optional.

---

## 3. Skill router — read the matching skill before coding

Cursor / Vercel skills live under the Vercel plugin and Cursor skills dirs. **Read the skill file first**; do not rely on memory.

| When the task is… | Read this skill | Then follow |
|---|---|---|
| Anything on this repo | **This file** + `workflows.md` | Current phase only |
| Scaffold, `create-next-app`, first `dev` | `bootstrap`, `nextjs` | Phase 0 in `implementation.md` |
| Routes, Server Components, Server Actions, layouts | `nextjs` | `src/app/[locale]/(public)` and `(app)` |
| `proxy.ts` / middleware, Clerk `protect` | `auth`, `routing-middleware` | Clerk; no custom JWT |
| Sign-in, sessions, webhooks, `users.auth_user_id` | `auth` | Upsert `users`; never store passwords |
| Neon, Drizzle, Blob, Upstash, `DATABASE_URL` | `vercel-storage` | Lazy `getDb()`; Marketplace env |
| `.env`, `vercel env pull`, secrets | `env-vars` | No secrets in client or git |
| shadcn init/add, theme, forms, tables | `shadcn` | `npx shadcn@latest … -d --base radix` |
| Deploy, preview, promote, logs | `vercel-cli`, `deployments-cicd` | Install CLI if missing: `npm i -g vercel` |
| Caching, PPR, `use cache` | `next-cache-components`, `runtime-cache` | After Phase 0 app exists |
| Serverless / Fluid Compute, crons | `vercel-functions` | Default Node; not Edge Functions |
| TSX UI quality after several components | `react-best-practices` | Components &lt; 150 lines |
| Dev server “why isn’t this working” | `verification` | Full flow: browser → action → DB |
| Architecture / reports as a visual board | `canvas` | Plus mermaid in `.agents/*.md` |
| Platform facts that might be stale | `knowledge-update` | Trust that file over training data |
| New Cursor skill / rule | `create-skill` / `create-rule` | Project skills in `.cursor/skills/` |

If a skill and `implementation.md` disagree, **implementation.md + database.md win** for this repo.

---

## 4. MCP — what to use

| Server | Use for this project | Do not |
|---|---|---|
| **Neon** | Inspect schema, SQL, branches, connection string after the project exists | Invent tables that are not in `database.md` |
| **Vercel** | Project, env, deployments, logs | |
| **GitLens / GitKraken** | Status, branches, commits, PRs | Force-push; commit to `main` |
| **Sanity** | Only if the user explicitly asks for Sanity | Do not model the ChMS in Sanity. Church data is Neon. |

Authenticate an MCP server only when a call fails with auth error.

---

## 5. Task playbooks

### New feature or page

1. Confirm the **phase** in `workflows.md`. Stop if it belongs to a later phase.
2. Confirm tables in `database.md`. If a new table is needed → **ask first** (`AGENTS.md`).
3. Read `nextjs` + `shadcn` (+ `auth` if the route is under `(app)`).
4. UI in `src/components/` (no DB). Queries and Server Actions in `src/server/`. Check **permission codes**, not only role names.
5. Add `vi` / `en` / `ko` strings in `src/i18n/`.
6. Tests in `tests/` mirroring `src/`. `npm test` and `npm run lint -- --fix`.

### Schema or `src/db/` change

1. **Ask first.**
2. Read `vercel-storage` and the matching section of `database.md`.
3. Drizzle must match `database.md`. No denormalized `Depart`/`Role` strings, no `password` column, no stored `CurMem` counts.
4. Lazy `getDb()`. Never wrap the DB client in a JavaScript `Proxy`.

### Auth / login

1. Read `auth`.
2. Clerk email + phone. Sync `auth_user_id` into `users`.
3. A `people` row does not require a `users` row.

### Deploy / env

1. Read `vercel-cli` and `env-vars`.
2. `vercel link` → Marketplace Neon + Clerk → `vercel env pull .env.local --yes` before `db:push` or `dev`.

### Phase 0 (current until `workflows.md` says otherwise)

Read `bootstrap`, `nextjs`, `shadcn`, `auth`, `vercel-storage`, `vercel-cli`.  
Do **not** build people CRUD, finance, events, or a native app.

---

## 6. Hard rules (from AGENTS.md + plans)

**Always**

- `npm run build` · `npm test` · `npm run lint -- --fix`
- Components under 150 lines
- Unit tests for new functions
- Conventional commits; branches `feature/…` or `bugfix/…`

**Ask first**

- New npm dependencies
- Anything under `src/db/`

**Never**

- Force-push or commit to `main`
- `// @ts-ignore`
- Secrets or API keys in source
- Separate databases per module
- Public unauthenticated CRUD API (webhooks + Blob tokens only under `/api`)
- Finance UI without `finance.read` / `finance.write` on the Server Action
- Reopening locked stack choices unless the user asks

Until the app exists, skip `npm test` if there is no `package.json` — then scaffold Phase 0 rather than inventing a fake test runner.

---

## 7. Domain language (use these words)

| Say | Meaning |
|---|---|
| `people` | Every human (member, seeker, child, intern) |
| `users` | Login row only (`auth_user_id`) |
| `org_units` | Department, ministry, group, class, mission team |
| `org_memberships` | Including intern (`status = intern`) |
| `member_journey_entries` | Timeline from first visit to leaving |
| ChMS | Logged-in church management app |
| Public site | Visitor-facing pages |

Default UI language: **Vietnamese**. Member names stay as entered.

---

## 8. After a phase ships

1. Check off the tracker in `implementation.md`.
2. Write or update [phases/phase-N.md](./phases/README.md): packages added, what the phase needs, install steps for **macOS / Windows / Linux**, commands, and how to verify.
3. Set **Current phase** in `workflows.md` to the next phase.
4. Do not start native (Phase 6) until Phase 5 has been used in real church life.
