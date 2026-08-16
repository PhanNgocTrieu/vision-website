# Phase 0 — Foundation (setup & install)

**Status:** app scaffolded. Clerk keys + Vercel project link are still required on a new machine.  
**Unlocks:** public site shell, sign-in, empty dashboard, i18n, Neon connection.  
**Does not include:** people CRUD, events, finance.

Product plan: [implementation.md](../implementation.md) §8.

---

## 1. What this phase needs

| Need | Why |
|---|---|
| **Git** | Clone the repo |
| **Node.js 20+** (22 LTS recommended) | Next.js 16 and `@neondatabase/serverless` |
| **npm** | Comes with Node. This repo uses npm, not pnpm/yarn |
| **Vercel account** | Hosting, env, Marketplace |
| **Neon Postgres** | Church data (`DATABASE_URL`) |
| **Clerk application** | Email + phone login. No password column in our DB |

Optional on first clone: a Neon project named `vision-church` may already exist for this church. Prefer `vercel env pull` over copying secrets by hand.

---

## 2. Install Git + Node on each platform

Use **Node 22 LTS**. Avoid Node 18 (deprecated). Node 25 works for local `dev` but some CLIs warn about engines; 22 is the safest shared version.

### macOS

```bash
# Homebrew: https://brew.sh
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

brew install git node@22
echo 'export PATH="/opt/homebrew/opt/node@22/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc

git --version
node -v   # expect v22.x
npm -v
```

Apple Silicon vs Intel: Homebrew prefix is `/opt/homebrew` (Apple Silicon) or `/usr/local` (Intel). Use the path `brew --prefix node@22` if unsure.

### Windows (10/11)

**Option A — winget (built in):**

```powershell
winget install --id Git.Git -e
winget install --id OpenJS.NodeJS.LTS -e
```

Close and reopen PowerShell (or Windows Terminal), then:

```powershell
git --version
node -v
npm -v
```

**Option B — nvm-windows** (if you need several Node versions): install from [nvm-windows](https://github.com/coreybutler/nvm-windows/releases), then `nvm install 22` and `nvm use 22`.

Enable **Developer Mode** or long paths if `npm install` fails on deep `node_modules` paths.

### Linux (Ubuntu / Debian)

```bash
sudo apt update
sudo apt install -y git curl

# nvm (recommended): https://github.com/nvm-sh/nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
source ~/.bashrc   # or ~/.zshrc

nvm install 22
nvm use 22
nvm alias default 22

git --version
node -v
npm -v
```

Fedora / RHEL: `sudo dnf install git` then the same nvm steps.

---

## 3. Clone and install app packages

From the machine that will run the site:

```bash
git clone <this-repo-url>
cd vision-church-website
git checkout feature/phase-0-1-foundation   # or the current working branch

npm install
```

`npm install` reads `package.json` / `package-lock.json`. You do **not** need to type each package name unless you are recreating the app from scratch.

### Packages introduced in Phase 0

| Package | Role |
|---|---|
| `next` `react` `react-dom` | App Router UI |
| `typescript` `eslint` `eslint-config-next` | Types and lint |
| `tailwindcss` `@tailwindcss/postcss` | Styling |
| `shadcn` `radix-ui` `class-variance-authority` `clsx` `tailwind-merge` `lucide-react` `tw-animate-css` | shadcn/ui (Radix) |
| `@clerk/nextjs` | Login (email + phone) |
| `next-intl` | `vi` / `en` / `ko` |
| `drizzle-orm` `@neondatabase/serverless` | Neon client via `getDb()` |
| `next-themes` `sonner` | Toasts / theme helpers from shadcn |

If you had to install them by hand (empty folder, not this repo):

```bash
npx create-next-app@latest . --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --yes --disable-git
npx shadcn@latest init -d --base radix
npx shadcn@latest add button card input label textarea select switch tabs dialog alert-dialog sheet dropdown-menu badge separator skeleton table sonner progress -y
npm install @clerk/nextjs next-intl drizzle-orm @neondatabase/serverless
```

### Global CLI (all platforms, after Node works)

```bash
npm i -g vercel
vercel --version
```

On Linux/macOS, if `vercel` is not on `PATH`, use `npx vercel` instead of a global install.

---

## 4. Environment and services

1. Copy the template:

   **macOS / Linux**

   ```bash
   cp .env.example .env.local
   ```

   **Windows PowerShell**

   ```powershell
   Copy-Item .env.example .env.local
   ```

2. Sign in and link the Vercel project:

   ```bash
   vercel login
   vercel link
   ```

3. Marketplace (preferred) or dashboard:

   ```bash
   vercel integration add neon
   vercel integration add clerk
   vercel env pull .env.local --yes
   ```

4. Confirm `.env.local` has **names** (never paste values into git or chat):

   - `DATABASE_URL`
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - `CLERK_SECRET_KEY`
   - `NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in`
   - `NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up`
   - `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/dashboard`
   - `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/dashboard`

`CLERK_WEBHOOK_SECRET` can wait until the webhook is configured (Phase 1 still works via first-login sync).

Never commit `.env.local`.

---

## 5. Run Phase 0 locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Check | Expected |
|---|---|
| Home | Vietnamese welcome, service-time placeholder, **Đăng nhập** |
| Language switch | `vi` / `en` / `ko` |
| `/sign-in` | Clerk form (email and phone) |
| After sign-in | `/dashboard` with empty/zero cards |

If Clerk keys are missing, the public home still loads; sign-in will fail until keys are set.

```bash
npm run build
npm test
npm run lint -- --fix
```

Preview deploy (after `vercel login` + `vercel link`):

```bash
vercel deploy
```

---

## 6. Design tokens (already in the repo)

Warm off-white background, navy primary, gold/amber accent in `src/app/globals.css`. Fonts: **Be Vietnam Pro** + **Noto Sans KR** (loaded in `src/app/[locale]/layout.tsx`). No extra font packages to install.
