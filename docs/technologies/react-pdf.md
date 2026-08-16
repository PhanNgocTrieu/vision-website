# @react-pdf/renderer (planned)

**Status:** implementation plan listed PDF for Phase 5 if time allows. Excel exists today. PDF package may **not** be in `package.json` yet.

## What is it?

**@react-pdf/renderer** lets you describe a PDF with React-like components (`Document`, `Page`, `View`, `Text`) and render a `Blob`/`Buffer` on the server.

For board reports: members by status, attendance, finance summary.

## Why this project would use it

- Leadership wants a printable pack
- `/reports/print` can stay HTML; PDF is for email attachments
- Vietnamese fonts must be **embedded** (Be Vietnam Pro / Noto) or glyphs become boxes

## How to install (when asked)

```bash
npm install @react-pdf/renderer
```

Register font files (licensing!) in the PDF document.

## How to use — basic

```tsx
import { Document, Page, Text, Font } from "@react-pdf/renderer";

const Report = () => (
  <Document>
    <Page>
      <Text>Báo cáo tháng 8</Text>
    </Page>
  </Document>
);
```

Render to buffer in a Server Action with `reports.read`, same data as Excel.

## Intermediate / advanced

- Keep PDF layout **simple** (tables, not church marketing)
- Generate from already-aggregated `src/server/reports/queries.ts`
- Size limits on Functions
- Alternative: print HTML to PDF in the browser (`/reports/print`) — already a page

## How to fix it

Missing Vietnamese characters = font not registered. Do not screenshot Recharts into PDF as the only accessibility path; include a numbers table.
