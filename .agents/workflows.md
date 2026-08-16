# Workflows

Implementation order, technology choices, and the phase completion tracker live in [implementation.md](./implementation.md).

Data model and SQL live in [database.md](./database.md).

Skill routing and session load order live in [SKILLS.md](./SKILLS.md).

## Current phase

**Phase 5 — Growth, reports, PWA** (code complete)

Phases 2–4 are implemented. Phase 0 Clerk Marketplace keys and a Vercel preview are still needed on a new machine for the live login path.

Install / OS steps: [phases/phase-0.md](./phases/phase-0.md) through [phases/phase-5.md](./phases/phase-5.md).

Next actions:

1. `npm run db:push && npm run db:seed` (after `.env.local` has `DATABASE_URL`)
2. Add Vercel Blob (`BLOB_READ_WRITE_TOKEN`) for document uploads
3. Preview deploy and walk the Phase 2–5 verify checklists
4. Do **not** start Phase 6 (native) until this web app is used in church life
