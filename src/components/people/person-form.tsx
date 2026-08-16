"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { personFormSchema, type PersonFormValues } from "@/server/validation";

const classifications = [
  "seeker",
  "believer",
  "member",
  "intern",
  "child",
  "alumni",
] as const;

type StatusOption = { id: string; label: string };

export const PersonForm = ({
  defaultValues,
  statuses,
  onSubmit,
}: {
  defaultValues?: Partial<PersonFormValues>;
  statuses: StatusOption[];
  onSubmit: (values: PersonFormValues) => Promise<void>;
}) => {
  const t = useTranslations();
  const form = useForm<PersonFormValues>({
    resolver: zodResolver(personFormSchema),
    defaultValues: {
      givenName: "",
      familyName: "",
      preferredName: "",
      birthday: "",
      gender: "",
      email: "",
      phone: "",
      address: "",
      preferredLocale: "vi",
      classification: "seeker",
      currentStatusId: "",
      notes: "",
      statusReason: "",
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
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("people.familyName")}>
          <Input className="h-11" {...form.register("familyName")} />
        </Field>
        <Field label={t("people.givenName")}>
          <Input className="h-11" {...form.register("givenName")} />
        </Field>
      </div>
      <Field label={t("people.preferredName")}>
        <Input className="h-11" {...form.register("preferredName")} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("people.phone")}>
          <Input className="h-11" {...form.register("phone")} />
        </Field>
        <Field label={t("people.email")}>
          <Input className="h-11" type="email" {...form.register("email")} />
        </Field>
      </div>
      <Field label={t("people.address")}>
        <Input className="h-11" {...form.register("address")} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("people.birthday")}>
          <Input className="h-11" type="date" {...form.register("birthday")} />
        </Field>
        <Field label={t("people.gender")}>
          <Input className="h-11" {...form.register("gender")} />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("people.classification")}>
          <select className="h-11 w-full rounded-md border px-2" {...form.register("classification")}>
            {classifications.map((value) => (
              <option key={value} value={value}>
                {t(`classifications.${value}`)}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t("people.status")}>
          <select className="h-11 w-full rounded-md border px-2" {...form.register("currentStatusId")}>
            <option value="">{t("people.all")}</option>
            {statuses.map((status) => (
              <option key={status.id} value={status.id}>
                {status.label}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field label={t("people.locale")}>
        <select className="h-11 w-full rounded-md border px-2" {...form.register("preferredLocale")}>
          <option value="vi">Tiếng Việt</option>
          <option value="en">English</option>
          <option value="ko">한국어</option>
        </select>
      </Field>
      <Field label={t("people.statusReason")}>
        <Input className="h-11" {...form.register("statusReason")} />
      </Field>
      <Field label={t("people.notes")}>
        <Textarea {...form.register("notes")} />
      </Field>
      <Button type="submit" className="h-11 w-fit" disabled={form.formState.isSubmitting}>
        {t("people.save")}
      </Button>
    </form>
  );
};

const Field = ({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) => (
  <div className="grid gap-2">
    <Label>{label}</Label>
    {children}
  </div>
);
