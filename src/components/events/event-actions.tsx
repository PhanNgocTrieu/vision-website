"use client";

import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { FormActions, FormCard, FormField, FormRow } from "@/components/form-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
    <FormCard
      title={t("events.bookResource")}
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
      <FormField label={t("resources.name")}>
        <select className="native-select" name="resourceId" required>
          {resources.map((resource) => (
            <option key={resource.id} value={resource.id}>
              {resource.name}
            </option>
          ))}
        </select>
      </FormField>
      <FormRow>
        <FormField label={t("events.startsAt")}>
          <Input type="datetime-local" name="startsAt" defaultValue={defaultStart} />
        </FormField>
        <FormField label={t("events.endsAt")}>
          <Input type="datetime-local" name="endsAt" defaultValue={defaultEnd} />
        </FormField>
      </FormRow>
      {conflict ? <p className="text-sm text-destructive">{t("events.bookingConflict")}</p> : null}
      <FormActions>
        <Button type="submit">{t("people.save")}</Button>
      </FormActions>
    </FormCard>
  );
};
