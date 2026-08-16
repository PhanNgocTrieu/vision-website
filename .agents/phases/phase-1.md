# Phase 1 — People, journey, organization (setup & install)

**Status:** schema, seed, UI, and RBAC are in the repo. Live login still needs Clerk keys from Phase 0.  
**Depends on:** Phase 0 (Node, npm, `.env.local`, Neon, Clerk).  
**Unlocks:** member directory, journey timeline, households, org units, intern progress.  
**Does not include:** events, rooms, tasks, finance, Blob documents.

Product plan: [implementation.md](../implementation.md) §9.  
Tables: [database.md](../database.md) Phase 1 SQL.

---

## 1. What this phase needs

Everything in [phase-0.md](./phase-0.md), plus:

| Need | Why |
|---|---|
| Working `DATABASE_URL` | People and org rows live in Neon |
| Clerk keys | Staff/member sign-in; `users.auth_user_id` sync |
| Phase 1 tables + seed | Statuses, roles, permissions |
| (Optional) Clerk webhook | `user.created` / `user.updated` → `/api/webhooks/clerk` |

No new cloud products. Do not add Mongo, Prisma, or a second database.

---

## 2. Platform install

Same as Phase 0. If Git/Node/npm are missing, follow **§2 in [phase-0.md](./phase-0.md)** for macOS, Windows, and Linux, then:

```bash
cd vision-church-website
npm install
```

---

## 3. Packages introduced in Phase 1

These are already listed in root `package.json`. A normal `npm install` is enough.

| Package | Role |
|---|---|
| `react-hook-form` | Person and org create/edit forms |
| `@hookform/resolvers` | Connect RHF to Zod |
| `zod` | Shared validation (UI + Server Actions) |
| `svix` | Verify Clerk webhook signatures |
| `drizzle-kit` | `db:push` / `db:generate` (dev) |
| `dotenv-cli` | Load `.env.local` for Drizzle scripts |
| `tsx` | Run `src/db/seed.ts` |
| `vitest` | Unit tests (`tests/server/rbac.test.ts`) |

If you must add them on a machine that only had Phase 0 packages:

```bash
npm install react-hook-form @hookform/resolvers zod svix
npm install -D drizzle-kit dotenv-cli tsx vitest
```

**Ask first** before adding any *other* npm dependency (`AGENTS.md`).

shadcn components used by this phase (already copied into `src/components/ui/`):

```bash
npx shadcn@latest add form table tabs dialog alert-dialog sheet badge progress -y
```

Skip this if those files already exist.

---

## 4. Database (once per environment)

Requires `.env.local` with `DATABASE_URL` (see Phase 0).

**macOS / Linux**

```bash
npm run db:push
npm run db:seed
```

**Windows PowerShell** — same commands. If `dotenv` cannot read `.env.local`, run from the repo root (not a subdirectory) and confirm the file is named `.env.local`, not `.env.local.txt`.

What seed writes (idempotent upserts by `code`):

- `member_statuses` — visitor, seeker, new_believer, member, inactive, transferred, deceased
- `roles` — super_admin, pastor, treasurer, dept_leader, member, viewer
- `permissions` — `people.read`, `people.write`, `org.read`, `org.write`
- `role_permissions` — pastors/admins get all four; members/viewers get `people.read`

The first Clerk user to sign in is granted `super_admin` if **no** `user_roles` rows exist yet.

---

## 5. Clerk webhook (optional but recommended)

1. Clerk Dashboard → Webhooks → endpoint  
   `https://<your-domain>/api/webhooks/clerk`
2. Subscribe to `user.created` and `user.updated`
3. Put the signing secret in Vercel + `.env.local` as `CLERK_WEBHOOK_SECRET`
4. `vercel env pull .env.local --yes`

Without the webhook, `syncCurrentClerkUser()` still upserts `users` on first request to a protected page.

---

## 6. Run and verify

```bash
npm run dev
```

Sign in, then:

| Check | Expected |
|---|---|
| `/dashboard` | Counts for members, seekers, active interns (0 until data exists) |
| `/people` | List + search name/phone; filters |
| `/people/new` | Create a seeker **without** a login |
| Person tabs | Profile, Family, Journey (timeline), Memberships |
| Status change | New row in `member_status_history` |
| Soft delete | Person hidden; `deleted_at` set |
| `/org` | Create department/ministry/group; roster; intern progress bar |
| Member login | Own profile only unless they have `people.write` |

```bash
npm test
npm run lint -- --fix
npm run build
```

RBAC tests live in `tests/server/rbac.test.ts` (permission scope, own-record read, live membership counts).

---

## 7. Routes added in this phase

| Route | Who |
|---|---|
| `/people` | staff with `people.read` (or own row) |
| `/people/new` | `people.write` |
| `/people/[id]` | staff; self if member |
| `/people/[id]/edit` | `people.write` (scoped for dept leaders) |
| `/org` | `org.read` |
| `/org/new` | `org.write` |
| `/org/[id]` | `org.read` (scoped for that unit’s leader) |

---

## 8. Troubleshooting

| Symptom | What to try |
|---|---|
| `DATABASE_URL is not set` | `vercel env pull .env.local --yes` or copy from Neon console into `.env.local` |
| `db:push` ignores env | Scripts use `dotenv -e .env.local`. File must sit at the repo root |
| Unique email/phone errors on sync | Empty strings must be stored as `NULL` (already handled in `clerk-sync`) |
| Cannot see `/people` | Sign in; first user should be `super_admin`. Check `users` + `user_roles` in Neon |
| Windows script policy | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` if npm scripts are blocked |
