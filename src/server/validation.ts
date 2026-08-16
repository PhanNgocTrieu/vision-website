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

export const emptyToUndefined = (value?: string | null) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
};
