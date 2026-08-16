import { sql } from "drizzle-orm";
import {
  type AnyPgColumn,
  bigint,
  boolean,
  check,
  date,
  integer,
  jsonb,
  numeric,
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

export const events = pgTable(
  "events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orgUnitId: uuid("org_unit_id").references(() => orgUnits.id),
    name: text("name").notNull(),
    description: text("description"),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
    location: text("location"),
    expectedCount: integer("expected_count"),
    status: text("status").notNull().default("draft"),
    ...timestamps,
  },
  (table) => [
    check(
      "events_status_check",
      sql`${table.status} IN ('draft','published','cancelled','done')`,
    ),
  ],
);

export const eventRegistrations = pgTable(
  "event_registrations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    eventId: uuid("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    personId: uuid("person_id")
      .notNull()
      .references(() => people.id),
    status: text("status").notNull().default("registered"),
    registeredAt: timestamp("registered_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    unique().on(table.eventId, table.personId),
    check(
      "event_registrations_status_check",
      sql`${table.status} IN ('registered','waitlist','attended','no_show')`,
    ),
  ],
);

export const resources = pgTable(
  "resources",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    type: text("type").notNull(),
    capacity: integer("capacity"),
    isActive: boolean("is_active").notNull().default(true),
  },
  (table) => [
    check(
      "resources_type_check",
      sql`${table.type} IN ('room','vehicle','equipment')`,
    ),
  ],
);

export const eventResourceBookings = pgTable("event_resource_bookings", {
  id: uuid("id").primaryKey().defaultRandom(),
  eventId: uuid("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  resourceId: uuid("resource_id")
    .notNull()
    .references(() => resources.id),
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
  endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
});

export const tasks = pgTable(
  "tasks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orgUnitId: uuid("org_unit_id").references(() => orgUnits.id),
    title: text("title").notNull(),
    description: text("description"),
    dueOn: date("due_on"),
    progressPercent: integer("progress_percent").notNull().default(0),
    status: text("status").notNull().default("open"),
    createdBy: uuid("created_by").references(() => users.id),
    ...timestamps,
  },
  (table) => [
    check(
      "tasks_status_check",
      sql`${table.status} IN ('open','in_progress','done','cancelled')`,
    ),
    check(
      "tasks_progress_check",
      sql`${table.progressPercent} BETWEEN 0 AND 100`,
    ),
  ],
);

export const taskAssignees = pgTable(
  "task_assignees",
  {
    taskId: uuid("task_id")
      .notNull()
      .references(() => tasks.id, { onDelete: "cascade" }),
    personId: uuid("person_id")
      .notNull()
      .references(() => people.id),
    isPrimary: boolean("is_primary").notNull().default(false),
  },
  (table) => [primaryKey({ columns: [table.taskId, table.personId] })],
);

export const taskChecklistItems = pgTable("task_checklist_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  taskId: uuid("task_id")
    .notNull()
    .references(() => tasks.id, { onDelete: "cascade" }),
  label: text("label").notNull(),
  isDone: boolean("is_done").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const financeAccounts = pgTable(
  "finance_accounts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    type: text("type").notNull(),
    currency: text("currency").notNull().default("VND"),
    isActive: boolean("is_active").notNull().default(true),
  },
  (table) => [
    check(
      "finance_accounts_type_check",
      sql`${table.type} IN ('cash','bank','ewallet','other')`,
    ),
  ],
);

export const funds = pgTable("funds", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  isActive: boolean("is_active").notNull().default(true),
});

export const financeCategories = pgTable(
  "finance_categories",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    direction: text("direction").notNull(),
  },
  (table) => [
    check(
      "finance_categories_direction_check",
      sql`${table.direction} IN ('in','out')`,
    ),
  ],
);

export const transactions = pgTable(
  "transactions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    accountId: uuid("account_id")
      .notNull()
      .references(() => financeAccounts.id),
    fundId: uuid("fund_id")
      .notNull()
      .references(() => funds.id),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => financeCategories.id),
    direction: text("direction").notNull(),
    amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
    occurredOn: date("occurred_on").notNull(),
    description: text("description"),
    donorPersonId: uuid("donor_person_id").references(() => people.id),
    recordedBy: uuid("recorded_by").references(() => users.id),
    method: text("method"),
    reference: text("reference"),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    check(
      "transactions_direction_check",
      sql`${table.direction} IN ('in','out')`,
    ),
    check("transactions_amount_check", sql`${table.amount} > 0`),
    check(
      "transactions_method_check",
      sql`${table.method} IN ('cash','bank','online')`,
    ),
  ],
);

export const documents = pgTable(
  "documents",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: text("title").notNull(),
    docType: text("doc_type").notNull(),
    blobUrl: text("blob_url").notNull(),
    mimeType: text("mime_type"),
    byteSize: bigint("byte_size", { mode: "number" }),
    orgUnitId: uuid("org_unit_id").references(() => orgUnits.id),
    eventId: uuid("event_id").references(() => events.id),
    uploadedBy: uuid("uploaded_by").references(() => users.id),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    visibility: text("visibility").notNull().default("members"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    check(
      "documents_visibility_check",
      sql`${table.visibility} IN ('public','members','leaders')`,
    ),
  ],
);

export const announcements = pgTable("announcements", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  locale: text("locale").notNull().default("vi"),
  channels: text("channels")
    .array()
    .notNull()
    .default(sql`ARRAY['web']::text[]`),
  orgUnitId: uuid("org_unit_id").references(() => orgUnits.id),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const notifications = pgTable(
  "notifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    personId: uuid("person_id")
      .notNull()
      .references(() => people.id),
    channel: text("channel").notNull(),
    payload: jsonb("payload").notNull().default(sql`'{}'::jsonb`),
    status: text("status").notNull().default("pending"),
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
    sentAt: timestamp("sent_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    check(
      "notifications_channel_check",
      sql`${table.channel} IN ('email','sms','zalo','web')`,
    ),
    check(
      "notifications_status_check",
      sql`${table.status} IN ('pending','sent','failed')`,
    ),
  ],
);

export const translations = pgTable(
  "translations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    entityType: text("entity_type").notNull(),
    entityId: uuid("entity_id").notNull(),
    locale: text("locale").notNull(),
    field: text("field").notNull(),
    value: text("value").notNull(),
  },
  (table) => [
    unique().on(table.entityType, table.entityId, table.locale, table.field),
    check(
      "translations_locale_check",
      sql`${table.locale} IN ('vi','en','ko')`,
    ),
  ],
);

export const discipleshipTracks = pgTable("discipleship_tracks", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  description: text("description"),
  isActive: boolean("is_active").notNull().default(true),
});

export const discipleshipSessions = pgTable("discipleship_sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  trackId: uuid("track_id")
    .notNull()
    .references(() => discipleshipTracks.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const discipleshipEnrollments = pgTable(
  "discipleship_enrollments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    personId: uuid("person_id")
      .notNull()
      .references(() => people.id),
    trackId: uuid("track_id")
      .notNull()
      .references(() => discipleshipTracks.id),
    mentorPersonId: uuid("mentor_person_id").references(() => people.id),
    status: text("status").notNull().default("active"),
    startedOn: date("started_on").notNull(),
    completedOn: date("completed_on"),
    progressPercent: integer("progress_percent").notNull().default(0),
  },
  (table) => [
    unique().on(table.personId, table.trackId, table.startedOn),
    check(
      "discipleship_enrollments_status_check",
      sql`${table.status} IN ('active','paused','completed','dropped')`,
    ),
    check(
      "discipleship_enrollments_progress_check",
      sql`${table.progressPercent} BETWEEN 0 AND 100`,
    ),
  ],
);

export const missionCampaigns = pgTable("mission_campaigns", {
  id: uuid("id").primaryKey().defaultRandom(),
  orgUnitId: uuid("org_unit_id").references(() => orgUnits.id),
  name: text("name").notNull(),
  location: text("location"),
  startsOn: date("starts_on"),
  endsOn: date("ends_on"),
  goal: text("goal"),
});

export const outreachContacts = pgTable("outreach_contacts", {
  id: uuid("id").primaryKey().defaultRandom(),
  campaignId: uuid("campaign_id").references(() => missionCampaigns.id),
  personId: uuid("person_id").references(() => people.id),
  displayName: text("display_name").notNull(),
  phone: text("phone"),
  source: text("source"),
  status: text("status").notNull().default("new"),
});

export const outreachActivities = pgTable("outreach_activities", {
  id: uuid("id").primaryKey().defaultRandom(),
  campaignId: uuid("campaign_id").references(() => missionCampaigns.id),
  contactId: uuid("contact_id").references(() => outreachContacts.id),
  personId: uuid("person_id").references(() => people.id),
  occurredOn: date("occurred_on").notNull(),
  activityType: text("activity_type").notNull(),
  notes: text("notes"),
});

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  actorUserId: uuid("actor_user_id").references(() => users.id),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: uuid("entity_id"),
  beforeJson: jsonb("before_json"),
  afterJson: jsonb("after_json"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type Person = typeof people.$inferSelect;
export type NewPerson = typeof people.$inferInsert;
export type OrgUnit = typeof orgUnits.$inferSelect;
export type OrgMembership = typeof orgMemberships.$inferSelect;
export type User = typeof users.$inferSelect;
export type MemberJourneyEntry = typeof memberJourneyEntries.$inferSelect;
export type Event = typeof events.$inferSelect;
export type Task = typeof tasks.$inferSelect;
export type Transaction = typeof transactions.$inferSelect;
