import { getTranslations } from "next-intl/server";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { PermissionEmpty } from "@/components/permission-empty";
import { SurfaceList, SurfaceRow } from "@/components/surface-list";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { isDatabaseConfigured } from "@/lib/db";
import { listOrgUnits } from "@/server/org/queries";
import { hasPermission } from "@/server/rbac";
import { getAccessContext } from "@/server/session";

export default async function OrgPage() {
  const t = await getTranslations();
  if (!isDatabaseConfigured()) {
    return <EmptyState message={t("errors.db")} />;
  }

  const context = await getAccessContext();
  if (!context || !hasPermission(context.grants, "org.read")) {
    return <PermissionEmpty />;
  }

  const units = await listOrgUnits(context);
  const canWrite = hasPermission(context.grants, "org.write");

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("org.title")}
        guideHref="/help#org"
        guideLabel={t("help.open")}
        actions={
          canWrite ? (
            <Button asChild>
              <Link href="/org/new">{t("org.new")}</Link>
            </Button>
          ) : null
        }
      />
      {units.length === 0 ? (
        <EmptyState
          message={t("org.empty")}
          actionHref={canWrite ? "/org/new" : undefined}
          actionLabel={canWrite ? t("org.new") : undefined}
        />
      ) : (
        <SurfaceList>
          {units.map((unit) => (
            <SurfaceRow key={unit.id}>
              <div className="min-w-0">
                <Link className="font-medium hover:text-primary" href={`/org/${unit.id}`}>
                  {unit.name}
                </Link>
                <p className="truncate text-sm text-muted-foreground">
                  {t(`orgTypes.${unit.type}`)} · {t("org.liveCount")}: {unit.liveCount}
                </p>
              </div>
            </SurfaceRow>
          ))}
        </SurfaceList>
      )}
    </div>
  );
}
