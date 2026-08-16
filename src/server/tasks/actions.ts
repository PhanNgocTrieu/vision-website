"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { taskAssignees, taskChecklistItems, tasks } from "@/db/schema";
import { getDb } from "@/lib/db";
import { ActionError, requirePermission } from "@/server/session";
import { emptyToUndefined, taskFormSchema } from "@/server/validation";

const touchTasks = (id?: string) => {
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
  if (id) {
    revalidatePath(`/tasks/${id}`);
  }
};

export const createTask = async (input: unknown) => {
  const parsed = taskFormSchema.safeParse(input);
  if (!parsed.success) {
    throw new ActionError("INVALID", 400);
  }
  const context = await requirePermission(
    "tasks.write",
    parsed.data.orgUnitId || null,
  );
  const db = getDb();
  const [task] = await db
    .insert(tasks)
    .values({
      title: parsed.data.title,
      description: emptyToUndefined(parsed.data.description),
      orgUnitId: parsed.data.orgUnitId || null,
      dueOn: emptyToUndefined(parsed.data.dueOn),
      status: parsed.data.status,
      progressPercent: parsed.data.progressPercent ?? 0,
      createdBy: context.userId,
    })
    .returning();

  if (parsed.data.assigneeIds?.length) {
    await db.insert(taskAssignees).values(
      parsed.data.assigneeIds.map((personId, index) => ({
        taskId: task.id,
        personId,
        isPrimary: index === 0,
      })),
    );
  }

  touchTasks(task.id);
  return { id: task.id };
};

export const updateTask = async (taskId: string, input: unknown) => {
  const parsed = taskFormSchema.safeParse(input);
  if (!parsed.success) {
    throw new ActionError("INVALID", 400);
  }
  await requirePermission("tasks.write", parsed.data.orgUnitId || null);
  const db = getDb();
  await db
    .update(tasks)
    .set({
      title: parsed.data.title,
      description: emptyToUndefined(parsed.data.description),
      orgUnitId: parsed.data.orgUnitId || null,
      dueOn: emptyToUndefined(parsed.data.dueOn),
      status: parsed.data.status,
      progressPercent: parsed.data.progressPercent ?? 0,
      updatedAt: new Date(),
    })
    .where(eq(tasks.id, taskId));

  await db.delete(taskAssignees).where(eq(taskAssignees.taskId, taskId));
  if (parsed.data.assigneeIds?.length) {
    await db.insert(taskAssignees).values(
      parsed.data.assigneeIds.map((personId, index) => ({
        taskId,
        personId,
        isPrimary: index === 0,
      })),
    );
  }
  touchTasks(taskId);
};

export const addChecklistItem = async (taskId: string, label: string) => {
  await requirePermission("tasks.write");
  const trimmed = label.trim();
  if (!trimmed) {
    throw new ActionError("INVALID", 400);
  }
  const db = getDb();
  await db.insert(taskChecklistItems).values({ taskId, label: trimmed });
  touchTasks(taskId);
};

export const toggleChecklistItem = async (
  itemId: string,
  taskId: string,
  isDone: boolean,
) => {
  await requirePermission("tasks.write");
  const db = getDb();
  await db
    .update(taskChecklistItems)
    .set({ isDone })
    .where(eq(taskChecklistItems.id, itemId));
  touchTasks(taskId);
};
