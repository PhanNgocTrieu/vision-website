"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export const MonthChart = ({
  income,
  expense,
  incomeLabel,
  expenseLabel,
}: {
  income: number;
  expense: number;
  incomeLabel: string;
  expenseLabel: string;
}) => (
  <div className="h-72 w-full">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={[{ name: "", [incomeLabel]: income, [expenseLabel]: expense }]}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Bar dataKey={incomeLabel} fill="#1e3a5f" />
        <Bar dataKey={expenseLabel} fill="#d4a017" />
      </BarChart>
    </ResponsiveContainer>
  </div>
);
