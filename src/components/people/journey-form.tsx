"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";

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
    <form
      className="grid gap-3 rounded-lg border p-4"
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
      <p className="font-medium">{t("people.addJourney")}</p>
      <Label>
        {t("people.occurredOn")}
        <Input className="mt-1 h-11" type="date" name="occurredOn" required />
      </Label>
      <Label>
        {t("people.journeyType")}
        <select className="mt-1 h-11 w-full rounded-md border px-2" name="entryType">
          {types.map((type) => (
            <option key={type} value={type}>
              {t(`journeyTypes.${type}`)}
            </option>
          ))}
        </select>
      </Label>
      <Label>
        {t("people.journeyTitle")}
        <Input className="mt-1 h-11" name="title" required />
      </Label>
      <Label>
        {t("people.journeyBody")}
        <Textarea className="mt-1" name="body" />
      </Label>
      <Label>
        {t("people.orgUnit")}
        <select className="mt-1 h-11 w-full rounded-md border px-2" name="orgUnitId">
          <option value="">{t("org.none")}</option>
          {orgUnits.map((unit) => (
            <option key={unit.id} value={unit.id}>
              {unit.name}
            </option>
          ))}
        </select>
      </Label>
      <Button type="submit" className="h-11 w-fit">
        {t("people.save")}
      </Button>
    </form>
  );
};
