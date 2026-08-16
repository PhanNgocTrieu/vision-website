"use server";

import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import {
  householdMembers,
  households,
  memberJourneyEntries,
  orgMemberships,
} from "@/db/schema";
import { getDb } from "@/lib/db";
import { ActionError, requireAccess } from "@/server/session";
import {
  householdFormSchema,
  journeyFormSchema,
  membershipFormSchema,
} from "@/server/validation";
import { assertCanAccessPerson } from "@/server/people/queries";

const touchPerson = (personId: string) => {
  revalidatePath(`/people/${personId}`);
  revalidatePath("/people");
  revalidatePath("/org");
  revalidatePath("/dashboard");
};

export const addJourneyEntry = async (input: unknown) => {
  const parsed = journeyFormSchema.safeParse(input);
  if (!parsed.success) {
    throw new ActionError("INVALID", 400);
  }
  const context = await requireAccess();
  const allowed = await assertCanAccessPerson(
    context,
    parsed.data.personId,
    "people.write",
  );
  if (!allowed) {
    throw new ActionError("FORBIDDEN", 403);
  }

  const db = getDb();
  await db.insert(memberJourneyEntries).values({
    personId: parsed.data.personId,
    occurredOn: parsed.data.occurredOn,
    entryType: parsed.data.entryType,
    title: parsed.data.title,
    body: parsed.data.body,
    orgUnitId: parsed.data.orgUnitId || null,
  });
  touchPerson(parsed.data.personId);
};

export const addHouseholdForPerson = async (input: unknown) => {
  const parsed = householdFormSchema.safeParse(input);
  if (!parsed.success) {
    throw new ActionError("INVALID", 400);
  }
  const context = await requireAccess();
  const allowed = await assertCanAccessPerson(
    context,
    parsed.data.personId,
    "people.write",
  );
  if (!allowed) {
    throw new ActionError("FORBIDDEN", 403);
  }

  const db = getDb();
  const [household] = await db
    .insert(households)
    .values({
      name: parsed.data.name,
      address: parsed.data.address,
    })
    .returning();

  await db.insert(householdMembers).values({
    householdId: household.id,
    personId: parsed.data.personId,
    relationship: parsed.data.relationship,
  });
  touchPerson(parsed.data.personId);
};

export const addOrgMembership = async (input: unknown) => {
  const parsed = membershipFormSchema.safeParse(input);
  if (!parsed.success) {
    throw new ActionError("INVALID", 400);
  }
  const context = await requireAccess();
  const allowed = await assertCanAccessPerson(
    context,
    parsed.data.personId,
    "people.write",
  );
  if (!allowed) {
    throw new ActionError("FORBIDDEN", 403);
  }

  const db = getDb();
  await db.insert(orgMemberships).values({
    personId: parsed.data.personId,
    orgUnitId: parsed.data.orgUnitId,
    orgRole: parsed.data.orgRole,
    status: parsed.data.status,
    startedOn: parsed.data.startedOn,
    internshipEndsOn: parsed.data.internshipEndsOn,
    progressPercent: parsed.data.progressPercent,
  });
  touchPerson(parsed.data.personId);
};

export const deleteJourneyEntry = async (entryId: string, personId: string) => {
  const context = await requireAccess();
  const allowed = await assertCanAccessPerson(
    context,
    personId,
    "people.write",
  );
  if (!allowed) {
    throw new ActionError("FORBIDDEN", 403);
  }

  const db = getDb();
  await db
    .delete(memberJourneyEntries)
    .where(eq(memberJourneyEntries.id, entryId));
  touchPerson(personId);
};

export const endOrgMembership = async (membershipId: string, personId: string) => {
  const context = await requireAccess();
  const allowed = await assertCanAccessPerson(context, personId, "people.write");
  if (!allowed) {
    throw new ActionError("FORBIDDEN", 403);
  }

  const db = getDb();
  await db
    .update(orgMemberships)
    .set({
      endedOn: new Date().toISOString().slice(0, 10),
      status: "ended",
    })
    .where(
      and(eq(orgMemberships.id, membershipId), isNull(orgMemberships.endedOn)),
    );
  touchPerson(personId);
};
