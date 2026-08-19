import { getTranslations } from "next-intl/server";

import { EmptyState } from "@/components/empty-state";
import { ExcelDownloadButton } from "@/components/excel-download-button";
import { PageHeader } from "@/components/page-header";
import { PermissionEmpty } from "@/components/permission-empty";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
      <PageHeader
        title={t("reports.title")}
        guideHref="/help#reports"
        guideLabel={t("help.open")}
        actions={
          <div className="flex flex-wrap gap-2">
            <ExcelDownloadButton
              label={t("finance.excel")}
              filename="reports.xlsx"
              load={downloadReportsExcel}
            />
            <Button asChild variant="outline">
              <Link href="/reports/print">{t("reports.pdf")}</Link>
            </Button>
          </div>
        }
      />
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-none">
          <CardHeader>
            <CardTitle>{t("reports.byStatus")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            {bundle.byStatus.map((row) => (
              <p key={row.label} className="truncate text-sm">
                {row.label ?? t("people.all")}: {row.count}
              </p>
            ))}
          </CardContent>
        </Card>
        <Card className="border-none">
          <CardHeader>
            <CardTitle>{t("reports.byUnit")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            {bundle.byUnit.map((row) => (
              <p key={row.name} className="truncate text-sm">
                {row.name}: {row.count}
              </p>
            ))}
          </CardContent>
        </Card>
        <Card className="border-none">
          <CardHeader>
            <CardTitle>{t("reports.interns")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            {bundle.internEnds.map((row) => (
              <p key={row.personId} className="truncate text-sm">
                {personDisplayName(row)} · {row.orgUnitName} · {row.internshipEndsOn}
              </p>
            ))}
          </CardContent>
        </Card>
        <Card className="border-none">
          <CardHeader>
            <CardTitle>{t("reports.attendance")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            {bundle.attendance.map((row) => (
              <p key={row.eventName} className="truncate text-sm">
                {row.eventName}: {row.attended}/{row.registered}
              </p>
            ))}
          </CardContent>
        </Card>
        <Card className="border-none">
          <CardHeader>
            <CardTitle>{t("reports.overdue")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            {bundle.overdue.map((row) => (
              <p key={row.id} className="truncate text-sm">
                {row.title} · {row.dueOn}
              </p>
            ))}
          </CardContent>
        </Card>
        <Card className="border-none">
          <CardHeader>
            <CardTitle>{t("reports.finance")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-nowrap text-sm">
              {t("finance.net")}: {formatVnd(bundle.finance.net)}
            </p>
          </CardContent>
        </Card>
        <Card className="border-none md:col-span-2">
          <CardHeader>
            <CardTitle>{t("reports.tracks")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            {bundle.tracks.map((row) => (
              <p key={row.name} className="truncate text-sm">
                {row.name}: {row.completed} {t("discipleship.completed")} / {row.active}{" "}
                {t("discipleship.active")}
              </p>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
