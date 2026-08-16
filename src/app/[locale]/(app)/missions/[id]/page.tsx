import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";

import { EmptyState } from "@/components/empty-state";
import { ContactForm } from "@/components/missions/mission-forms";
import { PermissionEmpty } from "@/components/permission-empty";
import { isDatabaseConfigured } from "@/lib/db";
import { getCampaignRecord } from "@/server/missions/queries";
import { hasPermission } from "@/server/rbac";
import { getAccessContext } from "@/server/session";

export default async function CampaignPage({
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
  const record = await getCampaignRecord(context, id);
  if (!record) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">{record.campaign.name}</h1>
      <p className="text-muted-foreground">{record.campaign.goal}</p>
      {hasPermission(context.grants, "missions.write") ? (
        <ContactForm campaignId={id} />
      ) : null}
      <div>
        <h2 className="mb-2 font-medium">{t("missions.contacts")}</h2>
        {record.contacts.map((contact) => (
          <p key={contact.id} className="rounded-md border p-3">
            {contact.displayName} · {contact.phone} · {contact.status}
          </p>
        ))}
      </div>
      <div>
        <h2 className="mb-2 font-medium">{t("missions.activities")}</h2>
        {record.activities.map((activity) => (
          <p key={activity.id} className="text-sm text-muted-foreground">
            {activity.occurredOn} · {activity.activityType} · {activity.notes}
          </p>
        ))}
      </div>
    </div>
  );
}
