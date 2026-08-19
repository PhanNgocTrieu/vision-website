import { getTranslations } from "next-intl/server";

import { AnnouncementForm } from "@/components/documents/content-forms";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { PermissionEmpty } from "@/components/permission-empty";
import { SurfaceList, SurfaceRow } from "@/components/surface-list";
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
      <PageHeader
        title={t("news.manage")}
        guideHref="/help#news"
        guideLabel={t("help.open")}
      />
      {canWrite ? (
        <AnnouncementForm orgUnits={units.map((unit) => ({ id: unit.id, name: unit.name }))} />
      ) : null}
      {rows.length === 0 ? (
        <EmptyState message={t("news.empty")} />
      ) : (
        <SurfaceList>
          {rows.map((row) => (
            <article key={row.id}>
              <SurfaceRow className="flex-col items-start">
                <h2 className="truncate font-medium">{row.title}</h2>
                <p className="line-clamp-3 text-sm text-pretty text-muted-foreground">
                  {row.body}
                </p>
              </SurfaceRow>
            </article>
          ))}
        </SurfaceList>
      )}
    </div>
  );
}
