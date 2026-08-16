import { getTranslations } from "next-intl/server";

import { EmptyState } from "@/components/empty-state";
import { CampaignForm } from "@/components/missions/mission-forms";
import { PermissionEmpty } from "@/components/permission-empty";
import { Link } from "@/i18n/navigation";
import { isDatabaseConfigured } from "@/lib/db";
import { listCampaigns } from "@/server/missions/queries";
import { listOrgUnits } from "@/server/org/queries";
import { hasPermission } from "@/server/rbac";
import { getAccessContext } from "@/server/session";

export default async function MissionsPage() {
  const t = await getTranslations();
  if (!isDatabaseConfigured()) {
    return <EmptyState message={t("errors.db")} />;
  }
  const context = await getAccessContext();
  if (!context || !hasPermission(context.grants, "missions.read")) {
    return <PermissionEmpty />;
  }
  const [campaigns, units] = await Promise.all([
    listCampaigns(context),
    listOrgUnits(context),
  ]);
  const canWrite = hasPermission(context.grants, "missions.write");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">{t("missions.title")}</h1>
      {canWrite ? (
        <CampaignForm orgUnits={units.map((unit) => ({ id: unit.id, name: unit.name }))} />
      ) : null}
      {campaigns.length === 0 ? (
        <EmptyState message={t("missions.empty")} />
      ) : (
        <div className="space-y-2">
          {campaigns.map((campaign) => (
            <Link key={campaign.id} href={`/missions/${campaign.id}`} className="block rounded-lg border p-4">
              <p className="font-medium">{campaign.name}</p>
              <p className="text-sm text-muted-foreground">{campaign.location}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
