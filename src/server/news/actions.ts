"use server";

import { isNotNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { announcements, notifications, people, translations } from "@/db/schema";
import { getDb } from "@/lib/db";
import { ActionError, requirePermission } from "@/server/session";
import { announcementFormSchema, emptyToUndefined } from "@/server/validation";

const saveLocaleFields = async (
  entityId: string,
  locale: "en" | "ko",
  title?: string,
  body?: string,
) => {
  const db = getDb();
  const pairs: Array<["title" | "body", string | undefined]> = [
    ["title", title],
    ["body", body],
  ];
  for (const [field, value] of pairs) {
    const text = emptyToUndefined(value);
    if (!text) {
      continue;
    }
    await db.insert(translations).values({
      entityType: "announcement",
      entityId,
      locale,
      field,
      value: text,
    });
  }
};

const queueWebNotifications = async (title: string, body: string) => {
  const db = getDb();
  const members = await db
    .select({ id: people.id, email: people.email })
    .from(people)
    .where(isNotNull(people.email));

  if (members.length === 0) {
    return;
  }

  await db.insert(notifications).values(
    members.map((member) => ({
      personId: member.id,
      channel: "web" as const,
      payload: { title, body },
      status: "pending" as const,
    })),
  );

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM;
  if (!apiKey || !from) {
    return;
  }

  for (const member of members) {
    if (!member.email) {
      continue;
    }
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: member.email,
          subject: title,
          html: `<p>${body}</p>`,
        }),
      });
      await db.insert(notifications).values({
        personId: member.id,
        channel: "email",
        payload: { title },
        status: response.ok ? "sent" : "failed",
        sentAt: response.ok ? new Date() : null,
      });
    } catch {
      await db.insert(notifications).values({
        personId: member.id,
        channel: "email",
        payload: { title },
        status: "failed",
      });
    }
  }
};

export const createAnnouncement = async (input: unknown) => {
  const parsed = announcementFormSchema.safeParse(input);
  if (!parsed.success) {
    throw new ActionError("INVALID", 400);
  }
  await requirePermission("news.write");
  const db = getDb();
  const publishedAt = parsed.data.publish ? new Date() : null;
  const [row] = await db
    .insert(announcements)
    .values({
      title: parsed.data.title,
      body: parsed.data.body,
      locale: parsed.data.locale,
      orgUnitId: parsed.data.orgUnitId || null,
      publishedAt,
    })
    .returning();

  await saveLocaleFields(row.id, "en", parsed.data.titleEn, parsed.data.bodyEn);
  await saveLocaleFields(row.id, "ko", parsed.data.titleKo, parsed.data.bodyKo);

  if (publishedAt) {
    await queueWebNotifications(parsed.data.title, parsed.data.body);
  }

  revalidatePath("/news");
  revalidatePath("/announcements");
  return { id: row.id };
};
