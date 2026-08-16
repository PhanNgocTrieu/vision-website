# Request lifecycle diagram

## What this diagram is

One **HTTP request** through every layer: DNS/Vercel, proxy, React tree, Server Action or RSC query, Neon, HTML back.

Use it with the Network tab: you will see `GET /people` and a `POST` to a Next.js action URL, not `POST /api/people`.

---

## 1. GET a page (Server Component)

```mermaid
flowchart TB
  subgraph edge [Vercel / localhost]
    TLS[HTTPS]
    Match[proxy matcher]
    MW["proxy.ts"]
  end

  subgraph render [React Server Components]
    Root[app/layout.tsx CSS]
    Loc["[locale]/layout.tsx Clerk + intl"]
    AppLay["(app)/layout.tsx nav"]
    Page["people/page.tsx"]
  end

  subgraph data [Server modules]
    Ctx[getAccessContext]
    Q[list people query]
    DB[(Neon)]
  end

  Browser -->|GET /en/people| TLS
  TLS --> Match
  Match --> MW
  MW -->|protect + i18n| Root
  Root --> Loc
  Loc --> AppLay
  AppLay --> Ctx
  Ctx --> DB
  AppLay --> Page
  Page --> Q
  Q --> DB
  Page -->|HTML| Browser
```

### Explanation of each hop

1. **Matcher** — skip `_next` static files; still run for pages.
2. **proxy.ts** — Clerk then next-intl. Locale `en` is already in the path.
3. **Root layout** — only `globals.css`. The `<html>` tag is in the **locale** layout (fonts, `lang=`).
4. **ClerkProvider** — client children can use Clerk components; server still uses `auth()`.
5. **App layout** — async; may skip DB if `DATABASE_URL` missing (`isDatabaseConfigured`).
6. **Page** — another query. `cache(getAccessContext)` dedupes session load.
7. **HTML** — browser paints. Client components hydrate (forms).

`loading.tsx` can show a skeleton while step 6 waits on Neon.

---

## 2. POST a Server Action

```mermaid
flowchart TB
  Form[Client form POST]
  Next[Next.js action runtime]
  File["people/actions.ts"]
  Zod[safeParse]
  Perm[requirePermission]
  SQL[Drizzle]
  Rev[revalidatePath]
  Form --> Next --> File --> Zod --> Perm --> SQL --> Rev
  Rev --> Refresh[Next refresh of /people RSC]
```

### Explanation

The browser does not call `fetch("/api/createPerson")`. Next.js generates an action endpoint. The function stays **server-only** (`DATABASE_URL` safe).

`revalidatePath` marks cached RSC output stale so the list shows the new member.

Errors: thrown `ActionError` should be caught by the form (try/catch) → toast. Uncaught errors become a Next error overlay in dev.

---

## 3. POST webhook (not a user)

```mermaid
flowchart LR
  ClerkCloud -->|Svix headers + body| Route["route.ts POST"]
  Route --> Verify[svix Webhook.verify]
  Verify --> Upsert[upsertClerkUser]
  Upsert --> Neon
  Route -->|200 ok| ClerkCloud
```

No session cookie. Signature **is** the auth. `proxy.ts` does not `protect()` `/api`.

---

## 4. What “Fluid Compute” changes

```mermaid
flowchart LR
  R1[Request A] --> Inst[Same function instance]
  R2[Request B] --> Inst
  Inst --> Mem["module let db"]
```

Instance reuse ⇒ `getDb()` singleton is correct. It is **not** a license to store `currentUser` in a global — that would leak user A into user B. Per-request `auth()` + `cache()` is the right scope.

---

## 5. Env visibility on this path

| Variable | Available on GET page (server) | Available in PersonForm (client) |
|---|---|---|
| `DATABASE_URL` | yes | **no** |
| `CLERK_SECRET_KEY` | yes | **no** |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | yes | yes |

If you import `getDb` from a `"use client"` file, you have mixed the lifecycle. Split the file.

Related: [sequence.md](./sequence.md), [vercel.md](../technologies/vercel.md).
