import { currentUser } from "@clerk/nextjs/server";
import { getTranslations } from "next-intl/server";

import { EmptyState } from "@/components/empty-state";
import { StatCard } from "@/components/stat-card";
import { Link } from "@/i18n/navigation";
import { isDatabaseConfigured } from "@/lib/db";
import { getDashboardCounts } from "@/server/people/queries";
import { personDisplayName } from "@/server/rbac";
import { getAccessContext } from "@/server/session";
import { people } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";

export default async function DashboardPage() {
  const t = await getTranslations();
  const clerkUser = await currentUser();
  const dbReady = isDatabaseConfigured();
  const context = dbReady ? await getAccessContext() : null;

  let counts = { members: 0, seekers: 0, interns: 0 };
  let ownName: string | null = null;

  if (context && dbReady) {
    try {
      counts = await getDashboardCounts(context.grants);
      if (context.ownPersonId) {
        const db = getDb();
        const [person] = await db
          .select()
          .from(people)
          .where(eq(people.id, context.ownPersonId))
          .limit(1);
        if (person) {
          ownName = personDisplayName(person);
        }
      }
    } catch {
      counts = { members: 0, seekers: 0, interns: 0 };
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{t("dashboard.title")}</h1>
        <p className="text-muted-foreground">
          {t("dashboard.welcome")}
          {clerkUser?.firstName ? `, ${clerkUser.firstName}` : ""}
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard title={t("dashboard.members")} value={counts.members} />
        <StatCard title={t("dashboard.seekers")} value={counts.seekers} />
        <StatCard title={t("dashboard.interns")} value={counts.interns} />
        <StatCard title={t("dashboard.events")} value={0} />
        <StatCard title={t("dashboard.tasks")} value={0} />
      </div>
      <p className="text-sm text-muted-foreground">{t("dashboard.emptyHint")}</p>
      {context?.ownPersonId ? (
        <Link className="text-sm font-medium text-primary underline" href={`/people/${context.ownPersonId}`}>
          {t("dashboard.myProfile")}
          {ownName ? ` — ${ownName}` : ""}
        </Link>
      ) : (
        <EmptyState message={t("dashboard.noPersonLinked")} />
      )}
    </div>
  );
}
