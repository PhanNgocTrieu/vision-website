"use client";

import { useRouter } from "@/i18n/navigation";

import { EventForm } from "@/components/events/event-form";
import { createEvent, updateEvent } from "@/server/events/actions";

type Values = Parameters<typeof EventForm>[0]["onSubmit"] extends (
  values: infer T,
) => Promise<void>
  ? T
  : never;

export const CreateEventForm = ({
  orgUnits,
  defaultValues,
  eventId,
}: {
  orgUnits: Array<{ id: string; name: string }>;
  defaultValues?: Partial<Values>;
  eventId?: string;
}) => {
  const router = useRouter();

  return (
    <EventForm
      orgUnits={orgUnits}
      defaultValues={defaultValues}
      onSubmit={async (values) => {
        if (eventId) {
          await updateEvent(eventId, values);
          router.push(`/events/${eventId}`);
          return;
        }
        const result = await createEvent(values);
        router.push(`/events/${result.id}`);
      }}
    />
  );
};
