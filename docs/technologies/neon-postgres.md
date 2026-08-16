# Neon Postgres

## What is it?

**PostgreSQL** is a relational database: tables, rows, foreign keys, SQL.

**Neon** is Postgres hosted in the cloud, with:

- Serverless compute (can **pause** on free tier)
- **Branching** (like git, for databases)
- An **HTTP** driver (`@neondatabase/serverless`) that works well on Vercel functions
- Vercel Marketplace billing

All church data lives in **one** Neon database. Not Mongo. Not one DB per module.

```mermaid
flowchart LR
  App[getDb in Next.js] -->|HTTPS SQL| NeonHTTP[Neon HTTP]
  NeonHTTP --> Postgres[(Postgres)]
  Tables[people users events transactions ...] --> Postgres
```

## Why this project uses it

- Finance reports and membership history need **joins** and `SUM`, not documents.
- UUIDs, `timestamptz`, check constraints match `database.md`.
- Marketplace + Vercel region pairing.
- Branching helps try a schema without destroying production (when you adopt it).

**Not used:** MongoDB, Supabase-as-auth, Vercel Postgres (retired), SQLite on disk.

## How to install

You do not install Postgres locally unless you want to. The app talks to Neon in the cloud.

1. Create a Neon project (console or `vercel integration add neon`).
2. Copy the connection string to `DATABASE_URL` in `.env.local`.
3. Prefer a URL that works with the **HTTP** driver. This repo strips `channel_binding` in `toNeonHttpUrl`.
4. Apply schema: `npm run db:push`
5. Seed lookups: `npm run db:seed`

Neon MCP (in Cursor) can list tables and run SQL **after** the project exists. Do not invent tables that are not in `schema.ts` / `database.md`.

### Connection string anatomy

```
postgresql://USER:PASSWORD@HOST/DB?sslmode=require
```

Treat it like a password. Never commit it. Never put it in a client component.

## How to use — basic SQL (so Drizzle makes sense)

```sql
SELECT id, given_name, family_name
FROM people
WHERE deleted_at IS NULL
ORDER BY family_name;
```

```sql
INSERT INTO people (given_name, family_name, classification)
VALUES ('An', 'Nguyen', 'seeker');
```

Foreign keys: `users.person_id` → `people.id`. A user without a person is allowed (`NULL`).

Soft delete: we set `deleted_at = now()` instead of `DELETE` for people and transactions.

## How to use — this repo (intermediate)

### Only through `getDb()`

```ts
export const getDb = () => {
  const raw = process.env.DATABASE_URL;
  if (!raw) throw new Error("DATABASE_URL is not set");
  const url = toNeonHttpUrl(raw);
  // cache client on the module (Fluid Compute reuse)
  return db;
};
```

Rules:

- Lazy init (create client on first use).
- **No JavaScript `Proxy` wrapper** around the client (breaks some auth adapters).
- `cache: "no-store"` on fetch so Next does not cache SQL as static HTML.
- `withDbRetry` retries transient network errors.

### Schema lives in Drizzle

See [drizzle.md](./drizzle.md). Neon does not magically match the UI until you `db:push`.

### Seed

`src/db/seed.ts` inserts:

- member statuses (visitor, seeker, member, …)
- roles (super_admin, pastor, treasurer, …)
- permissions (`people.read`, `finance.write`, …)
- role ↔ permission mapping
- finance accounts / funds / categories

Without seed, RBAC and dropdowns are empty.

## How to use — advanced / real world

### HTTP vs TCP (wire protocol)

Vercel functions often use Neon’s **HTTP** driver (`neon()` from `@neondatabase/serverless`). Long-lived servers might use TCP. This app is HTTP.

`drizzle-kit push` may want a **direct** (non-pooler) URL. If push fails with pgbouncer errors, copy Neon’s “direct” connection string for kit only.

### Branches

```
main branch  = production data
preview branch = copy for a PR
```

Reset a branch from parent if you wrecked seed data (`reset_from_parent` in Neon MCP) — **never** on production without a human asking.

### Indexes and reports

Phase 5 reports run aggregations. If a list is slow, add indexes in schema (ask first — `src/db/` is ask-first). Do not store `CurMem` counts.

### Money

`numeric(14,2)` in Postgres. Drizzle often returns amounts as **strings**. `sumByDirection` in `domain.ts` converts with `Number(...)`.

### Pause / cold start

Free Neon can sleep. First query after idle may fail; `withDbRetry` helps. Opening the Neon console wakes compute.

## Example in this project

`session.ts` joins four tables to build permission grants:

```ts
const rows = await db
  .select({
    roleCode: roles.code,
    orgUnitId: userRoles.orgUnitId,
    permissionCode: permissions.code,
  })
  .from(userRoles)
  .innerJoin(roles, eq(userRoles.roleId, roles.id))
  .innerJoin(rolePermissions, eq(rolePermissions.roleId, roles.id))
  .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
  .where(eq(userRoles.userId, user.id));
```

That SQL is the source of “can this pastor open finance?”

## How to fix it

| Problem | Fix |
|---|---|
| `DATABASE_URL is not set` | `.env.local` + restart |
| `fetch failed` / timeout | Wake Neon; check VPN; retry |
| Tables missing | `npm run db:push` |
| No roles | `npm run db:seed` |
| SSL / channel_binding | Use `getDb()`; do not pass raw URL to a TCP client blindly |

Read [drizzle.md](./drizzle.md) next.
