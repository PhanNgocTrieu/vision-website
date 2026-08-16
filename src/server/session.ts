import { auth } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { cache } from "react";

import {
  permissions,
  rolePermissions,
  roles,
  userRoles,
  users,
} from "@/db/schema";
import { getDb, withDbRetry } from "@/lib/db";
import { syncCurrentClerkUser } from "@/lib/clerk-sync";
import {
  type RoleGrant,
  hasPermission as checkPermission,
} from "@/server/rbac";

export type AccessContext = {
  clerkUserId: string;
  userId: string;
  ownPersonId: string | null;
  grants: RoleGrant[];
};

export class ActionError extends Error {
  constructor(
    message: "UNAUTHENTICATED" | "FORBIDDEN" | "NOT_FOUND" | "INVALID",
    readonly status: number,
  ) {
    super(message);
    this.name = "ActionError";
  }
}

const groupGrants = (
  rows: Array<{
    roleCode: string;
    orgUnitId: string | null;
    permissionCode: string;
  }>,
): RoleGrant[] => {
  const map = new Map<string, RoleGrant>();
  for (const row of rows) {
    const key = `${row.roleCode}:${row.orgUnitId ?? "global"}`;
    const existing = map.get(key);
    if (existing) {
      if (!existing.permissionCodes.includes(row.permissionCode)) {
        existing.permissionCodes.push(row.permissionCode);
      }
    } else {
      map.set(key, {
        roleCode: row.roleCode,
        orgUnitId: row.orgUnitId,
        permissionCodes: [row.permissionCode],
      });
    }
  }
  return [...map.values()];
};

const loadAccessContext = async (): Promise<AccessContext | null> => {
  const { userId: clerkUserId } = await auth();
  if (!clerkUserId) {
    return null;
  }

  try {
    return await withDbRetry(async () => {
      const user = await syncCurrentClerkUser();
      if (!user) {
        return null;
      }

      const db = getDb();
      const rows = await db
        .select({
          roleCode: roles.code,
          orgUnitId: userRoles.orgUnitId,
          permissionCode: permissions.code,
        })
        .from(userRoles)
        .innerJoin(roles, eq(userRoles.roleId, roles.id))
        .innerJoin(rolePermissions, eq(rolePermissions.roleId, roles.id))
        .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
        .where(eq(userRoles.userId, user.id));

      return {
        clerkUserId,
        userId: user.id,
        ownPersonId: user.personId,
        grants: groupGrants(rows),
      };
    });
  } catch (error) {
    console.error("Database unavailable for access context", error);
    return null;
  }
};

export const getAccessContext = cache(loadAccessContext);

export const requireAccess = async (): Promise<AccessContext> => {
  const context = await getAccessContext();
  if (!context) {
    throw new ActionError("UNAUTHENTICATED", 401);
  }
  return context;
};

export const requirePermission = async (
  code: string,
  orgUnitId?: string | null,
): Promise<AccessContext> => {
  const context = await requireAccess();
  if (!checkPermission(context.grants, code, orgUnitId)) {
    throw new ActionError("FORBIDDEN", 403);
  }
  return context;
};

export const findUserByAuthId = async (authUserId: string) => {
  const db = getDb();
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.authUserId, authUserId))
    .limit(1);
  return user ?? null;
};
