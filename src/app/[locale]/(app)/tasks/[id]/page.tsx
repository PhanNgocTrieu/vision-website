import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";

import { EmptyState } from "@/components/empty-state";
import { PermissionEmpty } from "@/components/permission-empty";
import { ChecklistForm } from "@/components/tasks/task-forms";
import { Progress } from "@/components/ui/progress";
import { isDatabaseConfigured } from "@/lib/db";
import { personDisplayName } from "@/server/rbac";
import { getTaskRecord } from "@/server/tasks/queries";
import { hasPermission } from "@/server/rbac";
import { getAccessContext } from "@/server/session";

export default async function TaskDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const t = await getTranslations();
  if (!isDatabaseConfigured()) {
    return <EmptyState message={t("errors.db")} />;
  }
  const context = await getAccessContext();
  if (!context) {
    return <PermissionEmpty />;
  }
  const { id } = await params;
  const record = await getTaskRecord(context, id);
  if (!record) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{record.task.title}</h1>
        <p className="text-muted-foreground">
          {record.task.dueOn} · {t(`taskStatuses.${record.task.status}`)}
        </p>
      </div>
      <Progress value={record.task.progressPercent} />
      <div>
        <h2 className="mb-2 font-medium">{t("tasks.assignees")}</h2>
        {record.assignees.map((person) => (
          <p key={person.personId}>{personDisplayName(person)}</p>
        ))}
      </div>
      {hasPermission(context.grants, "tasks.write") ? (
        <ChecklistForm taskId={id} items={record.checklist} />
      ) : (
        <ul className="list-disc pl-5">
          {record.checklist.map((item) => (
            <li key={item.id}>{item.label}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
