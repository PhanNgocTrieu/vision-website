"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import {
  eventRegistrations,
  eventResourceBookings,
  events,
  resources,
} from "@/db/schema";
import { getDb } from "@/lib/db";
import { hasBookingConflict } from "@/server/events/queries";
import { hasPermission } from "@/server/rbac";
import { ActionError, requireAccess, requirePermission } from "@/server/session";
import {
  bookingFormSchema,
  emptyToUndefined,
  eventFormSchema,
  resourceFormSchema,
} from "@/server/validation";

const touchEvents = (id?: string) => {
  revalidatePath("/events");
  revalidatePath("/dashboard");
  revalidatePath("/resources");
  if (id) {
    revalidatePath(`/events/${id}`);
  }
};

export const createEvent = async (input: unknown) => {
  const parsed = eventFormSchema.safeParse(input);
  if (!parsed.success) {
    throw new ActionError("INVALID", 400);
  }
  await requirePermission("events.write", parsed.data.orgUnitId || null);
  const values = parsed.data;
  const db = getDb();
  const [event] = await db
    .insert(events)
    .values({
      name: values.name,
      description: emptyToUndefined(values.description),
      startsAt: new Date(values.startsAt),
      endsAt: new Date(values.endsAt),
      location: emptyToUndefined(values.location),
      expectedCount:
        typeof values.expectedCount === "number" ? values.expectedCount : null,
      status: values.status,
      orgUnitId: values.orgUnitId || null,
    })
    .returning();
  touchEvents(event.id);
  return { id: event.id };
};

export const updateEvent = async (eventId: string, input: unknown) => {
  const parsed = eventFormSchema.safeParse(input);
  if (!parsed.success) {
    throw new ActionError("INVALID", 400);
  }
  await requirePermission("events.write", parsed.data.orgUnitId || null);
  const values = parsed.data;
  const db = getDb();
  await db
    .update(events)
    .set({
      name: values.name,
      description: emptyToUndefined(values.description),
      startsAt: new Date(values.startsAt),
      endsAt: new Date(values.endsAt),
      location: emptyToUndefined(values.location),
      expectedCount:
        typeof values.expectedCount === "number" ? values.expectedCount : null,
      status: values.status,
      orgUnitId: values.orgUnitId || null,
      updatedAt: new Date(),
    })
    .where(eq(events.id, eventId));
  touchEvents(eventId);
};

export const registerForEvent = async (eventId: string, personId?: string) => {
  const context = await requireAccess();
  const targetId = personId ?? context.ownPersonId;
  if (!targetId) {
    throw new ActionError("INVALID", 400);
  }
  const canWrite = hasPermission(context.grants, "events.write");
  const isSelf = context.ownPersonId === targetId;
  if (!canWrite && !isSelf) {
    throw new ActionError("FORBIDDEN", 403);
  }
  if (!hasPermission(context.grants, "events.read")) {
    throw new ActionError("FORBIDDEN", 403);
  }

  const db = getDb();
  await db
    .insert(eventRegistrations)
    .values({ eventId, personId: targetId })
    .onConflictDoNothing();
  touchEvents(eventId);
};

export const setRegistrationStatus = async (
  registrationId: string,
  eventId: string,
  status: "registered" | "waitlist" | "attended" | "no_show",
) => {
  await requirePermission("events.write");
  const db = getDb();
  await db
    .update(eventRegistrations)
    .set({ status })
    .where(eq(eventRegistrations.id, registrationId));
  touchEvents(eventId);
};

export const createResource = async (input: unknown) => {
  const parsed = resourceFormSchema.safeParse(input);
  if (!parsed.success) {
    throw new ActionError("INVALID", 400);
  }
  await requirePermission("resources.write");
  const db = getDb();
  await db.insert(resources).values({
    name: parsed.data.name,
    type: parsed.data.type,
    capacity:
      typeof parsed.data.capacity === "number" ? parsed.data.capacity : null,
    isActive: parsed.data.isActive,
  });
  revalidatePath("/resources");
};

export const createBooking = async (input: unknown) => {
  const parsed = bookingFormSchema.safeParse(input);
  if (!parsed.success) {
    throw new ActionError("INVALID", 400);
  }
  await requirePermission("events.write");
  const startsAt = new Date(parsed.data.startsAt);
  const endsAt = new Date(parsed.data.endsAt);
  const conflict = await hasBookingConflict({
    resourceId: parsed.data.resourceId,
    startsAt,
    endsAt,
  });
  if (conflict) {
    return { ok: false as const, conflict: true };
  }

  const db = getDb();
  await db.insert(eventResourceBookings).values({
    eventId: parsed.data.eventId,
    resourceId: parsed.data.resourceId,
    startsAt,
    endsAt,
  });
  touchEvents(parsed.data.eventId);
  return { ok: true as const, conflict: false };
};

export const deleteBooking = async (bookingId: string, eventId: string) => {
  await requirePermission("events.write");
  const db = getDb();
  await db
    .delete(eventResourceBookings)
    .where(and(eq(eventResourceBookings.id, bookingId)));
  touchEvents(eventId);
};
