"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
    <form
      className="grid max-w-2xl gap-4"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);
      })}
    >
      <Field label={t("events.name")}>
        <Input className="h-11" {...form.register("name")} />
      </Field>
      <Field label={t("events.description")}>
        <Textarea {...form.register("description")} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("events.startsAt")}>
          <Input className="h-11" type="datetime-local" {...form.register("startsAt")} />
        </Field>
        <Field label={t("events.endsAt")}>
          <Input className="h-11" type="datetime-local" {...form.register("endsAt")} />
        </Field>
      </div>
      <Field label={t("events.location")}>
        <Input className="h-11" {...form.register("location")} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("events.status")}>
          <select className="native-select" {...form.register("status")}>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {t(`eventStatuses.${status}`)}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t("events.orgUnit")}>
          <select className="native-select" {...form.register("orgUnitId")}>
            <option value="">{t("org.none")}</option>
            {orgUnits.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.name}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Button type="submit" className="h-11 w-fit" disabled={form.formState.isSubmitting}>
        {t("people.save")}
      </Button>
    </form>
  );
};

const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="grid gap-2">
    <Label>{label}</Label>
    {children}
  </div>
);
