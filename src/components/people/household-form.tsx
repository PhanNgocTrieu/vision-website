"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addHouseholdForPerson } from "@/server/people/related-actions";

export const HouseholdForm = ({ personId }: { personId: string }) => {
  const t = useTranslations();
  const router = useRouter();

  return (
    <form
      className="grid gap-3 rounded-lg border p-4"
      action={async (formData) => {
        await addHouseholdForPerson({
          personId,
          name: String(formData.get("name") ?? ""),
          address: String(formData.get("address") ?? ""),
          relationship: String(formData.get("relationship") ?? "head"),
        });
        router.refresh();
      }}
    >
      <p className="font-medium">{t("people.addHousehold")}</p>
      <Label>
        {t("people.householdName")}
        <Input className="mt-1 h-11" name="name" required />
      </Label>
      <Label>
        {t("people.address")}
        <Input className="mt-1 h-11" name="address" />
      </Label>
      <Label>
        {t("people.relationship")}
        <select className="mt-1 h-11 w-full rounded-md border px-2" name="relationship">
          <option value="head">{t("relationships.head")}</option>
          <option value="spouse">{t("relationships.spouse")}</option>
          <option value="child">{t("relationships.child")}</option>
          <option value="other">{t("relationships.other")}</option>
        </select>
      </Label>
      <Button type="submit" className="h-11 w-fit">
        {t("people.save")}
      </Button>
    </form>
  );
};
