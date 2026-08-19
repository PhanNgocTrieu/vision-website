"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";

import { FormActions, FormCard } from "@/components/form-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addHouseholdForPerson } from "@/server/people/related-actions";

export const HouseholdForm = ({ personId }: { personId: string }) => {
  const t = useTranslations();
  const router = useRouter();

  return (
    <FormCard
      title={t("people.addHousehold")}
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
      <Label>
        {t("people.householdName")}
        <Input name="name" required />
      </Label>
      <Label>
        {t("people.address")}
        <Input name="address" />
      </Label>
      <Label>
        {t("people.relationship")}
        <select className="native-select" name="relationship">
          <option value="head">{t("relationships.head")}</option>
          <option value="spouse">{t("relationships.spouse")}</option>
          <option value="child">{t("relationships.child")}</option>
          <option value="other">{t("relationships.other")}</option>
        </select>
      </Label>
      <FormActions>
        <Button type="submit">{t("people.save")}</Button>
      </FormActions>
    </FormCard>
  );
};
