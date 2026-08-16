# CSS helpers: clsx, tailwind-merge, CVA

## What are they?

Three tiny libraries that make Tailwind components maintainable.

| Library | Job |
|---|---|
| **clsx** | Build `className` strings from conditions |
| **tailwind-merge** (`twMerge`) | If you pass `p-2` and `p-4`, keep one |
| **class-variance-authority** (CVA) | Button variants: `default`, `outline`, `destructive` |

Together in `src/lib/utils.ts`:

```ts
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

shadcn `Button` uses CVA internally.

## Why this project uses them

Without `cn()`, `<Button className="px-8" />` might not override the default `px-4`. Church UI needs that for `h-11` tap targets.

## How to install

Already: `clsx`, `tailwind-merge`, `class-variance-authority`.

## How to use — basic

```tsx
<div className={cn("grid gap-2", isError && "text-destructive")} />
```

## Intermediate (this repo)

Always use `cn()` when a component accepts `className` prop. Pattern in `ui/button.tsx`.

## Advanced

CVA `compoundVariants` (e.g. `size=lg` + `variant=outline`). Do not invent a second `cn` helper.

## How to fix it

If two padding classes both appear in the DOM, you forgot `twMerge` / `cn`.
