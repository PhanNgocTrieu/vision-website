import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";

import { AttendanceSelect, BookingForm, RegisterButton } from "@/components/events/event-actions";
import { EmptyState } from "@/components/empty-state";
import { PermissionEmpty } from "@/components/permission-empty";
import { Badge } from "@/components/ui/badge";
import { isDatabaseConfigured } from "@/lib/db";
import { toDatetimeLocal } from "@/server/domain";
import { getEventRecord, listResources } from "@/server/events/queries";
import { personDisplayName } from "@/server/rbac";
import { hasPermission } from "@/server/rbac";
import { getAccessContext } from "@/server/session";

export default async function EventDetailPage({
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
  const record = await getEventRecord(context, id);
  if (!record) {
    notFound();
  }

  const canWrite = hasPermission(context.grants, "events.write");
  const resources = canWrite ? await listResources(context) : [];
  const already = record.registrations.some(
    (row) => row.personId === context.ownPersonId,
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{record.event.name}</h1>
        <p className="text-muted-foreground">
          {new Date(record.event.startsAt).toLocaleString()} — {record.event.location}
        </p>
        <Badge className="mt-2">{t(`eventStatuses.${record.event.status}`)}</Badge>
      </div>
      <p>
        {t("events.attendance")}: {record.attended}
      </p>
      {context.ownPersonId && !already ? (
        <RegisterButton eventId={id} />
      ) : null}
      <div className="space-y-2">
        <h2 className="font-medium">{t("events.registrations")}</h2>
        {record.registrations.map((row) => (
          <div key={row.id} className="flex items-center justify-between gap-3 rounded-md border p-3">
            <span>{personDisplayName(row)}</span>
            {canWrite ? (
              <AttendanceSelect
                registrationId={row.id}
                eventId={id}
                status={row.status as "registered" | "waitlist" | "attended" | "no_show"}
              />
            ) : (
              <span>{t(`registrationStatuses.${row.status}`)}</span>
            )}
          </div>
        ))}
      </div>
      {canWrite ? (
        <BookingForm
          eventId={id}
          resources={resources}
          defaultStart={toDatetimeLocal(record.event.startsAt)}
          defaultEnd={toDatetimeLocal(record.event.endsAt)}
        />
      ) : null}
      <div className="space-y-2">
        <h2 className="font-medium">{t("events.bookings")}</h2>
        {record.bookings.map((booking) => (
          <p key={booking.id} className="rounded-md border p-3 text-sm">
            {booking.resourceName} · {new Date(booking.startsAt).toLocaleString()}
          </p>
        ))}
      </div>
    </div>
  );
}
