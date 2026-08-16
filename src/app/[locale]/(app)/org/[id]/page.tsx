import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";

import { EmptyState } from "@/components/empty-state";
import { PermissionEmpty } from "@/components/permission-empty";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Link } from "@/i18n/navigation";
import { isDatabaseConfigured } from "@/lib/db";
import { getOrgUnitRecord } from "@/server/org/queries";
import { internDaysRemaining, personDisplayName } from "@/server/rbac";
import { getAccessContext } from "@/server/session";

export default async function OrgUnitPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const t = await getTranslations();
  if (!isDatabaseConfigured()) {
    return <EmptyState message={t("errors.db")} />;
  }

  const context = await getAccessContext();
  if (!context) {
    return <PermissionEmpty />;
  }

  const record = await getOrgUnitRecord(context, id);
  if (!record) {
    notFound();
  }

  const live = record.roster.filter((row) => !row.endedOn && row.status === "active");
  const interns = record.roster.filter((row) => !row.endedOn && row.status === "intern");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{record.unit.name}</h1>
        <p className="text-muted-foreground">
          {t(`orgTypes.${record.unit.type}`)} · {t("org.liveCount")}: {live.length}
        </p>
      </div>
      <section className="space-y-3">
        <h2 className="font-medium">{t("org.roster")}</h2>
        <ul className="divide-y rounded-lg border">
          {record.roster.map((row) => (
            <li key={row.membershipId} className="flex flex-wrap items-center justify-between gap-2 p-4">
              <div>
                <Link className="font-medium underline" href={`/people/${row.personId}`}>
                  {personDisplayName(row)}
                </Link>
                <p className="text-sm text-muted-foreground">
                  {t(`orgRoles.${row.orgRole}`)} · {t(`membershipStatuses.${row.status}`)}
                </p>
              </div>
              {row.status === "intern" ? (
                <div className="w-40">
                  <Progress value={row.progressPercent ?? 0} />
                  <p className="mt-1 text-xs text-muted-foreground">
                    {t("people.internshipEndsOn")}: {row.internshipEndsOn ?? "—"}
                    {internDaysRemaining(row.internshipEndsOn) !== null
                      ? ` (${internDaysRemaining(row.internshipEndsOn)}d)`
                      : ""}
                  </p>
                </div>
              ) : (
                <Badge variant="secondary">{t(`membershipStatuses.${row.status}`)}</Badge>
              )}
            </li>
          ))}
        </ul>
      </section>
      <p className="text-sm text-muted-foreground">
        {t("org.interns")}: {interns.length}
      </p>
    </div>
  );
}
