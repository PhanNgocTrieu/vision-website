import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { eq } from "drizzle-orm";

import {
  permissions,
  rolePermissions,
  roles,
  memberStatuses,
} from "./schema";

const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error("DATABASE_URL is not set");
}

const db = drizzle(neon(url));

const statusRows = [
  ["visitor", "Visitor"],
  ["seeker", "Seeker"],
  ["new_believer", "New believer"],
  ["member", "Member"],
  ["inactive", "Inactive"],
  ["transferred", "Transferred"],
  ["deceased", "Deceased"],
] as const;

const roleRows = [
  ["super_admin", "Super admin"],
  ["pastor", "Pastor"],
  ["treasurer", "Treasurer"],
  ["dept_leader", "Department leader"],
  ["member", "Member"],
  ["viewer", "Viewer"],
] as const;

const permissionRows = [
  ["people.read", "Read people"],
  ["people.write", "Write people"],
  ["org.read", "Read organization"],
  ["org.write", "Write organization"],
] as const;

const rolePermissionMap: Record<string, string[]> = {
  super_admin: ["people.read", "people.write", "org.read", "org.write"],
  pastor: ["people.read", "people.write", "org.read", "org.write"],
  treasurer: ["people.read", "org.read"],
  dept_leader: ["people.read", "people.write", "org.read", "org.write"],
  member: ["people.read"],
  viewer: ["people.read"],
};

const upsertByCode = async (
  table: typeof memberStatuses | typeof roles | typeof permissions,
  rows: ReadonlyArray<readonly [string, string]>,
) => {
  const stored: Record<string, { id: string; code: string; label: string }> = {};
  for (const [code, label] of rows) {
    const [existing] = await db
      .select()
      .from(table)
      .where(eq(table.code, code))
      .limit(1);
    if (existing) {
      stored[code] = existing;
      continue;
    }
    const [created] = await db.insert(table).values({ code, label }).returning();
    stored[code] = created;
  }
  return stored;
};

const main = async () => {
  const statuses = await upsertByCode(memberStatuses, statusRows);
  const seededRoles = await upsertByCode(roles, roleRows);
  const seededPermissions = await upsertByCode(permissions, permissionRows);

  for (const [roleCode, codes] of Object.entries(rolePermissionMap)) {
    const role = seededRoles[roleCode];
    for (const code of codes) {
      const permission = seededPermissions[code];
      await db
        .insert(rolePermissions)
        .values({ roleId: role.id, permissionId: permission.id })
        .onConflictDoNothing();
    }
  }

  console.info(
    `Seeded ${Object.keys(statuses).length} statuses, ${Object.keys(seededRoles).length} roles.`,
  );
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
