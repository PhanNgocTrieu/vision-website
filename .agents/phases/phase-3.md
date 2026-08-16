# Phase 3 — Finance (setup & install)

**Status:** transactions, monthly chart, and Excel export are in the repo.  
**Depends on:** Phase 1 (people for donors, RBAC).  
**Unlocks:** offerings, expenses, monthly net by fund.  
**Does not include:** payment gateway, SMS, documents. PDF print is on `/reports/print` in Phase 5.

Product plan: [implementation.md](../implementation.md) §11.  
Tables: [database.md](../database.md) Phase 3 SQL.

---

## 1. What this phase is

Honest books recorded after the fact (cash / bank / online). One form: amount, direction Thu | Chi, account, fund, category, date, optional donor, method, reference. Soft delete. Treasurer and pastor only by default.

| Route | Notes |
|---|---|
| `/finance` | Period list, totals, Excel, soft delete |
| `/finance/new` | Transaction form |
| `/finance/reports` | Month chart (Recharts) + net by fund |

---

## 2. What you need

Everything in [phase-1.md](./phase-1.md), plus:

| Need | Why |
|---|---|
| Working `DATABASE_URL` | `finance_accounts`, `funds`, `finance_categories`, `transactions` |
| `finance.read` / `finance.write` | Seeded onto `pastor`, `super_admin`, `treasurer` |
| People directory | Donor is a people search, not free text |

No payment API. Do not store a `password` column. Members must not open `/finance`.

---

## 3. Platform install

Same as Phase 0. If Git/Node/npm are missing, follow **§2 in [phase-0.md](./phase-0.md)** for macOS, Windows, and Linux, then:

```bash
cd vision-church-website
npm install
```

---

## 4. Packages introduced in Phase 3

Already in root `package.json`. A normal `npm install` is enough.

| Package | Role |
|---|---|
| `recharts` | Income vs expense bar chart |
| `exceljs` | `.xlsx` export of live (non-deleted) rows |

If you must add them on a machine that only had Phase 1 packages:

```bash
npm install recharts exceljs
```

**Ask first** before any *other* npm dependency (`AGENTS.md`).

---

## 5. One-time services

None beyond Phase 0 (Neon + Clerk). Finance data stays in the same Postgres schema.

---

## 6. Database and commands

**macOS / Linux**

```bash
npm install
npm run db:push
npm run db:seed
npm run dev
```

**Windows PowerShell** — same commands from the repo root.

What seed writes for this phase (idempotent by name):

- Accounts: Cash (`cash`), Bank (`bank`)
- Funds: General, Missions
- Categories: Offering / Tithe (`in`), Rent / Utilities (`out`)
- Permissions: `finance.read`, `finance.write`, `reports.read` (treasurer + pastor)

Amounts are `numeric(14,2)`. UI formats with `vi-VN` (for example `1.000.000 ₫`).

---

## 7. How to verify

Sign in as treasurer or pastor:

| Check | Expected |
|---|---|
| `/finance/new` | Single Thu / Chi control (not two checkboxes) |
| Post an offering and a rent expense | Both appear on `/finance`; net = income − expense |
| Donor | Dropdown of people, not a free-text name |
| Member login | `/finance` shows “Bạn không có quyền xem mục này” |
| `/finance/reports` | Chart + net by fund |
| Excel | Downloads only rows where `deleted_at` is null |

```bash
npm test
npm run lint -- --fix
npm run build
```

SUM-by-direction tests live in `tests/server/domain.test.ts` (soft-deleted rows are skipped).

---

## 8. Routes added in this phase

| Route | Who |
|---|---|
| `/finance` | `finance.read` |
| `/finance/new` | `finance.write` |
| `/finance/reports` | `finance.read` |

---

## 9. Troubleshooting

| Symptom | What to try |
|---|---|
| `relation "transactions" does not exist` | Push Phase 3 SQL, then `npm run db:seed` |
| Empty account/fund dropdowns | Seed did not run, or finance tables missing |
| Member can open finance | Role still has old permissions — re-run seed; check `role_permissions` |
| Excel button does nothing | Must be signed in with `finance.read`; check the browser download bar |
| Totals look doubled | Confirm you are not summing soft-deleted rows; `deleted_at` must be set, not a second “out” row |
