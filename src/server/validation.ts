import { z } from "zod";

const optionalText = z.string().optional();

export const personFormSchema = z.object({
  givenName: z.string().trim().min(1),
  familyName: z.string().trim().min(1),
  preferredName: optionalText,
  birthday: optionalText,
  gender: optionalText,
  email: z.union([z.string().email(), z.literal("")]).optional(),
  phone: optionalText,
  address: optionalText,
  preferredLocale: z.enum(["vi", "en", "ko"]),
  classification: z.enum([
    "seeker",
    "believer",
    "member",
    "intern",
    "child",
    "alumni",
  ]),
  currentStatusId: optionalText,
  notes: optionalText,
  statusReason: optionalText,
});

export type PersonFormValues = z.infer<typeof personFormSchema>;

export const journeyFormSchema = z.object({
  personId: z.string().uuid(),
  occurredOn: z.string().min(1),
  entryType: z.enum([
    "first_visit",
    "baptism",
    "membership",
    "dept_join",
    "dept_leave",
    "event",
    "discipleship",
    "mission",
    "note",
  ]),
  title: z.string().trim().min(1),
  body: optionalText,
  orgUnitId: optionalText,
});

export const householdFormSchema = z.object({
  personId: z.string().uuid(),
  name: z.string().trim().min(1),
  address: optionalText,
  relationship: z.enum(["head", "spouse", "child", "other"]),
});

export const membershipFormSchema = z.object({
  personId: z.string().uuid(),
  orgUnitId: z.string().uuid(),
  orgRole: z.enum(["leader", "member", "intern", "assistant"]),
  status: z.enum(["active", "intern", "paused", "ended"]),
  startedOn: z.string().min(1),
  internshipEndsOn: optionalText,
  progressPercent: z.coerce.number().int().min(0).max(100).optional(),
});

export const eventFormSchema = z.object({
  name: z.string().trim().min(1),
  description: optionalText,
  startsAt: z.string().min(1),
  endsAt: z.string().min(1),
  location: optionalText,
  expectedCount: z.union([z.coerce.number().int().positive(), z.literal("")]).optional(),
  status: z.enum(["draft", "published", "cancelled", "done"]),
  orgUnitId: optionalText,
});

export const bookingFormSchema = z.object({
  eventId: z.string().uuid(),
  resourceId: z.string().uuid(),
  startsAt: z.string().min(1),
  endsAt: z.string().min(1),
});

export const resourceFormSchema = z.object({
  name: z.string().trim().min(1),
  type: z.enum(["room", "vehicle", "equipment"]),
  capacity: z.union([z.coerce.number().int().positive(), z.literal("")]).optional(),
  isActive: z.boolean(),
});

export const taskFormSchema = z.object({
  title: z.string().trim().min(1),
  description: optionalText,
  orgUnitId: optionalText,
  dueOn: optionalText,
  status: z.enum(["open", "in_progress", "done", "cancelled"]),
  progressPercent: z.coerce.number().int().min(0).max(100).optional(),
  assigneeIds: z.array(z.string().uuid()).optional(),
});

export const transactionFormSchema = z.object({
  accountId: z.string().uuid(),
  fundId: z.string().uuid(),
  categoryId: z.string().uuid(),
  direction: z.enum(["in", "out"]),
  amount: z.coerce.number().positive(),
  occurredOn: z.string().min(1),
  description: optionalText,
  donorPersonId: optionalText,
  method: z.enum(["cash", "bank", "online"]),
  reference: optionalText,
});

export const documentFormSchema = z.object({
  title: z.string().trim().min(1),
  docType: z.string().trim().min(1),
  orgUnitId: optionalText,
  eventId: optionalText,
  visibility: z.enum(["public", "members", "leaders"]),
});

export const announcementFormSchema = z.object({
  title: z.string().trim().min(1),
  body: z.string().trim().min(1),
  locale: z.enum(["vi", "en", "ko"]),
  orgUnitId: optionalText,
  publish: z.boolean().optional(),
  titleEn: optionalText,
  bodyEn: optionalText,
  titleKo: optionalText,
  bodyKo: optionalText,
});

export const trackFormSchema = z.object({
  name: z.string().trim().min(1),
  description: optionalText,
  isActive: z.boolean(),
});

export const enrollmentFormSchema = z.object({
  personId: z.string().uuid(),
  trackId: z.string().uuid(),
  mentorPersonId: optionalText,
  startedOn: z.string().min(1),
  progressPercent: z.coerce.number().int().min(0).max(100).optional(),
});

export const campaignFormSchema = z.object({
  name: z.string().trim().min(1),
  location: optionalText,
  orgUnitId: optionalText,
  startsOn: optionalText,
  endsOn: optionalText,
  goal: optionalText,
});

export const outreachContactFormSchema = z.object({
  campaignId: z.string().uuid(),
  displayName: z.string().trim().min(1),
  phone: optionalText,
  source: optionalText,
  personId: optionalText,
  status: z.enum(["new", "contacted", "visiting", "joined", "closed"]).optional(),
});

export const orgUnitFormSchema = z.object({
  name: z.string().trim().min(1),
  slug: optionalText,
  type: z.enum(["department", "ministry", "group", "class", "mission_team"]),
  parentId: optionalText,
  leaderPersonId: optionalText,
  meetingSchedule: optionalText,
  location: optionalText,
  capacity: z.union([z.coerce.number().int().positive(), z.literal("")]).optional(),
  isActive: z.boolean(),
});

export const assignRoleSchema = z.object({
  userId: z.string().uuid(),
  roleCode: z.enum([
    "super_admin",
    "pastor",
    "treasurer",
    "dept_leader",
    "member",
    "viewer",
  ]),
  orgUnitId: optionalText,
});

export const emptyToUndefined = (value?: string | null) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
};
