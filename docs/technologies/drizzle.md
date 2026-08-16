# Drizzle ORM

## What is it?

An **ORM** (Object-Relational Mapper) lets you talk to SQL from TypeScript with **typed tables**.

**Drizzle** is a thin ORM: your `pgTable(...)` definitions look like SQL. It is not a heavy magic layer (unlike some Prisma workflows).

Pieces:

| Package | Role |
|---|---|
| `drizzle-orm` | Query builder at runtime |
| `drizzle-kit` | Push schema / generate migrations |
| `drizzle-orm/neon-http` | Driver for Neon HTTP |
| `drizzle.config.ts` | Where schema files live |

```mermaid
flowchart LR
  Schema["src/db/schema.ts"] --> Kit[drizzle-kit push]
  Kit --> Neon[(Postgres tables)]
  Schema --> ORM[drizzle-orm]
  ORM --> Neon
  App[Server Actions] --> ORM
```

## Why this project uses it

- Typed queries (`eq`, `and`, `isNull`) catch column typos.
- Neon HTTP driver is first-class.
- SQL-shaped — easier to review than a huge Prisma client.
- `database.md` is the product schema; Drizzle must match it.

**Not used:** Prisma, raw `pg` only, `@vercel/postgres`.

## How to install

Already installed. Config:

```ts
// drizzle.config.ts
export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./src/db/migrations",
  dialect: "postgresql",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
});
```

Commands (from `package.json`):

```bash
npm run db:push        # apply schema.ts to Neon (dev-friendly)
npm run db:generate    # write SQL files under src/db/migrations
npm run db:seed        # not Drizzle Kit; tsx seed.ts
```

**Ask first** before changing `src/db/` (`AGENTS.md`).

## How to use — basic

### Define a table

```ts
export const people = pgTable("people", {
  id: uuid("id").primaryKey().defaultRandom(),
  givenName: text("given_name").notNull(),
  familyName: text("family_name").notNull(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
});
```

The first argument to `text("given_name")` is the **SQL column name**. The TypeScript property is `givenName` (camelCase).

### Insert / select / update

```ts
const db = getDb();

const [person] = await db
  .insert(people)
  .values({ givenName: "An", familyName: "Nguyen" })
  .returning();

const rows = await db
  .select()
  .from(people)
  .where(and(eq(people.id, personId), isNull(people.deletedAt)));

await db
  .update(people)
  .set({ notes: "…", updatedAt: new Date() })
  .where(eq(people.id, personId));
```

`.returning()` asks Postgres to send the new row back (needed for the new UUID).

## How to use — this repo (intermediate)

### `getDb()` wires schema

```ts
return drizzle(neon(url, { fetchOptions: { cache: "no-store" } }), { schema });
```

Passing `{ schema }` enables relational query helpers if you use them.

### Checks and enums as SQL CHECK

Classification is not a Postgres ENUM type in this schema; it is `text` + `check (... IN ('seeker', ...))`. Zod repeats the same list in `personFormSchema`. Keep them in sync.

### Soft delete

```ts
.where(isNull(people.deletedAt))
```

Always filter live people. Finance uses `transactions.deletedAt` the same way.

### Joins

See `session.ts` (roles) and `finance/queries.ts` (transaction + fund + category names for Excel).

### Seed idempotency

Read `seed.ts` before re-running; it is meant to insert lookups. Re-running may duplicate if it does not check existing codes — if you see duplicates, inspect the seed logic before blasting production.

## How to use — advanced / real world

### Push vs migrate

| `db:push` | `db:generate` + migrate |
|---|---|
| Fast for early phases | Safer for production history |
| Diffs schema.ts → database | Versioned SQL files |

This project still uses **push** in scripts. When the church is live, prefer generated migrations so you can review SQL.

### Transactions (SQL)

Multiple inserts (person + status history) should ideally be one Postgres transaction. HTTP drivers have limits; if a mid-flight failure appears, wrap with `db.transaction` where the driver supports it, or keep operations small.

### Relational queries vs core API

This codebase mostly uses the **core** SQL-like API (`select().from().where()`), which is easier to debug. That is a good default.

### Infer types

```ts
export type Person = typeof people.$inferSelect;
```

Use these in queries instead of duplicating interfaces.

### Do not Proxy the db

A JS `Proxy` around Drizzle/Neon has broken Clerk/auth adapters in similar stacks. Direct `getDb()` only.

## Example in this project

`createPerson` (simplified):

```ts
const [person] = await db.insert(people).values({ ... }).returning();

if (statusId) {
  await db.insert(memberStatusHistory).values({
    personId: person.id,
    statusId,
    startedOn: new Date().toISOString().slice(0, 10),
    changedBy: context.userId,
  });
}
```

Status is history, not a date on the lookup table (`database.md` rule).

## How to fix it

| Problem | Fix |
|---|---|
| Column does not exist | Update `schema.ts`, `db:push` |
| Type error on `.values()` | Required fields missing; check `.notNull()` |
| Unique violation | Duplicate `auth_user_id` or slug |
| CHECK constraint | Value not in allowed list (classification, direction) |
| Kit cannot connect | Direct URL; env loaded via dotenv-cli |

Schema rules: [`.agents/database.md`](../../.agents/database.md).
