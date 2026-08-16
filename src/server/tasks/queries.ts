import { and, asc, count, eq, inArray } from "drizzle-orm";

import {
  orgUnits,
  people,
  taskAssignees,
  taskChecklistItems,
  tasks,
} from "@/db/schema";
import { getDb } from "@/lib/db";
import { isOverdueTask } from "@/server/domain";
import { hasPermission } from "@/server/rbac";
import type { AccessContext } from "@/server/session";

export type TaskFilter = "mine" | "unit" | "overdue" | "all";

export const listTasks = async (
  context: AccessContext,
  filter: TaskFilter,
  orgUnitId?: string,
) => {
  if (!hasPermission(context.grants, "tasks.read")) {
    return [];
  }

  const db = getDb();
  const rows = await db
    .select({
      id: tasks.id,
      title: tasks.title,
      dueOn: tasks.dueOn,
      status: tasks.status,
      progressPercent: tasks.progressPercent,
      orgUnitName: orgUnits.name,
      orgUnitId: tasks.orgUnitId,
    })
    .from(tasks)
    .leftJoin(orgUnits, eq(tasks.orgUnitId, orgUnits.id))
    .orderBy(asc(tasks.dueOn));

  if (filter === "all") {
    return rows;
  }

  if (filter === "overdue") {
    return rows.filter((row) => isOverdueTask(row.dueOn, row.status));
  }

  if (filter === "unit" && orgUnitId) {
    return rows.filter((row) => row.orgUnitId === orgUnitId);
  }

  if (filter === "mine" && context.ownPersonId) {
    const assigned = await db
      .select({ taskId: taskAssignees.taskId })
      .from(taskAssignees)
      .where(eq(taskAssignees.personId, context.ownPersonId));
    const ids = new Set(assigned.map((row) => row.taskId));
    return rows.filter((row) => ids.has(row.id));
  }

  return rows;
};

export const listMyOpenTasks = async (personId: string) => {
  const db = getDb();
  return db
    .select({
      id: tasks.id,
      title: tasks.title,
      dueOn: tasks.dueOn,
      status: tasks.status,
      progressPercent: tasks.progressPercent,
    })
    .from(taskAssignees)
    .innerJoin(tasks, eq(taskAssignees.taskId, tasks.id))
    .where(
      and(
        eq(taskAssignees.personId, personId),
        inArray(tasks.status, ["open", "in_progress"]),
      ),
    )
    .orderBy(asc(tasks.dueOn));
};

export const countOpenTasks = async () => {
  const db = getDb();
  const [row] = await db
    .select({ n: count() })
    .from(tasks)
    .where(inArray(tasks.status, ["open", "in_progress"]));
  return Number(row?.n ?? 0);
};

export const listOverdueTasks = async () => {
  const db = getDb();
  const rows = await db
    .select({
      id: tasks.id,
      title: tasks.title,
      dueOn: tasks.dueOn,
      status: tasks.status,
    })
    .from(tasks);
  return rows.filter((row) => isOverdueTask(row.dueOn, row.status));
};

export const getTaskRecord = async (
  context: AccessContext,
  taskId: string,
) => {
  if (!hasPermission(context.grants, "tasks.read")) {
    return null;
  }
  const db = getDb();
  const [task] = await db.select().from(tasks).where(eq(tasks.id, taskId)).limit(1);
  if (!task) {
    return null;
  }

  const [assignees, checklist] = await Promise.all([
    db
      .select({
        personId: people.id,
        givenName: people.givenName,
        familyName: people.familyName,
        preferredName: people.preferredName,
        isPrimary: taskAssignees.isPrimary,
      })
      .from(taskAssignees)
      .innerJoin(people, eq(taskAssignees.personId, people.id))
      .where(eq(taskAssignees.taskId, taskId)),
    db
      .select()
      .from(taskChecklistItems)
      .where(eq(taskChecklistItems.taskId, taskId))
      .orderBy(asc(taskChecklistItems.sortOrder)),
  ]);

  return { task, assignees, checklist };
};
