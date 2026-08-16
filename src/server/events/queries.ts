import { and, asc, count, eq, gte, lte } from "drizzle-orm";

import {
  eventRegistrations,
  eventResourceBookings,
  events,
  orgUnits,
  people,
  resources,
} from "@/db/schema";
import { getDb } from "@/lib/db";
import { attendanceCount, bookingsOverlap } from "@/server/domain";
import { hasPermission } from "@/server/rbac";
import type { AccessContext } from "@/server/session";

const monthBounds = (year: number, month: number) => {
  const start = new Date(Date.UTC(year, month - 1, 1));
  const end = new Date(Date.UTC(year, month, 1));
  return { start, end };
};

export const listEvents = async (
  context: AccessContext,
  input: { year: number; month: number },
) => {
  if (!hasPermission(context.grants, "events.read")) {
    return [];
  }

  const db = getDb();
  const { start, end } = monthBounds(input.year, input.month);
  return db
    .select({
      id: events.id,
      name: events.name,
      startsAt: events.startsAt,
      endsAt: events.endsAt,
      location: events.location,
      status: events.status,
      orgUnitName: orgUnits.name,
    })
    .from(events)
    .leftJoin(orgUnits, eq(events.orgUnitId, orgUnits.id))
    .where(and(gte(events.startsAt, start), lte(events.startsAt, end)))
    .orderBy(asc(events.startsAt));
};

export const listUpcomingEventsForPerson = async (personId: string) => {
  const db = getDb();
  return db
    .select({
      id: events.id,
      name: events.name,
      startsAt: events.startsAt,
      location: events.location,
      status: eventRegistrations.status,
    })
    .from(eventRegistrations)
    .innerJoin(events, eq(eventRegistrations.eventId, events.id))
    .where(
      and(
        eq(eventRegistrations.personId, personId),
        gte(events.startsAt, new Date()),
      ),
    )
    .orderBy(asc(events.startsAt));
};

export const countUpcomingPublishedEvents = async () => {
  const db = getDb();
  const [row] = await db
    .select({ n: count() })
    .from(events)
    .where(and(eq(events.status, "published"), gte(events.startsAt, new Date())));
  return Number(row?.n ?? 0);
};

export const getEventRecord = async (
  context: AccessContext,
  eventId: string,
) => {
  if (!hasPermission(context.grants, "events.read")) {
    return null;
  }

  const db = getDb();
  const [event] = await db
    .select()
    .from(events)
    .where(eq(events.id, eventId))
    .limit(1);
  if (!event) {
    return null;
  }

  const registrations = await db
    .select({
      id: eventRegistrations.id,
      status: eventRegistrations.status,
      personId: people.id,
      givenName: people.givenName,
      familyName: people.familyName,
      preferredName: people.preferredName,
    })
    .from(eventRegistrations)
    .innerJoin(people, eq(eventRegistrations.personId, people.id))
    .where(eq(eventRegistrations.eventId, eventId));

  const bookings = await db
    .select({
      id: eventResourceBookings.id,
      startsAt: eventResourceBookings.startsAt,
      endsAt: eventResourceBookings.endsAt,
      resourceId: resources.id,
      resourceName: resources.name,
      resourceType: resources.type,
    })
    .from(eventResourceBookings)
    .innerJoin(resources, eq(eventResourceBookings.resourceId, resources.id))
    .where(eq(eventResourceBookings.eventId, eventId));

  return {
    event,
    registrations,
    bookings,
    attended: attendanceCount(registrations),
  };
};

export const listResources = async (context: AccessContext) => {
  if (!hasPermission(context.grants, "resources.read")) {
    return [];
  }
  const db = getDb();
  return db.select().from(resources).orderBy(asc(resources.name));
};

export const listBookingsForResource = async (resourceId: string) => {
  const db = getDb();
  return db
    .select()
    .from(eventResourceBookings)
    .where(eq(eventResourceBookings.resourceId, resourceId));
};

export const hasBookingConflict = async (input: {
  resourceId: string;
  startsAt: Date;
  endsAt: Date;
  ignoreId?: string;
}) => {
  const existing = await listBookingsForResource(input.resourceId);
  return existing.some(
    (row) =>
      row.id !== input.ignoreId &&
      bookingsOverlap(input.startsAt, input.endsAt, row.startsAt, row.endsAt),
  );
};
