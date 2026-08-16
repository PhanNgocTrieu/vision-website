import { auditLogs } from "@/db/schema";
import { getDb } from "@/lib/db";

export const writeAudit = async (input: {
  actorUserId: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  before?: unknown;
  after?: unknown;
}) => {
  const db = getDb();
  await db.insert(auditLogs).values({
    actorUserId: input.actorUserId,
    action: input.action,
    entityType: input.entityType,
    entityId: input.entityId ?? null,
    beforeJson: input.before ?? null,
    afterJson: input.after ?? null,
  });
};
