"use client";

import { useRouter } from "@/i18n/navigation";

import { OrgUnitForm } from "@/components/org/org-unit-form";
import { createOrgUnit } from "@/server/org/actions";
import type { orgUnitFormSchema } from "@/server/validation";
import type { z } from "zod";

export const CreateOrgForm = ({
  parents,
}: {
  parents: Array<{ id: string; name: string }>;
}) => {
  const router = useRouter();

  return (
    <OrgUnitForm
      parents={parents}
      onSubmit={async (values: z.infer<typeof orgUnitFormSchema>) => {
        const result = await createOrgUnit(values);
        router.push(`/org/${result.id}`);
      }}
    />
  );
};
