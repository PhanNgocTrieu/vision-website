import { getTranslations } from "next-intl/server";

import { EmptyState } from "@/components/empty-state";
import { PermissionEmpty } from "@/components/permission-empty";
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
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{t("org.title")}</h1>
        {canWrite ? (
          <Button asChild className="h-11">
            <Link href="/org/new">{t("org.new")}</Link>
          </Button>
        ) : null}
      </div>
      {units.length === 0 ? (
        <EmptyState
          message={t("org.empty")}
          actionHref={canWrite ? "/org/new" : undefined}
          actionLabel={canWrite ? t("org.new") : undefined}
        />
      ) : (
        <ul className="divide-y rounded-lg border">
          {units.map((unit) => (
            <li key={unit.id} className="flex items-center justify-between p-4">
              <div>
                <Link className="font-medium underline" href={`/org/${unit.id}`}>
                  {unit.name}
                </Link>
                <p className="text-sm text-muted-foreground">
                  {t(`orgTypes.${unit.type}`)} · {t("org.liveCount")}: {unit.liveCount}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
