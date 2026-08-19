"use client";

import { useTranslations } from "next-intl";

import { FormActions, FormCard, FormCheck, FormRow } from "@/components/form-layout";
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
    <FormCard title={t("documents.upload")} action={uploadDocument}>
      <Label>
        {t("documents.title")}
        <Input name="title" required />
      </Label>
      <FormRow>
        <Label>
          {t("documents.type")}
          <Input name="docType" required />
        </Label>
        <Label>
          {t("documents.visibility")}
          <select className="native-select" name="visibility">
            <option value="public">{t("visibility.public")}</option>
            <option value="members">{t("visibility.members")}</option>
            <option value="leaders">{t("visibility.leaders")}</option>
          </select>
        </Label>
      </FormRow>
      <Label>
        {t("org.title")}
        <select className="native-select" name="orgUnitId">
          <option value="">{t("org.none")}</option>
          {orgUnits.map((unit) => (
            <option key={unit.id} value={unit.id}>
              {unit.name}
            </option>
          ))}
        </select>
      </Label>
      <Input type="file" name="file" required />
      <FormActions>
        <Button type="submit">{t("people.save")}</Button>
      </FormActions>
    </FormCard>
  );
};

export const AnnouncementForm = ({
  orgUnits,
}: {
  orgUnits: Array<{ id: string; name: string }>;
}) => {
  const t = useTranslations();

  return (
    <FormCard
      title={t("news.new")}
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
      <Label>
        {t("news.title")}
        <Input name="title" required />
      </Label>
      <Label>
        {t("news.body")}
        <Textarea name="body" required />
      </Label>
      <FormRow>
        <Label>
          {t("news.titleEn")}
          <Input name="titleEn" />
        </Label>
        <Label>
          {t("news.titleKo")}
          <Input name="titleKo" />
        </Label>
      </FormRow>
      <Label>
        {t("news.bodyEn")}
        <Textarea name="bodyEn" />
      </Label>
      <Label>
        {t("news.bodyKo")}
        <Textarea name="bodyKo" />
      </Label>
      <input type="hidden" name="locale" value="vi" />
      <Label>
        {t("org.title")}
        <select className="native-select" name="orgUnitId">
          <option value="">{t("org.none")}</option>
          {orgUnits.map((unit) => (
            <option key={unit.id} value={unit.id}>
              {unit.name}
            </option>
          ))}
        </select>
      </Label>
      <FormCheck name="publish" defaultChecked>
        {t("news.publish")}
      </FormCheck>
      <FormActions>
        <Button type="submit">{t("people.save")}</Button>
      </FormActions>
    </FormCard>
  );
};
