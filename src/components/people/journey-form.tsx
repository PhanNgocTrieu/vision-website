"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";

import { FormActions, FormCard, FormRow } from "@/components/form-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { addJourneyEntry } from "@/server/people/related-actions";

const types = [
  "first_visit",
  "baptism",
  "membership",
  "dept_join",
  "dept_leave",
  "event",
  "discipleship",
  "mission",
  "note",
] as const;

export const JourneyForm = ({
  personId,
  orgUnits,
}: {
  personId: string;
  orgUnits: Array<{ id: string; name: string }>;
}) => {
  const t = useTranslations();
  const router = useRouter();

  return (
    <FormCard
      title={t("people.addJourney")}
      action={async (formData) => {
        await addJourneyEntry({
          personId,
          occurredOn: String(formData.get("occurredOn") ?? ""),
          entryType: String(formData.get("entryType") ?? "note"),
          title: String(formData.get("title") ?? ""),
          body: String(formData.get("body") ?? ""),
          orgUnitId: String(formData.get("orgUnitId") ?? ""),
        });
        router.refresh();
      }}
    >
      <FormRow>
        <Label>
          {t("people.occurredOn")}
          <Input type="date" name="occurredOn" required />
        </Label>
        <Label>
          {t("people.journeyType")}
          <select className="native-select" name="entryType">
            {types.map((type) => (
              <option key={type} value={type}>
                {t(`journeyTypes.${type}`)}
              </option>
            ))}
          </select>
        </Label>
      </FormRow>
      <Label>
        {t("people.journeyTitle")}
        <Input name="title" required />
      </Label>
      <Label>
        {t("people.journeyBody")}
        <Textarea name="body" />
      </Label>
      <Label>
        {t("people.orgUnit")}
        <select className="native-select" name="orgUnitId">
          <option value="">{t("org.none")}</option>
          {orgUnits.map((unit) => (
            <option key={unit.id} value={unit.id}>
              {unit.name}
            </option>
          ))}
        </select>
      </Label>
      <FormActions>
        <Button type="submit">{t("people.save")}</Button>
      </FormActions>
    </FormCard>
  );
};
