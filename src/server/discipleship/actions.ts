"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import {
  discipleshipEnrollments,
  discipleshipSessions,
  discipleshipTracks,
} from "@/db/schema";
import { getDb } from "@/lib/db";
import { ActionError, requirePermission } from "@/server/session";
import {
  emptyToUndefined,
  enrollmentFormSchema,
  trackFormSchema,
} from "@/server/validation";

const touch = (id?: string) => {
  revalidatePath("/discipleship");
  revalidatePath("/reports");
  if (id) {
    revalidatePath(`/discipleship/${id}`);
  }
};

export const createTrack = async (input: unknown) => {
  const parsed = trackFormSchema.safeParse(input);
  if (!parsed.success) {
    throw new ActionError("INVALID", 400);
  }
  await requirePermission("discipleship.write");
  const db = getDb();
  const [track] = await db
    .insert(discipleshipTracks)
    .values({
      name: parsed.data.name,
      description: emptyToUndefined(parsed.data.description),
      isActive: parsed.data.isActive,
    })
    .returning();
  touch(track.id);
  return { id: track.id };
};

export const addSession = async (trackId: string, title: string) => {
  await requirePermission("discipleship.write");
  const trimmed = title.trim();
  if (!trimmed) {
    throw new ActionError("INVALID", 400);
  }
  const db = getDb();
  await db.insert(discipleshipSessions).values({ trackId, title: trimmed });
  touch(trackId);
};

export const enrollPerson = async (input: unknown) => {
  const parsed = enrollmentFormSchema.safeParse(input);
  if (!parsed.success) {
    throw new ActionError("INVALID", 400);
  }
  await requirePermission("discipleship.write");
  const db = getDb();
  await db.insert(discipleshipEnrollments).values({
    personId: parsed.data.personId,
    trackId: parsed.data.trackId,
    mentorPersonId: parsed.data.mentorPersonId || null,
    startedOn: parsed.data.startedOn,
    progressPercent: parsed.data.progressPercent ?? 0,
  });
  touch(parsed.data.trackId);
};

export const updateEnrollmentProgress = async (
  enrollmentId: string,
  trackId: string,
  progressPercent: number,
  status?: "active" | "paused" | "completed" | "dropped",
) => {
  await requirePermission("discipleship.write");
  const db = getDb();
  await db
    .update(discipleshipEnrollments)
    .set({
      progressPercent,
      status: status ?? "active",
      completedOn: status === "completed" ? new Date().toISOString().slice(0, 10) : null,
    })
    .where(eq(discipleshipEnrollments.id, enrollmentId));
  touch(trackId);
};
