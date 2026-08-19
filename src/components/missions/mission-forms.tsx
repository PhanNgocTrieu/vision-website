"use client";

import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

import { FormActions, FormCard, FormRow } from "@/components/form-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { addOutreachActivity, addOutreachContact, createCampaign } from "@/server/missions/actions";

export const CampaignForm = ({
  orgUnits,
}: {
  orgUnits: Array<{ id: string; name: string }>;
}) => {
  const t = useTranslations();
  const router = useRouter();
  return (
    <FormCard
      title={t("missions.new")}
      action={async (formData) => {
        const result = await createCampaign({
          name: String(formData.get("name") ?? ""),
          location: String(formData.get("location") ?? ""),
          orgUnitId: String(formData.get("orgUnitId") ?? ""),
          startsOn: String(formData.get("startsOn") ?? ""),
          endsOn: String(formData.get("endsOn") ?? ""),
          goal: String(formData.get("goal") ?? ""),
        });
        router.push(`/missions/${result.id}`);
      }}
    >
      <Label>
        {t("missions.name")}
        <Input name="name" required />
      </Label>
      <FormRow>
        <Label>
          {t("org.location")}
          <Input name="location" />
        </Label>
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
      </FormRow>
      <FormRow>
        <Label>
          {t("people.startedOn")}
          <Input type="date" name="startsOn" />
        </Label>
        <Label>
          {t("people.endedOn")}
          <Input type="date" name="endsOn" />
        </Label>
      </FormRow>
      <Label>
        {t("missions.goal")}
        <Textarea name="goal" />
      </Label>
      <FormActions>
        <Button type="submit">{t("people.save")}</Button>
      </FormActions>
    </FormCard>
  );
};

export const ContactForm = ({ campaignId }: { campaignId: string }) => {
  const t = useTranslations();
  const router = useRouter();
  return (
    <FormCard
      title={t("missions.addContact")}
      action={async (formData) => {
        await addOutreachContact({
          campaignId,
          displayName: String(formData.get("displayName") ?? ""),
          phone: String(formData.get("phone") ?? ""),
          source: String(formData.get("source") ?? ""),
        });
        await addOutreachActivity({
          campaignId,
          occurredOn: new Date().toISOString().slice(0, 10),
          activityType: "note",
          notes: t("missions.contactAdded"),
        });
        router.refresh();
      }}
    >
      <Label>
        {t("people.preferredName")}
        <Input name="displayName" required />
      </Label>
      <FormRow>
        <Label>
          {t("people.phone")}
          <Input name="phone" />
        </Label>
        <Label>
          {t("missions.contacts")}
          <Input name="source" placeholder="zalo / visit / call" />
        </Label>
      </FormRow>
      <FormActions>
        <Button type="submit">{t("people.save")}</Button>
      </FormActions>
    </FormCard>
  );
};
