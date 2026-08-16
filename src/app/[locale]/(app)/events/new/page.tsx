import { getTranslations } from "next-intl/server";

import { CreateEventForm } from "@/components/events/create-event-form";
import { EmptyState } from "@/components/empty-state";
import { PermissionEmpty } from "@/components/permission-empty";
import { isDatabaseConfigured } from "@/lib/db";
import { listOrgUnits } from "@/server/org/queries";
import { hasPermission } from "@/server/rbac";
import { getAccessContext } from "@/server/session";

export default async function NewEventPage() {
  const t = await getTranslations();
  if (!isDatabaseConfigured()) {
    return <EmptyState message={t("errors.db")} />;
  }
  const context = await getAccessContext();
  if (!context || !hasPermission(context.grants, "events.write")) {
    return <PermissionEmpty />;
  }
  const units = await listOrgUnits(context);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">{t("events.new")}</h1>
      <CreateEventForm orgUnits={units.map((unit) => ({ id: unit.id, name: unit.name }))} />
    </div>
  );
}
