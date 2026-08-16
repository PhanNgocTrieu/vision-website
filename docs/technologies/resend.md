# Resend (planned email)

**Status:** `.env.example` already has `RESEND_API_KEY` and `RESEND_FROM`. Phase 4 tracker includes **basic email notifications**. Full sending + rate limit may still be incomplete. Ask before adding the npm package if it is not in `package.json`.

## What is it?

**Resend** is an email API for transactional mail: “you were assigned a task”, “Sunday reminder”. You send HTTP; Resend delivers to inboxes.

It is **not** Gmail for the pastor. It is **app-generated** email.

## Why this project would use it

- Members do not live in the dashboard all week
- `notifications` table has `channel = 'email'`
- Simpler than running postfix on a VPS

**Not used:** scraping a personal Gmail, storing SMTP passwords in the client.

## How to install (when enabling)

```bash
# ASK FIRST
npm install resend
```

1. Create a Resend account, verify the church domain (SPF/DKIM).
2. `RESEND_FROM=Hội Thánh Vision <noreply@yourdomain.org>`
3. Store API key in Vercel env, not Git.

## How to use — basic

```ts
import { Resend } from "resend";
const resend = new Resend(process.env.RESEND_API_KEY);

await resend.emails.send({
  from: process.env.RESEND_FROM!,
  to: person.email,
  subject: title,
  html: body,
});
```

Only from Server Actions / cron — never from `"use client"`.

## Intermediate (this data model)

1. Insert `notifications` row `status: pending`
2. Check permission + Upstash rate limit
3. Send via Resend
4. Set `sentAt` / `failed`

Do not email people marked deleted. Honor `preferredLocale` for template language (`vi`/`en`/`ko` JSON or DB translations).

## Advanced / real world

- Bounce handling webhooks
- Unsubscribe / legal notices if you email seekers (pastoral care vs spam)
- Batch Sunday reminders with Cron, not a loop in a user click without limits

## How to fix it

| Problem | Fix |
|---|---|
| 403 domain | Verify domain in Resend |
| Goes to spam | DKIM/SPF; don’t spoof gmail.com as From |
| No email on person | Skip; don’t fail the whole announcement |

See `notifications` in `src/db/schema.ts`.
