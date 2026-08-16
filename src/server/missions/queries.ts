import { asc, desc, eq } from "drizzle-orm";

import {
  missionCampaigns,
  orgUnits,
  outreachActivities,
  outreachContacts,
} from "@/db/schema";
import { getDb } from "@/lib/db";
import { hasPermission } from "@/server/rbac";
import type { AccessContext } from "@/server/session";

export const listCampaigns = async (context: AccessContext) => {
  if (!hasPermission(context.grants, "missions.read")) {
    return [];
  }
  const db = getDb();
  return db
    .select({
      id: missionCampaigns.id,
      name: missionCampaigns.name,
      location: missionCampaigns.location,
      startsOn: missionCampaigns.startsOn,
      endsOn: missionCampaigns.endsOn,
      goal: missionCampaigns.goal,
      orgUnitName: orgUnits.name,
    })
    .from(missionCampaigns)
    .leftJoin(orgUnits, eq(missionCampaigns.orgUnitId, orgUnits.id))
    .orderBy(desc(missionCampaigns.startsOn));
};

export const getCampaignRecord = async (
  context: AccessContext,
  campaignId: string,
) => {
  if (!hasPermission(context.grants, "missions.read")) {
    return null;
  }
  const db = getDb();
  const [campaign] = await db
    .select()
    .from(missionCampaigns)
    .where(eq(missionCampaigns.id, campaignId))
    .limit(1);
  if (!campaign) {
    return null;
  }

  const [contacts, activities] = await Promise.all([
    db
      .select()
      .from(outreachContacts)
      .where(eq(outreachContacts.campaignId, campaignId))
      .orderBy(asc(outreachContacts.displayName)),
    db
      .select()
      .from(outreachActivities)
      .where(eq(outreachActivities.campaignId, campaignId))
      .orderBy(desc(outreachActivities.occurredOn)),
  ]);

  return { campaign, contacts, activities };
};
