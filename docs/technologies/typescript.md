# TypeScript

## What is it?

**TypeScript** is JavaScript plus **types**. Types are notes the compiler checks **before** the app runs.

JavaScript:

```js
function hasPermission(grants, code) { /* ... */ }
```

A caller can pass a number, `null`, or a typo. You find out in production.

TypeScript:

```ts
export const hasPermission = (
  grants: RoleGrant[],
  code: string,
  orgUnitId?: string | null,
): boolean => { /* ... */ }
```

If you pass the wrong shape, the editor and `next build` fail **now**.

`.ts` = TypeScript. `.tsx` = TypeScript + JSX (React markup).

## Why this project uses it

Church data is relational and permission-heavy. A wrong join or a missed `null` on `person_id` is a privacy bug.

`tsconfig.json` has `"strict": true`. **Never** silence errors with `// @ts-ignore` (`AGENTS.md`).

**Not used:** plain JavaScript for app code. `allowJs` is on for tooling, not as an excuse to skip types.

## How to install

TypeScript is already a **devDependency**. After `npm install`:

```bash
npx tsc --version
```

You do not run `tsc` yourself for the website. **Next.js** type-checks during `npm run build`. The editor uses the workspace `typescript` package.

## How to use — basic

### Primitives and objects

```ts
const locale: "vi" | "en" | "ko" = "vi";

type PersonFormValues = {
  givenName: string;
  familyName: string;
};
```

`|` is a **union**. Only those three locale strings are allowed.

### Functions

This repo prefers **named exports** and explicit types:

```ts
export const calculateTotal = (items: CartItem[]): number => {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
};
```

### Optional vs null

- `orgUnitId?: string` — you may omit the argument
- `ownPersonId: string | null` — it exists, but may be `null` (login not linked to a person yet)

Those are different. Clerk users often have `personId === null` until staff link them.

## How to use — this repo (intermediate)

### Path alias `@/`

`tsconfig.json`:

```json
"paths": { "@/*": ["./src/*"] }
```

`import { getDb } from "@/lib/db"` means `src/lib/db.ts`. Vitest repeats the alias in `vitest.config.ts` so tests resolve it too.

### Types from Drizzle

```ts
export type Person = typeof people.$inferSelect;
export type NewPerson = typeof people.$inferInsert;
```

The database table **is** the type. You do not hand-write a second `interface Person` that can drift.

### Zod → TypeScript

```ts
export type PersonFormValues = z.infer<typeof personFormSchema>;
```

One schema drives **runtime** validation and **compile-time** form types.

### Server vs client

`"use client"` files cannot import Node-only modules (secret env, `drizzle` HTTP in some setups). Keep DB types in `src/server` / `src/db` and pass **plain data** into client forms.

## How to use — advanced / real world

- **Discriminated unions** for status: `'open' | 'in_progress' | 'done'` instead of `string`.
- **`unknown` then parse:** Server Actions take `input: unknown` and `safeParse` with Zod. That is safer than trusting the client.
- **Generics:** `withDbRetry<T>(run: () => Promise<T>)` keeps the return type of whatever query you pass.
- **`satisfies` and const assertions** when you need arrays that stay literal (`as const` in `seed.ts` role rows).
- **No `any`.** If you need an escape hatch, `unknown` + narrowing is the honest one.

### Next.js 16 `params`

```ts
params: Promise<{ locale: string }>;
const { locale } = await params;
```

In current App Router, `params` is async. Forgetting `await` is a common type error.

## Example in this project

From `src/server/rbac.ts`:

```ts
export type RoleGrant = {
  roleCode: string;
  permissionCodes: string[];
  orgUnitId: string | null;
};

export const hasGlobalPermission = (
  grants: RoleGrant[],
  code: string,
): boolean =>
  grants.some(
    (grant) => grant.orgUnitId === null && grant.permissionCodes.includes(code),
  );
```

`orgUnitId === null` means **whole church**, not “a department we forgot”. The type makes that visible.

## Diagram

```mermaid
flowchart LR
  Write[You write .ts] --> TSC[TypeScript check]
  TSC -->|error| Editor[Red squiggle]
  TSC -->|ok| Next[Next.js bundle]
  Next --> JS[JavaScript in browser / Node]
```

Types are **erased** at runtime. Zod still validates at runtime because users can POST anything.

## How to fix it

| Error | Meaning | Fix |
|---|---|---|
| `Object is possibly 'null'` | You forgot a null check | `if (!user) return` |
| `Type 'string' is not assignable to ...` | Union too wide | Use `z.enum` / literal types |
| `Cannot find module '@/...'` | Alias missing in that tool | Check `tsconfig` / `vitest.config` |
| `Property does not exist on type` | Typo or schema change | Update `schema.ts` or the query |

Do not use `@ts-ignore`. Fix the types.
