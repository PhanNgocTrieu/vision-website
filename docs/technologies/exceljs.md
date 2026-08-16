# ExcelJS

## What is it?

**ExcelJS** builds `.xlsx` files in Node (workbooks, sheets, rows). Leadership asked for **exportable** reports, not screenshots.

Used for finance exports and the reports hub.

## Why this project uses it

- Pastors email a spreadsheet to the board
- `numeric` amounts stay numbers in cells
- Works on the server (Server Action / download route)

**Not used:** screenshot-only dashboards, CSV-only as the final answer (CSV is OK extra).

## How to install

Already `exceljs`.

```bash
npm install exceljs
```

## How to use — basic

```ts
import ExcelJS from "exceljs";

const workbook = new ExcelJS.Workbook();
const sheet = workbook.addWorksheet("Finance");
sheet.addRow(["Date", "Amount"]);
sheet.addRow(["2026-08-01", 1000000]);
const buffer = await workbook.xlsx.writeBuffer();
```

Then return that buffer as a download (`Content-Type` for xlsx).

## How to use — this repo (intermediate)

`buildFinanceWorkbook` in `src/server/finance/export.ts`:

1. `listTransactions` (already permission-filtered)
2. Header row
3. One row per transaction (donor name joined from people)
4. `writeBuffer()` → `Buffer`

`src/server/finance/download.ts` and `reports/download.ts` turn buffers into HTTP downloads. `excel-download-button.tsx` is the client trigger.

Always filter `deleted_at` via the query / `sumByDirection`.

## How to use — advanced / real world

- Column widths, number formats (`#,##0`), freeze header row
- Multiple sheets (by fund)
- **Do not** load 100k rows into memory on a Function — paginate or cap period
- PDF is a different tool ([react-pdf.md](./react-pdf.md), planned)

## How to fix it

| Problem | Fix |
|---|---|
| Empty file | Permission or date filters |
| Amounts as text | `Number(row.amount)` |
| Timeout | Narrow `from` / `to` |

Requires `finance.read` / `reports.read` on the server, not only hiding the button.
