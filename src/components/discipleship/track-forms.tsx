"use client";

import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { addSession, createTrack, enrollPerson } from "@/server/discipleship/actions";

export const TrackForm = () => {
  const t = useTranslations();
  const router = useRouter();
  return (
    <form
      className="grid max-w-xl gap-3 rounded-lg border p-4"
      action={async (formData) => {
        const result = await createTrack({
          name: String(formData.get("name") ?? ""),
          description: String(formData.get("description") ?? ""),
          isActive: true,
        });
        router.push(`/discipleship/${result.id}`);
      }}
    >
      <p className="font-medium">{t("discipleship.newTrack")}</p>
      <Label>
        {t("discipleship.name")}
        <Input className="mt-1 h-11" name="name" required />
      </Label>
      <Label>
        {t("discipleship.description")}
        <Textarea className="mt-1" name="description" />
      </Label>
      <Button type="submit" className="h-11 w-fit">
        {t("people.save")}
      </Button>
    </form>
  );
};

export const SessionForm = ({ trackId }: { trackId: string }) => {
  const t = useTranslations();
  const router = useRouter();
  return (
    <form
      className="flex gap-2"
      action={async (formData) => {
        await addSession(trackId, String(formData.get("title") ?? ""));
        router.refresh();
      }}
    >
      <Input className="h-11" name="title" placeholder={t("discipleship.session")} />
      <Button type="submit" className="h-11">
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
    <form
      className="grid gap-3 rounded-lg border p-4"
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
      <p className="font-medium">{t("discipleship.enroll")}</p>
      <select className="native-select" name="personId" required>
        {people.map((person) => (
          <option key={person.id} value={person.id}>
            {person.label}
          </option>
        ))}
      </select>
      <Input className="h-11" type="date" name="startedOn" required />
      <Button type="submit" className="h-11 w-fit">
        {t("people.save")}
      </Button>
    </form>
  );
};
