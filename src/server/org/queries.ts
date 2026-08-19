import { and, asc, eq, isNull, sql } from "drizzle-orm";

import { orgMemberships, orgUnits, people } from "@/db/schema";
import { getDb, withDbRetry } from "@/lib/db";
import {
  hasGlobalPermission,
  hasPermission,
  scopedOrgUnitIdsFor,
} from "@/server/rbac";
import type { AccessContext } from "@/server/session";

export const listOrgUnits = async (context: AccessContext) => {
  if (!hasPermission(context.grants, "org.read")) {
    return [];
  }

  const db = getDb();
  const scoped = scopedOrgUnitIdsFor(context.grants, "org.read");
  const global = hasGlobalPermission(context.grants, "org.read");

  const units = await withDbRetry(() =>
    db
      .select({
        id: orgUnits.id,
        parentId: orgUnits.parentId,
        type: orgUnits.type,
        name: orgUnits.name,
        slug: orgUnits.slug,
        isActive: orgUnits.isActive,
        meetingSchedule: orgUnits.meetingSchedule,
        location: orgUnits.location,
        capacity: orgUnits.capacity,
        liveCount: sql<number>`coalesce((
        select count(*)::int from org_memberships m
        where m.org_unit_id = ${orgUnits.id}
          and m.ended_on is null
          and m.status = 'active'
      ), 0)`,
      })
      .from(orgUnits)
      .orderBy(asc(orgUnits.name)),
  );

  if (global) {
    return units;
  }
  return units.filter((unit) => scoped.includes(unit.id));
};

export const getOrgUnitRecord = async (
  context: AccessContext,
  orgUnitId: string,
) => {
  if (!hasPermission(context.grants, "org.read", orgUnitId)) {
    return null;
  }

  const db = getDb();
  const [unit] = await db
    .select()
    .from(orgUnits)
    .where(eq(orgUnits.id, orgUnitId))
    .limit(1);
  if (!unit) {
    return null;
  }

  const roster = await db
    .select({
      membershipId: orgMemberships.id,
      personId: people.id,
      givenName: people.givenName,
      familyName: people.familyName,
      preferredName: people.preferredName,
      orgRole: orgMemberships.orgRole,
      status: orgMemberships.status,
      startedOn: orgMemberships.startedOn,
      endedOn: orgMemberships.endedOn,
      internshipEndsOn: orgMemberships.internshipEndsOn,
      progressPercent: orgMemberships.progressPercent,
    })
    .from(orgMemberships)
    .innerJoin(people, eq(orgMemberships.personId, people.id))
    .where(
      and(eq(orgMemberships.orgUnitId, orgUnitId), isNull(people.deletedAt)),
    )
    .orderBy(people.familyName, people.givenName);

  return { unit, roster };
};
