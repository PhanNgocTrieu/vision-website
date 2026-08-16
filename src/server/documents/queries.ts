import { desc, eq } from "drizzle-orm";

import { documents, orgUnits } from "@/db/schema";
import { getDb } from "@/lib/db";
import { canViewDocument, isLeaderRole } from "@/server/domain";
import { hasPermission } from "@/server/rbac";
import type { AccessContext } from "@/server/session";

export const listDocuments = async (
  context: AccessContext | null,
  visibilityOnly?: "public",
) => {
  const db = getDb();
  const rows = await db
    .select({
      id: documents.id,
      title: documents.title,
      docType: documents.docType,
      blobUrl: documents.blobUrl,
      visibility: documents.visibility,
      createdAt: documents.createdAt,
      orgUnitName: orgUnits.name,
    })
    .from(documents)
    .leftJoin(orgUnits, eq(documents.orgUnitId, orgUnits.id))
    .orderBy(desc(documents.createdAt));

  if (visibilityOnly === "public") {
    return rows.filter((row) => row.visibility === "public");
  }

  const isAuthenticated = Boolean(context);
  const isLeader = isLeaderRole(
    context?.grants.map((grant) => grant.roleCode) ?? [],
  );
  const canRead = context
    ? hasPermission(context.grants, "documents.read")
    : false;

  return rows.filter((row) => {
    if (!canViewDocument(row.visibility, isAuthenticated, isLeader)) {
      return false;
    }
    if (row.visibility === "public") {
      return true;
    }
    return canRead || isAuthenticated;
  });
};
