import { getTranslations } from "next-intl/server";

import { PermissionEmpty } from "@/components/permission-empty";
import { formatVnd } from "@/server/domain";
import { getReportBundle } from "@/server/reports/queries";
import { hasPermission } from "@/server/rbac";
import { getAccessContext } from "@/server/session";
import { isDatabaseConfigured } from "@/lib/db";
import { EmptyState } from "@/components/empty-state";

export default async function ReportsPrintPage() {
  const t = await getTranslations();
  if (!isDatabaseConfigured()) {
    return <EmptyState message={t("errors.db")} />;
  }
  const context = await getAccessContext();
  if (!context || !hasPermission(context.grants, "reports.read")) {
    return <PermissionEmpty />;
  }
  const bundle = await getReportBundle(context);
  if (!bundle) {
    return <PermissionEmpty />;
  }

  return (
    <div className="space-y-6 print:p-0">
      <h1 className="text-2xl font-semibold">{t("reports.title")}</h1>
      <p>{t("brand.name")}</p>
      <p>
        {t("finance.in")}: {formatVnd(bundle.finance.income)} · {t("finance.out")}: {formatVnd(bundle.finance.expense)}
      </p>
      {bundle.byStatus.map((row) => (
        <p key={row.label}>
          {row.label}: {row.count}
        </p>
      ))}
      <p className="text-sm text-muted-foreground print:hidden">{t("reports.printHint")}</p>
    </div>
  );
}
