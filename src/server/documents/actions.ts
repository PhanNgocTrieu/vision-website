"use server";

import { revalidatePath } from "next/cache";

import { documents } from "@/db/schema";
import { getDb } from "@/lib/db";
import { uploadBlobFile } from "@/server/finance/export";
import { ActionError, requirePermission } from "@/server/session";
import { documentFormSchema, emptyToUndefined } from "@/server/validation";

export const uploadDocument = async (formData: FormData) => {
  const parsed = documentFormSchema.safeParse({
    title: formData.get("title"),
    docType: formData.get("docType"),
    orgUnitId: formData.get("orgUnitId") || "",
    eventId: formData.get("eventId") || "",
    visibility: formData.get("visibility"),
  });
  if (!parsed.success) {
    throw new ActionError("INVALID", 400);
  }

  const context = await requirePermission("documents.write");
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    throw new ActionError("INVALID", 400);
  }

  const blob = await uploadBlobFile(file, parsed.data.visibility);
  const db = getDb();
  await db.insert(documents).values({
    title: parsed.data.title,
    docType: parsed.data.docType,
    blobUrl: blob.url,
    mimeType: file.type,
    byteSize: file.size,
    orgUnitId: emptyToUndefined(parsed.data.orgUnitId) ?? null,
    eventId: emptyToUndefined(parsed.data.eventId) ?? null,
    uploadedBy: context.userId,
    publishedAt: new Date(),
    visibility: parsed.data.visibility,
  });

  revalidatePath("/documents");
  revalidatePath("/news");
};
