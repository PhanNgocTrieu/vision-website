"use client";

import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { createBooking, registerForEvent, setRegistrationStatus } from "@/server/events/actions";

export const RegisterButton = ({
  eventId,
  personId,
}: {
  eventId: string;
  personId?: string;
}) => {
  const t = useTranslations();
  const router = useRouter();
  return (
    <Button
      className="h-11"
      onClick={async () => {
        await registerForEvent(eventId, personId);
        router.refresh();
      }}
    >
      {t("events.register")}
    </Button>
  );
};

export const AttendanceSelect = ({
  registrationId,
  eventId,
  status,
}: {
  registrationId: string;
  eventId: string;
  status: "registered" | "waitlist" | "attended" | "no_show";
}) => {
  const t = useTranslations();
  const router = useRouter();
  return (
    <select
      className="native-select"
      defaultValue={status}
      onChange={async (event) => {
        await setRegistrationStatus(
          registrationId,
          eventId,
          event.target.value as typeof status,
        );
        router.refresh();
      }}
    >
      {(["registered", "waitlist", "attended", "no_show"] as const).map((value) => (
        <option key={value} value={value}>
          {t(`registrationStatuses.${value}`)}
        </option>
      ))}
    </select>
  );
};

export const BookingForm = ({
  eventId,
  resources,
  defaultStart,
  defaultEnd,
}: {
  eventId: string;
  resources: Array<{ id: string; name: string }>;
  defaultStart: string;
  defaultEnd: string;
}) => {
  const t = useTranslations();
  const router = useRouter();
  const [conflict, setConflict] = useState(false);

  return (
    <form
      className="grid gap-3 rounded-lg border p-4"
      action={async (formData) => {
        const result = await createBooking({
          eventId,
          resourceId: String(formData.get("resourceId") ?? ""),
          startsAt: String(formData.get("startsAt") ?? ""),
          endsAt: String(formData.get("endsAt") ?? ""),
        });
        setConflict(!result.ok);
        if (result.ok) {
          router.refresh();
        }
      }}
    >
      <p className="font-medium">{t("events.bookResource")}</p>
      <select className="native-select" name="resourceId" required>
        {resources.map((resource) => (
          <option key={resource.id} value={resource.id}>
            {resource.name}
          </option>
        ))}
      </select>
      <input className="native-select" type="datetime-local" name="startsAt" defaultValue={defaultStart} />
      <input className="native-select" type="datetime-local" name="endsAt" defaultValue={defaultEnd} />
      {conflict ? <p className="text-sm text-destructive">{t("events.bookingConflict")}</p> : null}
      <Button type="submit" className="h-11 w-fit">
        {t("people.save")}
      </Button>
    </form>
  );
};
