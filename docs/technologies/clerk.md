# Clerk (`@clerk/nextjs`)

## What is it?

**Clerk** is a hosted **authentication** product: sign-in, sign-up, sessions, MFA, email and phone login. Our database stores only `users.auth_user_id` (Clerk’s user id). We **never** store passwords.

Clerk runs:

- A **hosted UI** (this app embeds it on `/sign-in` and `/sign-up`)
- Session **cookies** the browser sends on every request
- Optional **webhooks** when a user is created or updated

```mermaid
flowchart LR
  User --> SignIn["/sign-in Clerk UI"]
  SignIn --> ClerkCloud[Clerk cloud]
  ClerkCloud -->|session cookie| Browser
  Browser --> Proxy[proxy.ts auth.protect]
  ClerkCloud -->|webhook| Route["/api/webhooks/clerk"]
  Route --> Neon[(users.auth_user_id)]
```

## Why this project uses it

- Marketplace-friendly on Vercel
- Email **and** phone (important for church members)
- MFA without us building it
- `database.md` forbids a `password` column

**Not used:** Auth.js, Auth0, custom bcrypt, storing hashes in Postgres.

## How to install

Already in dependencies. You still need a **Clerk application** and keys.

1. Create an app at [https://dashboard.clerk.com](https://dashboard.clerk.com) (or `vercel integration add clerk`).
2. Copy keys into `.env.local`:

```
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/dashboard
NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/dashboard
CLERK_WEBHOOK_SECRET=whsec_...   # optional for local, needed for webhook
```

3. In Clerk Dashboard → **Paths**, match those URLs.
4. Enable **email** and **phone** sign-in as needed.
5. Add your Vercel domain + `http://localhost:3000` to allowed origins.

Package (already done):

```bash
npm install @clerk/nextjs
```

## How to use — basic

### Wrap the app

`ClerkProvider` is in `src/app/[locale]/layout.tsx` so every page can use Clerk.

### Protect routes

`src/proxy.ts` uses `clerkMiddleware` + `createRouteMatcher`. Any `/people`, `/finance`, … (with or without locale prefix) calls `auth.protect()`.

Public: `/`, `/news`, `/sign-in`.

### Sign-in page

```tsx
// src/app/[locale]/sign-in/[[...sign-in]]/page.tsx
import { SignIn } from "@clerk/nextjs";
```

The catch-all `[[...sign-in]]` is required so Clerk’s nested steps (forgot password, MFA) have URLs.

## How to use — this repo (intermediate)

### Two sync paths

| Path | When | Code |
|---|---|---|
| First request after login | Webhook might not exist on localhost | `syncCurrentClerkUser()` in `session.ts` |
| Webhook | Clerk → our server | `src/app/api/webhooks/clerk/route.ts` |

Both call `upsertClerkUser` (`src/lib/clerk-sync.ts`): insert `users` by `auth_user_id`. If **no** `user_roles` exist yet, that user becomes `super_admin`.

### Server-side identity

```ts
import { auth } from "@clerk/nextjs/server";
const { userId: clerkUserId } = await auth();
```

Then we load **our** `users` row and join roles/permissions. Clerk does **not** know about `finance.write`. That is our RBAC.

### `person_id` may be null

A login is not automatically a member profile. Staff link `users.person_id` later. Members can still read their own person when linked (`canAccessPerson` in `rbac.ts`).

### Appearance

`src/lib/clerk-appearance.ts` styles Clerk to match church tokens (not a generic SaaS purple).

## How to use — advanced / real world

- **Organizations / B2B:** Clerk orgs are for multi-tenant SaaS. This church is **one** tenant. Do not map Clerk orgs to `org_units`. Departments live in Neon.
- **Webhooks must be verified** (Svix). Never trust a raw POST to `/api/webhooks/clerk`.
- **Production vs development keys:** `pk_live` / `sk_live` on Vercel Production; test keys locally.
- **Invite-only sign-up:** product intent is to hide public sign-up later. The route exists; control it in Clerk Dashboard (disable sign-up) when ready.
- **MFA:** enable in Clerk; no extra tables.
- **Session in Server Actions:** `auth()` inside `requireAccess()` — same as pages.

### Security boundary

```mermaid
flowchart TB
  subgraph clerk [Clerk owns]
    Password[Password / OTP / MFA]
    Session[Session cookie]
  end
  subgraph neon [Neon owns]
    Users[users.auth_user_id]
    Roles[user_roles]
    Perms[permissions]
  end
  Session --> Users
  Users --> Roles
```

If Clerk is down, nobody logs in. If Neon is down, they might log in but `getAccessContext` returns null and nav is empty — see `session.ts` catch.

## Example in this project

Webhook (`route.ts`):

1. Read `CLERK_WEBHOOK_SECRET`.
2. Require `svix-id`, `svix-timestamp`, `svix-signature`.
3. `webhook.verify(payload, headers)`.
4. On `user.created` / `user.updated`, upsert.

Proxy:

```ts
const handler = clerkMiddleware(async (auth, req) => {
  if (req.nextUrl.pathname.startsWith("/api")) return;
  if (isProtectedRoute(req)) await auth.protect();
  return handleI18nRouting(req);
});
```

API is excluded so Clerk’s webhook is not redirected to sign-in.

## How to fix it

| Problem | Fix |
|---|---|
| Missing publishable key | `.env.local` + restart |
| Redirect loop | Paths in Clerk Dashboard = env URLs; don’t mix `localhost` and `127.0.0.1` |
| Webhook invalid signature | Wrong secret; body must be raw `request.text()`, not parsed JSON first |
| User has no permissions | Seed + first-user super_admin, or insert `user_roles` |
| Sign-up open to the world | Disable in Clerk until invites exist |

See also [svix.md](./svix.md) and [../troubleshooting.md](../troubleshooting.md).
