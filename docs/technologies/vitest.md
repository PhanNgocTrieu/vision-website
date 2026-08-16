# Vitest

## What is it?

**Vitest** is a unit-test runner. It executes small functions with known inputs and checks outputs. It does **not** open a browser (unless you add a browser project).

This repo:

```bash
npm test          # vitest run (once, CI-friendly)
```

Config: `vitest.config.ts` — Node environment, `tests/**/*.test.ts`, alias `@` → `src/`.

## Why this project uses it

- RBAC bugs are dangerous (wrong person visible).
- Money `sumByDirection` must not double-count or include deleted rows.
- Fast feedback vs clicking through Clerk every time.

**Not used:** Jest as the default (Vitest is Vite-native and simpler here), Cypress for Phase 0.

`AGENTS.md`: write unit tests for **every new function**; run `npm test` after code changes.

## How to install

Already `vitest` in devDependencies.

```bash
npm install -D vitest
```

## How to use — basic

```ts
import { describe, expect, it } from "vitest";
import { hasPermission } from "@/server/rbac";

describe("hasPermission", () => {
  it("allows a global grant", () => {
    const grants = [
      { roleCode: "pastor", orgUnitId: null, permissionCodes: ["people.read"] },
    ];
    expect(hasPermission(grants, "people.read")).toBe(true);
  });
});
```

`describe` groups tests. `it` is one case. `expect` asserts.

## How to use — this repo (intermediate)

| Test file | What it locks |
|---|---|
| `tests/server/rbac.test.ts` | Permission and person access rules |
| `tests/server/domain.test.ts` | Overlap, attendance, money, documents visibility |
| `tests/server/db.test.ts` | URL sanitizing, retry classification |

Tests import **pure** modules. They should not need `DATABASE_URL` (if a test talks to Neon, it becomes an integration test — keep that rare).

Mirror layout: `src/server/rbac.ts` → `tests/server/rbac.test.ts`.

## How to use — advanced / real world

- **`vi.fn()`** mock functions (e.g. fake `getDb`) — prefer not to mock if the function is pure.
- **Coverage:** `vitest --coverage` later in CI.
- **Do not** test that React rendered a `<div>`. Test `canAccessPerson` instead.
- **Playwright** (future) for “treasurer cannot open finance as member” E2E — after the app is stable.

```mermaid
flowchart LR
  Fn[Pure function] --> Test[tests/*.test.ts]
  Test --> Vitest
  Vitest -->|fail| CI[Do not merge]
```

## Example in this project

`sumByDirection` skips `deletedAt` and sums `in` vs `out`. Tests should include a deleted row and a string amount (`"1000.00"`) because Drizzle `numeric` returns strings.

## How to fix it

| Problem | Fix |
|---|---|
| Cannot find `@/` | Alias in `vitest.config.ts` |
| Test hangs | Open handle (DB client); don’t connect in unit tests |
| Flaky dates | Pass `today` into `isOverdueTask` / `internDaysRemaining` |

Run `npm test` before you call a change done.
