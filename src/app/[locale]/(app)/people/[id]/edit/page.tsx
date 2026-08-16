import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";

import { EditPersonForm } from "@/components/people/edit-person-form";
import { SoftDeletePersonButton } from "@/components/people/soft-delete-button";
import { PermissionEmpty } from "@/components/permission-empty";
import { EmptyState } from "@/components/empty-state";
import { isDatabaseConfigured } from "@/lib/db";
import { getPersonRecord } from "@/server/people/queries";
import { canAccessPerson } from "@/server/rbac";
import { getAccessContext } from "@/server/session";

export default async function EditPersonPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const t = await getTranslations();
  if (!isDatabaseConfigured()) {
    return <EmptyState message={t("errors.db")} />;
  }

  const context = await getAccessContext();
  if (!context) {
    return <PermissionEmpty />;
  }

  const record = await getPersonRecord(context, id);
  if (!record) {
    notFound();
  }

  const canWrite = canAccessPerson({
    grants: context.grants,
    permission: "people.write",
    ownPersonId: context.ownPersonId,
    targetPersonId: id,
    targetOrgUnitIds: record.memberships
      .filter((item) => !item.endedOn)
      .map((item) => item.orgUnitId),
  });
  if (!canWrite) {
    return <PermissionEmpty />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{t("people.edit")}</h1>
        <SoftDeletePersonButton personId={id} />
      </div>
      <EditPersonForm
        personId={id}
        statuses={record.statuses.map((status) => ({
          id: status.id,
          label: status.label,
        }))}
        defaultValues={{
          givenName: record.person.givenName,
          familyName: record.person.familyName,
          preferredName: record.person.preferredName ?? "",
          birthday: record.person.birthday ?? "",
          gender: record.person.gender ?? "",
          email: record.person.email ?? "",
          phone: record.person.phone ?? "",
          address: record.person.address ?? "",
          preferredLocale: (record.person.preferredLocale as "vi" | "en" | "ko") ?? "vi",
          classification: record.person.classification as PersonClassification,
          currentStatusId: record.person.currentStatusId ?? "",
          notes: record.person.notes ?? "",
        }}
      />
    </div>
  );
}

type PersonClassification =
  | "seeker"
  | "believer"
  | "member"
  | "intern"
  | "child"
  | "alumni";
