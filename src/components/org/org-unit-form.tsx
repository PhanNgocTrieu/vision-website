"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import type { z } from "zod";

import { FormActions, FormCard, FormField, FormRow } from "@/components/form-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { orgUnitFormSchema } from "@/server/validation";

const types = ["department", "ministry", "group", "class", "mission_team"] as const;
type OrgFormValues = z.infer<typeof orgUnitFormSchema>;

export const OrgUnitForm = ({
  defaultValues,
  parents,
  onSubmit,
}: {
  defaultValues?: Partial<OrgFormValues>;
  parents: Array<{ id: string; name: string }>;
  onSubmit: (values: OrgFormValues) => Promise<void>;
}) => {
  const t = useTranslations();
  const form = useForm<OrgFormValues>({
    resolver: zodResolver(orgUnitFormSchema),
    defaultValues: {
      name: "",
      slug: "",
      type: "department",
      parentId: "",
      meetingSchedule: "",
      location: "",
      isActive: true,
      ...defaultValues,
    },
  });

  return (
    <FormCard onSubmit={form.handleSubmit(async (values) => onSubmit(values))}>
      <FormField label={t("org.name")}>
        <Input {...form.register("name")} />
      </FormField>
      <FormRow>
        <FormField label={t("org.slug")}>
          <Input {...form.register("slug")} />
        </FormField>
        <FormField label={t("org.type")}>
          <select className="native-select" {...form.register("type")}>
            {types.map((type) => (
              <option key={type} value={type}>
                {t(`orgTypes.${type}`)}
              </option>
            ))}
          </select>
        </FormField>
      </FormRow>
      <FormField label={t("org.parent")}>
        <select className="native-select" {...form.register("parentId")}>
          <option value="">{t("org.none")}</option>
          {parents.map((parent) => (
            <option key={parent.id} value={parent.id}>
              {parent.name}
            </option>
          ))}
        </select>
      </FormField>
      <FormRow>
        <FormField label={t("org.schedule")}>
          <Input {...form.register("meetingSchedule")} />
        </FormField>
        <FormField label={t("org.location")}>
          <Input {...form.register("location")} />
        </FormField>
      </FormRow>
      <FormActions>
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {t("people.save")}
        </Button>
      </FormActions>
    </FormCard>
  );
};
