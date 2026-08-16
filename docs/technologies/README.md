# Technologies used in Vision Church

Each file answers the same beginner questions:

1. **What is it?**
2. **Why does this project use it?** (and what we refused)
3. **How to install it?**
4. **How to use it?** — basic → this repo → advanced / real world
5. **Example from our code**
6. **Diagram** where it helps
7. **How to fix it** when it breaks

Read [../00-start-here.md](../00-start-here.md) first if you do not know the product yet.

---

## In use today (this `package.json`)

| Layer | Technology | Doc |
|---|---|---|
| Runtime | Node.js + npm | [nodejs-npm.md](./nodejs-npm.md) |
| Language | TypeScript | [typescript.md](./typescript.md) |
| UI library | React 19 | [react.md](./react.md) |
| Framework | Next.js 16 App Router | [nextjs.md](./nextjs.md) |
| Hosting | Vercel (Fluid Compute) | [vercel.md](./vercel.md) |
| CSS | Tailwind CSS v4 | [tailwind.md](./tailwind.md) |
| Components | shadcn/ui + Radix | [shadcn-radix.md](./shadcn-radix.md) |
| Icons | Lucide | [lucide.md](./lucide.md) |
| CSS helpers | clsx, CVA, tailwind-merge | [css-helpers.md](./css-helpers.md) |
| Toasts | Sonner | [sonner.md](./sonner.md) |
| Auth | Clerk | [clerk.md](./clerk.md) |
| Webhook verify | Svix | [svix.md](./svix.md) |
| Database | Neon Postgres | [neon-postgres.md](./neon-postgres.md) |
| ORM | Drizzle | [drizzle.md](./drizzle.md) |
| Files | Vercel Blob | [vercel-blob.md](./vercel-blob.md) |
| i18n | next-intl | [next-intl.md](./next-intl.md) |
| Forms | React Hook Form | [react-hook-form.md](./react-hook-form.md) |
| Validation | Zod | [zod.md](./zod.md) |
| Charts | Recharts | [recharts.md](./recharts.md) |
| Excel | ExcelJS | [exceljs.md](./exceljs.md) |
| Tests | Vitest | [vitest.md](./vitest.md) |
| Lint | ESLint | [eslint.md](./eslint.md) |
| Version control | Git | [git.md](./git.md) |
| PWA | Web app manifest | [pwa.md](./pwa.md) |
| Tooling | dotenv-cli, tsx, next-themes | [tooling-extras.md](./tooling-extras.md) |

---

## Planned / supposed to use (not fully wired yet)

| Need | Technology | Phase | Doc |
|---|---|---|---|
| Rate-limit send endpoints | Upstash Redis | 4+ | [upstash-redis.md](./upstash-redis.md) |
| Transactional email | Resend | 4 | [resend.md](./resend.md) |
| SMS / Zalo announcements | Provider TBD | 4+ | [sms-zalo.md](./sms-zalo.md) |
| PDF board reports | `@react-pdf/renderer` | 5 polish | [react-pdf.md](./react-pdf.md) |
| Online giving | Payment gateway | after finance is stable | [payment-gateway.md](./payment-gateway.md) |
| Native iOS/Android | Expo | 6 | [expo.md](./expo.md) |

Do **not** install these until the current phase needs them. Ask before adding npm packages (`AGENTS.md`).

---

## How the stack fits together

```mermaid
flowchart TB
  subgraph browser [Browser]
    React[React components]
    RHF[React Hook Form]
    Tailwind[Tailwind + shadcn]
  end

  subgraph next [Next.js on Vercel]
    Pages[App Router pages]
    Actions[Server Actions]
    Proxy[proxy.ts]
  end

  subgraph managed [Managed services]
    Clerk[Clerk]
    Neon[Neon Postgres]
    Blob[Vercel Blob]
    Upstash[Upstash - planned]
    Resend[Resend - planned]
  end

  React --> Pages
  RHF --> Actions
  Tailwind --> React
  Proxy --> Clerk
  Pages --> Actions
  Actions --> Neon
  Actions --> Blob
  Actions --> Clerk
```

---

## Suggested reading order for beginners

1. [nodejs-npm.md](./nodejs-npm.md) — you cannot run anything without this
2. [typescript.md](./typescript.md) — every file is `.ts` / `.tsx`
3. [react.md](./react.md) — UI is React
4. [nextjs.md](./nextjs.md) — files in `src/app` **are** the URLs
5. [clerk.md](./clerk.md) + [neon-postgres.md](./neon-postgres.md) + [drizzle.md](./drizzle.md)
6. [zod.md](./zod.md) + [react-hook-form.md](./react-hook-form.md)
7. [next-intl.md](./next-intl.md) + [shadcn-radix.md](./shadcn-radix.md)
8. Everything else as you touch it
