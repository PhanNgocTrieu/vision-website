"use client";

import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

import { FormActions, FormCard, FormCheck } from "@/components/form-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createResource } from "@/server/events/actions";

export const ResourceForm = () => {
  const t = useTranslations();
  const router = useRouter();

  return (
    <FormCard
      title={t("resources.new")}
      action={async (formData) => {
        await createResource({
          name: String(formData.get("name") ?? ""),
          type: String(formData.get("type") ?? "room"),
          capacity: formData.get("capacity") ? Number(formData.get("capacity")) : "",
          isActive: formData.get("isActive") === "on",
        });
        router.refresh();
      }}
    >
      <Label>
        {t("resources.name")}
        <Input name="name" required />
      </Label>
      <Label>
        {t("resources.type")}
        <select className="native-select" name="type">
          <option value="room">{t("resourceTypes.room")}</option>
          <option value="vehicle">{t("resourceTypes.vehicle")}</option>
          <option value="equipment">{t("resourceTypes.equipment")}</option>
        </select>
      </Label>
      <Label>
        {t("resources.capacity")}
        <Input name="capacity" type="number" min={1} />
      </Label>
      <FormCheck name="isActive" defaultChecked>
        {t("org.active")}
      </FormCheck>
      <FormActions>
        <Button type="submit">{t("people.save")}</Button>
      </FormActions>
    </FormCard>
  );
};
