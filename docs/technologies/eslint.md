# ESLint

## What is it?

**ESLint** scans code for mistakes and style issues: unused vars, bad hooks usage, Next.js anti-patterns.

This repo uses **flat config** `eslint.config.mjs` with:

- `eslint-config-next/core-web-vitals`
- `eslint-config-next/typescript`

Command:

```bash
npm run lint -- --fix
```

(`AGENTS.md` exact command.)

## Why this project uses it

- Catch React hook mistakes before runtime
- Keep Next.js Core Web Vitals guidance (images, fonts)
- Shared style without arguing in review

## How to install

Already `eslint` + `eslint-config-next`. Do not add a second conflicting config (`.eslintrc.json` + flat) unless migrating.

## How to use — basic

```bash
npx eslint .
npx eslint src/server/rbac.ts --fix
```

`--fix` auto-fixes safe issues (quotes, imports). It will **not** invent RBAC checks.

## How to use — this repo (intermediate)

Ignores: `.next/**`, `out/**`, `build/**`, `next-env.d.ts`.

Editor: enable ESLint in Cursor so you see squiggles while typing.

## How to use — advanced / real world

- **eslint-plugin-jsx-a11y** is partly via Next config — still test keyboard on dialogs.
- Do not `eslint-disable` a whole file to hide `any`.
- CI should fail on lint when you add GitHub Actions.

## How to fix it

| Problem | Fix |
|---|---|
| Plugin missing | `npm install` |
| Conflict Prettier | This repo does not list Prettier; don’t add two formatters without a decision |
| Hook dependency warning | Fix the dependency array; don’t blanket-disable |

Type errors are TypeScript’s job; ESLint is extra safety.
