# Container diagram

## What this diagram is

In C4 architecture, a **container** is a **deployable process** or a major technology (browser app, API, database). It is coarser than a React component, finer than “the company”.

Vision Church has unusually **few** containers: one Next.js deploy plus SaaS.

## The picture

```mermaid
flowchart TB
  subgraph c1 [Container 1 - Browser]
    SPA[Next.js UI downloaded to the phone/laptop]
  end

  subgraph c2 [Container 2 - Next.js on Vercel Fluid Compute]
    MW[Request proxy]
    RSC[Server Components]
    SA[Server Actions]
    RH[Route handlers /api]
  end

  subgraph c3 [Container 3 - Clerk cloud]
    Id[Identity service]
  end

  subgraph c4 [Container 4 - Neon]
    PG[(PostgreSQL)]
  end

  subgraph c5 [Container 5 - Vercel Blob]
    Files[Object storage]
  end

  subgraph c6 [Container 6 - Upstash - planned]
    Redis[(Redis)]
  end

  SPA -->|HTTPS cookies| MW
  MW --> RSC
  MW --> SA
  MW --> RH
  RSC --> SA
  SA --> PG
  SA --> Files
  SA --> Id
  RH --> Id
  RH --> PG
  SA -.-> Redis
```

---

## Detailed explanation

### Container 1 — Browser

The browser downloads HTML/JS/CSS from Vercel. Client components (`PersonForm`) run **here**. They cannot see `DATABASE_URL`. They can see `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` (intentional).

### Container 2 — Next.js (our only server)

This **is** the backend. Beginners looking for `server.js` or Express: the “server” is Server Components + `"use server"` files + `route.ts`.

Vercel may run **many instances** of this container (Fluid Compute). That is why `getDb()` caches a client on the module — instances are reused, not a single forever VM.

### Container 3 — Clerk

Separate cloud. Holds passwords/OTP. We store `auth_user_id` only.

### Container 4 — Neon

Separate cloud. Holds **all** church relational data. One database, many tables.

### Container 5 — Blob

Separate storage. Bytes of files. URLs in `documents`.

### Container 6 — Upstash (planned)

Would sit next to Actions for counters/rate limits. Still not a second source of truth for members.

### What we refuse to add as containers

- A microservice per module (`finance-service`)
- A WordPress for the public site plus a Node admin
- Mongo for “flexible” seekers

### Network

All arrows are **HTTPS**. Locally you use `http://localhost:3000` talking to cloud Neon/Clerk. Production is HTTPS on a Vercel domain.

Next: [components.md](./components.md) for folders inside container 2.
