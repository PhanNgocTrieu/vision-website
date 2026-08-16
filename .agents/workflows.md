# Workflows

Implementation order, technology choices, and the phase completion tracker live in [implementation.md](./implementation.md).

Data model and SQL live in [database.md](./database.md).

Skill routing and session load order live in [SKILLS.md](./SKILLS.md).

## Current phase

**Phase 0 — Foundation** (in progress — app scaffolded; Clerk Marketplace keys and Vercel preview still needed)

**Phase 1 — People, journey, org** (code complete; blocked on Clerk keys for the live login path)

Install / OS steps: [phases/phase-0.md](./phases/phase-0.md), [phases/phase-1.md](./phases/phase-1.md).

Next actions:

1. `npm i -g vercel && vercel login && vercel link`
2. `vercel integration add clerk` (Neon project `vision-church` already exists)
3. `vercel env pull .env.local --yes`
4. Preview deploy and verify language switch + sign-in + people CRUD
