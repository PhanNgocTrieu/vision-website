"use client";

import { useRouter } from "@/i18n/navigation";

import { PersonForm } from "@/components/people/person-form";
import { updatePerson } from "@/server/people/actions";
import type { PersonFormValues } from "@/server/validation";

export const EditPersonForm = ({
  personId,
  statuses,
  defaultValues,
}: {
  personId: string;
  statuses: Array<{ id: string; label: string }>;
  defaultValues: Partial<PersonFormValues>;
}) => {
  const router = useRouter();

  const onSubmit = async (values: PersonFormValues) => {
    await updatePerson(personId, values);
    router.push(`/people/${personId}`);
  };

  return (
    <PersonForm
      statuses={statuses}
      defaultValues={defaultValues}
      onSubmit={onSubmit}
    />
  );
};
