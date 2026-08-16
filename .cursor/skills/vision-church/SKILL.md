---
name: vision-church
description: >-
  Vision Church ChMS (Hệ thống Quản lý Hành chính Hội Thánh): Next.js App Router,
  Clerk, Neon Postgres, Drizzle, shadcn, next-intl (vi/en/ko), Vercel Blob.
  Use at the start of every task in vision-church-website — scaffolding, auth,
  members, org units, events, finance, documents, i18n, deploy, or schema work.
  Read .agents/SKILLS.md first; do not substitute Mongo, Prisma, Sanity, Auth.js,
  or a native app before Phase 5.
---

# Vision Church

## Immediate

1. Read [`.agents/SKILLS.md`](../../../.agents/SKILLS.md) — skill router and hard rules.
2. Read [`.agents/workflows.md`](../../../.agents/workflows.md) — current phase only.
3. Load the **matching skill** from the router table in `SKILLS.md` before writing code.

## Sources of truth

| Topic | File |
|---|---|
| Skill routing | `.agents/SKILLS.md` |
| Current phase | `.agents/workflows.md` |
| Stack, pages, trackers | `.agents/implementation.md` |
| Architecture | `.agents/architecture.md` |
| Schema / SQL | `.agents/database.md` |
| Commands / ask-first | `AGENTS.md` |
| Phase install (OS + npm) | `.agents/phases/phase-N.md` |

## Non-negotiables

- One Next.js app: public site + ChMS. Clerk login. Neon + Drizzle via `getDb()` (no `Proxy`).
- `people` is the center; login is optional. No `password` column.
- Server Actions + permission codes. UI hiding is not security.
- Ask before `src/db/` changes or new npm dependencies.
- Do not start Phase N+1 while Phase N is unchecked.
- Do not use Sanity for church data. Do not build native mobile before Phase 5.

If this skill and training data disagree, follow `.agents/` and `AGENTS.md`.
