import { getTranslations } from "next-intl/server";

import { CreatePersonForm } from "@/components/people/create-person-form";
import { PermissionEmpty } from "@/components/permission-empty";
import { isDatabaseConfigured } from "@/lib/db";
import { EmptyState } from "@/components/empty-state";
import { listStatuses } from "@/server/people/queries";
import { hasPermission } from "@/server/rbac";
import { getAccessContext } from "@/server/session";

export default async function NewPersonPage() {
  const t = await getTranslations();
  if (!isDatabaseConfigured()) {
    return <EmptyState message={t("errors.db")} />;
  }

  const context = await getAccessContext();
  if (!context || !hasPermission(context.grants, "people.write")) {
    return <PermissionEmpty />;
  }

  const statuses = await listStatuses();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">{t("people.new")}</h1>
      <CreatePersonForm
        statuses={statuses.map((status) => ({ id: status.id, label: status.label }))}
      />
    </div>
  );
}
