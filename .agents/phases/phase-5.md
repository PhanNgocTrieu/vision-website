# Phase 5 — Discipleship, missions, reports, PWA (setup & install)

**Status:** tracks, campaigns, audit log, reports hub, and web app manifest are in the repo.  
**Depends on:** Phases 2–4 (attendance, finance, tasks feed the reports hub).  
**Unlocks:** leadership pack, installable web app.  
**Does not include:** native iOS/Android (Phase 6 — only after this web app is used in real church life).

Product plan: [implementation.md](../implementation.md) §13.  
Tables: [database.md](../database.md) Phase 5 SQL.

---

## 1. What this phase is

Discipleship tracks (sessions + enrollments + mentor), mission campaigns and outreach contacts/activities, `audit_logs` on people and finance changes, a reports hub (Excel + browser print/PDF), and a PWA so phones can “Add to Home Screen”.

| Route | Notes |
|---|---|
| `/discipleship` | Tracks |
| `/discipleship/[id]` | Sessions, enrollments, progress |
| `/missions` | Campaigns |
| `/missions/[id]` | Contacts + activities (Zalo / visit / call as source text) |
| `/reports` | Members by status/unit, attendance, intern dates, overdue tasks, finance, track completion |
| `/reports/print` | Print-friendly page → browser “Save as PDF” |
| `/audit` | Admin log viewer |

PWA: `src/app/manifest.ts` + `public/icon.svg` → `/manifest.webmanifest`.

---

## 2. What you need

Same accounts as Phases 0–4. No extra cloud product for PWA.

| Need | Why |
|---|---|
| Working `DATABASE_URL` | `discipleship_*`, `mission_campaigns`, `outreach_*`, `audit_logs` |
| `reports.read` / `audit.read` | Seeded onto pastor / super_admin (treasurer also gets `reports.read`) |
| ExcelJS (Phase 3) | `/reports` Excel download |
| People already in the directory | Enrollments and outreach can link to `people` |

PDF is **not** a new npm package. Use Print on `/reports/print`.

---

## 3. Platform install

Same as Phase 0. If Git/Node/npm are missing, follow **§2 in [phase-0.md](./phase-0.md)** for macOS, Windows, and Linux, then:

```bash
cd vision-church-website
npm install
```

On a phone, open the deployed (or local-network) site in Safari / Chrome and use **Add to Home Screen**. `localhost` install support varies by browser.

---

## 4. Packages introduced in Phase 5

None. Manifest and icon are source files:

- `src/app/manifest.ts`
- `public/icon.svg`

Do not add Expo, React Native, or Capacitor in this phase.

---

## 5. One-time services

None. Audit rows are written in Postgres when staff soft-delete a person or create/soft-delete a finance transaction.

---

## 6. Database and commands

**macOS / Linux / Windows**

```bash
npm install
npm run db:push
npm run db:seed
npm run dev
```

Seed adds `discipleship.read` / `discipleship.write`, `missions.read` / `missions.write`, `reports.read`, `audit.read`.

---

## 7. How to verify

Sign in as pastor:

| Check | Expected |
|---|---|
| `/discipleship` | Create “Membership 101”, add sessions, enroll a person |
| `/missions` | Campaign + outreach contact; source can be `zalo` / `visit` / `call` |
| `/reports` | Status counts, departments, attendance, intern end dates, overdue tasks, finance net, track completion |
| Excel / PDF | Excel downloads; `/reports/print` prints or saves PDF |
| `/audit` | Soft-delete a person or transaction → a new log row |
| Phone | Manifest at `/manifest.webmanifest`; Add to Home Screen shows “Vision” |

```bash
npm test
npm run lint -- --fix
npm run build
```

A production build should list `○ /manifest.webmanifest`.

---

## 8. Routes added in this phase

| Route | Who |
|---|---|
| `/discipleship` | `discipleship.read` |
| `/discipleship/[id]` | `discipleship.read`; write for enroll/sessions |
| `/missions` | `missions.read` |
| `/missions/[id]` | `missions.read` |
| `/reports` | `reports.read` |
| `/reports/print` | `reports.read` |
| `/audit` | `audit.read` |
| `/manifest.webmanifest` | Public |

---

## 9. Troubleshooting

| Symptom | What to try |
|---|---|
| Empty reports | Need people, events with registrations, finance rows, or tasks — counts are live queries |
| `/audit` empty | Only people soft-delete and finance create/delete are logged today |
| Cannot install PWA | Use HTTPS (Vercel preview) or a supported mobile browser; check `/manifest.webmanifest` |
| `relation "audit_logs" does not exist` | Apply Phase 5 SQL in [database.md](../database.md) §11 |
| Native app requested | Phase 6 — do not start Expo until this web app has been used in church for several weeks |

---

## 10. What not to start yet

Phase 6 (Expo / Capacitor / store apps) stays deferred. Same Neon database; do not build a second schema.
