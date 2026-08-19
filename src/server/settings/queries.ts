import { and, count, desc, eq } from "drizzle-orm";

import { orgUnits, people, roles, userRoles, users } from "@/db/schema";
import { getDb } from "@/lib/db";

export const listDirectoryUsers = async () => {
  const db = getDb();
  return db
    .select({
      id: users.id,
      email: users.email,
      phone: users.phone,
      givenName: people.givenName,
      familyName: people.familyName,
      preferredName: people.preferredName,
    })
    .from(users)
    .leftJoin(people, eq(users.personId, people.id))
    .where(eq(users.isActive, true))
    .orderBy(desc(users.createdAt));
};

export const listUserRoleRows = async () => {
  const db = getDb();
  return db
    .select({
      id: userRoles.id,
      userId: userRoles.userId,
      roleCode: roles.code,
      orgUnitId: userRoles.orgUnitId,
      orgUnitName: orgUnits.name,
    })
    .from(userRoles)
    .innerJoin(roles, eq(userRoles.roleId, roles.id))
    .leftJoin(orgUnits, eq(userRoles.orgUnitId, orgUnits.id));
};

export const countUserRolesWithCode = async (
  userId: string,
  roleCode: string,
) => {
  const db = getDb();
  const [row] = await db
    .select({ n: count() })
    .from(userRoles)
    .innerJoin(roles, eq(userRoles.roleId, roles.id))
    .where(and(eq(userRoles.userId, userId), eq(roles.code, roleCode)));
  return Number(row?.n ?? 0);
};

export const listRoleOptions = async () => {
  const db = getDb();
  return db.select({ id: roles.id, code: roles.code, label: roles.label }).from(roles);
};
