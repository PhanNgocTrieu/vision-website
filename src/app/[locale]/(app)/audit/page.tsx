import { getTranslations } from "next-intl/server";

import { EmptyState } from "@/components/empty-state";
import { PermissionEmpty } from "@/components/permission-empty";
import { isDatabaseConfigured } from "@/lib/db";
import { listAuditLogs } from "@/server/reports/queries";
import { hasPermission } from "@/server/rbac";
import { getAccessContext } from "@/server/session";

export default async function AuditPage() {
  const t = await getTranslations();
  if (!isDatabaseConfigured()) {
    return <EmptyState message={t("errors.db")} />;
  }
  const context = await getAccessContext();
  if (!context || !hasPermission(context.grants, "audit.read")) {
    return <PermissionEmpty />;
  }
  const rows = await listAuditLogs(context);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">{t("audit.title")}</h1>
      {rows.length === 0 ? (
        <EmptyState message={t("audit.empty")} />
      ) : (
        <div className="space-y-2">
          {rows.map((row) => (
            <p key={row.id} className="rounded-md border p-3 text-sm">
              {row.createdAt.toISOString()} · {row.action} · {row.entityType} · {row.entityId}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
