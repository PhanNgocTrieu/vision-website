import { getTranslations } from "next-intl/server";

import { EmptyState } from "@/components/empty-state";
import { MonthCalendar } from "@/components/events/month-calendar";
import { PageHeader } from "@/components/page-header";
import { PermissionEmpty } from "@/components/permission-empty";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { isDatabaseConfigured } from "@/lib/db";
import { listEvents } from "@/server/events/queries";
import { hasPermission } from "@/server/rbac";
import { getAccessContext } from "@/server/session";

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string; month?: string }>;
}) {
  const t = await getTranslations();
  if (!isDatabaseConfigured()) {
    return <EmptyState message={t("errors.db")} />;
  }
  const context = await getAccessContext();
  if (!context || !hasPermission(context.grants, "events.read")) {
    return <PermissionEmpty />;
  }

  const params = await searchParams;
  const now = new Date();
  const year = Number(params.year) || now.getFullYear();
  const month = Number(params.month) || now.getMonth() + 1;
  const events = await listEvents(context, { year, month });
  const canWrite = hasPermission(context.grants, "events.write");
  const prev = month === 1 ? { year: year - 1, month: 12 } : { year, month: month - 1 };
  const next = month === 12 ? { year: year + 1, month: 1 } : { year, month: month + 1 };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("events.title")}
        guideHref="/help#events"
        guideLabel={t("help.open")}
        actions={
          canWrite ? (
            <Button asChild>
              <Link href="/events/new">{t("events.new")}</Link>
            </Button>
          ) : null
        }
      />
      <div className="flex items-center gap-3">
        <Button asChild variant="outline" className="h-11">
          <Link href={`/events?year=${prev.year}&month=${prev.month}`}>{t("events.prev")}</Link>
        </Button>
        <p className="font-medium">
          {year}-{String(month).padStart(2, "0")}
        </p>
        <Button asChild variant="outline" className="h-11">
          <Link href={`/events?year=${next.year}&month=${next.month}`}>{t("events.next")}</Link>
        </Button>
      </div>
      <MonthCalendar
        year={year}
        month={month}
        events={events}
        weekdayLabels={[
          t("events.mon"),
          t("events.tue"),
          t("events.wed"),
          t("events.thu"),
          t("events.fri"),
          t("events.sat"),
          t("events.sun"),
        ]}
      />
      <div className="space-y-2 md:hidden">
        {events.length === 0 ? (
          <EmptyState message={t("events.empty")} />
        ) : (
          events.map((event) => (
            <Link
              key={event.id}
              href={`/events/${event.id}`}
              className="block rounded-lg border p-4"
            >
              <p className="font-medium">{event.name}</p>
              <p className="text-sm text-muted-foreground">
                {new Date(event.startsAt).toLocaleString()}
              </p>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
