import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";

import { EnrollForm, SessionForm } from "@/components/discipleship/track-forms";
import { EmptyState } from "@/components/empty-state";
import { PermissionEmpty } from "@/components/permission-empty";
import { Progress } from "@/components/ui/progress";
import { isDatabaseConfigured } from "@/lib/db";
import { getTrackRecord } from "@/server/discipleship/queries";
import { listPeople } from "@/server/people/queries";
import { personDisplayName } from "@/server/rbac";
import { hasPermission } from "@/server/rbac";
import { getAccessContext } from "@/server/session";

export default async function TrackPage({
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
  const record = await getTrackRecord(context, id);
  if (!record) {
    notFound();
  }
  const people = hasPermission(context.grants, "discipleship.write")
    ? await listPeople(context, {})
    : [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">{record.track.name}</h1>
      <p className="text-muted-foreground">{record.track.description}</p>
      <div>
        <h2 className="mb-2 font-medium">{t("discipleship.sessions")}</h2>
        <ul className="mb-3 list-disc pl-5">
          {record.sessions.map((session) => (
            <li key={session.id}>{session.title}</li>
          ))}
        </ul>
        {hasPermission(context.grants, "discipleship.write") ? (
          <SessionForm trackId={id} />
        ) : null}
      </div>
      <div>
        <h2 className="mb-2 font-medium">{t("discipleship.enrollments")}</h2>
        {record.enrollments.map((row) => (
          <div key={row.id} className="mb-3 rounded-md border p-3">
            <p>{personDisplayName(row)}</p>
            <Progress value={row.progressPercent} />
          </div>
        ))}
        {people.length > 0 ? (
          <EnrollForm
            trackId={id}
            people={people.map((person) => ({
              id: person.id,
              label: personDisplayName(person),
            }))}
          />
        ) : null}
      </div>
    </div>
  );
}
