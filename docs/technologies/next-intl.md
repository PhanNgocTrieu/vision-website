# next-intl

## What is it?

**next-intl** is the internationalization (i18n) library for Next.js App Router. It:

- Puts the language in the URL (`/`, `/en`, `/ko`)
- Loads JSON message files
- Provides `t("people.save")` instead of hardcoded `"Save"`
- Supplies locale-aware `Link` / `useRouter`

Default locale for Vision Church is **Vietnamese** (`vi`). English and Korean are first-class.

There are **two** kinds of “translation” in this product:

| Kind | Where | Example |
|---|---|---|
| UI chrome | `src/i18n/messages/*.json` | Button “Lưu” / “Save” |
| Content | `translations` table in Neon | Event title in three languages |

Member **names** are never translated.

## Why this project uses it

- First-class App Router + `[locale]`
- `localePrefix: "as-needed"` so Vietnamese URLs stay short (`/people` not `/vi/people`)

**Not used:** `next-i18next` (Pages Router era), hardcoded Vietnamese only.

## How to install

Already installed (`next-intl`). Plugin in `next.config.ts`:

```ts
const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");
```

Routing config: `src/i18n/routing.ts`.

## How to use — basic

### Message files

`src/i18n/messages/vi.json` (nested keys):

```json
{
  "people": {
    "save": "Lưu",
    "givenName": "Tên"
  }
}
```

Same keys **must** exist in `en.json` and `ko.json`.

### Server Component

```tsx
const t = await getTranslations();
t("people.save");
```

### Client Component

```tsx
"use client";
const t = useTranslations();
t("people.familyName");
```

`NextIntlClientProvider` in the locale layout passes `messages` to the client.

## How to use — this repo (intermediate)

### Routing

```ts
export const routing = defineRouting({
  locales: ["vi", "en", "ko"],
  defaultLocale: "vi",
  localePrefix: "as-needed",
});
```

`localizedPath("en", "/dashboard")` → `/en/dashboard`.  
`localizedPath("vi", "/dashboard")` → `/dashboard`.

### Navigation helpers

```ts
// src/i18n/navigation.ts
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
```

Use **these** `Link`s in the app so the locale is preserved. Plain `next/link` to `/people` from `/en/dashboard` can drop `/en`.

### Request config

`src/i18n/request.ts` picks a valid locale or falls back to `vi`, then dynamic-imports `./messages/${locale}.json`.

### Proxy

After Clerk, `src/proxy.ts` returns `handleI18nRouting(req)` so unknown locales and prefixes resolve correctly.

### Locale switcher

`src/components/locale-switcher.tsx` — client component that navigates between locales.

### Clerk URLs

`ClerkProvider` gets `signInUrl={localizedPath(locale, "/sign-in")}` so Korean users land on `/ko/sign-in`.

## How to use — advanced / real world

- **ICU / interpolation:** `t("welcome", { name })` when you add variables. Avoid concatenating sentences in code (`"Hello " + name`) — Korean word order differs.
- **Dates and money:** `formatVnd` in `domain.ts` uses `Intl.NumberFormat(locale)`. Prefer `Intl` over hand-rolled separators.
- **`setRequestLocale(locale)`** in the locale layout enables static rendering per locale where possible.
- **Content translations table:** `translations` entity in schema for event/announcement fields. UI strings stay in JSON; CMS-like content can live in DB.
- **Do not** use Google Translate on names, addresses, or scripture references without a human.

```mermaid
flowchart TB
  URL["/en/people"] --> Proxy[next-intl middleware]
  Proxy --> Layout["[locale] layout locale=en"]
  Layout --> JSON[messages/en.json]
  Layout --> Page
  Page --> t["t('people.save') → Save"]
```

## Example in this project

App nav labels are **keys**, not Vietnamese strings:

```ts
{ href: "/finance", labelKey: "finance", show: hasPermission(grants, "finance.read") }
```

`AppShell` calls `t(labelKey)` so the same nav works in three languages. Permission still uses English **codes** (`finance.read`) — those are not translated; they are identifiers.

## How to fix it

| Problem | Fix |
|---|---|
| Raw key shown (`people.save`) | Missing key in that locale’s JSON |
| 404 on `/ko` | `hasLocale` / `generateStaticParams` |
| English site, Vietnamese nav | Wrong `Link` or switcher not using next-intl router |
| Clerk after login drops locale | `localizedPath` on ClerkProvider URLs |

When you add a feature, add strings to **all three** files in the same PR.
