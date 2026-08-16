# Vision Church — Beginner Documentation

This folder is the **human-readable map** of the project. Agent plans live in [`.agents/`](../.agents/SKILLS.md). Source code lives in [`src/`](../src/). This `docs/` folder explains **what each technology is**, **why it is here**, **how to set it up**, **how it is used in this repo**, and **how to fix it when it breaks**.

If you are new: start at [00-start-here.md](./00-start-here.md), then [how-to-read-the-code.md](./how-to-read-the-code.md).

---

## What this product is

**Vision Church** is one Next.js website with two faces:

| Face | Who uses it | Example URLs |
|---|---|---|
| Public church site | Visitors, seekers | `/`, `/news` |
| ChMS (church admin app) | Members and staff after login | `/dashboard`, `/people`, `/finance` |

Default language is **Vietnamese**. English and Korean are also supported. Login is **Clerk**. Church data is **Neon Postgres**. Files are **Vercel Blob**.

A person (`people` table) can exist **without** a login (`users` table). Children and elderly members do not need an account.

---

## How to use these docs

```mermaid
flowchart TD
  A[You open this README] --> B[00-start-here.md]
  B --> C[how-to-read-the-code.md]
  C --> D{What do you need?}
  D -->|A technology: Next.js, Clerk, Drizzle...| E[technologies/]
  D -->|How pieces connect| F[diagram/]
  D -->|Put it on the internet| Dep[deploy.md]
  D -->|Something is broken| G[troubleshooting.md]
  E --> H[Then open the matching src/ file]
  F --> H
```

| If you want to… | Read |
|---|---|
| Understand the whole app in 15 minutes | [00-start-here.md](./00-start-here.md) |
| Know which file to open first | [how-to-read-the-code.md](./how-to-read-the-code.md) |
| Learn one library (install, use, debug) | [technologies/](./technologies/README.md) |
| See pictures of the system | [diagram/](./diagram/README.md) |
| Deploy preview / production / domain | [deploy.md](./deploy.md) |
| Fix a common error | [troubleshooting.md](./troubleshooting.md) |
| See the official schema / phases | [`.agents/database.md`](../.agents/database.md), [`.agents/implementation.md`](../.agents/implementation.md) |

---

## Locked stack (do not substitute)

These choices are already decided. Do not replace them unless a human asks.

| Layer | Use | Do **not** use |
|---|---|---|
| App | Next.js App Router + TypeScript on Vercel | Pages Router, WordPress, Remix |
| UI | Tailwind + shadcn/ui (Radix) | MUI, Ant Design, Chakra |
| Forms | React Hook Form + Zod | Client-only validation |
| Data | Neon Postgres + Drizzle + `getDb()` | Mongo, Prisma, `@vercel/postgres` |
| Auth | Clerk | Password column, bcrypt, Auth.js |
| Files | Vercel Blob | Files on disk, binaries in Postgres |
| i18n | next-intl (`vi` / `en` / `ko`) | Hardcoded UI strings |
| Cache / rate limit | Upstash Redis (planned) | Redis on a VM |
| Mobile | Responsive + PWA now; Expo later | Native app before the web is in real use |

---

## Folder map of this documentation

```
docs/
  README.md                    ← you are here
  00-start-here.md             mental model of the whole product
  how-to-read-the-code.md      which src/ files to open, in what order
  troubleshooting.md           errors, env, DB, auth, build
  deploy.md                    Vercel preview, production, domain, rollback
  technologies/                one markdown file per library
  diagram/                     architecture, sequence, class, function, …
```

---

## Commands you will use every day

From the repo root (`vision-church-website/`):

```bash
npm install              # first time only
npm run dev              # http://localhost:3000
npm test                 # Vitest
npm run lint -- --fix    # ESLint
npm run build            # production build
npm run db:push          # apply Drizzle schema to Neon
npm run db:seed          # roles, permissions, statuses, finance lookups
```

Never commit `.env.local`. Never force-push `main`.
