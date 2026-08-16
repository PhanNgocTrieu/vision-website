import { and, desc, eq, isNull, sql } from "drizzle-orm";

import {
  auditLogs,
  discipleshipEnrollments,
  discipleshipTracks,
  eventRegistrations,
  events,
  memberStatuses,
  orgMemberships,
  orgUnits,
  people,
} from "@/db/schema";
import { getDb } from "@/lib/db";
import { enrollmentCompletion } from "@/server/discipleship/queries";
import { listOverdueTasks } from "@/server/tasks/queries";
import { financeByFund, financeTotals } from "@/server/finance/queries";
import { hasPermission } from "@/server/rbac";
import type { AccessContext } from "@/server/session";

export const getReportBundle = async (context: AccessContext) => {
  if (!hasPermission(context.grants, "reports.read")) {
    return null;
  }

  const db = getDb();
  const [byStatus, byUnit, internEnds, attendance, enrollments] = await Promise.all([
    db
      .select({
        label: memberStatuses.label,
        count: sql<number>`count(${people.id})::int`,
      })
      .from(people)
      .leftJoin(memberStatuses, eq(people.currentStatusId, memberStatuses.id))
      .where(isNull(people.deletedAt))
      .groupBy(memberStatuses.label),
    db
      .select({
        name: orgUnits.name,
        count: sql<number>`count(${orgMemberships.id})::int`,
      })
      .from(orgMemberships)
      .innerJoin(orgUnits, eq(orgMemberships.orgUnitId, orgUnits.id))
      .where(and(isNull(orgMemberships.endedOn), eq(orgMemberships.status, "active")))
      .groupBy(orgUnits.name),
    db
      .select({
        personId: people.id,
        givenName: people.givenName,
        familyName: people.familyName,
        preferredName: people.preferredName,
        internshipEndsOn: orgMemberships.internshipEndsOn,
        orgUnitName: orgUnits.name,
      })
      .from(orgMemberships)
      .innerJoin(people, eq(orgMemberships.personId, people.id))
      .innerJoin(orgUnits, eq(orgMemberships.orgUnitId, orgUnits.id))
      .where(
        and(eq(orgMemberships.status, "intern"), isNull(orgMemberships.endedOn)),
      ),
    db
      .select({
        eventName: events.name,
        attended: sql<number>`coalesce(sum(case when ${eventRegistrations.status} = 'attended' then 1 else 0 end), 0)::int`,
        registered: sql<number>`count(${eventRegistrations.id})::int`,
      })
      .from(events)
      .leftJoin(eventRegistrations, eq(eventRegistrations.eventId, events.id))
      .groupBy(events.name),
    db
      .select({
        trackName: discipleshipTracks.name,
        status: discipleshipEnrollments.status,
      })
      .from(discipleshipEnrollments)
      .innerJoin(
        discipleshipTracks,
        eq(discipleshipEnrollments.trackId, discipleshipTracks.id),
      ),
  ]);

  const overdue = await listOverdueTasks();
  const finance = await financeTotals(context, {});
  const funds = await financeByFund(context, {});

  const trackStats = new Map<string, Array<{ status: string }>>();
  for (const row of enrollments) {
    const list = trackStats.get(row.trackName) ?? [];
    list.push({ status: row.status });
    trackStats.set(row.trackName, list);
  }

  return {
    byStatus,
    byUnit,
    internEnds,
    attendance,
    overdue,
    finance,
    funds,
    tracks: [...trackStats.entries()].map(([name, rows]) => ({
      name,
      ...enrollmentCompletion(rows),
    })),
  };
};

export const listAuditLogs = async (context: AccessContext) => {
  if (!hasPermission(context.grants, "audit.read")) {
    return [];
  }
  const db = getDb();
  return db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(200);
};
