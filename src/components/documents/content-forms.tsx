"use client";

import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { uploadDocument } from "@/server/documents/actions";
import { createAnnouncement } from "@/server/news/actions";

export const DocumentUploadForm = ({
  orgUnits,
}: {
  orgUnits: Array<{ id: string; name: string }>;
}) => {
  const t = useTranslations();

  return (
    <form className="grid max-w-xl gap-3 rounded-lg border p-4" action={uploadDocument}>
      <p className="font-medium">{t("documents.upload")}</p>
      <Label>
        {t("documents.title")}
        <Input className="mt-1 h-11" name="title" required />
      </Label>
      <Label>
        {t("documents.type")}
        <Input className="mt-1 h-11" name="docType" required />
      </Label>
      <Label>
        {t("documents.visibility")}
        <select className="mt-1 native-select" name="visibility">
          <option value="public">{t("visibility.public")}</option>
          <option value="members">{t("visibility.members")}</option>
          <option value="leaders">{t("visibility.leaders")}</option>
        </select>
      </Label>
      <Label>
        {t("org.title")}
        <select className="mt-1 native-select" name="orgUnitId">
          <option value="">{t("org.none")}</option>
          {orgUnits.map((unit) => (
            <option key={unit.id} value={unit.id}>
              {unit.name}
            </option>
          ))}
        </select>
      </Label>
      <Input className="h-11" type="file" name="file" required />
      <Button type="submit" className="h-11 w-fit">
        {t("people.save")}
      </Button>
    </form>
  );
};

export const AnnouncementForm = ({
  orgUnits,
}: {
  orgUnits: Array<{ id: string; name: string }>;
}) => {
  const t = useTranslations();

  return (
    <form
      className="grid max-w-xl gap-3 rounded-lg border p-4"
      action={async (formData) => {
        await createAnnouncement({
          title: String(formData.get("title") ?? ""),
          body: String(formData.get("body") ?? ""),
          locale: String(formData.get("locale") ?? "vi"),
          orgUnitId: String(formData.get("orgUnitId") ?? ""),
          publish: formData.get("publish") === "on",
          titleEn: String(formData.get("titleEn") ?? ""),
          bodyEn: String(formData.get("bodyEn") ?? ""),
          titleKo: String(formData.get("titleKo") ?? ""),
          bodyKo: String(formData.get("bodyKo") ?? ""),
        });
      }}
    >
      <p className="font-medium">{t("news.new")}</p>
      <Label>
        {t("news.title")}
        <Input className="mt-1 h-11" name="title" required />
      </Label>
      <Label>
        {t("news.body")}
        <Textarea className="mt-1" name="body" required />
      </Label>
      <Label>
        {t("news.titleEn")}
        <Input className="mt-1 h-11" name="titleEn" />
      </Label>
      <Label>
        {t("news.bodyEn")}
        <Textarea className="mt-1" name="bodyEn" />
      </Label>
      <Label>
        {t("news.titleKo")}
        <Input className="mt-1 h-11" name="titleKo" />
      </Label>
      <Label>
        {t("news.bodyKo")}
        <Textarea className="mt-1" name="bodyKo" />
      </Label>
      <input type="hidden" name="locale" value="vi" />
      <Label>
        {t("org.title")}
        <select className="mt-1 native-select" name="orgUnitId">
          <option value="">{t("org.none")}</option>
          {orgUnits.map((unit) => (
            <option key={unit.id} value={unit.id}>
              {unit.name}
            </option>
          ))}
        </select>
      </Label>
      <Label className="flex items-center gap-2">
        <input type="checkbox" name="publish" defaultChecked />
        {t("news.publish")}
      </Label>
      <Button type="submit" className="h-11 w-fit">
        {t("people.save")}
      </Button>
    </form>
  );
};
