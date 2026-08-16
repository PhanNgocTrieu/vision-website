# Next.js (App Router)

## What is it?

**Next.js** is the framework that turns the `src/app` folder into a website: URLs, HTML, Server Actions, API routes, and production bundling.

**App Router** (this project) uses folders as routes. The older **Pages Router** (`pages/index.tsx`) is locked out.

You are on **Next.js 16** (`package.json`). Features to know:

- **Server Components** by default
- **Server Actions** for mutations
- **`src/proxy.ts`** for request interception (Clerk + next-intl). This is the Next.js 16 successor to `middleware.ts` in this repo.

On Vercel, Next.js runs on **Fluid Compute** (Node), not legacy Edge Functions.

## Why this project uses it

| Need | Next.js provides |
|---|---|
| Public site + ChMS in one deploy | One `src/app` tree |
| Forms that write to Postgres | Server Actions, no separate Express API |
| Vietnamese URLs | `[locale]` + next-intl plugin |
| Auth gate | `proxy.ts` + Clerk |
| Files | Route handlers + Blob |
| PWA | `src/app/manifest.ts` |

**Not used:** WordPress, Remix, Pages Router.

## How to install

Already scaffolded. To recreate the idea (do not run this on the existing repo):

```bash
npx create-next-app@latest . --ts --tailwind --eslint --app --src-dir
```

Day to day:

```bash
npm run dev      # http://localhost:3000
npm run build    # type-check + compile
npm run start    # serve the build
```

`next.config.ts` wraps the app with next-intl:

```ts
const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");
export default withNextIntl(nextConfig);
```

## How to use — basic (routing)

| File | URL |
|---|---|
| `src/app/[locale]/(public)/page.tsx` | `/` (vi) or `/en` |
| `src/app/[locale]/(app)/people/page.tsx` | `/people` |
| `src/app/[locale]/(app)/people/[id]/page.tsx` | `/people/abc-uuid` |
| `src/app/[locale]/sign-in/[[...sign-in]]/page.tsx` | `/sign-in` and Clerk nested paths |
| `src/app/api/webhooks/clerk/route.ts` | `POST /api/webhooks/clerk` |

Special names:

| Name | Role |
|---|---|
| `page.tsx` | The UI for that URL |
| `layout.tsx` | Shared chrome (nav, fonts) |
| `loading.tsx` | Shown while the page suspends |
| `not-found.tsx` | 404 |
| `route.ts` | HTTP handler (`GET`/`POST`) |
| `(app)` | Route group — **not** in the URL |
| `[locale]` | Dynamic segment |
| `[[...sign-in]]` | Optional catch-all for Clerk |

```mermaid
flowchart TB
  subgraph url ["/vi/people/new"]
    L["[locale] = vi"]
    G["(app) ignored in URL"]
    P["people"]
    N["new/page.tsx"]
  end
  L --> G --> P --> N
```

## How to use — this repo (intermediate)

### Layouts nest

1. `src/app/layout.tsx` — injects `globals.css`, passes `children` through.
2. `src/app/[locale]/layout.tsx` — fonts, `ClerkProvider`, `NextIntlClientProvider`, toaster.
3. `src/app/[locale]/(app)/layout.tsx` — sidebar, permission-aware nav.
4. `src/app/[locale]/(public)/layout.tsx` — public header.

### Server Actions

`src/server/people/actions.ts` starts with `"use server"`. The browser can call `createPerson(values)` as if it were a local async function. Next.js POSTs it. Secrets stay on the server.

After a write:

```ts
revalidatePath("/people");
revalidatePath("/dashboard");
```

That tells Next.js to refresh cached server output for those routes.

### Proxy (auth + i18n)

`src/proxy.ts`:

1. Skip special handling for `/api` (webhooks have their own auth).
2. If the path is a ChMS route, `auth.protect()` — redirect to sign-in if needed.
3. Otherwise run next-intl middleware so `/` vs `/en` works.

`matcher` skips static files (`_next`, images, fonts).

### Metadata and PWA

`generateStaticParams` in the locale layout prebuilds `vi` / `en` / `ko`. `src/app/manifest.ts` is the installable web app manifest.

## How to use — advanced / real world

### Caching (later / already partial)

Next.js 16 supports Cache Components / PPR (`use cache`, `cacheLife`). This ChMS is mostly **dynamic** (per-user permissions). Do not cache a people list as public HTML.

`getDb()` uses Neon `fetchOptions: { cache: "no-store" }` so Next does not cache SQL HTTP fetches as static.

### Streaming

`(app)/loading.tsx` is a fallback while the dashboard queries Neon.

### Parallel routes / intercepting routes

Not used yet. Do not add them for “looks cool”.

### Image / font optimization

Google fonts load in the locale layout (`Be_Vietnam_Pro`, `Noto_Sans_KR`). Prefer `next/image` for photos when you add member photos.

### Environment

Only `NEXT_PUBLIC_*` is inlined into the browser bundle. Server Actions can read `DATABASE_URL`.

## Example in this project

Creating a person:

1. Server page `people/new/page.tsx` renders a client form.
2. Form calls `createPerson` (Server Action).
3. Action: Zod → `requirePermission("people.write")` → `getDb().insert(people)`.
4. `revalidatePath("/people")`.
5. Redirect or return `{ id }`.

There is **no** `POST /api/people`. That is intentional.

## How to fix it

| Problem | Fix |
|---|---|
| 404 on a page you added | File must be named `page.tsx`; restart dev |
| Middleware not running | In this repo it is `src/proxy.ts` + `export const proxy` |
| `params` is a Promise | `await params` |
| Infinite redirect | Clerk URLs vs `auth.protect` — see [clerk.md](./clerk.md) |
| Stale list after save | Missing `revalidatePath` |
| Build fails on `use client` importing server module | Split the file |

Official skill notes: Next.js App Router, Server Actions, layouts — keep business logic out of `page.tsx` when it grows; call `src/server`.
