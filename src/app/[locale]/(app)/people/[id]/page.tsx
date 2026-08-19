import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";

import { HouseholdForm } from "@/components/people/household-form";
import { JourneyForm } from "@/components/people/journey-form";
import { JourneyTimeline } from "@/components/people/journey-timeline";
import {
  EndMembershipButton,
  MembershipForm,
} from "@/components/people/membership-form";
import { PermissionEmpty } from "@/components/permission-empty";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "@/i18n/navigation";
import { isDatabaseConfigured } from "@/lib/db";
import { EmptyState } from "@/components/empty-state";
import { listOrgUnits } from "@/server/org/queries";
import { listHouseholdsForPerson } from "@/server/people/households";
import { getPersonRecord } from "@/server/people/queries";
import { canAccessPerson, personDisplayName } from "@/server/rbac";
import { getAccessContext } from "@/server/session";

export default async function PersonPage({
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

  const canWrite = await canAccessPerson({
    grants: context.grants,
    permission: "people.write",
    ownPersonId: context.ownPersonId,
    targetPersonId: id,
    targetOrgUnitIds: record.memberships
      .filter((item) => !item.endedOn)
      .map((item) => item.orgUnitId),
  });
  const units = await listOrgUnits(context);
  const families = await listHouseholdsForPerson(id);
  const isSelf = context.ownPersonId === id;

  return (
    <div className="space-y-6">
      <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-semibold tracking-tight text-pretty break-words">
            {personDisplayName(record.person)}
          </h1>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge>{t(`classifications.${record.person.classification}`)}</Badge>
            {record.person.phone ? <Badge variant="secondary">{record.person.phone}</Badge> : null}
          </div>
        </div>
        {canWrite ? (
          <Button asChild className="shrink-0">
            <Link href={`/people/${id}/edit`}>{t("people.edit")}</Link>
          </Button>
        ) : null}
      </div>
      {isSelf && !canWrite ? (
        <p className="text-sm text-muted-foreground">{t("people.selfReadOnly")}</p>
      ) : null}
      <Tabs defaultValue="profile">
        <TabsList>
          <TabsTrigger value="profile">{t("people.profile")}</TabsTrigger>
          <TabsTrigger value="family">{t("people.family")}</TabsTrigger>
          <TabsTrigger value="journey">{t("people.journey")}</TabsTrigger>
          <TabsTrigger value="memberships">{t("people.memberships")}</TabsTrigger>
        </TabsList>
        <TabsContent value="profile" className="space-y-2 pt-4 text-sm">
          <p>{t("people.email")}: {record.person.email ?? "—"}</p>
          <p>{t("people.address")}: {record.person.address ?? "—"}</p>
          <p>{t("people.birthday")}: {record.person.birthday ?? "—"}</p>
          <p>{t("people.notes")}: {record.person.notes ?? "—"}</p>
        </TabsContent>
        <TabsContent value="family" className="space-y-4 pt-4">
          {families.map((family) => (
            <div key={family.householdId} className="rounded-lg border p-4">
              <p className="font-medium">{family.householdName}</p>
              <ul className="mt-2 text-sm">
                {family.members.map((member) => (
                  <li key={member.personId}>
                    {personDisplayName(member)} — {t(`relationships.${member.relationship}`)}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {canWrite ? <HouseholdForm personId={id} /> : null}
        </TabsContent>
        <TabsContent value="journey" className="grid gap-6 pt-4 lg:grid-cols-2">
          <JourneyTimeline
            entries={record.journey}
            personId={id}
            canWrite={canWrite}
          />
          {canWrite ? <JourneyForm personId={id} orgUnits={units} /> : null}
        </TabsContent>
        <TabsContent value="memberships" className="space-y-4 pt-4">
          {record.memberships.map((membership) => (
            <div key={membership.id} className="space-y-2 rounded-lg border p-4">
              <p className="font-medium">{membership.orgUnitName}</p>
              <p className="text-sm text-muted-foreground">
                {t(`orgRoles.${membership.orgRole}`)} · {t(`membershipStatuses.${membership.status}`)}
              </p>
              {membership.status === "intern" ? (
                <Progress value={membership.progressPercent ?? 0} />
              ) : null}
              {canWrite && !membership.endedOn ? (
                <EndMembershipButton membershipId={membership.id} personId={id} />
              ) : null}
            </div>
          ))}
          {canWrite ? <MembershipForm personId={id} orgUnits={units} /> : null}
        </TabsContent>
      </Tabs>
    </div>
  );
}
