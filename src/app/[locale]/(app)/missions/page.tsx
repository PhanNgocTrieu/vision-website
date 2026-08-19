import { getTranslations } from "next-intl/server";

import { EmptyState } from "@/components/empty-state";
import { CampaignForm } from "@/components/missions/mission-forms";
import { PageHeader } from "@/components/page-header";
import { PermissionEmpty } from "@/components/permission-empty";
import { SurfaceList, SurfaceRow } from "@/components/surface-list";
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
      <PageHeader
        title={t("missions.title")}
        guideHref="/help#missions"
        guideLabel={t("help.open")}
      />
      {canWrite ? (
        <CampaignForm orgUnits={units.map((unit) => ({ id: unit.id, name: unit.name }))} />
      ) : null}
      {campaigns.length === 0 ? (
        <EmptyState message={t("missions.empty")} />
      ) : (
        <SurfaceList>
          {campaigns.map((campaign) => (
            <Link key={campaign.id} href={`/missions/${campaign.id}`} className="block">
              <SurfaceRow>
                <div className="min-w-0">
                  <p className="truncate font-medium">{campaign.name}</p>
                  <p className="truncate text-sm text-muted-foreground">{campaign.location}</p>
                </div>
              </SurfaceRow>
            </Link>
          ))}
        </SurfaceList>
      )}
    </div>
  );
}
