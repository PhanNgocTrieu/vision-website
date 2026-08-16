import { and, desc, eq, ilike, inArray, isNull, or, sql } from "drizzle-orm";

import {
  memberJourneyEntries,
  memberStatusHistory,
  memberStatuses,
  orgMemberships,
  orgUnits,
  people,
} from "@/db/schema";
import { getDb } from "@/lib/db";
import {
  canAccessPerson,
  hasGlobalPermission,
  hasPermission,
  scopedOrgUnitIdsFor,
  type RoleGrant,
} from "@/server/rbac";
import type { AccessContext } from "@/server/session";

export type PeopleFilters = {
  q?: string;
  classification?: string;
  statusId?: string;
  orgUnitId?: string;
};

const visiblePersonIds = async (
  context: AccessContext,
): Promise<"all" | string[]> => {
  if (hasGlobalPermission(context.grants, "people.read")) {
    return "all";
  }

  const scoped = scopedOrgUnitIdsFor(context.grants, "people.read");
  const ids = new Set<string>();
  if (context.ownPersonId) {
    ids.add(context.ownPersonId);
  }

  if (scoped.length > 0) {
    const db = getDb();
    const rows = await db
      .select({ personId: orgMemberships.personId })
      .from(orgMemberships)
      .where(
        and(
          inArray(orgMemberships.orgUnitId, scoped),
          isNull(orgMemberships.endedOn),
        ),
      );
    for (const row of rows) {
      ids.add(row.personId);
    }
  }

  return [...ids];
};

export const listPeople = async (
  context: AccessContext,
  filters: PeopleFilters,
) => {
  if (!hasPermission(context.grants, "people.read") && !context.ownPersonId) {
    return [];
  }

  const db = getDb();
  const scope = await visiblePersonIds(context);
  const conditions = [isNull(people.deletedAt)];

  if (scope !== "all") {
    if (scope.length === 0) {
      return [];
    }
    conditions.push(inArray(people.id, scope));
  }

  if (filters.q) {
    const like = `%${filters.q}%`;
    conditions.push(
      or(
        ilike(people.givenName, like),
        ilike(people.familyName, like),
        ilike(people.preferredName, like),
        ilike(people.phone, like),
      )!,
    );
  }

  if (filters.classification) {
    conditions.push(eq(people.classification, filters.classification));
  }

  if (filters.statusId) {
    conditions.push(eq(people.currentStatusId, filters.statusId));
  }

  if (filters.orgUnitId) {
    const inUnit = db
      .select({ personId: orgMemberships.personId })
      .from(orgMemberships)
      .where(
        and(
          eq(orgMemberships.orgUnitId, filters.orgUnitId),
          isNull(orgMemberships.endedOn),
        ),
      );
    conditions.push(inArray(people.id, inUnit));
  }

  return db
    .select({
      id: people.id,
      givenName: people.givenName,
      familyName: people.familyName,
      preferredName: people.preferredName,
      phone: people.phone,
      classification: people.classification,
      statusLabel: memberStatuses.label,
      statusCode: memberStatuses.code,
    })
    .from(people)
    .leftJoin(memberStatuses, eq(people.currentStatusId, memberStatuses.id))
    .where(and(...conditions))
    .orderBy(people.familyName, people.givenName);
};

export const getPersonOrgUnitIds = async (personId: string) => {
  const db = getDb();
  const rows = await db
    .select({ orgUnitId: orgMemberships.orgUnitId })
    .from(orgMemberships)
    .where(
      and(eq(orgMemberships.personId, personId), isNull(orgMemberships.endedOn)),
    );
  return rows.map((row) => row.orgUnitId);
};

export const assertCanAccessPerson = async (
  context: AccessContext,
  personId: string,
  permission: "people.read" | "people.write",
) => {
  const orgIds = await getPersonOrgUnitIds(personId);
  return canAccessPerson({
    grants: context.grants,
    permission,
    ownPersonId: context.ownPersonId,
    targetPersonId: personId,
    targetOrgUnitIds: orgIds,
  });
};

export const getPersonRecord = async (
  context: AccessContext,
  personId: string,
) => {
  const allowed = await assertCanAccessPerson(context, personId, "people.read");
  if (!allowed) {
    return null;
  }

  const db = getDb();
  const [person] = await db
    .select()
    .from(people)
    .where(and(eq(people.id, personId), isNull(people.deletedAt)))
    .limit(1);

  if (!person) {
    return null;
  }

  const [statuses, journey, memberships, history] = await Promise.all([
    db.select().from(memberStatuses).orderBy(memberStatuses.label),
    db
      .select()
      .from(memberJourneyEntries)
      .where(eq(memberJourneyEntries.personId, personId))
      .orderBy(desc(memberJourneyEntries.occurredOn)),
    db
      .select({
        id: orgMemberships.id,
        orgRole: orgMemberships.orgRole,
        status: orgMemberships.status,
        startedOn: orgMemberships.startedOn,
        endedOn: orgMemberships.endedOn,
        internshipEndsOn: orgMemberships.internshipEndsOn,
        progressPercent: orgMemberships.progressPercent,
        orgUnitId: orgUnits.id,
        orgUnitName: orgUnits.name,
        orgUnitType: orgUnits.type,
      })
      .from(orgMemberships)
      .innerJoin(orgUnits, eq(orgMemberships.orgUnitId, orgUnits.id))
      .where(eq(orgMemberships.personId, personId))
      .orderBy(desc(orgMemberships.startedOn)),
    db
      .select({
        id: memberStatusHistory.id,
        startedOn: memberStatusHistory.startedOn,
        endedOn: memberStatusHistory.endedOn,
        reason: memberStatusHistory.reason,
        statusLabel: memberStatuses.label,
      })
      .from(memberStatusHistory)
      .innerJoin(
        memberStatuses,
        eq(memberStatusHistory.statusId, memberStatuses.id),
      )
      .where(eq(memberStatusHistory.personId, personId))
      .orderBy(desc(memberStatusHistory.startedOn)),
  ]);

  return { person, statuses, journey, memberships, history };
};

export const listStatuses = async () => {
  const db = getDb();
  return db.select().from(memberStatuses).orderBy(memberStatuses.label);
};

export const getDashboardCounts = async (grants: RoleGrant[]) => {
  const db = getDb();
  if (!hasPermission(grants, "people.read")) {
    return { members: 0, seekers: 0, interns: 0 };
  }

  const [[peopleCounts], [internRow]] = await Promise.all([
    db
      .select({
        members: sql<number>`count(*) filter (where ${people.classification} = 'member')::int`,
        seekers: sql<number>`count(*) filter (where ${people.classification} = 'seeker')::int`,
      })
      .from(people)
      .where(isNull(people.deletedAt)),
    db
      .select({ interns: sql<number>`count(*)::int` })
      .from(orgMemberships)
      .where(
        and(eq(orgMemberships.status, "intern"), isNull(orgMemberships.endedOn)),
      ),
  ]);

  return {
    members: peopleCounts?.members ?? 0,
    seekers: peopleCounts?.seekers ?? 0,
    interns: internRow?.interns ?? 0,
  };
};
