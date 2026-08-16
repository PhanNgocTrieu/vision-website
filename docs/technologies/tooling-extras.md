# Extra tooling: dotenv-cli, tsx, next-themes

Small packages that are easy to ignore and then trip over.

---

## dotenv-cli

**What:** loads a `.env` file into the environment for **one command**.

**Why:** `drizzle-kit` and `tsx src/db/seed.ts` do not automatically read `.env.local` the way Next.js does.

**Use:**

```bash
dotenv -e .env.local -- drizzle-kit push
```

That is `npm run db:push`. Without it: `DATABASE_URL is not set`.

**Fix:** run seed/push via npm scripts, not bare `drizzle-kit`.

---

## tsx

**What:** runs TypeScript files directly (`src/db/seed.ts`) without `tsc` first.

**Why:** seed is a script, not a Next.js page.

**Use:** `npx tsx src/db/seed.ts` (after env is loaded).

**Advanced:** do not use `tsx` as the production server; `next start` is production.

---

## next-themes

**What:** React helper for light/dark/system theme (`class` on `<html>`).

**Why:** listed in dependencies for shadcn theming. The church product is **light-first** (warm paper, navy). Dark mode is optional polish.

**Use:** wrap with `ThemeProvider` only if you add a toggle. Tokens must exist in `globals.css` for `.dark`.

**Do not** invert photos of people or destroy contrast on gold accents.

---

## Type packages

`@types/node`, `@types/react`, `@types/react-dom` — TypeScript definitions. You do not import them; the compiler does.

---

## tw-animate-css

Animation utilities used by newer shadcn styles. If animations disappear, the import in `globals.css` is missing.
