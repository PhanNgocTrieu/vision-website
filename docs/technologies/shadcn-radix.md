# shadcn/ui and Radix

## What is it?

**Radix UI** is a set of **accessible, unstyled** primitives: Dialog, Dropdown, Tabs (keyboard, focus trap, ARIA).

**shadcn/ui** is not an npm component library you import from `node_modules` as a black box. The CLI **copies** component source into `src/components/ui/`. You **own** the files. They are styled with Tailwind + **class-variance-authority**.

This repo’s `components.json`:

- style: `radix-nova`
- `rsc: true` (React Server Components friendly)
- `base` Radix
- aliases `@/components`, `@/components/ui`

```mermaid
flowchart LR
  CLI[npx shadcn add dialog] --> File[src/components/ui/dialog.tsx]
  File --> Radix[Radix primitive]
  File --> TW[Tailwind classes]
  App[Your page] --> File
```

## Why this project uses it

- Accessible calendar/dialogs without building focus management
- Church branding is CSS variables, not fighting MUI’s Material look
- Source in-repo → we can keep components under 150 lines and split if needed

**Not used:** MUI, Ant Design, Chakra.

## How to install

Already initialized. To add another primitive (**ask first** if it adds dependencies):

```bash
npx shadcn@latest add table -d --base radix
```

`-d` = defaults. `--base radix` matches the skill/router.

Init (already done; do not re-init blindly):

```bash
npx shadcn@latest init -d --base radix
```

Icons: Lucide (`iconLibrary` in `components.json`). See [lucide.md](./lucide.md).

## How to use — basic

```tsx
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

<Label>Email</Label>
<Input type="email" />
<Button type="submit">Save</Button>
```

`Button` variants (`default`, `outline`, `destructive`) come from CVA in `button.tsx`.

## How to use — this repo (intermediate)

### What is already added

Look at `src/components/ui/`: button, input, textarea, select, card, table, dialog, alert-dialog, sheet, tabs, dropdown-menu, badge, skeleton, separator, progress, switch, label, sonner.

### Product components vs ui

| Folder | Job |
|---|---|
| `components/ui/` | Generic primitives |
| `components/people/` | Church-specific forms/tables |
| `components/app-shell.tsx` | Logged-in chrome |

Do not put `getDb()` in either. Pages/actions do data.

### Dialogs and sheets

Destructive actions (soft-delete person) use **alert-dialog** so keyboard users confirm. Sheets/drawers are for mobile filters if you add them.

### Tables

People list: `people-table.tsx` + shadcn `Table`. On small screens, prefer cards or horizontal scroll — keep tap targets.

## How to use — advanced / real world

- **Composition:** Radix `Dialog.Root` / `Trigger` / `Content`. Do not replace with a random `div` modal — you will break a11y.
- **Controlled vs uncontrolled:** prefer the patterns already in `ui/dialog.tsx`.
- **Theming:** change CSS variables in `globals.css`, not 50 copies of `bg-blue-600`.
- **Do not upgrade by rewriting ui files from memory.** Re-run `shadcn add` or merge upstream carefully.
- **rsc: true:** many primitives still need `"use client"` because they use state. That is OK. Keep **pages** as Server Components.

### Design system notes (from implementation.md)

Calm, trustworthy, readable on a phone. Empty states (`empty-state.tsx`) + permission empty (`permission-empty.tsx`) are part of the system, not afterthoughts.

## Example in this project

```tsx
<Button type="submit" className="h-11 w-fit" disabled={form.formState.isSubmitting}>
  {t("people.save")}
</Button>
```

Same `Button` on public and ChMS pages. Copy (`t(...)`) changes; the primitive does not.

## How to fix it

| Problem | Fix |
|---|---|
| `Button is not a function` | Wrong import path; use `@/components/ui/button` |
| Dialog not opening | Missing `"use client"` on the parent that holds state |
| Styles look unstyled | Tailwind/globals not loaded |
| Hydration warning on ids | Radix generates ids; wrap consistently; don’t duplicate `id` |

Quality bar after many TSX edits: React best practices (structure, a11y, hooks). Keep files short.
