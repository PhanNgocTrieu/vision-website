"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { orgUnits } from "@/db/schema";
import { getDb } from "@/lib/db";
import { slugify } from "@/server/rbac";
import { ActionError, requirePermission } from "@/server/session";
import { orgUnitFormSchema } from "@/server/validation";

export const createOrgUnit = async (input: unknown) => {
  const parsed = orgUnitFormSchema.safeParse(input);
  if (!parsed.success) {
    throw new ActionError("INVALID", 400);
  }

  await requirePermission("org.write");
  const values = parsed.data;
  const db = getDb();
  const [unit] = await db
    .insert(orgUnits)
    .values({
      name: values.name,
      slug: values.slug?.trim() || slugify(values.name),
      type: values.type,
      parentId: values.parentId || null,
      leaderPersonId: values.leaderPersonId || null,
      meetingSchedule: values.meetingSchedule,
      location: values.location,
      capacity: typeof values.capacity === "number" ? values.capacity : null,
      isActive: values.isActive,
    })
    .returning();

  revalidatePath("/org");
  return { id: unit.id };
};

export const updateOrgUnit = async (orgUnitId: string, input: unknown) => {
  const parsed = orgUnitFormSchema.safeParse(input);
  if (!parsed.success) {
    throw new ActionError("INVALID", 400);
  }

  await requirePermission("org.write", orgUnitId);
  const values = parsed.data;
  const db = getDb();
  await db
    .update(orgUnits)
    .set({
      name: values.name,
      slug: values.slug?.trim() || slugify(values.name),
      type: values.type,
      parentId: values.parentId || null,
      leaderPersonId: values.leaderPersonId || null,
      meetingSchedule: values.meetingSchedule,
      location: values.location,
      capacity: typeof values.capacity === "number" ? values.capacity : null,
      isActive: values.isActive,
      updatedAt: new Date(),
    })
    .where(eq(orgUnits.id, orgUnitId));

  revalidatePath("/org");
  revalidatePath(`/org/${orgUnitId}`);
};
