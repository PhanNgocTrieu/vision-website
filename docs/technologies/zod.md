# Zod

## What is it?

**Zod** is a **schema** library: you describe the shape of data, and Zod **parses** unknown input at runtime.

TypeScript types disappear when the app runs. A malicious or buggy client can POST `{ givenName: 123 }`. Zod rejects it.

```ts
const personFormSchema = z.object({
  givenName: z.string().trim().min(1),
  preferredLocale: z.enum(["vi", "en", "ko"]),
});

personFormSchema.safeParse(input);
```

`safeParse` returns `{ success: true, data }` or `{ success: false, error }` — no throw. This repo uses that in Server Actions.

## Why this project uses it

- **One schema** for the form (React Hook Form) and the Server Action
- Church classifications and locales are closed lists — `z.enum` matches SQL CHECKs
- Safer than “trust the client” or validate only in the browser

**Not used:** Yup as the standard, server with no validation.

## How to install

Already: `zod` plus `@hookform/resolvers` (bridge to RHF).

```bash
npm install zod @hookform/resolvers
```

This project is on **Zod 3**. Zod 4 exists; do not upgrade casually.

## How to use — basic

```ts
import { z } from "zod";

const schema = z.object({
  email: z.union([z.string().email(), z.literal("")]).optional(),
  progressPercent: z.coerce.number().int().min(0).max(100).optional(),
});

type Values = z.infer<typeof schema>;
```

Useful APIs here:

| API | Meaning |
|---|---|
| `.trim().min(1)` | required non-empty string |
| `.uuid()` | person/event ids |
| `.enum([...])` | exact allowed strings |
| `.coerce.number()` | HTML forms send strings |
| `.optional()` | field may be absent |
| `.safeParse` | do not throw |

## How to use — this repo (intermediate)

All form schemas live in **`src/server/validation.ts`** so client forms can import types **without** importing `getDb`. (The file is Zod-only — safe for `"use client"`.)

```ts
const parsed = personFormSchema.safeParse(input);
if (!parsed.success) {
  throw new ActionError("INVALID", 400);
}
```

`emptyToUndefined` converts `""` to `undefined` so optional DB columns stay `NULL`.

### Keep Zod and SQL in sync

`classification` enum in Zod must match `people_classification_check` in `schema.ts`. If you add `'guest'`, change **both** (ask first for schema).

## How to use — advanced / real world

- **`.superRefine`:** cross-field rules (internship end date required when status is intern).
- **`.transform`:** parse `"2026-08-17"` to `Date` once, not in every action.
- **Shared error map:** later, map Zod issues to `t("errors.required")` for i18n.
- **Never `as PersonFormValues`** on raw `FormData` — parse it.
- **Discriminated unions** for finance `direction: 'in' | 'out'` with different required fields.

```mermaid
flowchart LR
  Browser[Form values] --> RHF[zodResolver]
  RHF -->|invalid| UI[Field errors]
  RHF -->|valid| Action[Server Action]
  Action --> Zod2[safeParse again]
  Zod2 -->|invalid| INVALID
  Zod2 -->|valid| DB
```

Validate **twice**: UX on the client, **security** on the server. Skipping server parse is a bug.

## Example in this project

```ts
export const personFormSchema = z.object({
  givenName: z.string().trim().min(1),
  familyName: z.string().trim().min(1),
  preferredLocale: z.enum(["vi", "en", "ko"]),
  classification: z.enum([
    "seeker", "believer", "member", "intern", "child", "alumni",
  ]),
  // ...
});
export type PersonFormValues = z.infer<typeof personFormSchema>;
```

`PersonForm` uses `zodResolver(personFormSchema)` so the same rules drive red outlines.

## How to fix it

| Problem | Fix |
|---|---|
| Always `INVALID` | Log `parsed.error.flatten()` in dev; empty strings vs uuid |
| Email fails on empty | Use `union` with `literal("")` like this repo |
| Number is `NaN` | `z.coerce.number()` on select/input |
| Client/server disagree | Import the **same** schema; do not duplicate |

Next: [react-hook-form.md](./react-hook-form.md).
