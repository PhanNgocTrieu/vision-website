# Start here — mental model of Vision Church

Read this before opening `src/`. After this file, go to [how-to-read-the-code.md](./how-to-read-the-code.md).

---

## 1. The one-sentence version

One Next.js app on Vercel shows a **public church website** and a **logged-in church management system**. Clerk owns login. Neon owns data. Blob owns files. Permissions are checked on the **server**, not only by hiding buttons.

---

## 2. Three kinds of “user” (easy to mix up)

Beginners often think “user = person who logs in”. In this church app that is **wrong**.

```mermaid
flowchart LR
  subgraph humans [Humans in real life]
    Child[Child / elderly]
    Member[Member with phone]
    Pastor[Pastor]
  end

  subgraph tables [Postgres tables]
    People[people row]
    Users[users row]
    Roles[user_roles]
  end

  Child --> People
  Member --> People
  Member --> Users
  Pastor --> People
  Pastor --> Users
  Users --> Roles
```

| Word | Table | Meaning |
|---|---|---|
| **Person** | `people` | Every human the church knows: member, seeker, child, intern |
| **User** | `users` | A login. Stores Clerk’s `auth_user_id`. Optional. |
| **Role** | `roles` + `user_roles` | What the website allows: `pastor`, `treasurer`, `dept_leader`, … |
| **Org role** | `org_memberships.org_role` | What they do in a department: nhóm trưởng, intern — **not** the same as app role |

**Rule:** staff create a `people` row first. Login is attached later. There is **no password column**. Clerk stores credentials.

---

## 3. What happens when you open a page

Example: you visit `http://localhost:3000/people`.

```mermaid
sequenceDiagram
  actor You
  participant Browser
  participant Proxy as src/proxy.ts
  participant Clerk
  participant Page as people/page.tsx
  participant Session as getAccessContext
  participant Neon

  You->>Browser: GET /people
  Browser->>Proxy: request
  Proxy->>Clerk: is there a session?
  alt not signed in
    Clerk-->>Browser: redirect /sign-in
  else signed in
    Proxy->>Page: render Server Component
    Page->>Session: who am I + which permissions?
    Session->>Neon: users, roles, permissions
    Neon-->>Page: rows
    Page-->>Browser: HTML table of people
  end
```

Four layers always appear:

1. **`src/proxy.ts`** — Clerk session + language routing. Blocks `/people` if you are not logged in.
2. **Page in `src/app/`** — Server Component. Fetches data. Does not hold business rules.
3. **`src/server/`** — queries, Server Actions, RBAC (`people.read`, `finance.write`).
4. **`src/lib/db.ts` → Neon** — `getDb()` is the only way to talk to Postgres.

Mutations (create person, post offering) do **not** go through a public REST API. They go through **Server Actions** (`"use server"` files).

`/api` exists only for **webhooks** (Clerk) and similar machine-to-machine calls.

---

## 4. The folder layout (what each folder is allowed to do)

```
src/
  app/           routes (URLs). Layouts. Almost no business logic.
  components/    visual UI only. No database. Keep files under 150 lines.
  hooks/         client React state.
  server/        Server Actions, queries, permission checks. The real brain.
  db/            Drizzle schema + seed. Ask before changing.
  i18n/          Vietnamese / English / Korean strings.
  lib/           getDb(), Clerk sync, small helpers.
tests/           mirrors src/. Unit tests for functions.
```

If you put a `getDb()` call inside a button component, that is a bug. UI must call a Server Action or receive data from a Server Component page.

---

## 5. The write path (every create/update looks like this)

```
UI form (React Hook Form)
  → Zod schema (src/server/validation.ts)
    → Server Action (src/server/.../actions.ts)
      → Clerk session (requireAccess)
        → permission code (requirePermission("people.write"))
          → Drizzle insert/update
            → Neon Postgres
              → revalidatePath so the list page refreshes
```

Hiding a nav item is **not** security. The Server Action must reject the request even if someone posts the form by hand.

---

## 6. Languages

UI strings live in:

- `src/i18n/messages/vi.json`
- `src/i18n/messages/en.json`
- `src/i18n/messages/ko.json`

Member **names** stay as entered. Do not “translate” a person’s name.

Default locale is `vi`. URLs: `/` is Vietnamese, `/en/...` English, `/ko/...` Korean (`localePrefix: "as-needed"`).

---

## 7. Phases (so you know what is “now” vs “later”)

| Phase | What | Status in this repo |
|---|---|---|
| 0 | Next.js, Clerk, Neon connection, i18n shell | Mostly done; Vercel Marketplace keys still needed on a new machine |
| 1 | People, journey, org units, RBAC | Implemented |
| 2 | Events, rooms, tasks | Implemented |
| 3 | Finance | Implemented |
| 4 | Documents, news, Blob | Implemented; Upstash rate limit still planned |
| 5 | Discipleship, missions, reports, PWA | Code complete |
| 6 | Native Expo app | **Not started** — only after the web app is used in church life |

Planned later: Upstash Redis, Resend email polish, SMS/Zalo, payment gateway, Expo.

---

## 8. Environment variables (the secrets)

Copied from `.env.example` into `.env.local` (never committed):

| Variable | What it is |
|---|---|
| `DATABASE_URL` | Neon Postgres connection string |
| `CLERK_SECRET_KEY` | Server-only Clerk key |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Browser Clerk key (public by design) |
| `CLERK_WEBHOOK_SECRET` | Verifies Clerk → `/api/webhooks/clerk` |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob uploads |
| `RESEND_API_KEY` / `RESEND_FROM` | Email (optional until sending is enabled) |

`NEXT_PUBLIC_*` is visible in the browser. Never put `DATABASE_URL` or `CLERK_SECRET_KEY` in a client component.

---

## 9. What “good” looks like when you change code

1. Types compile (`npm run build` or the TypeScript language server).
2. `npm test` passes.
3. `npm run lint -- --fix` is clean.
4. New UI strings exist in **vi, en, and ko**.
5. New writes check a **permission code**.
6. Components stay under 150 lines.
7. You did not add an npm package or change `src/db/` without asking.

Next: [how-to-read-the-code.md](./how-to-read-the-code.md).
