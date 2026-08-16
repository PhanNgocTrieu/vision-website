"use server";

import { revalidatePath } from "next/cache";

import {
  missionCampaigns,
  outreachActivities,
  outreachContacts,
} from "@/db/schema";
import { getDb } from "@/lib/db";
import { ActionError, requirePermission } from "@/server/session";
import {
  campaignFormSchema,
  emptyToUndefined,
  outreachContactFormSchema,
} from "@/server/validation";

const touch = (id?: string) => {
  revalidatePath("/missions");
  if (id) {
    revalidatePath(`/missions/${id}`);
  }
};

export const createCampaign = async (input: unknown) => {
  const parsed = campaignFormSchema.safeParse(input);
  if (!parsed.success) {
    throw new ActionError("INVALID", 400);
  }
  await requirePermission("missions.write");
  const db = getDb();
  const [row] = await db
    .insert(missionCampaigns)
    .values({
      name: parsed.data.name,
      location: emptyToUndefined(parsed.data.location),
      orgUnitId: parsed.data.orgUnitId || null,
      startsOn: emptyToUndefined(parsed.data.startsOn),
      endsOn: emptyToUndefined(parsed.data.endsOn),
      goal: emptyToUndefined(parsed.data.goal),
    })
    .returning();
  touch(row.id);
  return { id: row.id };
};

export const addOutreachContact = async (input: unknown) => {
  const parsed = outreachContactFormSchema.safeParse(input);
  if (!parsed.success) {
    throw new ActionError("INVALID", 400);
  }
  await requirePermission("missions.write");
  const db = getDb();
  await db.insert(outreachContacts).values({
    campaignId: parsed.data.campaignId,
    displayName: parsed.data.displayName,
    phone: emptyToUndefined(parsed.data.phone),
    source: emptyToUndefined(parsed.data.source),
    personId: parsed.data.personId || null,
    status: parsed.data.status ?? "new",
  });
  touch(parsed.data.campaignId);
};

export const addOutreachActivity = async (input: {
  campaignId: string;
  contactId?: string;
  occurredOn: string;
  activityType: string;
  notes?: string;
}) => {
  await requirePermission("missions.write");
  const db = getDb();
  await db.insert(outreachActivities).values({
    campaignId: input.campaignId,
    contactId: input.contactId || null,
    occurredOn: input.occurredOn,
    activityType: input.activityType,
    notes: emptyToUndefined(input.notes),
  });
  touch(input.campaignId);
};
