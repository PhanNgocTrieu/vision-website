import { getTranslations } from "next-intl/server";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { PermissionEmpty } from "@/components/permission-empty";
import { SurfaceList, SurfaceRow } from "@/components/surface-list";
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
      <PageHeader
        title={t("audit.title")}
        guideHref="/help#audit"
        guideLabel={t("help.open")}
      />
      {rows.length === 0 ? (
        <EmptyState message={t("audit.empty")} />
      ) : (
        <SurfaceList>
          {rows.map((row) => (
            <SurfaceRow key={row.id}>
              <p className="min-w-0 truncate text-sm">
                {row.createdAt.toISOString()} · {row.action} · {row.entityType} · {row.entityId}
              </p>
            </SurfaceRow>
          ))}
        </SurfaceList>
      )}
    </div>
  );
}
