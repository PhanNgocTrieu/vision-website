# React Hook Form

## What is it?

**React Hook Form (RHF)** manages form state in the browser: register inputs, track errors, handle submit, disable the button while saving.

It is **uncontrolled-friendly** (`register`) which keeps re-renders low on large people forms.

**`@hookform/resolvers/zod`** connects RHF to Zod so the resolver uses `personFormSchema`.

## Why this project uses it

- Shared Zod schemas with Server Actions
- Less boilerplate than raw `useState` per field
- Works with shadcn `Input` / `Button`

**Not used:** Formik as the standard, uncontrolled-only native forms without validation.

## How to install

Already:

```bash
npm install react-hook-form @hookform/resolvers
```

Must be in a `"use client"` component (`useForm` is a hook).

## How to use — basic

```tsx
const form = useForm<PersonFormValues>({
  resolver: zodResolver(personFormSchema),
  defaultValues: { givenName: "", familyName: "", /* ... */ },
});

<form onSubmit={form.handleSubmit(onSubmit)}>
  <Input {...form.register("familyName")} />
  <Button disabled={form.formState.isSubmitting}>Save</Button>
</form>
```

`handleSubmit` runs Zod first; `onSubmit` only receives valid values.

## How to use — this repo (intermediate)

`PersonForm` is **presentational**: it receives `onSubmit: (values) => Promise<void>` from a parent.

- `create-person-form.tsx` calls `createPerson(values)` then navigates.
- `edit-person-form.tsx` calls `updatePerson(id, values)`.

That keeps `PersonForm` under 150 lines and reusable.

Native `<select>` is registered the same way as `Input`. For shadcn Select (Radix), you often need `Controller` because the value is not a native input — if you switch dropdowns, use `Controller`.

File uploads (documents) may use `FormData` directly instead of RHF — see `uploadDocument`. Both patterns are valid.

## How to use — advanced / real world

- **`Controller`:** Radix Select, date pickers, checkboxes groups.
- **`useFieldArray`:** task assignees, checklist items.
- **`reset(defaultValues)`** when navigating from create → edit with cached component.
- **Set errors from the server:** if Action throws `INVALID`, `form.setError("root", ...)`.
- **Dirty fields:** warn before leaving an unsaved person record (not built yet).
- **Performance:** `register` over `watch()` on every keystroke unless you need live preview.

```mermaid
sequenceDiagram
  participant User
  participant RHF
  participant Zod
  participant Action
  User->>RHF: Submit
  RHF->>Zod: resolver
  alt invalid
    Zod-->>RHF: field errors
  else valid
    RHF->>Action: values
    Action-->>RHF: done / throw
  end
```

## Example in this project

See `src/components/people/person-form.tsx` — `useTranslations` + `useForm` + `register` + `h-11` inputs.

## How to fix it

| Problem | Fix |
|---|---|
| Hooks error | Missing `"use client"` |
| Select always empty | Uncontrolled vs Radix; use `Controller` |
| `defaultValues` stale | `key={person.id}` on the form to remount |
| Submit with invalid data on server | Action must `safeParse` anyway |

Pair with [zod.md](./zod.md).
