import { getTranslations } from "next-intl/server";

import { EmptyState } from "@/components/empty-state";
import { ExcelDownloadButton } from "@/components/excel-download-button";
import { DeleteTransactionButton } from "@/components/finance/delete-transaction-button";
import { PageHeader } from "@/components/page-header";
import { PermissionEmpty } from "@/components/permission-empty";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Link } from "@/i18n/navigation";
import { isDatabaseConfigured } from "@/lib/db";
import { formatVnd } from "@/server/domain";
import { downloadFinanceExcel } from "@/server/finance/download";
import { financeTotals, listTransactions } from "@/server/finance/queries";
import { personDisplayName } from "@/server/rbac";
import { hasPermission } from "@/server/rbac";
import { getAccessContext } from "@/server/session";

export default async function FinancePage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const t = await getTranslations();
  if (!isDatabaseConfigured()) {
    return <EmptyState message={t("errors.db")} />;
  }
  const context = await getAccessContext();
  if (!context || !hasPermission(context.grants, "finance.read")) {
    return <PermissionEmpty />;
  }

  const filters = await searchParams;
  const [rows, totals] = await Promise.all([
    listTransactions(context, filters),
    financeTotals(context, filters),
  ]);
  const canWrite = hasPermission(context.grants, "finance.write");

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("finance.title")}
        guideHref="/help#finance"
        guideLabel={t("help.open")}
        actions={
          <div className="flex flex-wrap gap-2">
            <ExcelDownloadButton
              label={t("finance.excel")}
              filename="finance.xlsx"
              load={() => downloadFinanceExcel(filters.from, filters.to)}
            />
            <Button asChild variant="outline">
              <Link href="/finance/reports">{t("finance.reports")}</Link>
            </Button>
            {canWrite ? (
              <Button asChild>
                <Link href="/finance/new">{t("finance.new")}</Link>
              </Button>
            ) : null}
          </div>
        }
      />
      <p className="text-muted-foreground">
        {t("finance.in")}: {formatVnd(totals.income)} · {t("finance.out")}: {formatVnd(totals.expense)} · {t("finance.net")}: {formatVnd(totals.net)}
      </p>
      {rows.length === 0 ? (
        <EmptyState message={t("finance.empty")} />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("people.occurredOn")}</TableHead>
              <TableHead>{t("finance.direction")}</TableHead>
              <TableHead>{t("finance.amount")}</TableHead>
              <TableHead>{t("finance.fund")}</TableHead>
              <TableHead>{t("finance.donor")}</TableHead>
              {canWrite ? <TableHead /> : null}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell>{row.occurredOn}</TableCell>
                <TableCell>
                  {row.direction === "in" ? t("finance.in") : t("finance.out")}
                </TableCell>
                <TableCell>{formatVnd(Number(row.amount))}</TableCell>
                <TableCell>{row.fundName}</TableCell>
                <TableCell>
                  {row.donorFamilyName
                    ? personDisplayName({
                        familyName: row.donorFamilyName,
                        givenName: row.donorGivenName ?? "",
                        preferredName: row.donorPreferredName,
                      })
                    : ""}
                </TableCell>
                {canWrite ? (
                  <TableCell>
                    <DeleteTransactionButton id={row.id} />
                  </TableCell>
                ) : null}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
