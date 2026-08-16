import { and, desc, eq, isNotNull } from "drizzle-orm";

import { announcements, translations } from "@/db/schema";
import { getDb } from "@/lib/db";
import { hasPermission } from "@/server/rbac";
import type { AccessContext } from "@/server/session";

export const translatedValue = (
  fallback: string,
  rows: Array<{ locale: string; field: string; value: string }>,
  locale: string,
  field: string,
) => rows.find((row) => row.locale === locale && row.field === field)?.value ?? fallback;

export const listAnnouncements = async (
  context: AccessContext | null,
  locale: string,
  publishedOnly: boolean,
) => {
  if (context && !hasPermission(context.grants, "news.read") && !publishedOnly) {
    return [];
  }

  const db = getDb();
  const rows = publishedOnly
    ? await db
        .select()
        .from(announcements)
        .where(isNotNull(announcements.publishedAt))
        .orderBy(desc(announcements.createdAt))
    : await db
        .select()
        .from(announcements)
        .orderBy(desc(announcements.createdAt));

  const ids = rows.map((row) => row.id);
  const extra =
    ids.length === 0
      ? []
      : await db.select().from(translations).where(eq(translations.entityType, "announcement"));

  return rows.map((row) => ({
    ...row,
    title: translatedValue(row.title, extra.filter((item) => item.entityId === row.id), locale, "title"),
    body: translatedValue(row.body, extra.filter((item) => item.entityId === row.id), locale, "body"),
  }));
};

export const getAnnouncement = async (id: string, locale: string) => {
  const db = getDb();
  const [row] = await db
    .select()
    .from(announcements)
    .where(eq(announcements.id, id))
    .limit(1);
  if (!row) {
    return null;
  }
  const extra = await db
    .select()
    .from(translations)
    .where(
      and(eq(translations.entityType, "announcement"), eq(translations.entityId, id)),
    );
  return {
    ...row,
    title: translatedValue(row.title, extra, locale, "title"),
    body: translatedValue(row.body, extra, locale, "body"),
  };
};
