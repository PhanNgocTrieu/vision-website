# Sonner (toasts)

## What is it?

**Sonner** shows small **toast** notifications (“Saved”, “No permission”). shadcn wraps it as `src/components/ui/sonner.tsx`.

The locale layout renders `<Toaster />` once so any client page can `toast.success(...)`.

## Why this project uses it

Feedback without blocking `alert()`. Works with the church theme.

## How to install

Already `sonner`. `npx shadcn add sonner` copied the wrapper.

## How to use — basic

```tsx
"use client";
import { toast } from "sonner";

toast.success(t("people.saved"));
toast.error(t("errors.forbidden"));
```

Call from client components after a Server Action returns or throws. Map `ActionError` messages to i18n keys — do not toast raw `"FORBIDDEN"` in production UI if you can help it.

## Intermediate / advanced

- `Toaster` already inside `NextIntlClientProvider` — toasts can use current locale if you pass translated strings
- Do not toast on every keystroke
- Prefer inline field errors for Zod; toasts for **whole-form** success/fail

## How to fix it

No toasts: missing `<Toaster />` in layout, or calling `toast` on the server.
