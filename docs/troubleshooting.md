# Troubleshooting

Use this when something does not start, does not log in, or does not save. For “what is this library?”, see [technologies/](./technologies/README.md).

---

## 0. Quick checklist (do this first)

1. Are you in the project folder? `pwd` should end with `vision-church-website`.
2. Did you run `npm install`?
3. Does `.env.local` exist? (`ls -a` / `dir`)
4. Does `.env.local` have a non-empty `DATABASE_URL` and Clerk keys?
5. Is Node recent? `node -v` should be **20+** (22 LTS is ideal).
6. Stop and restart `npm run dev` after any env change.

```mermaid
flowchart TD
  A[Problem] --> B{Dev server start?}
  B -->|No| C[Node / npm install / port 3000]
  B -->|Yes| D{Can you open / ?}
  D -->|No| E[proxy.ts / next-intl locale]
  D -->|Yes| F{Can you sign in?}
  F -->|No| G[Clerk keys / dashboard URLs]
  F -->|Yes| H{Dashboard empty / error?}
  H --> I[DATABASE_URL / db:push / db:seed]
  I --> J{Upload / Excel fail?}
  J --> K[BLOB_READ_WRITE_TOKEN]
```

---

## 1. `npm run dev` fails

### `command not found: npm`

Node is not installed or not on PATH.

- macOS: `brew install node@22`
- Windows: install [Node.js LTS](https://nodejs.org/) and reopen the terminal
- Linux: use `nvm` (`nvm install 22 && nvm use 22`)

### `Cannot find module` / missing packages

```bash
rm -rf node_modules
npm install
```

On Windows, close the dev server first; files can be locked.

### Port 3000 already in use

```bash
# macOS / Linux
lsof -i :3000
kill <PID>

# or start on another port
npx next dev -p 3001
```

### `EPERM` / permission errors

Do not run `sudo npm`. Fix folder ownership instead. If you used sudo before, the `node_modules` folder may be owned by root.

---

## 2. Environment / secrets

### `DATABASE_URL is not set`

`getDb()` throws this on purpose.

1. `cp .env.example .env.local`
2. Fill values from Vercel / Neon / Clerk dashboards, **or**
3. `vercel env pull .env.local --yes` after `vercel link`

Restart `npm run dev`. Next.js only reads env at startup.

### I edited `.env.local` but nothing changed

Restart the dev server. Do not commit `.env.local`.

### `NEXT_PUBLIC_*` vs secret keys

| Prefix | Visible in browser? | Examples |
|---|---|---|
| `NEXT_PUBLIC_` | Yes | Clerk publishable key |
| no prefix | No (server only) | `DATABASE_URL`, `CLERK_SECRET_KEY`, Blob token |

If you put `DATABASE_URL` in a client component (`"use client"`), you have a security bug. Keep DB access in `src/server/` and `src/lib/db.ts`.

---

## 3. Database

### Connection timeout / `fetch failed` / `UND_ERR`

Neon HTTP can drop idle connections. This repo retries in `withDbRetry` (`src/lib/db.ts`). If it still fails:

- Neon project is **paused** (free tier). Open the Neon console and resume.
- `DATABASE_URL` has `channel_binding` — `toNeonHttpUrl` strips it; if you bypass `getDb()`, you can still break.
- Wi-Fi / VPN blocking Neon.

### `db:push` does nothing / authentication failed

```bash
npm run db:push
```

Uses `dotenv -e .env.local`. If the URL is a **pooled** `pgbouncer` URL, drizzle-kit sometimes prefers the **direct** (non-pooler) URL. In Neon, copy the connection string labeled for migrations / drizzle.

### Empty dashboard, no roles, cannot see `/people`

You probably skipped seed:

```bash
npm run db:push
npm run db:seed
```

Then sign in once. The **first** user gets `super_admin` only if `user_roles` is empty (`grantBootstrapSuperAdmin` in `src/lib/clerk-sync.ts`). If you seeded roles but already have other users with no roles, grant `super_admin` in Neon SQL.

### Schema does not match the UI

The UI expects tables from `src/db/schema.ts`. If you only pulled code and never `db:push`, queries fail. Push, then seed.

---

## 4. Clerk / login

### Sign-in page is blank or “Clerk: missing publishable key”

`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` is empty or the dev server was started before you added it.

### Redirect loop between `/sign-in` and `/dashboard`

Check:

- `NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in`
- Fallback redirect URLs in `.env.local` and in [`src/app/[locale]/layout.tsx`](../src/app/[locale]/layout.tsx)
- Clerk Dashboard → Paths match these routes
- `src/proxy.ts` protects `/dashboard` — that is intended. You must have a session.

### Webhook `401` / `Invalid signature`

`/api/webhooks/clerk` verifies Svix headers with `CLERK_WEBHOOK_SECRET`.

- Secret must be the **webhook** signing secret, not the API secret key.
- Localhost cannot receive Clerk webhooks unless you use a tunnel (ngrok / Clerk’s local forwarding). First-login sync in `syncCurrentClerkUser` still works **without** the webhook.

### “You are not allowed” / empty nav

You are logged in but have **no permission grants**. Seed the DB, then assign a role in `user_roles`. UI hiding and Server Action checks both use `src/server/rbac.ts`.

---

## 5. i18n / URLs

### 404 on `/en` or `/ko`

`src/i18n/routing.ts` lists `vi`, `en`, `ko`. `generateStaticParams` in the locale layout emits those locales. Restart dev after changing routing.

### Buttons still show English keys like `people.save`

The key is missing from `src/i18n/messages/vi.json` (or the locale you are on). Add the same key to **all three** JSON files.

### Locale switcher goes to the wrong path

Use `Link` from `src/i18n/navigation.ts`, not `next/link`, for in-app routes. That helper keeps `/en` or `/ko` prefixes.

---

## 6. Forms / Server Actions

### Submit does nothing / `INVALID`

Zod failed. `createPerson` throws `ActionError("INVALID", 400)` when `personFormSchema.safeParse` fails. Check required fields: `givenName`, `familyName`, locale, classification.

### `FORBIDDEN`

`requirePermission` ran and your grants do not include that code (or not for that org unit). This is correct behavior. Fix roles in the database, do not bypass the check.

### `UNAUTHENTICATED`

No Clerk session. Sign in again. Session cookies do not work if you mix `localhost` and `127.0.0.1`.

---

## 7. Files / Excel / Blob

### Upload fails

`BLOB_READ_WRITE_TOKEN` missing. Add Vercel Blob to the project, pull env, restart.

Public files use `access: "public"`; members/leaders files use `"private"` in `uploadBlobFile`.

### Excel download empty or error

Finance export needs `finance.read` and rows from `listTransactions`. Soft-deleted transactions (`deleted_at`) are skipped by `sumByDirection`.

---

## 8. Build / TypeScript / lint

### `npm run build` TypeScript errors

Do **not** add `// @ts-ignore`. Fix the type. `strict: true` is on in `tsconfig.json`.

Common cause: `params` in App Router is a `Promise` — this project already awaits `const { locale } = await params`.

### ESLint noise

```bash
npm run lint -- --fix
```

Config is `eslint.config.mjs` (flat config) with `eslint-config-next`.

### Tests fail locally but you did not change logic

```bash
npm test
```

Vitest alias `@` → `src/` is in `vitest.config.ts`. If a new test cannot resolve `@/`, the alias is missing.

---

## 9. “It works on my machine” / deploy

Full go-live steps: **[deploy.md](./deploy.md)** (preview vs production, Clerk URLs, DNS, rollback).

Preview deploy needs:

- Vercel project linked
- Env vars in Vercel (Production **and** Preview)
- Neon reachable from Vercel’s region
- Clerk production/preview instance URLs include the Vercel domain

Install CLI: `npm i -g vercel`, then `vercel login`, `vercel link`, `vercel env pull`.

---

## 10. Where to read next

| Symptom | Doc |
|---|---|
| Do not understand Next.js files | [technologies/nextjs.md](./technologies/nextjs.md) |
| DB connection | [technologies/neon-postgres.md](./technologies/neon-postgres.md), [technologies/drizzle.md](./technologies/drizzle.md) |
| Login | [technologies/clerk.md](./technologies/clerk.md) |
| Who talks to whom | [diagram/sequence.md](./diagram/sequence.md) |
| How to deploy for real | [deploy.md](./deploy.md) |
