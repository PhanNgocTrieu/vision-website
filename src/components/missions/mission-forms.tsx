"use client";

import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
    <form
      className="grid max-w-xl gap-3 rounded-lg border p-4"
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
      <p className="font-medium">{t("missions.new")}</p>
      <Input className="h-11" name="name" placeholder={t("missions.name")} required />
      <Input className="h-11" name="location" placeholder={t("org.location")} />
      <Input className="h-11" type="date" name="startsOn" />
      <Input className="h-11" type="date" name="endsOn" />
      <Textarea name="goal" placeholder={t("missions.goal")} />
      <select className="native-select" name="orgUnitId">
        <option value="">{t("org.none")}</option>
        {orgUnits.map((unit) => (
          <option key={unit.id} value={unit.id}>
            {unit.name}
          </option>
        ))}
      </select>
      <Button type="submit" className="h-11 w-fit">
        {t("people.save")}
      </Button>
    </form>
  );
};

export const ContactForm = ({ campaignId }: { campaignId: string }) => {
  const t = useTranslations();
  const router = useRouter();
  return (
    <form
      className="grid gap-3 rounded-lg border p-4"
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
      <p className="font-medium">{t("missions.addContact")}</p>
      <Input className="h-11" name="displayName" required />
      <Input className="h-11" name="phone" />
      <Input className="h-11" name="source" placeholder="zalo / visit / call" />
      <Button type="submit" className="h-11 w-fit">
        {t("people.save")}
      </Button>
    </form>
  );
};
