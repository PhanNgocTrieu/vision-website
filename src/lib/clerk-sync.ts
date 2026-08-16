import { currentUser } from "@clerk/nextjs/server";
import { count, eq } from "drizzle-orm";

import { roles, userRoles, users } from "@/db/schema";
import { getDb } from "@/lib/db";

type ClerkIdentity = {
  authUserId: string;
  email: string | null;
  phone: string | null;
};

export const toNullable = (value: string | null | undefined) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
};

export const upsertClerkUser = async (input: ClerkIdentity) => {
  const db = getDb();
  const email = toNullable(input.email);
  const phone = toNullable(input.phone);

  const [existing] = await db
    .select()
    .from(users)
    .where(eq(users.authUserId, input.authUserId))
    .limit(1);

  const [user] = existing
    ? await db
        .update(users)
        .set({
          email,
          phone,
          lastLoginAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(users.id, existing.id))
        .returning()
    : await db
        .insert(users)
        .values({
          authUserId: input.authUserId,
          email,
          phone,
          lastLoginAt: new Date(),
        })
        .returning();

  const [{ n }] = await db.select({ n: count() }).from(userRoles);
  if (Number(n) === 0) {
    const [superAdmin] = await db
      .select()
      .from(roles)
      .where(eq(roles.code, "super_admin"))
      .limit(1);
    if (superAdmin) {
      await db.insert(userRoles).values({
        userId: user.id,
        roleId: superAdmin.id,
      });
    }
  }

  return user;
};

export const syncCurrentClerkUser = async () => {
  const clerkUser = await currentUser();
  if (!clerkUser) {
    return null;
  }

  return upsertClerkUser({
    authUserId: clerkUser.id,
    email: clerkUser.emailAddresses[0]?.emailAddress ?? null,
    phone: clerkUser.phoneNumbers[0]?.phoneNumber ?? null,
  });
};
