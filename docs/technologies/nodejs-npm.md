# Node.js and npm

## What is it?

**Node.js** is a program that runs JavaScript (and TypeScript, after compile) **on your computer and on the server**, not only in the browser. Next.js, Drizzle Kit, Vitest, and ESLint all run on Node.

**npm** (Node Package Manager) comes with Node. It:

- installs libraries listed in `package.json` into `node_modules/`
- runs scripts like `npm run dev`
- records exact versions in `package-lock.json` so every machine installs the same tree

Think of Node as the **engine** and npm as the **parts catalog**.

```mermaid
flowchart LR
  You[You type npm run dev] --> NPM[npm]
  NPM --> Script["scripts.dev = next dev"]
  Script --> Node[Node.js process]
  Node --> Next[Next.js]
  Next --> Browser[localhost:3000]
```

## Why this project uses it

- Next.js 16 officially runs on Node (Vercel default is current Node LTS; **18 is deprecated**).
- The locked stack is JavaScript/TypeScript. We do not run a Python or PHP app for the website.
- `package-lock.json` makes deploys reproducible.

**Not used:** Yarn/pnpm as the team standard (the repo is npm). Do not switch package managers unless asked — lockfiles will fight.

## How to install

### macOS

```bash
# Homebrew
brew install node@22
node -v
npm -v
```

Or [nvm](https://github.com/nvm-sh/nvm):

```bash
nvm install 22
nvm use 22
```

### Windows

1. Download **LTS** from [https://nodejs.org](https://nodejs.org).
2. Install with “Add to PATH”.
3. Close and reopen PowerShell / Windows Terminal.
4. `node -v` and `npm -v`.

### Linux

```bash
# nvm is safer than distro Node (often too old)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
nvm install 22
```

Then in this repo:

```bash
cd vision-church-website
npm install
```

That reads `package.json` + `package-lock.json` and fills `node_modules/`.

## How to use — basic

```bash
npm install                 # install deps
npm install <pkg>           # add one package (ASK FIRST in this repo)
npm run <script>            # run a name from package.json "scripts"
npm test                    # runs "vitest run" here
npx drizzle-kit push        # run a binary from node_modules
```

Scripts this project defines:

| Script | Meaning |
|---|---|
| `dev` | Next.js development server |
| `build` | Production compile |
| `start` | Serve the production build |
| `lint` | ESLint |
| `test` | Vitest once |
| `db:push` | Push Drizzle schema to Neon |
| `db:seed` | Insert lookup rows |
| `db:generate` | Generate SQL migration files |

`db:*` scripts use `dotenv-cli` so they load `.env.local` (`DATABASE_URL`).

## How to use — this repo (intermediate)

`package.json` is the inventory. Example (versions change; trust the file, not this paragraph):

- **dependencies**: code that runs in production (Next, Clerk, Drizzle, …)
- **devDependencies**: tools (TypeScript, Vitest, ESLint, drizzle-kit)

`tsx` runs TypeScript files without a separate compile step (`src/db/seed.ts`).

Never delete `package-lock.json`. CI and Vercel use it.

## How to use — advanced / real world

- **Engines:** teams often pin `"engines": { "node": ">=22" }`. This repo currently does not; still use 22 LTS.
- **Security:** `npm audit` finds known issues. Do not blindly `npm audit fix --force`.
- **Scripts vs global installs:** prefer `npx vercel` or a documented `npm i -g vercel` for the CLI. Do not assume globals exist on another machine.
- **Workspaces:** monorepos use npm workspaces. This project is a **single package**.

### Fluid Compute on Vercel

In production, Node still runs your Server Actions. Vercel **reuses** function instances (not one-process-per-request). That is why `getDb()` caches the client in a module variable — reuse is expected.

## Example in this project

```json
"scripts": {
  "dev": "next dev",
  "test": "vitest run",
  "db:push": "dotenv -e .env.local -- drizzle-kit push",
  "db:seed": "dotenv -e .env.local -- tsx src/db/seed.ts"
}
```

`dotenv -e .env.local --` means: load env, then run the next command. Without it, `drizzle-kit` would not see `DATABASE_URL` on your laptop.

## How to fix it

| Problem | Fix |
|---|---|
| `npm: command not found` | Install Node; reopen terminal |
| `EBUSY` / file locked on Windows | Stop `next dev`, antivirus, then retry |
| `peer dependency` warnings | Read them; Next 16 + React 19 is intentional here |
| Accidental `sudo npm` | Fix ownership of `node_modules` |
| Wrong Node version | `nvm use 22` |

More: [../troubleshooting.md](../troubleshooting.md).
