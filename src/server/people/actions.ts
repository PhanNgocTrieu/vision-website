"use server";

import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import {
  memberStatusHistory,
  orgMemberships,
  people,
} from "@/db/schema";
import { getDb } from "@/lib/db";
import { writeAudit } from "@/server/audit";
import { hasPermission } from "@/server/rbac";
import {
  ActionError,
  requireAccess,
  requirePermission,
} from "@/server/session";
import { emptyToUndefined, personFormSchema } from "@/server/validation";
import { assertCanAccessPerson } from "@/server/people/queries";

const revalidatePeople = (id?: string) => {
  revalidatePath("/people");
  revalidatePath("/dashboard");
  if (id) {
    revalidatePath(`/people/${id}`);
  }
};

export const createPerson = async (input: unknown) => {
  const parsed = personFormSchema.safeParse(input);
  if (!parsed.success) {
    throw new ActionError("INVALID", 400);
  }

  const context = await requirePermission("people.write");
  const db = getDb();
  const values = parsed.data;
  const statusId = values.currentStatusId || null;

  const [person] = await db
    .insert(people)
    .values({
      givenName: values.givenName,
      familyName: values.familyName,
      preferredName: emptyToUndefined(values.preferredName),
      birthday: emptyToUndefined(values.birthday),
      gender: emptyToUndefined(values.gender),
      email: emptyToUndefined(values.email),
      phone: emptyToUndefined(values.phone),
      address: emptyToUndefined(values.address),
      preferredLocale: values.preferredLocale,
      classification: values.classification,
      currentStatusId: statusId,
      notes: values.notes,
    })
    .returning();

  if (statusId) {
    await db.insert(memberStatusHistory).values({
      personId: person.id,
      statusId,
      startedOn: new Date().toISOString().slice(0, 10),
      changedBy: context.userId,
      reason: values.statusReason,
    });
  }

  revalidatePeople(person.id);
  return { id: person.id };
};

export const updatePerson = async (personId: string, input: unknown) => {
  const parsed = personFormSchema.safeParse(input);
  if (!parsed.success) {
    throw new ActionError("INVALID", 400);
  }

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
  const [current] = await db
    .select()
    .from(people)
    .where(and(eq(people.id, personId), isNull(people.deletedAt)))
    .limit(1);
  if (!current) {
    throw new ActionError("NOT_FOUND", 404);
  }

  const values = parsed.data;
  const nextStatusId = values.currentStatusId || null;

  await db
    .update(people)
    .set({
      givenName: values.givenName,
      familyName: values.familyName,
      preferredName: emptyToUndefined(values.preferredName),
      birthday: emptyToUndefined(values.birthday),
      gender: emptyToUndefined(values.gender),
      email: emptyToUndefined(values.email),
      phone: emptyToUndefined(values.phone),
      address: emptyToUndefined(values.address),
      preferredLocale: values.preferredLocale,
      classification: values.classification,
      currentStatusId: nextStatusId,
      notes: values.notes,
      updatedAt: new Date(),
    })
    .where(eq(people.id, personId));

  if (nextStatusId && nextStatusId !== current.currentStatusId) {
    const today = new Date().toISOString().slice(0, 10);
    await db
      .update(memberStatusHistory)
      .set({ endedOn: today })
      .where(
        and(
          eq(memberStatusHistory.personId, personId),
          isNull(memberStatusHistory.endedOn),
        ),
      );
    await db.insert(memberStatusHistory).values({
      personId,
      statusId: nextStatusId,
      startedOn: today,
      changedBy: context.userId,
      reason: values.statusReason,
    });
  }

  revalidatePeople(personId);
  return { id: personId };
};

export const softDeletePerson = async (personId: string) => {
  const context = await requireAccess();
  if (!hasPermission(context.grants, "people.write")) {
    throw new ActionError("FORBIDDEN", 403);
  }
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
    .update(people)
    .set({ deletedAt: new Date(), updatedAt: new Date() })
    .where(eq(people.id, personId));

  await db
    .update(orgMemberships)
    .set({ endedOn: new Date().toISOString().slice(0, 10), status: "ended" })
    .where(
      and(eq(orgMemberships.personId, personId), isNull(orgMemberships.endedOn)),
    );

  await writeAudit({
    actorUserId: context.userId,
    action: "soft_delete",
    entityType: "person",
    entityId: personId,
  });

  revalidatePeople(personId);
};
