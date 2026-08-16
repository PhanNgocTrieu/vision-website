# Component diagram

## What this diagram is

A **component diagram** shows **modules inside the Next.js app** and allowed dependencies. If a beginner puts SQL inside a Button, this diagram is what they violated.

## The picture — folders

```mermaid
flowchart TB
  subgraph app [src/app - routes]
    Public["[locale]/(public)"]
    Auth["[locale]/sign-in sign-up"]
    ChMS["[locale]/(app)"]
    API["api/webhooks"]
    Manifest[manifest.ts]
  end

  subgraph ui [src/components]
    Shell[app-shell, app-nav, public-header]
    Feature[people/, finance/, events/, ...]
    Primitives[ui/ shadcn]
  end

  subgraph server [src/server]
    Session[session.ts]
    RBAC[rbac.ts]
    Val[validation.ts]
    Domain[domain.ts]
    Modules[people org events tasks finance ...]
  end

  subgraph data [data + config]
    Schema[src/db/schema.ts]
    Seed[src/db/seed.ts]
    GetDb[src/lib/db.ts]
    Sync[src/lib/clerk-sync.ts]
    I18n[src/i18n]
  end

  Public --> Shell
  Public --> I18n
  ChMS --> Shell
  ChMS --> Feature
  Feature --> Primitives
  Feature --> Val
  ChMS --> Modules
  Modules --> Session
  Modules --> RBAC
  Modules --> Schema
  Schema --> GetDb
  Session --> Sync
  Session --> GetDb
  Auth --> Sync
  API --> Sync
  Manifest --> Public
```

## Allowed vs forbidden arrows

```mermaid
flowchart LR
  subgraph ok [Allowed]
    Page --> Query
    Query --> GetDb
    Form --> Action
    Action --> GetDb
  end

  subgraph bad [Forbidden]
    Button --> GetDb
    Hook --> Secret
    Client --> DATABASE_URL
  end
```

---

## Detailed explanation

### `src/app` — “which URL?”

A `page.tsx` should be **thin**: get translations, get access context, call a query, pass props into components. If a page is 200 lines of SQL, move it to `src/server`.

Route groups:

| Group | Layout | Login |
|---|---|---|
| `(public)` | public header | no |
| `(app)` | AppShell + permission nav | yes (`proxy.ts`) |

### `src/components` — “how does it look?”

- `ui/` — generic (Button). Safe for any page.
- `people/` — domain UI. Still **no** `getDb()`.
- Keep files **under 150 lines**.

### `src/server` — “what is allowed and how do we write?”

| File | Component role |
|---|---|
| `session.ts` | Load Clerk + grants |
| `rbac.ts` | Pure permission math (tested) |
| `validation.ts` | Zod (shared with client forms) |
| `domain.ts` | Pure money/calendar helpers |
| `*/queries.ts` | Reads |
| `*/actions.ts` | Writes + `revalidatePath` |

### `src/db` — “what tables exist?”

Ask before changing. Seed is a script, not a page.

### `src/lib` — adapters

`getDb`, Clerk upsert, `cn()`, Clerk appearance. No JSX.

### `src/i18n` — strings

JSON + routing. Components call `t()`, they do not import all three JSON files manually.

### `src/hooks`

Client state only. Empty or small today. Never RBAC decisions.

### `tests/`

Mirrors `src/server`. A component diagram of tests: `rbac.test.ts` → `rbac.ts` only.

---

## Feature modules (UI + server pair)

```mermaid
flowchart LR
  subgraph peopleM [People]
    P1[pages people/]
    P2[components/people]
    P3[server/people]
  end
  subgraph finM [Finance]
    F1[pages finance/]
    F2[components/finance]
    F3[server/finance]
  end
  P3 --> peopleTable[(people)]
  F3 --> tx[(transactions)]
  F3 --> peopleTable
```

Finance **points at** people (donor). It is not a separate app.

Next: [sequence.md](./sequence.md) to see these boxes in time.
