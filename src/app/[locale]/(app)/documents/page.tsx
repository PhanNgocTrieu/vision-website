import { getTranslations } from "next-intl/server";

import { DocumentUploadForm } from "@/components/documents/content-forms";
import { EmptyState } from "@/components/empty-state";
import { PermissionEmpty } from "@/components/permission-empty";
import { isDatabaseConfigured } from "@/lib/db";
import { listDocuments } from "@/server/documents/queries";
import { listOrgUnits } from "@/server/org/queries";
import { hasPermission } from "@/server/rbac";
import { getAccessContext } from "@/server/session";

export default async function DocumentsPage() {
  const t = await getTranslations();
  if (!isDatabaseConfigured()) {
    return <EmptyState message={t("errors.db")} />;
  }
  const context = await getAccessContext();
  if (!context || !hasPermission(context.grants, "documents.read")) {
    return <PermissionEmpty />;
  }

  const [rows, units] = await Promise.all([
    listDocuments(context),
    listOrgUnits(context),
  ]);
  const canWrite = hasPermission(context.grants, "documents.write");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">{t("documents.title")}</h1>
      {canWrite ? (
        <DocumentUploadForm orgUnits={units.map((unit) => ({ id: unit.id, name: unit.name }))} />
      ) : null}
      {rows.length === 0 ? (
        <EmptyState message={t("documents.empty")} />
      ) : (
        <div className="space-y-2">
          {rows.map((row) => (
            <a
              key={row.id}
              href={row.blobUrl}
              className="block rounded-lg border p-4"
              target="_blank"
              rel="noreferrer"
            >
              <p className="font-medium">{row.title}</p>
              <p className="text-sm text-muted-foreground">
                {row.docType} · {t(`visibility.${row.visibility}`)}
              </p>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
