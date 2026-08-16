# Phase 4 — Documents, news, i18n depth (setup & install)

**Status:** Blob uploads, announcements, translations, and public news are in the repo.  
**Depends on:** Phase 1. Linking a file to an event needs Phase 2 `events`.  
**Unlocks:** tài liệu, tin tức, VI/EN/KO announcement copy.  
**Does not include:** SMS/Zalo sending (provider deferred). Upstash rate limits wait until send volume is real.

Product plan: [implementation.md](../implementation.md) §12.  
Tables: [database.md](../database.md) Phase 4 SQL.

---

## 1. What this phase is

Document library (Vercel Blob; URL stored on `documents`), announcements on the web, optional email via Resend, and translated title/body fields (`translations`). Public visitors only see `visibility = public` and published news.

| Route | Notes |
|---|---|
| `/documents` | Logged-in library; upload needs `documents.write` |
| `/announcements` | Staff create/list announcements |
| `/news` | **Public** list (not behind Clerk) |

Staff manage news at `/announcements`. Visitors read `/news`.

---

## 2. What you need

Everything in [phase-1.md](./phase-1.md), plus:

| Need | Why |
|---|---|
| `BLOB_READ_WRITE_TOKEN` | Upload to Vercel Blob (`public` vs `private` from visibility) |
| `RESEND_API_KEY` + `RESEND_FROM` | Optional. Without them, email rows stay `pending` / are skipped |
| Phase 4 tables | `documents`, `announcements`, `notifications`, `translations` |

Copy names from `.env.example` into `.env.local`. Never commit `.env.local`.

---

## 3. Platform install

Same as Phase 0. If Git/Node/npm are missing, follow **§2 in [phase-0.md](./phase-0.md)** for macOS, Windows, and Linux, then:

```bash
cd vision-church-website
npm install
```

---

## 4. Packages introduced in Phase 4

Already in root `package.json`.

| Package | Role |
|---|---|
| `@vercel/blob` | `put()` for sermon notes, forms, photos |

```bash
npm install @vercel/blob
```

Email uses `fetch` to the Resend HTTP API — no extra npm package.

---

## 5. One-time services

1. Vercel project already linked (Phase 0).
2. Marketplace or dashboard: add **Vercel Blob**.
3. Pull env:

```bash
vercel env pull .env.local --yes
```

Confirm `.env.local` has `BLOB_READ_WRITE_TOKEN` (never paste the value into git or chat).

Optional: [Resend](https://resend.com) domain + API key → `RESEND_API_KEY`, `RESEND_FROM` (for example `Vision Church <noreply@your-domain>`).

### SMS / Zalo decision (this phase)

**Web first, then email.** SMS and Zalo are **not** sent here. When the church is ready, pick one:

- SMS: Twilio or a Vietnam SMS gateway
- Zalo: Official Account / ZNS

Until then, `notifications` stores `web` (and `email` if Resend is configured). Do not add Upstash until send volume needs rate limits.

---

## 6. Database and commands

**macOS / Linux / Windows**

```bash
npm install
npm run db:push
npm run db:seed
npm run dev
```

Seed adds `documents.read` / `documents.write`, `news.read` / `news.write`.

Visibility rules (`src/server/domain.ts`):

- `public` — anyone, including `/news`
- `members` — signed-in users
- `leaders` — pastor, super_admin, treasurer, dept_leader

---

## 7. How to verify

| Check | Expected |
|---|---|
| `/documents` | Leader uploads a form; URL is a Blob URL |
| Visibility | Member cannot open `leaders` files; public files show on `/news` |
| `/announcements` | Vietnamese post + optional EN/KO title and body |
| `/news` (logged out) | Only published public announcements and public documents |
| Email | Without Resend keys, no crash; notifications stay `pending` or web-only |

```bash
npm test
npm run lint -- --fix
npm run build
```

Visibility tests: `tests/server/domain.test.ts`.

---

## 8. Routes added in this phase

| Route | Who |
|---|---|
| `/documents` | `documents.read` (Clerk) |
| `/announcements` | `news.read` (Clerk) |
| `/news` | Public; no login |

---

## 9. Troubleshooting

| Symptom | What to try |
|---|---|
| Upload fails / 403 from Blob | Set `BLOB_READ_WRITE_TOKEN`; `vercel env pull .env.local --yes` |
| Public `/news` empty | Announcement must be published (`publish` checked) |
| Member sees a leaders file | Check `documents.visibility` and `canViewDocument` |
| Email never sends | `RESEND_API_KEY` and `RESEND_FROM` both required |
| `relation "documents" does not exist` | Phase 4 SQL not applied — see [database.md](../database.md) §11 |
