# React 19

## What is it?

**React** is a library for building user interfaces from **components** — functions that return markup (JSX).

```tsx
export const BrandMark = () => <span>Hội Thánh Vision</span>;
```

When data changes, React **re-renders** that component. You do not manually patch the DOM.

**React DOM** (`react-dom`) draws those components in the browser. Next.js uses React on the **server** too (Server Components) to send HTML first.

## Why this project uses it

- Next.js App Router is a React framework.
- shadcn/ui, React Hook Form, and Recharts are React libraries.
- Church UI is forms, tables, calendars — component reuse matters.

**Not used:** Vue, Svelte, or a PHP template site.

## How to install

Already in `package.json` (`react` and `react-dom` 19.x). `npm install` is enough.

## How to use — basic

### A component is a function

```tsx
export const StatCard = ({ label, value }: { label: string; value: number }) => (
  <div>
    <p>{label}</p>
    <strong>{value}</strong>
  </div>
);
```

### JSX

`className` not `class`. `htmlFor` not `for`. Self-close void tags: `<Input />`.

### Lists need keys

```tsx
{statuses.map((status) => (
  <option key={status.id} value={status.id}>
    {status.label}
  </option>
))}
```

`key` must be stable (id), not the array index if the list can reorder.

### Events

```tsx
<button type="submit" disabled={form.formState.isSubmitting}>
  Save
</button>
```

## How to use — this repo (intermediate)

### Server Components vs Client Components

| | Server Component (default) | Client Component (`"use client"`) |
|---|---|---|
| Where it runs | Server (Node on Vercel) | Browser |
| Can call `getDb()` | Via server modules, not in the component tree mixed with hooks | **No** |
| Can use `useState` / `useForm` | No | Yes |
| Example | `people/page.tsx` | `person-form.tsx` |

Pages fetch data on the server and pass **props** into client forms.

```mermaid
flowchart TB
  Page["people/page.tsx - Server Component"]
  Form["PersonForm - use client"]
  Action["createPerson - Server Action"]

  Page -->|statuses, defaultValues| Form
  Form -->|onSubmit values| Action
```

### Rules of Hooks

Only call `useForm`, `useTranslations`, `useState` at the top of a client component, not inside loops or conditions.

### Children

Layouts wrap pages:

```tsx
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
```

### Keep files small

`AGENTS.md`: components under **150 lines**. Split a form if it grows (`PersonForm` + `CreatePersonForm` wrapper).

## How to use — advanced / real world

### React 19 + Next.js

- **Server Actions** as async functions passed to forms.
- **`use()`** for promises in some patterns (this repo mostly `await` in async Server Components).
- **`cache()`** from React wraps `loadAccessContext` in `session.ts` so one request does not hit the DB twice for the same user.

```ts
export const getAccessContext = cache(loadAccessContext);
```

### Composition over inheritance

There are no React `class` components here. Share UI by nesting (`Field` inside `PersonForm`).

### Accessibility

shadcn/Radix handles much of this. Still: every input needs a `Label`. Do not use click-only icons without text for critical actions.

### Performance

- Do not put `"use client"` on a huge tree if only a button needs it.
- Server Components send less JavaScript to phones in the sanctuary hallway.

## Example in this project

`PersonForm` is a client component: it needs `useForm` and `useTranslations`.

```tsx
"use client";

export const PersonForm = ({ defaultValues, statuses, onSubmit }: Props) => {
  const t = useTranslations();
  const form = useForm<PersonFormValues>({
    resolver: zodResolver(personFormSchema),
    defaultValues: { givenName: "", /* ... */ ...defaultValues },
  });

  return (
    <form onSubmit={form.handleSubmit(async (values) => {
      await onSubmit(values);
    })}>
      {/* fields */}
    </form>
  );
};
```

The **page** (server) defines `onSubmit` as a call to `createPerson`. The form does not import `getDb`.

## How to fix it

| Problem | Fix |
|---|---|
| `useForm is not a function` / hooks error | File missing `"use client"` or hooks used in a Server Component |
| Hydration mismatch | Server HTML ≠ first client render (random ids, `Date.now()`, locale) |
| Extra client JS | Move data fetching up to the page |
| Infinite re-render | `setState` during render; fix in an event handler |

Next read: [nextjs.md](./nextjs.md) — how React files become URLs.
