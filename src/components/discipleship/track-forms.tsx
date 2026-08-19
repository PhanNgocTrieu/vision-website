"use client";

import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

import { FormActions, FormCard, FormRow } from "@/components/form-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { addSession, createTrack, enrollPerson } from "@/server/discipleship/actions";

export const TrackForm = () => {
  const t = useTranslations();
  const router = useRouter();
  return (
    <FormCard
      title={t("discipleship.newTrack")}
      action={async (formData) => {
        const result = await createTrack({
          name: String(formData.get("name") ?? ""),
          description: String(formData.get("description") ?? ""),
          isActive: true,
        });
        router.push(`/discipleship/${result.id}`);
      }}
    >
      <Label>
        {t("discipleship.name")}
        <Input name="name" required />
      </Label>
      <Label>
        {t("discipleship.description")}
        <Textarea name="description" />
      </Label>
      <FormActions>
        <Button type="submit">{t("people.save")}</Button>
      </FormActions>
    </FormCard>
  );
};

export const SessionForm = ({ trackId }: { trackId: string }) => {
  const t = useTranslations();
  const router = useRouter();
  return (
    <form
      className="flex min-w-0 gap-2"
      action={async (formData) => {
        await addSession(trackId, String(formData.get("title") ?? ""));
        router.refresh();
      }}
    >
      <Input name="title" placeholder={t("discipleship.session")} />
      <Button type="submit" className="shrink-0">
        {t("people.save")}
      </Button>
    </form>
  );
};

export const EnrollForm = ({
  trackId,
  people,
}: {
  trackId: string;
  people: Array<{ id: string; label: string }>;
}) => {
  const t = useTranslations();
  const router = useRouter();
  return (
    <FormCard
      title={t("discipleship.enroll")}
      action={async (formData) => {
        await enrollPerson({
          trackId,
          personId: String(formData.get("personId") ?? ""),
          mentorPersonId: String(formData.get("mentorPersonId") ?? ""),
          startedOn: String(formData.get("startedOn") ?? ""),
        });
        router.refresh();
      }}
    >
      <FormRow>
        <Label>
          {t("people.title")}
          <select className="native-select" name="personId" required>
            {people.map((person) => (
              <option key={person.id} value={person.id}>
                {person.label}
              </option>
            ))}
          </select>
        </Label>
        <Label>
          {t("people.startedOn")}
          <Input type="date" name="startedOn" required />
        </Label>
      </FormRow>
      <FormActions>
        <Button type="submit">{t("people.save")}</Button>
      </FormActions>
    </FormCard>
  );
};
