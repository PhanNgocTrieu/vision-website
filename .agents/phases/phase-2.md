# Phase 2 — Events, resources, tasks (setup & install)

**Status:** schema, calendar, registration, bookings, and tasks are in the repo.  
**Depends on:** Phase 1 (people, org, RBAC, `.env.local`).  
**Unlocks:** Sunday services, room/vehicle/equipment booking, serving teams.  
**Does not include:** email/SMS reminders (Phase 4), finance, Blob documents, discipleship.

Product plan: [implementation.md](../implementation.md) §10.  
Tables: [database.md](../database.md) Phase 2 SQL.

---

## 1. What this phase is

Calendar, event registration and attendance, resource booking with overlap warning, and org-unit tasks with assignees and checklists. In-app only (no email/SMS).

| Route | Notes |
|---|---|
| `/events` | Month calendar (desktop) + agenda list (mobile) |
| `/events/new` | Create event |
| `/events/[id]` | Detail, register, attendance, book a resource |
| `/resources` | Rooms, vehicles, equipment |
| `/tasks` | Filters: all / mine / overdue |
| `/tasks/[id]` | Assignees + checklist |
| `/dashboard` | My upcoming events and my open tasks |

---

## 2. What you need

Everything in [phase-1.md](./phase-1.md), plus:

| Need | Why |
|---|---|
| Working `DATABASE_URL` | New tables: `events`, `event_registrations`, `resources`, `event_resource_bookings`, `tasks`, `task_assignees`, `task_checklist_items` |
| Clerk sign-in | Protected `(app)` routes |
| Seeded permissions | `events.read` / `events.write`, `resources.*`, `tasks.*` |

No new cloud products. Do not add a calendar npm package — the month grid is in `src/server/domain.ts`.

---

## 3. Platform install

Same as Phase 0. If Git/Node/npm are missing, follow **§2 in [phase-0.md](./phase-0.md)** for macOS, Windows, and Linux, then:

```bash
cd vision-church-website
npm install
```

**macOS / Linux / Windows:** Node **22 LTS**. This repo uses npm, not pnpm/yarn.

---

## 4. Packages introduced in Phase 2

None. Overlap checks, attendance counts, and the Monday-first month grid are unit-tested in `tests/server/domain.test.ts`.

---

## 5. One-time services

None beyond Phase 0 (Vercel, Neon, Clerk).

---

## 6. Database and commands

Requires `.env.local` with `DATABASE_URL` (see Phase 0).

**macOS / Linux**

```bash
npm install
npm run db:push
npm run db:seed
npm run dev
```

**Windows PowerShell** — same commands. Run from the repo root. If `dotenv` cannot read `.env.local`, confirm the file is not named `.env.local.txt`.

If `db:push` asks to truncate existing tables (unique-constraint prompt), **answer no**. Prefer creating the Phase 2 tables with the SQL in [database.md](../database.md) §11, then seed.

What seed adds for this phase (idempotent):

- Permissions: `events.read`, `events.write`, `resources.read`, `resources.write`, `tasks.read`, `tasks.write`
- Role map: pastors/admins get write; members can read events/tasks and register themselves; viewers can read events

---

## 7. How to verify

Open [http://localhost:3000](http://localhost:3000), sign in, then:

| Check | Expected |
|---|---|
| `/events` | Month grid on desktop; agenda list on a phone-width window |
| Create Sunday service | `/events/[id]` with register + attendance (`attended` / `no_show`) |
| `/resources` | Add a room or xe; a second overlapping booking shows a conflict warning |
| `/tasks` | Assign âm thanh work; checklist items; filters mine / overdue |
| `/dashboard` | My events and my tasks (needs a linked `people` row) |

```bash
npm test
npm run lint -- --fix
npm run build
```

---

## 8. Routes added in this phase

| Route | Who |
|---|---|
| `/events` | `events.read` |
| `/events/new` | `events.write` |
| `/events/[id]` | `events.read`; self-register if `ownPersonId` is set |
| `/resources` | `resources.read`; create needs `resources.write` |
| `/tasks` | `tasks.read` |
| `/tasks/[id]` | `tasks.read`; checklist edits need `tasks.write` |

---

## 9. Troubleshooting

| Symptom | What to try |
|---|---|
| `relation "events" does not exist` | Schema not pushed. `npm run db:push` or run Phase 2 SQL in [database.md](../database.md) |
| Cannot see `/events` in the sidebar | Sign in; run `npm run db:seed` so the role has `events.read` |
| Register button missing | Account is not linked to a `people` row |
| Booking always conflicts | Start and end must not overlap another booking for the **same** resource (back-to-back end==start is allowed) |
| `db:push` TTY / truncate prompt | Do not truncate. Create missing tables with SQL instead of `--force` |
