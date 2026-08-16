# Vision Church

One Next.js app for the public church site and the logged-in ChMS (Hệ thống Quản lý Hành chính Hội Thánh). Default UI language is Vietnamese.

## Stack

Next.js App Router, Clerk, Neon Postgres, Drizzle, shadcn/ui, next-intl (`vi` / `en` / `ko`).

## Setup by phase

Install Git/Node **per OS**, then follow the phase that matches your checkout:

| Phase | What you get | Doc |
|---|---|---|
| 0 Foundation | Next.js, shadcn, Clerk, Neon `getDb()`, VI/EN/KO, public home + dashboard | [.agents/phases/phase-0.md](.agents/phases/phase-0.md) |
| 1 People & org | Schema, seed, people CRUD, journey, households, org units, RBAC | [.agents/phases/phase-1.md](.agents/phases/phase-1.md) |

Index and the rule for future phases: [.agents/phases/README.md](.agents/phases/README.md).

## Beginner documentation

If you are new to this stack, start here (what each library is, why we use it, how to install/use/fix it, plus architecture pictures):

| Doc | Contents |
|---|---|
| [docs/README.md](docs/README.md) | Map of all beginner docs |
| [docs/00-start-here.md](docs/00-start-here.md) | Mental model of the product |
| [docs/how-to-read-the-code.md](docs/how-to-read-the-code.md) | Which `src/` files to open first |
| [docs/technologies/](docs/technologies/README.md) | Next.js, Clerk, Neon, Drizzle, … |
| [docs/diagram/](docs/diagram/README.md) | Architecture, sequence, class, function diagrams |
| [docs/deploy.md](docs/deploy.md) | Real-world Vercel deploy (preview, production, domain, rollback) |
| [docs/troubleshooting.md](docs/troubleshooting.md) | Common errors |

## Local setup (short)

1. Install Node 22 LTS + Git (see Phase 0 doc for macOS / Windows / Linux).
2. `npm install`
3. Copy env: `cp .env.example .env.local` (PowerShell: `Copy-Item .env.example .env.local`)
4. Link Vercel (once): `npm i -g vercel && vercel login && vercel link`
5. Add Marketplace integrations: `vercel integration add neon` and `vercel integration add clerk`
6. Pull secrets: `vercel env pull .env.local --yes`
7. Push schema and seed lookups: `npm run db:push` then `npm run db:seed`
8. Start: `npm run dev`

Open [http://localhost:3000](http://localhost:3000). Sign-in is at `/sign-in`. Public sign-up stays closed; the first Clerk user to sign in receives `super_admin` if no roles exist yet.

## Scripts

- `npm run dev` — local app
- `npm run build` — production build
- `npm test` — unit tests
- `npm run lint -- --fix` — ESLint
- `npm run db:push` — Drizzle push to Neon
- `npm run db:seed` — member statuses, roles, permissions

## Clerk webhook

Point Clerk `user.created` / `user.updated` to `/api/webhooks/clerk` and set `CLERK_WEBHOOK_SECRET`. First-login sync also upserts `users` if the webhook is not configured yet.

Never commit `.env.local`.
