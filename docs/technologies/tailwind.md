# Tailwind CSS

## What is it?

**Tailwind** is a CSS framework of **utility classes**. Instead of writing a `.card { padding: 1rem }` file for every widget, you write:

```tsx
<div className="grid max-w-2xl gap-4 sm:grid-cols-2">
```

- `grid` — CSS grid
- `max-w-2xl` — max width
- `gap-4` — spacing
- `sm:grid-cols-2` — two columns from the `sm` breakpoint up

This project uses **Tailwind v4** (`@tailwindcss/postcss`, `tailwindcss` v4) with tokens in `src/app/globals.css` (shadcn CSS variables).

## Why this project uses it

- Fast to match a calm church UI (navy, warm off-white, gold accents)
- shadcn/ui is built on Tailwind
- Responsive: public site generous, ChMS compact but **44px** tap targets (`h-11` on inputs)

**Not used:** MUI, Bootstrap, hand-rolled CSS-in-JS as the system.

## How to install

Already wired. Tailwind v4 uses PostCSS:

- `postcss.config.mjs` — `@tailwindcss/postcss`
- `src/app/globals.css` — `@import "tailwindcss"` (v4 style) plus theme variables

You do **not** need a `tailwind.config.js` for v4 in this scaffold (`components.json` has `"config": ""`).

To add Tailwind to a new app (reference only):

```bash
npm install tailwindcss @tailwindcss/postcss
```

## How to use — basic

| Class | Meaning |
|---|---|
| `flex`, `grid` | layout |
| `gap-2`, `p-4`, `mt-6` | spacing scale |
| `text-sm`, `font-medium` | type |
| `bg-background`, `text-foreground` | theme tokens (shadcn) |
| `hidden md:block` | responsive visibility |
| `h-11` | 44px height (mobile tap) |
| `w-fit`, `max-w-2xl` | widths |
| `rounded-lg`, `border` | chrome |

Hover/focus: `hover:bg-accent`, `focus-visible:ring-2`.

**Do not** scatter raw hex (`#1e3a5f`) in components. Use CSS variables from `globals.css` so light/dark and branding stay consistent.

## How to use — this repo (intermediate)

### Theme tokens

shadcn maps:

- `--background` warm off-white
- `--primary` deep navy / forest (see `globals.css`)
- `--font-sans` Be Vietnam Pro
- `--font-kr` Noto Sans KR

`className="bg-background font-sans text-foreground"` on `<body>`.

### `cn()` helper

```ts
import { cn } from "@/lib/utils";
<div className={cn("grid gap-2", className)} />
```

Merges classes and resolves conflicts (`px-2` vs `px-4`) via `tailwind-merge`. See [css-helpers.md](./css-helpers.md).

### Responsive ChMS

`sm:grid-cols-2` on person form: one column on a phone in a hallway, two on a laptop.

### Native select

Some forms use `className="native-select"` defined in `globals.css` so selects match inputs without extra JS.

## How to use — advanced / real world

- **@theme** in Tailwind v4: design tokens in CSS, not a huge JS config.
- **Dark mode:** `next-themes` is installed; church branding may stay light-first. If you enable dark, use `class` strategy and token variables — not inverted photos of people.
- **Do not use `@apply` everywhere** — it recreates CSS spaghetti. Utilities in JSX are the default.
- **Print reports:** `/reports/print` may need `@media print` rules; keep them in globals.

### Accessibility

Contrast should meet AA. Gold/amber is **accent only**, not body text on white.

## Example in this project

```tsx
<form className="grid max-w-2xl gap-4">
  <div className="grid gap-4 sm:grid-cols-2">
    <Input className="h-11" {...form.register("familyName")} />
  </div>
  <Button type="submit" className="h-11 w-fit">
    {t("people.save")}
  </Button>
</form>
```

## How to fix it

| Problem | Fix |
|---|---|
| Classes do nothing | `globals.css` not imported from `app/layout.tsx` |
| `bg-primary` wrong color | Token in `globals.css`, not the class name |
| Conflict `p-2 p-4` | Use `cn()` so merge keeps one |
| Huge bundle | Unused classes are tree-shaken; don’t generate infinite dynamic class names like `p-${n}` |

Next: [shadcn-radix.md](./shadcn-radix.md).
