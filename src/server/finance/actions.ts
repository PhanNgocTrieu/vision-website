"use server";

import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { transactions } from "@/db/schema";
import { getDb } from "@/lib/db";
import { writeAudit } from "@/server/audit";
import { ActionError, requirePermission } from "@/server/session";
import { emptyToUndefined, transactionFormSchema } from "@/server/validation";

const touchFinance = () => {
  revalidatePath("/finance");
  revalidatePath("/finance/reports");
  revalidatePath("/reports");
};

export const createTransaction = async (input: unknown) => {
  const parsed = transactionFormSchema.safeParse(input);
  if (!parsed.success) {
    throw new ActionError("INVALID", 400);
  }
  const context = await requirePermission("finance.write");
  const db = getDb();
  const [row] = await db
    .insert(transactions)
    .values({
      accountId: parsed.data.accountId,
      fundId: parsed.data.fundId,
      categoryId: parsed.data.categoryId,
      direction: parsed.data.direction,
      amount: parsed.data.amount.toFixed(2),
      occurredOn: parsed.data.occurredOn,
      description: emptyToUndefined(parsed.data.description),
      donorPersonId: parsed.data.donorPersonId || null,
      recordedBy: context.userId,
      method: parsed.data.method,
      reference: emptyToUndefined(parsed.data.reference),
    })
    .returning();

  await writeAudit({
    actorUserId: context.userId,
    action: "create",
    entityType: "transaction",
    entityId: row.id,
    after: parsed.data,
  });
  touchFinance();
  return { id: row.id };
};

export const softDeleteTransaction = async (transactionId: string) => {
  const context = await requirePermission("finance.write");
  const db = getDb();
  const [current] = await db
    .select()
    .from(transactions)
    .where(and(eq(transactions.id, transactionId), isNull(transactions.deletedAt)))
    .limit(1);
  if (!current) {
    throw new ActionError("NOT_FOUND", 404);
  }

  await db
    .update(transactions)
    .set({ deletedAt: new Date() })
    .where(eq(transactions.id, transactionId));

  await writeAudit({
    actorUserId: context.userId,
    action: "soft_delete",
    entityType: "transaction",
    entityId: transactionId,
    before: current,
  });
  touchFinance();
};
