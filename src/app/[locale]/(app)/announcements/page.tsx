import { getTranslations } from "next-intl/server";

import { AnnouncementForm } from "@/components/documents/content-forms";
import { EmptyState } from "@/components/empty-state";
import { PermissionEmpty } from "@/components/permission-empty";
import { isDatabaseConfigured } from "@/lib/db";
import { listAnnouncements } from "@/server/news/queries";
import { listOrgUnits } from "@/server/org/queries";
import { hasPermission } from "@/server/rbac";
import { getAccessContext } from "@/server/session";

export default async function AnnouncementsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const t = await getTranslations();
  if (!isDatabaseConfigured()) {
    return <EmptyState message={t("errors.db")} />;
  }
  const context = await getAccessContext();
  if (!context || !hasPermission(context.grants, "news.read")) {
    return <PermissionEmpty />;
  }
  const { locale } = await params;
  const [rows, units] = await Promise.all([
    listAnnouncements(context, locale, false),
    listOrgUnits(context),
  ]);
  const canWrite = hasPermission(context.grants, "news.write");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">{t("news.manage")}</h1>
      {canWrite ? (
        <AnnouncementForm orgUnits={units.map((unit) => ({ id: unit.id, name: unit.name }))} />
      ) : null}
      {rows.length === 0 ? (
        <EmptyState message={t("news.empty")} />
      ) : (
        <div className="space-y-3">
          {rows.map((row) => (
            <article key={row.id} className="rounded-lg border p-4">
              <h2 className="font-medium">{row.title}</h2>
              <p className="text-sm text-muted-foreground">{row.body}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
