# Vision Church — System Architecture

This file is the source of truth for **how the running system is structured**.  
Data tables: [database.md](./database.md).  
Build phases and tech choices: [implementation.md](./implementation.md).

Live diagrams (tabs for context, containers, internals, requests, modules) sit in the Cursor canvas beside this chat. Mermaid below is the git-tracked copy.

---

## 1. One-sentence model

One **Next.js app on Vercel** serves a **public church site** and a **logged-in ChMS**.  
**Clerk** owns login. **Neon Postgres** owns church data. **Vercel Blob** owns files.  
People exist without accounts. Permissions are checked on the server, not only in the UI.

```mermaid
flowchart LR
  subgraph people [People]
    V[Visitors / seekers]
    M[Members]
    S[Staff: leader, treasurer, pastor]
  end

  subgraph app [Vision Church on Vercel]
    W[Next.js App Router]
  end

  subgraph cloud [Managed services]
    C[Clerk]
    N[Neon Postgres]
    B[Vercel Blob]
    R[Upstash Redis - Phase 4+]
    P[Email / SMS / Zalo - Phase 4+]
  end

  V --> W
  M --> W
  S --> W
  W --> C
  W --> N
  W --> B
  W --> R
  W --> P
```

---

## 2. System context (who talks to what)

| Actor | Enters through | Sees |
|---|---|---|
| Visitor / seeker | Public site (`/[locale]`) | Welcome, times, public news/events |
| Member / viewer | Sign-in → member dashboard | Own profile, journey, events, tasks, news |
| Department leader | Sign-in → unit dashboard | Own `org_unit` roster, tasks, events |
| Treasurer | Sign-in → finance | Transactions and finance reports |
| Pastor / super admin | Sign-in → admin dashboard | All modules, roles, audit |

External systems (not our code):

| System | Role | Phase |
|---|---|---|
| Clerk | Identity, sessions, MFA, email/phone login | 0 |
| Neon Postgres | All relational church data | 0–5 |
| Vercel Blob | Sermons, forms, photos; URL stored in `documents` | 4 |
| Upstash Redis | Rate limit send endpoints | 4+ |
| Email / SMS / Zalo | Outbound announcements | 4+ |
| Payment gateway | Online giving | After Phase 3 (optional) |
| Expo app | Native iOS/Android | Phase 6, same DB |

---

## 3. Container diagram (deployable pieces)

Two *products*, **one repo and one deploy** until Phase 6.

```mermaid
flowchart TB
  subgraph clients [Clients]
    Browser[Browser: public site + ChMS]
    PWA[PWA home screen - Phase 5]
    Native[Expo native - Phase 6]
  end

  subgraph vercel [Vercel - Fluid Compute]
    MW[Clerk middleware / proxy.ts]
    UI[App Router UI + next-intl]
    SA[Server Actions + RBAC]
    WH["/api webhooks - Clerk sync"]
    BlobAPI[Blob upload handlers]
  end

  Clerk[Clerk]
  Neon[(Neon Postgres)]
  Blob[(Vercel Blob)]
  Redis[(Upstash)]
  Notify[Email / SMS / Zalo]

  Browser --> MW
  PWA --> MW
  Native -.->|"same Server Actions / later API"| SA
  MW --> UI
  MW --> SA
  MW --> WH
  UI --> SA
  SA --> Neon
  SA --> Blob
  SA --> Redis
  SA --> Notify
  WH --> Clerk
  WH --> Neon
  BlobAPI --> Blob
  UI --> Clerk
```

**Rules this diagram encodes**

- Mutations go through **Server Actions**, not a separate REST backend.
- `/api` is for **webhooks** (Clerk) and Blob token routes — not a public CRUD API.
- Native later calls the **same** server layer; it does not get a second database.

---

## 4. Application components (inside Next.js)

Matches the folder layout in `implementation.md` and `AGENTS.md`.

```mermaid
flowchart TB
  subgraph routes [src/app]
    Public["[locale]/(public) - home, news, contact"]
    Auth["[locale]/sign-in - Clerk"]
    App["[locale]/(app) - ChMS pages"]
    API["api/ - Clerk webhook, Blob"]
  end

  subgraph ui [src/components + src/hooks]
    Shell[App shell, sidebar, locale switch]
    Patterns[List, record tabs, forms, empty states]
  end

  subgraph server [src/server]
    Actions[Server Actions]
    Queries[Queries]
    RBAC[Permission helpers]
  end

  subgraph data [src/db + src/lib]
    Schema[Drizzle schema]
    GetDb[getDb - lazy Neon client]
    Sync[Clerk user upsert]
    I18n[src/i18n - vi / en / ko]
  end

  Public --> Shell
  App --> Shell
  App --> Patterns
  App --> Actions
  Actions --> RBAC
  Actions --> Queries
  Queries --> Schema
  Schema --> GetDb
  Auth --> Sync
  API --> Sync
  Sync --> GetDb
  Public --> I18n
  App --> I18n
```

| Folder | Responsibility | Must not do |
|---|---|---|
| `src/app/` | Routes, layouts, loading/error | Fat business logic |
| `src/components/` | Visual UI, &lt; 150 lines | Direct DB calls |
| `src/hooks/` | Client state | Secrets, RBAC decisions |
| `src/server/` | Actions, queries, permission checks | Render HTML |
| `src/db/` | Schema and migrations | Ask first before changing |
| `src/lib/` | `getDb()`, Blob, Clerk sync | Proxy-wrap the DB client |
| `src/i18n/` | UI strings VI/EN/KO | Store member names as translations |
| `tests/` | Mirrors `src/` | Skip RBAC tests |

---

## 5. Domain modules (map to database.md)

`people` is the center. Other modules attach through foreign keys — they are not separate apps.

```mermaid
flowchart LR
  People[people]
  Identity[users / roles / permissions]
  Org[org_units / memberships]
  Journey[journey + status history]
  Family[households]
  Events[events + registrations]
  Tasks[tasks + assignees]
  Finance[accounts / funds / transactions]
  Docs[documents]
  News[announcements + notifications]
  Grow[discipleship]
  Mission[campaigns + outreach]
  Audit[audit_logs]

  Identity --> People
  Family --> People
  Journey --> People
  Org --> People
  Events --> People
  Events --> Org
  Tasks --> People
  Tasks --> Org
  Finance --> People
  Docs --> Org
  News --> People
  Grow --> People
  Mission --> People
  Audit --> Identity
```

| Module | UI home | Phase |
|---|---|---|
| Identity / RBAC | `/settings` | 0–1 |
| People + journey + family | `/people` | 1 |
| Org units + interns | `/org` | 1 |
| Events + rooms | `/events` | 2 |
| Tasks | `/tasks` | 2 |
| Finance | `/finance` | 3 |
| Documents | `/documents` | 4 |
| News / notifications | `/news` | 4 |
| Discipleship | `/discipleship` | 5 |
| Missions | `/missions` | 5 |
| Reports | `/reports` | 5 |

---

## 6. Request paths

### 6.1 Sign-in

```mermaid
sequenceDiagram
  actor U as User
  participant UI as Next.js page
  participant Clerk as Clerk
  participant WH as /api webhook or first login
  participant DB as Neon users

  U->>UI: Open /sign-in
  UI->>Clerk: Email or phone + password / OTP
  Clerk-->>U: Session cookie
  Clerk->>WH: user.created / session
  WH->>DB: Upsert users.auth_user_id
  UI->>UI: Redirect /dashboard
  Note over DB: person_id may still be null until staff link the account
```

### 6.2 Staff creates a member (typical mutation)

```mermaid
sequenceDiagram
  actor S as Staff
  participant Page as People form
  participant Zod as Zod schema
  participant SA as Server Action
  participant RBAC as permission check
  participant DB as Neon people

  S->>Page: Submit profile
  Page->>Zod: Validate
  Page->>SA: createPerson(...)
  SA->>Clerk: auth.protect()
  SA->>RBAC: people.write (+ org scope if leader)
  alt denied
    RBAC-->>Page: No permission
  else allowed
    SA->>DB: INSERT people
    DB-->>Page: New record
  end
```

Every write follows this shape: **UI → Zod → Server Action → Clerk session → permission code → Drizzle → Neon**.

### 6.3 File upload (Phase 4)

Browser → Server upload handler → **Vercel Blob** → insert `documents.blob_url` in Neon.  
The file bytes never live in Postgres.

---

## 7. Trust and security boundaries

```mermaid
flowchart TB
  subgraph browser [Browser - untrusted]
    PublicUI[Public pages]
    AppUI[ChMS UI]
  end

  subgraph edge [Vercel - trusted]
    MW[Middleware: session required for /app]
    SA[Server Actions]
    RBAC[Permission codes]
  end

  subgraph secrets [Never in the client]
    ClerkSecret[CLERK_SECRET_KEY]
    DbUrl[DATABASE_URL]
    BlobToken[Blob write tokens]
  end

  PublicUI --> MW
  AppUI --> MW
  MW --> SA
  SA --> RBAC
  SA --> secrets
```

- Hide a nav item **and** reject the Server Action. UI hiding is not security.
- No `password` column. Clerk stores credentials.
- Soft-delete `people` and `transactions` (`deleted_at`).
- Treasurer routes check `finance.read` / `finance.write`.

---

## 8. Runtime vs later

| Now (Phases 0–5) | Later (Phase 6+) |
|---|---|
| Responsive web + PWA | Expo iOS/Android |
| Server Actions | Same actions, or a thin JSON facade if native needs it |
| Manual offerings | Optional payment provider |
| In-app + email news | SMS / Zalo after a provider is chosen |

Do not add a second Postgres, a microservice per module, or a native app before Phase 5 is in real use.
