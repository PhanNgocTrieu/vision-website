import { households, householdMembers, people } from "@/db/schema";
import { eq } from "drizzle-orm";

import { getDb } from "@/lib/db";

export const listHouseholdsForPerson = async (personId: string) => {
  const db = getDb();
  const memberships = await db
    .select({
      householdId: householdMembers.householdId,
      relationship: householdMembers.relationship,
      householdName: households.name,
      address: households.address,
    })
    .from(householdMembers)
    .innerJoin(households, eq(householdMembers.householdId, households.id))
    .where(eq(householdMembers.personId, personId));

  const result = [];
  for (const membership of memberships) {
    const members = await db
      .select({
        personId: people.id,
        givenName: people.givenName,
        familyName: people.familyName,
        preferredName: people.preferredName,
        relationship: householdMembers.relationship,
      })
      .from(householdMembers)
      .innerJoin(people, eq(householdMembers.personId, people.id))
      .where(eq(householdMembers.householdId, membership.householdId));

    result.push({ ...membership, members });
  }

  return result;
};
