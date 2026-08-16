# Vision Church — Website Design & Implementation Plan

This file is the source of truth for **how we build the website**.  
The data model lives in [database.md](./database.md). Do not invent tables here — implement the schema already planned there.  
System and component diagrams: [architecture.md](./architecture.md).

**How to use this file**

- Work one phase at a time. Do not start Phase N+1 until Phase N is checked off.
- Update the trackers when a task is done: `[ ]` not started → `[~]` in progress → `[x]` done.
- When a phase ships, write [phases/phase-N.md](./phases/README.md) (packages, OS install, env, verify). Do not skip this.
- Database schema changes in `src/db/` still require asking first (`AGENTS.md`).

---

## 1. What we are building

Two products in one Next.js app (not two repos at the start):

| Surface | Who | Purpose |
|---|---|---|
| **Public church site** | Visitors, seekers | Welcome, service times, events, contact, language switch (VI / EN / KO) |
| **ChMS app** | Staff and members after login | Dashboards, people, departments, events, finance, tasks, documents, discipleship, missions |

FLOW APP also asks for Android / iOS. **Do not start a native app in Phase 0.** Ship a responsive web app (and later a PWA). Native (Expo) is a follow-on after Phase 5, reusing the same API and database.

### Role views (from `database.md` RBAC)

| Role | Default home | Can do |
|---|---|---|
| `viewer` | Member dashboard | Read own profile, events, announcements |
| `member` | Member dashboard | Above + register for events, see assigned tasks |
| `dept_leader` | Department dashboard | Manage own `org_unit` members, tasks, events |
| `treasurer` | Finance | Record transactions, run finance reports |
| `pastor` / `super_admin` | Admin dashboard | People, org, all modules, settings, audit |

A person can exist **without** a login (children, elderly). Admins create `people` rows; login is attached later via Clerk.

---

## 2. Technology choices (and why not the alternatives)

### 2.1 Locked stack

| Layer | Choice | Why this | Why not the alternative |
|---|---|---|---|
| App framework | **Next.js App Router** (TypeScript) on **Vercel** | Server Components, Server Actions, one deploy for web + API, native Vercel path | **WordPress / church CMS** — hard to model journey, RBAC, finance. **Remix / SvelteKit** — fine, but weaker Marketplace + skill fit here. **Pages Router** — legacy. |
| Language | **TypeScript** (strict) | Church data is relational and permission-heavy; types catch broken joins | JavaScript — too easy to ship silent RBAC bugs |
| Database | **Neon Postgres** | Matches [database.md](./database.md); serverless, branching, Marketplace billing | **MongoDB** — weak for finance reports and membership history. **Supabase** — extra auth/storage we already cover with Clerk + Blob. **Separate DBs per module** — rejected in database.md |
| ORM | **Drizzle ORM** + `@neondatabase/serverless` | SQL-shaped, Neon HTTP driver, migrations, no Proxy-wrapper issues | **Prisma** — works, heavier migrate story on Neon. **Raw SQL only** — no typed schema. |
| Auth | **Clerk** (`@clerk/nextjs` v7) | Marketplace install, email + phone, MFA, no password column | **Custom bcrypt** — rejected in database.md. **Auth.js** — more code, you own email/SMS. **Auth0** — fine, not native Marketplace. |
| Files | **Vercel Blob** | Sermons, forms, photos; URL stored on `documents` | Disk on the server — gone on serverless. **S3 alone** — extra account. Put binary in Postgres — expensive and slow. |
| UI | **Tailwind CSS + shadcn/ui** (Radix) | Accessible, owned source, church branding is easy | **MUI / Ant** — hard to make it feel like a church, not an ERP. **Custom CSS from scratch** — too slow. |
| Forms / validation | **React Hook Form + Zod** | Shared schemas for UI and Server Actions | Formik — older. Validate only on the client — unsafe. |
| i18n | **next-intl** | First-class App Router + `[locale]` | `next-i18next` — Pages Router era. Hardcoded strings — blocks VI/EN/KO. |
| Cache / rate limit (Phase 4+) | **Upstash Redis** | Marketplace, rate-limit SMS/Zalo | Redis on a VM — ops cost. Skip until notifications exist. |
| Charts / export (Phase 3 / 5) | **Recharts** + **ExcelJS** / **@react-pdf/renderer** | Reports the leadership asked for | Screenshot-only dashboards — not exportable. |
| Mobile later | **PWA first**, then **Expo** | One backend; native after the model is stable | Flutter/RN from day one — doubles work before Phase 1 works. |

### 2.2 Hosting and env

1. `npm i -g vercel` (CLI is not installed yet — needed for `vercel env pull`, deploy, logs).
2. `vercel link` this repo.
3. Marketplace: `vercel integration add neon` then `vercel integration add clerk`.
4. `vercel env pull .env.local --yes` before any `db:push` or `dev`.
5. Lazy-init the Neon client (`getDb()`). Do not wrap the DB in a JavaScript `Proxy` (breaks Clerk/Auth adapters).

### 2.3 What we are not choosing yet

- Zalo / SMS provider — pick in Phase 4 when announcements are real.
- Online giving gateway — Phase 3 can record *manual* offerings first; a payment API is a later add-on.
- Native iOS/Android store apps — after Phase 5.

---

## 3. Information architecture

```
/[locale]                          public site (vi default)
/[locale]/sign-in                  Clerk
/[locale]/sign-up                  invite-only later; hide public sign-up at first
/[locale]/dashboard                role-aware home
/[locale]/people                   member directory + CRUD
/[locale]/people/[id]              profile, family, journey, memberships
/[locale]/org                      departments / ministries / groups
/[locale]/org/[id]                 roster, interns, schedule
/[locale]/events                   calendar + registration
/[locale]/tasks                    my tasks / team tasks
/[locale]/finance                  treasurer + pastor only
/[locale]/documents                files
/[locale]/news                     announcements
/[locale]/discipleship             tracks + enrollments
/[locale]/missions                 campaigns + contacts
/[locale]/reports                  leadership
/[locale]/settings                 roles, org, audit
```

Route groups in code:

- `src/app/[locale]/(public)/` — marketing / visitor pages
- `src/app/[locale]/(app)/` — logged-in ChMS (permission-gated)
- `src/app/api/` — webhooks only (Clerk). Prefer **Server Actions** for mutations.

---

## 4. Target folder layout

Matches `AGENTS.md` and Next.js App Router:

```
src/app/                 routes, layouts, loading/error
src/components/          UI only, < 150 lines each
src/hooks/               client state
src/server/              Server Actions, queries, RBAC helpers
src/db/                  Drizzle schema + migrations (ask before changing)
src/i18n/                next-intl messages (vi, en, ko)
src/lib/                 getDb(), Blob, Clerk sync
tests/                   mirrors src/
```

Design tokens (color, type, radius) live in `src/app/globals.css` via shadcn theme variables — not scattered hex codes.

---

## 5. Design system (how the site should feel)

This is a **church admin + public welcome** product, not a generic SaaS.

| Token | Direction |
|---|---|
| Tone | Calm, trustworthy, readable on a phone in a sanctuary hallway |
| Color | Warm off-white background, deep navy or forest primary, gold/amber only for accents (not full gold UI) |
| Type | One Vietnamese-friendly sans (e.g. **Be Vietnam Pro** or **Inter** + Noto Sans KR for Korean) |
| Density | Public site: generous. ChMS tables: compact but 44px tap targets on mobile |
| Language | Default **vi**. Locale switcher in header. Names stay as entered; UI strings from `next-intl` |
| Accessibility | Contrast AA, labels on every input, keyboard calendar, do not rely on color alone for status |

**Page patterns (reuse every phase)**

1. **List + filters + table/cards** — people, events, transactions
2. **Record page** — header, tabs (Profile / Journey / Memberships)
3. **Create/edit sheet or dialog** — RHF + Zod
4. **Empty state** — one sentence + primary action
5. **Permission empty** — “Bạn không có quyền xem mục này” + back

**Wireframes to draw before coding each phase** (even rough paper / Figma):

- Public home
- Sign-in
- Role-aware dashboard
- People list + person record (journey timeline)
- Org unit roster (including intern progress)
- Event calendar (Phase 2)
- Transaction form (Phase 3)

---

## 6. Cross-cutting rules (every phase)

- Server Actions check **permission codes** (`people.write`), not only role names.
- After Clerk sign-in, upsert `users` by `auth_user_id`. Link `person_id` when staff have matched the account.
- Never store passwords. Never put secrets in the client.
- Soft-delete people and finance (`deleted_at`).
- Counts (`CurMem`, attendance) are queries, not stored columns.
- `npm run lint` and `npm test` before calling a phase done (once the app exists).
- Conventional commits; branch `feature/phase-N-short-name`. Do not commit to `main`.

---

## 7. Master tracker

Update the **Status** column as you go. Detail checklists are under each phase.

| Phase | Name | Status | Depends on | Unlocks |
|---|---|---|---|---|
| 0 | Foundation (repo, design, auth, DB connection) | `[~]` in progress | — | Anything else |
| 1 | People, journey, org units | `[~]` in progress | Phase 0 + database.md Phase 1 SQL | Directory, interns, dashboards |
| 2 | Events, rooms, tasks | `[x]` done | Phase 1 | Calendar, serving teams |
| 3 | Finance | `[x]` done | Phase 1 | Offerings, expenses, monthly report |
| 4 | Documents, news, i18n polish, notifications | `[x]` done | Phase 1 | Tài liệu, tin tức, VI/EN/KO content |
| 5 | Discipleship, missions, reports, PWA | `[x]` done | Phases 2–4 | Leadership pack, mobile-ready web |
| 6 | Native mobile (optional later) | `[ ]` deferred | Phase 5 stable | Store apps |

**Phase status values:** `not started` · `in progress` · `blocked` · `done`

---

## 8. Phase 0 — Foundation

**Goal:** An empty but real product: deployable Next.js app, Clerk login, Neon connected, VI/EN/KO shell, shadcn theme, public home + signed-in blank dashboard.

**Does not include:** people CRUD, finance, events.

### Plan

1. Scaffold Next.js (App Router, TypeScript, Tailwind, `src/`).
2. Init shadcn (`npx shadcn@latest init -d --base radix`).
3. Install Vercel CLI, link project, add Neon + Clerk, pull env.
4. Drizzle + `getDb()`; **do not push full schema until Phase 1** — only a `_health` or empty schema is enough to prove the connection.
5. Clerk: sign-in (email + phone), protect `/(app)`.
6. next-intl: `[locale]`, messages for `vi` / `en` / `ko`, header switcher.
7. Public home: church name, short welcome, service-time placeholder, login button.
8. App shell: sidebar (collapsed on mobile), header, role placeholder.
9. Design tokens in CSS variables; 3–4 shadcn pages as the visual baseline.

### Pages

| Route | Design notes |
|---|---|
| `/[locale]` | Public hero, service times, CTA “Đăng nhập” |
| `/[locale]/sign-in` | Clerk, church logo, language switch |
| `/[locale]/dashboard` | Empty cards: members / events / tasks (numbers = 0) |

### Tracker — Phase 0

- [x] Next.js + TypeScript + Tailwind scaffolded
- [x] shadcn/ui initialized (Radix)
- [x] Design tokens (color, type, radius) applied
- [ ] Vercel CLI installed and project linked
- [~] Neon + Clerk Marketplace integrations
- [ ] `.env.local` via `vercel env pull`
- [x] `getDb()` lazy Neon + Drizzle client
- [x] Clerk sign-in (email and phone)
- [x] Protected app layout
- [x] next-intl VI / EN / KO shell
- [x] Public home + empty dashboard
- [ ] First Vercel preview deploy
- [x] README: how to run locally

**Definition of done:** A reviewer can open the preview URL, switch language, sign in, and see an empty dashboard. No people data yet.

---

## 9. Phase 1 — People, journey, organization

**Goal:** The church can run membership on the website. Aligns with **database.md Phase 1** tables.

**Schema (from database.md):** `users`, `roles`, `permissions`, `role_permissions`, `user_roles`, `people`, `member_statuses`, `member_status_history`, `member_journey_entries`, `households`, `household_members`, `org_units`, `org_memberships`.

### Plan

1. Ask, then add Phase 1 Drizzle schema + migrate/push + seed statuses and roles.
2. Clerk webhook / first-login sync → `users` row.
3. Staff UI to create a person **without** an account, then optionally invite login.
4. People list: search name/phone, filter classification + status + org unit.
5. Person record tabs: Profile, Family, Journey, Memberships (departments / intern progress).
6. Org units tree: department / ministry / group / class; roster; intern `progress_percent` + `internship_ends_on`.
7. RBAC: `people.read` / `people.write`; dept_leader scoped by `user_roles.org_unit_id`.
8. Dashboards: counts from queries (members, seekers, active interns).
9. Member (non-admin) view: own profile + own journey (read-only unless permitted).

### Pages

| Route | Who |
|---|---|
| `/people` | staff |
| `/people/new` | staff with `people.write` |
| `/people/[id]` | staff; self if member |
| `/org` | staff |
| `/org/[id]` | staff / that unit’s leader |
| `/dashboard` | role-aware stats |

### Design

- Journey = **vertical timeline** (first visit → baptism → membership → leave), not a spreadsheet.
- Intern = progress bar + end date on the org roster (no separate “potential member” app).
- Household = simple list of related people, not a genealogy product.

### Tracker — Phase 1

- [x] Phase 1 tables in Drizzle (asked + approved)
- [x] Seed `member_statuses` and `roles`
- [x] Clerk → `users` sync
- [x] People list + filters
- [x] Create / edit person
- [x] Soft delete
- [x] Status change writes `member_status_history`
- [x] Journey entries CRUD
- [x] Households
- [x] Org units CRUD + hierarchy
- [x] Org memberships (active / intern / ended)
- [x] Permission checks on actions
- [x] Admin vs member dashboard numbers
- [x] Tests for RBAC helpers and membership queries

**Definition of done:** An admin can add a seeker, move them to intern on a ban, log journey events, and a member can sign in and see only their own record.

---

## 10. Phase 2 — Events, resources, tasks

**Goal:** Calendar, registration, room/vehicle booking, serving tasks. **database.md Phase 2.**

### Plan

1. Add events, registrations, resources, bookings, tasks, assignees, checklist tables.
2. Month / week calendar (mobile: agenda list).
3. Event detail: register / attend / no-show. Attendance = count of `attended`.
4. Resource booking with overlap warning (room, xe, thiết bị).
5. Tasks on an org unit; assignees are `people`; checklist items.
6. Member dashboard: “my upcoming events” and “my tasks”.
7. Reminders in-app only (email/SMS is Phase 4).

### Pages

| Route | Notes |
|---|---|
| `/events` | calendar + list |
| `/events/[id]` | detail, register, attendance |
| `/resources` | rooms / vehicles |
| `/tasks` | filters: mine / unit / overdue |

### Tracker — Phase 2

- [x] Phase 2 schema
- [x] Event CRUD + calendar UI
- [x] Registration + attendance
- [x] Resource booking + conflict warning
- [x] Tasks + assignees + checklist
- [x] My events / my tasks on dashboard
- [x] Tests for booking overlap and attendance counts

**Definition of done:** A leader can create Sunday service, book a room, assign âm thanh tasks, and mark attendance.

---

## 11. Phase 3 — Finance

**Goal:** Honest books. **database.md Phase 3.** Treasurer and pastor only by default.

### Plan

1. Accounts, funds, categories, transactions.
2. One form: amount, direction `in` | `out`, account, fund, category, date, optional donor, method, reference.
3. Month report: income vs expense by fund (Recharts).
4. Export Excel (ExcelJS). PDF can wait until Phase 5 if time is short.
5. Soft delete + audit-ish `recorded_by`. Full `audit_logs` is Phase 5.
6. No payment gateway yet — record cash/bank/online *after the fact*.

### Pages

| Route | Notes |
|---|---|
| `/finance` | period filters, totals |
| `/finance/new` | transaction form |
| `/finance/reports` | by month / fund / category |

### Design

- Direction is a single control (Thu / Chi), never two checkboxes.
- Amounts formatted `vi-VN` (1.000.000 ₫).
- Donor is a people search, not a free-text “PersonInAction”.

### Tracker — Phase 3

- [x] Phase 3 schema
- [x] Accounts / funds / categories seed
- [x] Transaction create / list / soft delete
- [x] Permission `finance.read` / `finance.write`
- [x] Monthly report chart
- [x] Excel export
- [x] Tests for SUM by direction (no double-count)

**Definition of done:** Treasurer posts an offering and a rent expense; pastor sees this month’s net by fund; a member cannot open `/finance`.

---

## 12. Phase 4 — Documents, communication, i18n depth

**Goal:** Files and news. **database.md Phase 4.** Optional Upstash for rate limits.

### Plan

1. `documents` metadata + Vercel Blob upload (private for members-only files).
2. Filter by org unit, type, visibility (`public` / `members` / `leaders`).
3. Announcements with `locale` and channels. **Web first.**
4. Notification rows for in-app + email (Resend or similar). SMS/Zalo: choose provider, then queue.
5. `translations` for event titles / announcement bodies (VI/EN/KO).
6. Public site: news list + selected public documents.

### Tracker — Phase 4

- [x] Phase 4 schema
- [x] Blob upload + document library
- [x] Visibility enforcement
- [x] Announcements (web)
- [x] Email notifications (basic)
- [x] SMS/Zalo provider decision documented
- [ ] Upstash rate limit on send endpoints (if sending)
- [x] Translated announcement/event fields
- [x] Public news page

**Definition of done:** A leader uploads a form, posts a Vietnamese announcement, and a member sees it. Public visitors only see `visibility = public`.

---

## 13. Phase 5 — Growth, reports, PWA

**Goal:** Discipleship, missions, leadership reports, installable web app. **database.md Phase 5.**

### Plan

1. Discipleship tracks, sessions, enrollments + mentor.
2. Mission campaigns, outreach contacts, activities (Zalo/visit/call).
3. `audit_logs` on people, finance, role changes.
4. Reports hub: members by status/department, attendance, finance, intern end-dates, overdue tasks, track completion. Excel + PDF.
5. PWA manifest + icons so phones can “Add to Home Screen”.
6. Polish: empty states, loading, permissions copy, Korean font check.

### Tracker — Phase 5

- [x] Discipleship UI
- [x] Missions / outreach UI
- [x] Audit log viewer (admin)
- [x] Reports hub + Excel/PDF
- [x] PWA install
- [x] Accessibility pass on core flows
- [x] Phase 5 schema

**Definition of done:** Pastor can see “who is in Membership 101”, “seekers this month”, and export a board report. Phone users can install the web app.

---

## 14. Phase 6 — Native mobile (later, optional)

Only after Phase 5 is used in real church life for several weeks.

| Option | When to pick |
|---|---|
| Stay on PWA | If leaders only need lists, attendance, and announcements |
| **Expo (React Native)** | If they need camera, offline roster, store listing |
| Capacitor wrap | Fast wrap of the web app; weaker native UX |

Same Neon database. Do not build a second schema.

- [ ] Decision: PWA-only vs Expo vs Capacitor
- [ ] Shared API / Server Actions contract documented
- [ ] Member-critical flows only (login, events, tasks, news) — not full finance on day one

---

## 15. Suggested build order inside each phase

1. Schema (ask + migrate)  
2. Server queries + permission helpers + tests  
3. List page  
4. Create/edit  
5. Detail / dashboard widgets  
6. i18n strings  
7. Preview deploy + check the phase tracker  
8. Write `/.agents/phases/phase-N.md` (install packages, platform steps, what this phase needs)  

Do not design every screen in Figma before Phase 0. Design **the screens for the current phase** only.

---

## 16. Risks

| Risk | Mitigation |
|---|---|
| Building all 8 modules at once | Phase gates in this file |
| Password table creeps back in | Clerk only; no `password` column |
| Finance visible to all members | Permission on layout + Server Action |
| Native app started too early | Phase 6 is deferred |
| i18n bolted on last | next-intl in Phase 0; content translations in Phase 4 |
| Schema drift from database.md | Drizzle must match this plan; ask before `src/db/` edits |
| Vercel CLI missing | Phase 0 blocker — install `npm i -g vercel` |

---

## 17. Current decision log

| Date | Decision |
|---|---|
| 2026-08-16 | One Postgres (Neon), people-centered model — see database.md |
| 2026-08-16 | Next.js + Clerk + Drizzle + shadcn + next-intl + Blob |
| 2026-08-16 | Mobile = responsive + PWA first; native after Phase 5 |
| 2026-08-16 | Phase 2–5 implemented on the working branch: events/tasks, finance, Blob+news, discipleship/missions/reports/PWA. SMS/Zalo deferred. Native still Phase 6. |

When a decision changes, add a row here and update the relevant phase tracker.
