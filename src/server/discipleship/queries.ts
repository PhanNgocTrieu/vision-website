import { asc, eq } from "drizzle-orm";

import {
  discipleshipEnrollments,
  discipleshipSessions,
  discipleshipTracks,
  people,
} from "@/db/schema";
import { getDb } from "@/lib/db";
import { hasPermission } from "@/server/rbac";
import type { AccessContext } from "@/server/session";

export const listTracks = async (context: AccessContext) => {
  if (!hasPermission(context.grants, "discipleship.read")) {
    return [];
  }
  const db = getDb();
  return db.select().from(discipleshipTracks).orderBy(asc(discipleshipTracks.name));
};

export const getTrackRecord = async (
  context: AccessContext,
  trackId: string,
) => {
  if (!hasPermission(context.grants, "discipleship.read")) {
    return null;
  }
  const db = getDb();
  const [track] = await db
    .select()
    .from(discipleshipTracks)
    .where(eq(discipleshipTracks.id, trackId))
    .limit(1);
  if (!track) {
    return null;
  }

  const [sessions, enrollments] = await Promise.all([
    db
      .select()
      .from(discipleshipSessions)
      .where(eq(discipleshipSessions.trackId, trackId))
      .orderBy(asc(discipleshipSessions.sortOrder)),
    db
      .select({
        id: discipleshipEnrollments.id,
        status: discipleshipEnrollments.status,
        startedOn: discipleshipEnrollments.startedOn,
        progressPercent: discipleshipEnrollments.progressPercent,
        personId: people.id,
        givenName: people.givenName,
        familyName: people.familyName,
        preferredName: people.preferredName,
      })
      .from(discipleshipEnrollments)
      .innerJoin(people, eq(discipleshipEnrollments.personId, people.id))
      .where(eq(discipleshipEnrollments.trackId, trackId)),
  ]);

  return { track, sessions, enrollments };
};

export const enrollmentCompletion = (
  rows: Array<{ status: string }>,
): { active: number; completed: number } => ({
  active: rows.filter((row) => row.status === "active").length,
  completed: rows.filter((row) => row.status === "completed").length,
});
