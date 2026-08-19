"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { roles, userRoles } from "@/db/schema";
import { getDb } from "@/lib/db";
import { canGrantRole, roleNeedsOrgScope } from "@/server/access-policy";
import { writeAudit } from "@/server/audit";
import { ActionError, requirePermission } from "@/server/session";
import { countUserRolesWithCode } from "@/server/settings/queries";
import { assignRoleSchema } from "@/server/validation";

export const assignUserRole = async (input: unknown) => {
  const parsed = assignRoleSchema.safeParse(input);
  if (!parsed.success) {
    throw new ActionError("INVALID", 400);
  }

  const context = await requirePermission("settings.write");
  const actorRoles = [
    ...new Set(context.grants.map((grant) => grant.roleCode)),
  ];

  if (!canGrantRole(actorRoles, parsed.data.roleCode)) {
    throw new ActionError("FORBIDDEN", 403);
  }

  if (roleNeedsOrgScope(parsed.data.roleCode) && !parsed.data.orgUnitId) {
    throw new ActionError("INVALID", 400);
  }

  const orgUnitId = roleNeedsOrgScope(parsed.data.roleCode)
    ? parsed.data.orgUnitId
    : null;

  const db = getDb();
  const [role] = await db
    .select()
    .from(roles)
    .where(eq(roles.code, parsed.data.roleCode))
    .limit(1);
  if (!role) {
    throw new ActionError("NOT_FOUND", 404);
  }

  await db
    .insert(userRoles)
    .values({
      userId: parsed.data.userId,
      roleId: role.id,
      orgUnitId,
    })
    .onConflictDoNothing();

  await writeAudit({
    actorUserId: context.userId,
    action: "role.assign",
    entityType: "user",
    entityId: parsed.data.userId,
    after: { roleCode: parsed.data.roleCode, orgUnitId },
  });

  revalidatePath("/settings");
};

export const revokeUserRole = async (userRoleId: string) => {
  const context = await requirePermission("settings.write");
  const db = getDb();
  const [row] = await db
    .select({
      id: userRoles.id,
      userId: userRoles.userId,
      roleCode: roles.code,
    })
    .from(userRoles)
    .innerJoin(roles, eq(userRoles.roleId, roles.id))
    .where(eq(userRoles.id, userRoleId))
    .limit(1);

  if (!row) {
    throw new ActionError("NOT_FOUND", 404);
  }

  const actorRoles = context.grants.map((grant) => grant.roleCode);
  if (row.roleCode === "super_admin" && !actorRoles.includes("super_admin")) {
    throw new ActionError("FORBIDDEN", 403);
  }

  if (row.userId === context.userId && row.roleCode === "super_admin") {
    const remaining = await countUserRolesWithCode(context.userId, "super_admin");
    if (remaining <= 1) {
      throw new ActionError("INVALID", 400);
    }
  }

  await db.delete(userRoles).where(eq(userRoles.id, userRoleId));
  await writeAudit({
    actorUserId: context.userId,
    action: "role.revoke",
    entityType: "user",
    entityId: row.userId,
    before: { roleCode: row.roleCode },
  });
  revalidatePath("/settings");
};
