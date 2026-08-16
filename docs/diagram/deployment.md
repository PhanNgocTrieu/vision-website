# Deployment diagram

## What this diagram is

How code moves from **your laptop** to **the church’s URL**, and which env each environment uses.

---

## 1. Environments

```mermaid
flowchart TB
  subgraph local [Your machine]
    Code[src/]
    EnvL[.env.local]
    Dev[npm run dev :3000]
  end

  subgraph git [Git]
    Branch[feature/*]
    Main[main - do not commit here from agents]
  end

  subgraph vercel [Vercel]
    Preview[Preview URL]
    Prod[Production URL]
  end

  subgraph data [Data]
    NeonDev[Neon branch or shared dev]
    NeonProd[Neon production]
    ClerkDev[Clerk development instance]
    ClerkProd[Clerk production instance]
  end

  Code --> Dev
  EnvL --> Dev
  Code --> Branch
  Branch --> Preview
  Preview --> ClerkDev
  Preview --> NeonDev
  Main --> Prod
  Prod --> ClerkProd
  Prod --> NeonProd
```

---

## 2. First-time machine (Phase 0 still relevant)

```mermaid
flowchart TD
  A[Install Node 22 + Git] --> B[npm install]
  B --> C[cp .env.example .env.local]
  C --> D[npm i -g vercel]
  D --> E[vercel login && vercel link]
  E --> F[integrations neon + clerk]
  F --> G[vercel env pull .env.local]
  G --> H[npm run db:push]
  H --> I[npm run db:seed]
  I --> J[npm run dev]
  J --> K[Open localhost:3000]
```

### Explanation

Skipping **G** is the #1 failure (`DATABASE_URL is not set`). Skipping **I** is the #2 failure (no roles). Clerk Marketplace keys may still be missing on a fresh clone — dashboard empty after “login” usually means env or seed.

---

## 3. What Vercel build does

```mermaid
flowchart LR
  Install[npm ci] --> Build[next build]
  Build --> Tsc[TypeScript]
  Build --> Bundle[Server + client bundles]
  Bundle --> Deploy[Functions + static]
```

Build **does not** run `db:push`. Schema drift = runtime SQL errors. Run push against the database that environment uses.

`npm test` should run in CI when you add GitHub Actions; locally you run it before PRs.

---

## 4. Secrets

```mermaid
flowchart TB
  subgraph never [Never]
    GitHub[Git commit]
    ClientJS[Browser bundle except NEXT_PUBLIC]
  end
  subgraph ok [OK]
    EnvLocal[.env.local gitignored]
    VercelEnv[Vercel env dashboard]
  end
```

Rotate a secret if it was committed. Deleting the file from git is not enough.

---

## 5. Domains and Clerk

Production church domain must be in:

- Vercel domains
- Clerk allowed origins / redirect URLs
- Webhook endpoint `https://domain/api/webhooks/clerk`

Preview `*.vercel.app` URLs need the **same** Clerk settings or a Clerk development instance.

---

## 6. Blob and email

Preview and Production each need `BLOB_READ_WRITE_TOKEN` if you test uploads. Resend domain verification is usually **production DNS** — previews may share the sending domain carefully.

---

## 7. Rollback mental model

Vercel keeps previous deployments. Rolling back **code** does not roll back **Neon data**. A bad `db:push` that dropped a column is not undone by “Promote previous deploy”. Treat schema as ask-first.

**Full how-to (CLI, Git, Clerk URLs, DNS, smoke test):** [../deploy.md](../deploy.md).

Related: [vercel.md](../technologies/vercel.md), [../troubleshooting.md](../troubleshooting.md).
