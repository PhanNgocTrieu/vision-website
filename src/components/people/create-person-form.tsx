"use client";

import { useRouter } from "@/i18n/navigation";

import { PersonForm } from "@/components/people/person-form";
import { createPerson } from "@/server/people/actions";
import type { PersonFormValues } from "@/server/validation";

export const CreatePersonForm = ({
  statuses,
}: {
  statuses: Array<{ id: string; label: string }>;
}) => {
  const router = useRouter();

  const onSubmit = async (values: PersonFormValues) => {
    const result = await createPerson(values);
    router.push(`/people/${result.id}`);
  };

  return <PersonForm statuses={statuses} onSubmit={onSubmit} />;
};
