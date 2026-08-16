import { auth, currentUser } from "@clerk/nextjs/server";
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

const grantBootstrapSuperAdmin = async (userId: string) => {
  const db = getDb();
  const [{ n }] = await db.select({ n: count() }).from(userRoles);
  if (Number(n) !== 0) {
    return;
  }

  const [superAdmin] = await db
    .select()
    .from(roles)
    .where(eq(roles.code, "super_admin"))
    .limit(1);
  if (!superAdmin) {
    return;
  }

  await db.insert(userRoles).values({
    userId,
    roleId: superAdmin.id,
  });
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

  if (existing) {
    return existing;
  }

  const [user] = await db
    .insert(users)
    .values({
      authUserId: input.authUserId,
      email,
      phone,
      lastLoginAt: new Date(),
    })
    .returning();

  await grantBootstrapSuperAdmin(user.id);
  return user;
};

export const syncCurrentClerkUser = async () => {
  const { userId } = await auth();
  if (!userId) {
    return null;
  }

  const db = getDb();
  const [existing] = await db
    .select()
    .from(users)
    .where(eq(users.authUserId, userId))
    .limit(1);
  if (existing) {
    return existing;
  }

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
