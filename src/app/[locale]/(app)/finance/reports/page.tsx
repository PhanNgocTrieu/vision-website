import { getTranslations } from "next-intl/server";

import { EmptyState } from "@/components/empty-state";
import { MonthChart } from "@/components/finance/month-chart";
import { PermissionEmpty } from "@/components/permission-empty";
import { isDatabaseConfigured } from "@/lib/db";
import { formatVnd } from "@/server/domain";
import { financeByFund, monthIncomeExpense } from "@/server/finance/queries";
import { hasPermission } from "@/server/rbac";
import { getAccessContext } from "@/server/session";

export default async function FinanceReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string; month?: string }>;
}) {
  const t = await getTranslations();
  if (!isDatabaseConfigured()) {
    return <EmptyState message={t("errors.db")} />;
  }
  const context = await getAccessContext();
  if (!context || !hasPermission(context.grants, "finance.read")) {
    return <PermissionEmpty />;
  }

  const params = await searchParams;
  const now = new Date();
  const year = Number(params.year) || now.getFullYear();
  const month = Number(params.month) || now.getMonth() + 1;
  const [totals, funds] = await Promise.all([
    monthIncomeExpense(context, year, month),
    financeByFund(context, {
      from: `${year}-${String(month).padStart(2, "0")}-01`,
      to: `${year}-${String(month).padStart(2, "0")}-31`,
    }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">{t("finance.reports")}</h1>
      <MonthChart
        income={totals.income}
        expense={totals.expense}
        incomeLabel={t("finance.in")}
        expenseLabel={t("finance.out")}
      />
      <p>
        {t("finance.net")}: {formatVnd(totals.net)}
      </p>
      <ul className="space-y-2">
        {funds.map((row) => (
          <li key={row.fund} className="rounded-md border p-3">
            {row.fund}: {formatVnd(row.net)}
          </li>
        ))}
      </ul>
    </div>
  );
}
