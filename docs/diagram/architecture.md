# Architecture diagram

## What this diagram is

An **architecture diagram** shows the system as a set of **boxes people and services**, not every function. Use it when you ask: “Who talks to what?”

## The picture

```mermaid
flowchart TB
  subgraph humans [Humans]
    V[Visitor / seeker]
    M[Member]
    L[Dept leader]
    T[Treasurer]
    P[Pastor / super admin]
  end

  subgraph clients [Clients]
    Browser[Browser - public site + ChMS]
    PWA[PWA home screen]
    Native[Expo native - Phase 6]
  end

  subgraph vercel [One Next.js app on Vercel]
    Proxy[proxy.ts Clerk + i18n]
    Public["(public) pages"]
    App["(app) ChMS pages"]
    Actions[Server Actions + RBAC]
    API["/api webhooks"]
  end

  subgraph managed [Managed services - not our servers]
    Clerk[Clerk identity]
    Neon[(Neon Postgres)]
    Blob[(Vercel Blob)]
    Redis[(Upstash Redis - planned)]
    Mail[Resend / SMS / Zalo - planned]
  end

  V --> Browser
  M --> Browser
  L --> Browser
  T --> Browser
  P --> Browser
  Browser --> Proxy
  PWA --> Proxy
  Native -.-> Actions
  Proxy --> Public
  Proxy --> App
  Proxy --> API
  App --> Actions
  Public --> Actions
  Actions --> Neon
  Actions --> Blob
  Actions --> Clerk
  Actions -.-> Redis
  Actions -.-> Mail
  API --> Clerk
  API --> Neon
```

---

## Detailed explanation

### 1. One app, two products

There is **one** Git repository and **one** Vercel project. Visitors and pastors hit the **same** hostname. The difference is:

- **Public routes** — no login (`/`, `/news`)
- **ChMS routes** — `proxy.ts` calls `auth.protect()` (`/dashboard`, `/people`, `/finance`, …)

Beginners often look for a second “admin website”. It does not exist. `(public)` and `(app)` are **route groups** inside `src/app/[locale]/`.

### 2. Humans are not the same as `users` rows

A **visitor** may never appear in Neon. A **child member** is a `people` row with **no** `users` row. A **pastor** has both, plus `user_roles`.

The architecture cares about **actors** (who is at the keyboard). The data model cares about **people** (who exists in the church). Those views meet at Clerk + `users.auth_user_id`.

### 3. Managed services

We do not run Postgres ourselves. Neon, Clerk, and Blob are **other companies’ APIs**. If Clerk is down, login fails. If Neon is paused, pages load but `getAccessContext` catches errors and nav is empty.

**Implication:** local setup needs real keys (or pulled env), not a fake in-memory DB.

### 4. Mutations go through Server Actions

There is no public `POST /api/people`. Architecture rule:

> UI → Zod → Server Action → Clerk session → permission code → Drizzle → Neon

`/api` is for **machines**: Clerk webhooks (Svix), later payment/Blob token routes.

### 5. Dashed lines = not now

Expo, Upstash, Resend/SMS are in the picture so you do not invent a **second database** when they arrive. They hang off the same Actions box.

### 6. Trust boundary

Everything inside **Browser** is untrusted (users can edit HTML). Everything inside **Vercel Actions** is trusted **if** it checks permissions. Hiding `/finance` in the nav is not enough.

### 7. Where to read in code

| Box | File |
|---|---|
| Proxy | `src/proxy.ts` |
| Public pages | `src/app/[locale]/(public)/` |
| ChMS pages | `src/app/[locale]/(app)/` |
| Actions | `src/server/**/actions.ts` |
| Neon client | `src/lib/db.ts` |
| Clerk sync | `src/lib/clerk-sync.ts` |
| Webhook | `src/app/api/webhooks/clerk/route.ts` |

Next: [containers.md](./containers.md) (deployable pieces) or [sequence.md](./sequence.md) (time).
