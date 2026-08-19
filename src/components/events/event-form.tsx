"use client";

import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { FormActions, FormCard, FormField, FormRow } from "@/components/form-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { eventFormSchema } from "@/server/validation";

const statuses = ["draft", "published", "cancelled", "done"] as const;

type Values = {
  name: string;
  description?: string;
  startsAt: string;
  endsAt: string;
  location?: string;
  expectedCount?: number | "";
  status: (typeof statuses)[number];
  orgUnitId?: string;
};

export const EventForm = ({
  defaultValues,
  orgUnits,
  onSubmit,
}: {
  defaultValues?: Partial<Values>;
  orgUnits: Array<{ id: string; name: string }>;
  onSubmit: (values: Values) => Promise<void>;
}) => {
  const t = useTranslations();
  const form = useForm<Values>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      name: "",
      description: "",
      startsAt: "",
      endsAt: "",
      location: "",
      expectedCount: "",
      status: "draft",
      orgUnitId: "",
      ...defaultValues,
    },
  });

  return (
    <FormCard
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);
      })}
    >
      <FormField label={t("events.name")}>
        <Input {...form.register("name")} />
      </FormField>
      <FormField label={t("events.description")}>
        <Textarea {...form.register("description")} />
      </FormField>
      <FormRow>
        <FormField label={t("events.startsAt")}>
          <Input type="datetime-local" {...form.register("startsAt")} />
        </FormField>
        <FormField label={t("events.endsAt")}>
          <Input type="datetime-local" {...form.register("endsAt")} />
        </FormField>
      </FormRow>
      <FormField label={t("events.location")}>
        <Input {...form.register("location")} />
      </FormField>
      <FormRow>
        <FormField label={t("events.status")}>
          <select className="native-select" {...form.register("status")}>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {t(`eventStatuses.${status}`)}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label={t("events.orgUnit")}>
          <select className="native-select" {...form.register("orgUnitId")}>
            <option value="">{t("org.none")}</option>
            {orgUnits.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.name}
              </option>
            ))}
          </select>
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
