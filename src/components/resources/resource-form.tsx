"use client";

import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createResource } from "@/server/events/actions";

export const ResourceForm = () => {
  const t = useTranslations();
  const router = useRouter();

  return (
    <form
      className="grid max-w-xl gap-3 rounded-lg border p-4"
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
      <p className="font-medium">{t("resources.new")}</p>
      <Label>
        {t("resources.name")}
        <Input className="mt-1 h-11" name="name" required />
      </Label>
      <Label>
        {t("resources.type")}
        <select className="mt-1 native-select" name="type">
          <option value="room">{t("resourceTypes.room")}</option>
          <option value="vehicle">{t("resourceTypes.vehicle")}</option>
          <option value="equipment">{t("resourceTypes.equipment")}</option>
        </select>
      </Label>
      <Label>
        {t("resources.capacity")}
        <Input className="mt-1 h-11" name="capacity" type="number" min={1} />
      </Label>
      <Label className="flex items-center gap-2">
        <input type="checkbox" name="isActive" defaultChecked />
        {t("org.active")}
      </Label>
      <Button type="submit" className="h-11 w-fit">
        {t("people.save")}
      </Button>
    </form>
  );
};
