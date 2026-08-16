# Recharts

## What is it?

**Recharts** is a React chart library (SVG) built on top of composable components: `BarChart`, `LineChart`, `XAxis`, etc.

This project uses it for **monthly finance** income vs expense (`month-chart.tsx`).

## Why this project uses it

- Leadership can see net by month without Excel
- Composable with React 19
- Good enough for church scale (dozens of points, not millions)

**Not used:** D3 from scratch, Chart.js as the locked choice.

## How to install

Already `recharts`.

Charts need **`"use client"`** (browser SVG + hooks).

## How to use — basic

```tsx
"use client";
import { Bar, BarChart, XAxis, YAxis, Tooltip } from "recharts";

<BarChart width={400} height={240} data={[{ month: "08", income: 1, expense: 2 }]}>
  <XAxis dataKey="month" />
  <YAxis />
  <Tooltip />
  <Bar dataKey="income" />
  <Bar dataKey="expense" />
</BarChart>
```

## How to use — this repo (intermediate)

The **page** (server) loads aggregated rows with `finance.read`. The chart component only receives numbers. Format ticks with `formatVnd` for Vietnamese grouping.

Do not rely on **color alone** for in vs out (accessibility). Use legend labels “Thu” / “Chi”.

## How to use — advanced / real world

- `ResponsiveContainer` for mobile
- Print: charts may need a static table fallback on `/reports/print`
- Do not fetch Neon inside the chart component

## How to fix it

| Problem | Fix |
|---|---|
| Width 0 | Parent has no width; use ResponsiveContainer |
| Server error on Recharts | Missing `"use client"` |
| Wrong totals | Fix `sumByDirection`, not the chart colors |
