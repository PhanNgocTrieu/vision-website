import { sql } from "drizzle-orm";
import {
  type AnyPgColumn,
  boolean,
  check,
  date,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
};

export const memberStatuses = pgTable("member_statuses", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: text("code").notNull().unique(),
  label: text("label").notNull(),
});

export const people = pgTable(
  "people",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    givenName: text("given_name").notNull(),
    familyName: text("family_name").notNull(),
    preferredName: text("preferred_name"),
    birthday: date("birthday"),
    gender: text("gender"),
    email: text("email"),
    phone: text("phone"),
    address: text("address"),
    preferredLocale: text("preferred_locale").notNull().default("vi"),
    classification: text("classification").notNull().default("seeker"),
    currentStatusId: uuid("current_status_id").references(
      () => memberStatuses.id,
    ),
    photoUrl: text("photo_url"),
    notes: text("notes"),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    check(
      "people_classification_check",
      sql`${table.classification} IN ('seeker','believer','member','intern','child','alumni')`,
    ),
  ],
);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  personId: uuid("person_id").unique().references(() => people.id),
  authUserId: text("auth_user_id").notNull().unique(),
  email: text("email").unique(),
  phone: text("phone").unique(),
  isActive: boolean("is_active").notNull().default(true),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  ...timestamps,
});

export const roles = pgTable("roles", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: text("code").notNull().unique(),
  label: text("label").notNull(),
});

export const permissions = pgTable("permissions", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: text("code").notNull().unique(),
  label: text("label").notNull(),
});

export const rolePermissions = pgTable(
  "role_permissions",
  {
    roleId: uuid("role_id")
      .notNull()
      .references(() => roles.id, { onDelete: "cascade" }),
    permissionId: uuid("permission_id")
      .notNull()
      .references(() => permissions.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.roleId, table.permissionId] })],
);

export const orgUnits = pgTable(
  "org_units",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    parentId: uuid("parent_id").references((): AnyPgColumn => orgUnits.id),
    type: text("type").notNull(),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    leaderPersonId: uuid("leader_person_id").references(() => people.id),
    meetingSchedule: text("meeting_schedule"),
    location: text("location"),
    capacity: integer("capacity"),
    isActive: boolean("is_active").notNull().default(true),
    ...timestamps,
  },
  (table) => [
    check(
      "org_units_type_check",
      sql`${table.type} IN ('department','ministry','group','class','mission_team')`,
    ),
  ],
);

export const userRoles = pgTable(
  "user_roles",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    roleId: uuid("role_id")
      .notNull()
      .references(() => roles.id, { onDelete: "cascade" }),
    orgUnitId: uuid("org_unit_id").references(() => orgUnits.id),
  },
  (table) => [unique().on(table.userId, table.roleId, table.orgUnitId)],
);

export const orgMemberships = pgTable(
  "org_memberships",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    personId: uuid("person_id")
      .notNull()
      .references(() => people.id),
    orgUnitId: uuid("org_unit_id")
      .notNull()
      .references(() => orgUnits.id),
    orgRole: text("org_role").notNull().default("member"),
    status: text("status").notNull().default("active"),
    startedOn: date("started_on").notNull(),
    endedOn: date("ended_on"),
    internshipEndsOn: date("internship_ends_on"),
    progressPercent: integer("progress_percent"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    unique().on(table.personId, table.orgUnitId, table.startedOn),
    check(
      "org_memberships_status_check",
      sql`${table.status} IN ('active','intern','paused','ended')`,
    ),
    check(
      "org_memberships_progress_check",
      sql`${table.progressPercent} BETWEEN 0 AND 100`,
    ),
  ],
);

export const households = pgTable("households", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  address: text("address"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const householdMembers = pgTable(
  "household_members",
  {
    householdId: uuid("household_id")
      .notNull()
      .references(() => households.id, { onDelete: "cascade" }),
    personId: uuid("person_id")
      .notNull()
      .references(() => people.id, { onDelete: "cascade" }),
    relationship: text("relationship").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.householdId, table.personId] }),
    check(
      "household_members_relationship_check",
      sql`${table.relationship} IN ('head','spouse','child','other')`,
    ),
  ],
);

export const memberJourneyEntries = pgTable("member_journey_entries", {
  id: uuid("id").primaryKey().defaultRandom(),
  personId: uuid("person_id")
    .notNull()
    .references(() => people.id),
  occurredOn: date("occurred_on").notNull(),
  entryType: text("entry_type").notNull(),
  title: text("title").notNull(),
  body: text("body"),
  orgUnitId: uuid("org_unit_id").references(() => orgUnits.id),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const memberStatusHistory = pgTable("member_status_history", {
  id: uuid("id").primaryKey().defaultRandom(),
  personId: uuid("person_id")
    .notNull()
    .references(() => people.id),
  statusId: uuid("status_id")
    .notNull()
    .references(() => memberStatuses.id),
  startedOn: date("started_on").notNull(),
  endedOn: date("ended_on"),
  changedBy: uuid("changed_by").references(() => users.id),
  reason: text("reason"),
});

export type Person = typeof people.$inferSelect;
export type NewPerson = typeof people.$inferInsert;
export type OrgUnit = typeof orgUnits.$inferSelect;
export type OrgMembership = typeof orgMemberships.$inferSelect;
export type User = typeof users.$inferSelect;
export type MemberJourneyEntry = typeof memberJourneyEntries.$inferSelect;
