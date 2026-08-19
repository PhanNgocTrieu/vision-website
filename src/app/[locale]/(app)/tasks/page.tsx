import { getTranslations } from "next-intl/server";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { PermissionEmpty } from "@/components/permission-empty";
import { TaskForm } from "@/components/tasks/task-forms";
import { Button } from "@/components/ui/button";
import { SurfaceList, SurfaceRow } from "@/components/surface-list";
import { Link } from "@/i18n/navigation";
import { isDatabaseConfigured } from "@/lib/db";
import { listOrgUnits } from "@/server/org/queries";
import { listPeople } from "@/server/people/queries";
import { personDisplayName } from "@/server/rbac";
import { listTasks, type TaskFilter } from "@/server/tasks/queries";
import { hasPermission } from "@/server/rbac";
import { getAccessContext } from "@/server/session";

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; orgUnitId?: string }>;
}) {
  const t = await getTranslations();
  if (!isDatabaseConfigured()) {
    return <EmptyState message={t("errors.db")} />;
  }
  const context = await getAccessContext();
  if (!context || !hasPermission(context.grants, "tasks.read")) {
    return <PermissionEmpty />;
  }

  const params = await searchParams;
  const filter = (params.filter as TaskFilter | undefined) ?? "all";
  const [rows, units, people] = await Promise.all([
    listTasks(context, filter, params.orgUnitId),
    listOrgUnits(context),
    listPeople(context, {}),
  ]);
  const canWrite = hasPermission(context.grants, "tasks.write");

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("tasks.title")}
        guideHref="/help#tasks"
        guideLabel={t("help.open")}
      />
      <div className="flex flex-wrap gap-2">
        {(["all", "mine", "overdue"] as const).map((value) => (
          <Button key={value} asChild variant={filter === value ? "default" : "outline"} className="h-11">
            <Link href={`/tasks?filter=${value}`}>{t(`tasks.${value}`)}</Link>
          </Button>
        ))}
      </div>
      {canWrite ? (
        <TaskForm
          orgUnits={units.map((unit) => ({ id: unit.id, name: unit.name }))}
          people={people.map((person) => ({
            id: person.id,
            label: personDisplayName(person),
          }))}
        />
      ) : null}
      {rows.length === 0 ? (
        <EmptyState message={t("tasks.empty")} />
      ) : (
        <SurfaceList>
          {rows.map((row) => (
            <Link key={row.id} href={`/tasks/${row.id}`} className="block">
              <SurfaceRow>
                <div className="min-w-0">
                  <p className="truncate font-medium">{row.title}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {row.dueOn} · {t(`taskStatuses.${row.status}`)} · {row.progressPercent}%
                  </p>
                </div>
              </SurfaceRow>
            </Link>
          ))}
        </SurfaceList>
      )}
    </div>
  );
}
