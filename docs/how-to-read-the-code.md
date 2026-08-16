# How to read this codebase

Beginners often open random files and feel lost. Follow a **path**. Each path below is 5–10 files, in order.

After this, pick a technology from [technologies/README.md](./technologies/README.md) or a picture from [diagram/README.md](./diagram/README.md).

---

## 1. First 20 minutes — “what is this app?”

Open these files top to bottom. Do not skip.

| # | File | Why |
|---|---|---|
| 1 | [`package.json`](../package.json) | Exact libraries and scripts |
| 2 | [`README.md`](../README.md) | How to run locally |
| 3 | [`src/app/layout.tsx`](../src/app/layout.tsx) | Root layout only loads CSS |
| 4 | [`src/app/[locale]/layout.tsx`](../src/app/[locale]/layout.tsx) | Clerk + next-intl wrap every page |
| 5 | [`src/proxy.ts`](../src/proxy.ts) | Gatekeeper: login + language |
| 6 | [`src/app/[locale]/(public)/page.tsx`](../src/app/[locale]/(public)/page.tsx) | Public home |
| 7 | [`src/app/[locale]/(app)/dashboard/page.tsx`](../src/app/[locale]/(app)/dashboard/page.tsx) | Logged-in home |
| 8 | [`src/lib/db.ts`](../src/lib/db.ts) | How we talk to Neon |

`[locale]` is a **dynamic segment**. Next.js replaces it with `vi`, `en`, or `ko`.

`(public)` and `(app)` are **route groups**. Parentheses mean they do **not** appear in the URL. They only group layouts.

---

## 2. Path: “how does login work?”

```
src/proxy.ts
  → src/app/[locale]/sign-in/[[...sign-in]]/page.tsx
    → src/lib/clerk-sync.ts
      → src/app/api/webhooks/clerk/route.ts
        → src/server/session.ts
          → src/server/rbac.ts
            → src/app/[locale]/(app)/layout.tsx
```

What you should notice:

- Clerk draws the sign-in UI. We do not build a password form.
- After login, `syncCurrentClerkUser()` upserts a row in `users`.
- The webhook does the same when Clerk sends `user.created`.
- The first user on an empty `user_roles` table becomes `super_admin`.
- `(app)/layout.tsx` hides nav items with `hasPermission`, but pages still check permissions again.

---

## 3. Path: “how do we create a member?”

```
src/app/[locale]/(app)/people/new/page.tsx
  → src/components/people/create-person-form.tsx
    → src/components/people/person-form.tsx          (React Hook Form + Zod)
      → src/server/validation.ts                     (personFormSchema)
        → src/server/people/actions.ts               (createPerson)
          → src/server/session.ts                    (requirePermission)
            → src/db/schema.ts                       (people table)
              → src/lib/db.ts                        (getDb)
```

This is the **template** for every other module (events, finance, tasks). Copy this shape; do not invent a REST controller.

---

## 4. Path: “how is data stored?”

```
.agents/database.md          (rules and SQL intent)
  → src/db/schema.ts         (Drizzle tables = the real schema)
    → src/db/seed.ts         (lookup rows: roles, statuses, funds)
      → drizzle.config.ts
        → npm run db:push
```

`people` is the center. Other tables point at it with foreign keys. Counts like “how many members?” are **queries**, not stored columns.

---

## 5. Path: “how do languages work?”

```
src/i18n/routing.ts          locales: vi, en, ko
  → src/i18n/request.ts      loads messages JSON
    → src/i18n/messages/vi.json
      → src/components/locale-switcher.tsx
        → src/i18n/navigation.ts   Link / useRouter that keep the locale
```

In a Server Component: `const t = await getTranslations()`. In a client form: `const t = useTranslations()`. Never hardcode `"Save"` in JSX.

---

## 6. Path: “how do tests work?”

```
vitest.config.ts
  → tests/server/rbac.test.ts
    → tests/server/domain.test.ts
      → tests/server/db.test.ts
        → src/server/rbac.ts
          → src/server/domain.ts
            → src/lib/db.ts
```

Tests live under `tests/` and **mirror** `src/`. They import real functions. They do not need a running browser.

When you add a new helper in `src/server/`, add `tests/server/<name>.test.ts`.

---

## 7. Map of `src/server/` (the brain)

| Folder / file | Job |
|---|---|
| `session.ts` | Who is logged in? Load grants. `requirePermission`. |
| `rbac.ts` | Pure permission math (easy to unit test). |
| `validation.ts` | Zod schemas shared by forms and actions. |
| `domain.ts` | Pure helpers: money sum, overlap, VND format. |
| `audit.ts` | Write `audit_logs`. |
| `people/` | Member CRUD, journey, households. |
| `org/` | Departments / ministries. |
| `events/` | Calendar, registration, bookings. |
| `tasks/` | Tasks, assignees, checklist. |
| `finance/` | Transactions, Excel, Blob helper. |
| `documents/` | File library. |
| `news/` | Announcements. |
| `discipleship/` | Tracks and enrollments. |
| `missions/` | Campaigns and outreach. |
| `reports/` | Leadership pack + download. |

Pattern in every module:

- `queries.ts` — read
- `actions.ts` — write (`"use server"`)

---

## 8. Map of `src/app/[locale]/`

| Path | Route group | Login? |
|---|---|---|
| `(public)/page.tsx` | Public | No |
| `(public)/news/page.tsx` | Public | No |
| `sign-in`, `sign-up` | Auth | Clerk pages |
| `(app)/dashboard` | ChMS | Yes |
| `(app)/people`, `org`, `events`, `tasks` | ChMS | Yes |
| `(app)/finance` | ChMS | Yes + `finance.read` |
| `(app)/documents`, `announcements` | ChMS | Yes |
| `(app)/discipleship`, `missions` | ChMS | Yes |
| `(app)/reports`, `audit` | ChMS | Yes |
| `src/app/api/webhooks/clerk` | API | Svix signature, not a user session |

---

## 9. How to find “where is X?”

| Question | Search for |
|---|---|
| Where is this URL? | File under `src/app/[locale]/...` |
| Where is this button’s save logic? | `"use server"` in `src/server/**/actions.ts` |
| Where is this table defined? | `src/db/schema.ts` |
| Where is this English string? | `src/i18n/messages/en.json` |
| Can this role do this? | `src/server/rbac.ts` + `src/db/seed.ts` permission rows |
| How do we connect to the DB? | `src/lib/db.ts` → `getDb()` |

In Cursor: `Cmd+Shift+F` (macOS) or `Ctrl+Shift+F` (Windows) and search the **function name**, not a guess.

---

## 10. Reading rules that save you

1. **Pages fetch, components paint, server decides.** If those mix, you will get confused.
2. **Follow one request.** Do not read every file in `src/components/ui/` first. Those are generic buttons.
3. **Trust `schema.ts` over comments.** If a doc and the schema disagree, the schema is what Neon has after `db:push`.
4. **RBAC is codes, not role names.** Check `finance.write`, not `if (role === "treasurer")` in new code.
5. **When stuck, draw the sequence.** There is already one in [diagram/sequence.md](./diagram/sequence.md).
