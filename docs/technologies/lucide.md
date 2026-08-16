# Lucide React

## What is it?

**Lucide** is an icon set as React components (`User`, `Calendar`, `ChevronDown`). `components.json` sets `"iconLibrary": "lucide"`. shadcn buttons and nav use it.

## Why this project uses it

- Consistent stroke icons
- Tree-shakeable imports
- Default for shadcn

**Not used:** Font Awesome CSS, random SVG copies in 20 files.

## How to install

Already `lucide-react`.

```tsx
import { Users } from "lucide-react";
<Users className="size-4" aria-hidden />
```

If the icon is the **only** label, add `aria-label` on the button. Decorative icons next to text: `aria-hidden`.

## Basic → advanced

- `className="size-4"` with Tailwind
- Do not animate 50 icons on the dashboard
- Prefer text + icon for “Xóa” (delete) so color-blind users are not lost

## How to fix it

Wrong icon name: check [https://lucide.dev](https://lucide.dev). Import the named export; do not use a mega `icons` object.
