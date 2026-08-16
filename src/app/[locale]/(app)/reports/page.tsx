import { getTranslations } from "next-intl/server";

import { EmptyState } from "@/components/empty-state";
import { ExcelDownloadButton } from "@/components/excel-download-button";
import { PermissionEmpty } from "@/components/permission-empty";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { isDatabaseConfigured } from "@/lib/db";
import { formatVnd } from "@/server/domain";
import { personDisplayName } from "@/server/rbac";
import { downloadReportsExcel } from "@/server/reports/download";
import { getReportBundle } from "@/server/reports/queries";
import { hasPermission } from "@/server/rbac";
import { getAccessContext } from "@/server/session";

export default async function ReportsPage() {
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
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{t("reports.title")}</h1>
        <div className="flex gap-2">
          <ExcelDownloadButton
            label={t("finance.excel")}
            filename="reports.xlsx"
            load={downloadReportsExcel}
          />
          <Button asChild variant="outline" className="h-11">
            <Link href="/reports/print">{t("reports.pdf")}</Link>
          </Button>
        </div>
      </div>
      <section>
        <h2 className="mb-2 font-medium">{t("reports.byStatus")}</h2>
        {bundle.byStatus.map((row) => (
          <p key={row.label}>{row.label ?? t("people.all")}: {row.count}</p>
        ))}
      </section>
      <section>
        <h2 className="mb-2 font-medium">{t("reports.byUnit")}</h2>
        {bundle.byUnit.map((row) => (
          <p key={row.name}>{row.name}: {row.count}</p>
        ))}
      </section>
      <section>
        <h2 className="mb-2 font-medium">{t("reports.interns")}</h2>
        {bundle.internEnds.map((row) => (
          <p key={row.personId}>
            {personDisplayName(row)} · {row.orgUnitName} · {row.internshipEndsOn}
          </p>
        ))}
      </section>
      <section>
        <h2 className="mb-2 font-medium">{t("reports.attendance")}</h2>
        {bundle.attendance.map((row) => (
          <p key={row.eventName}>
            {row.eventName}: {row.attended}/{row.registered}
          </p>
        ))}
      </section>
      <section>
        <h2 className="mb-2 font-medium">{t("reports.overdue")}</h2>
        {bundle.overdue.map((row) => (
          <p key={row.id}>{row.title} · {row.dueOn}</p>
        ))}
      </section>
      <section>
        <h2 className="mb-2 font-medium">{t("reports.finance")}</h2>
        <p>{t("finance.net")}: {formatVnd(bundle.finance.net)}</p>
      </section>
      <section>
        <h2 className="mb-2 font-medium">{t("reports.tracks")}</h2>
        {bundle.tracks.map((row) => (
          <p key={row.name}>
            {row.name}: {row.completed} {t("discipleship.completed")} / {row.active} {t("discipleship.active")}
          </p>
        ))}
      </section>
    </div>
  );
}
