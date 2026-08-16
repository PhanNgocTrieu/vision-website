import { getTranslations } from "next-intl/server";

import { EmptyState } from "@/components/empty-state";
import { PeopleFilters } from "@/components/people/people-filters";
import { PeopleTable } from "@/components/people/people-table";
import { PermissionEmpty } from "@/components/permission-empty";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { isDatabaseConfigured } from "@/lib/db";
import { listOrgUnits } from "@/server/org/queries";
import { listPeople, listStatuses } from "@/server/people/queries";
import { hasPermission } from "@/server/rbac";
import { getAccessContext } from "@/server/session";

const classificationValues = [
  "seeker",
  "believer",
  "member",
  "intern",
  "child",
  "alumni",
] as const;

export default async function PeoplePage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    classification?: string;
    statusId?: string;
    orgUnitId?: string;
  }>;
}) {
  const t = await getTranslations();
  if (!isDatabaseConfigured()) {
    return <EmptyState message={t("errors.db")} />;
  }

  const context = await getAccessContext();
  if (!context) {
    return <PermissionEmpty />;
  }

  const filters = await searchParams;
  const [rows, statuses, units] = await Promise.all([
    listPeople(context, filters),
    listStatuses(),
    listOrgUnits(context),
  ]);
  const canWrite = hasPermission(context.grants, "people.write");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{t("people.title")}</h1>
        {canWrite ? (
          <Button asChild className="h-11">
            <Link href="/people/new">{t("people.new")}</Link>
          </Button>
        ) : null}
      </div>
      <PeopleFilters
        values={filters}
        statuses={statuses.map((status) => ({ id: status.id, label: status.label }))}
        orgUnits={units.map((unit) => ({ id: unit.id, label: unit.name }))}
        classifications={classificationValues.map((value) => ({
          value,
          label: t(`classifications.${value}`),
        }))}
      />
      {rows.length === 0 ? (
        <EmptyState
          message={t("people.empty")}
          actionHref={canWrite ? "/people/new" : undefined}
          actionLabel={canWrite ? t("people.new") : undefined}
        />
      ) : (
        <PeopleTable rows={rows} />
      )}
    </div>
  );
}
