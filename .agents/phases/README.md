# Phase setup documents

Each shipped phase must have a file here: `phase-N.md`.

Write it when the phase tracker in `implementation.md` is checked off (or when the user asks for the docs). Do not wait until the next phase.

## What every `phase-N.md` must include

1. **What this phase is** — goal, pages, what it does *not* include
2. **What you need** — accounts, env vars, Node version
3. **Install on each platform** — macOS, Windows, Linux (Git + Node + npm)
4. **Packages added in this phase** — npm packages and why; exact `npm install` lines
5. **One-time services** — Neon, Clerk, Vercel, Blob, etc.
6. **Commands to run** — `npm install`, `db:push`, `dev`, tests
7. **How to verify** — 3–6 checks a reviewer can do

## Files

| Phase | Doc |
|---|---|
| 0 Foundation | [phase-0.md](./phase-0.md) |
| 1 People, journey, org | [phase-1.md](./phase-1.md) |
| 2 Events, rooms, tasks | [phase-2.md](./phase-2.md) |
| 3 Finance | [phase-3.md](./phase-3.md) |
| 4 Documents, news, i18n | [phase-4.md](./phase-4.md) |
| 5 Discipleship, missions, PWA | [phase-5.md](./phase-5.md) |
