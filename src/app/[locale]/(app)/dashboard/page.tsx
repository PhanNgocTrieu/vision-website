import { Calendar, ClipboardList, GraduationCap, Users, UserRoundSearch } from "lucide-react";
import { eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";

import { DashboardLists } from "@/components/dashboard/dashboard-lists";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { people } from "@/db/schema";
import { Link } from "@/i18n/navigation";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { countUpcomingPublishedEvents, listUpcomingEventsForPerson } from "@/server/events/queries";
import { getDashboardCounts } from "@/server/people/queries";
import { personDisplayName } from "@/server/rbac";
import { getAccessContext } from "@/server/session";
import { countOpenTasks, listMyOpenTasks } from "@/server/tasks/queries";

export default async function DashboardPage() {
  const t = await getTranslations();
  const dbReady = isDatabaseConfigured();
  const context = dbReady ? await getAccessContext() : null;

  let counts = { members: 0, seekers: 0, interns: 0 };
  let eventCount = 0;
  let taskCount = 0;
  let ownName: string | null = null;
  let myEvents: Array<{ id: string; name: string; startsAt: Date }> = [];
  let myTasks: Array<{ id: string; title: string; dueOn: string | null }> = [];

  if (context && dbReady) {
    try {
      const [nextCounts, nextEvents, nextTasks] = await Promise.all([
        getDashboardCounts(context.grants),
        countUpcomingPublishedEvents(),
        countOpenTasks(),
      ]);
      counts = nextCounts;
      eventCount = nextEvents;
      taskCount = nextTasks;

      if (context.ownPersonId) {
        const db = getDb();
        const [person, upcoming, openTasks] = await Promise.all([
          db
            .select()
            .from(people)
            .where(eq(people.id, context.ownPersonId))
            .limit(1)
            .then((rows) => rows[0] ?? null),
          listUpcomingEventsForPerson(context.ownPersonId),
          listMyOpenTasks(context.ownPersonId),
        ]);
        if (person) {
          ownName = personDisplayName(person);
        }
        myEvents = upcoming;
        myTasks = openTasks;
      }
    } catch {
      counts = { members: 0, seekers: 0, interns: 0 };
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title={t("dashboard.title")}
        description={t("dashboard.welcome")}
        guideHref="/help"
        guideLabel={t("help.open")}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard title={t("dashboard.members")} value={counts.members} icon={Users} delay={0} />
        <StatCard title={t("dashboard.seekers")} value={counts.seekers} icon={UserRoundSearch} delay={60} />
        <StatCard title={t("dashboard.interns")} value={counts.interns} icon={GraduationCap} delay={120} />
        <StatCard title={t("dashboard.events")} value={eventCount} icon={Calendar} delay={180} />
        <StatCard title={t("dashboard.tasks")} value={taskCount} icon={ClipboardList} delay={240} />
      </div>
      <DashboardLists
        eventsTitle={t("dashboard.myEvents")}
        tasksTitle={t("dashboard.myTasks")}
        emptyEvents={t("dashboard.emptyEvents")}
        emptyTasks={t("dashboard.emptyTasks")}
        events={myEvents}
        tasks={myTasks}
      />
      {context?.ownPersonId ? (
        <Link className="text-sm font-medium text-primary hover:underline" href={`/people/${context.ownPersonId}`}>
          {t("dashboard.myProfile")}
          {ownName ? ` — ${ownName}` : ""}
        </Link>
      ) : (
        <EmptyState message={t("dashboard.noPersonLinked")} />
      )}
    </div>
  );
}
