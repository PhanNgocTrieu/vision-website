"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";

import { FormActions, FormCard, FormField, FormRow } from "@/components/form-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
    <FormCard
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);
      })}
    >
      <FormRow>
        <FormField label={t("people.familyName")}>
          <Input {...form.register("familyName")} />
        </FormField>
        <FormField label={t("people.givenName")}>
          <Input {...form.register("givenName")} />
        </FormField>
      </FormRow>
      <FormField label={t("people.preferredName")}>
        <Input {...form.register("preferredName")} />
      </FormField>
      <FormRow>
        <FormField label={t("people.phone")}>
          <Input {...form.register("phone")} />
        </FormField>
        <FormField label={t("people.email")}>
          <Input type="email" {...form.register("email")} />
        </FormField>
      </FormRow>
      <FormField label={t("people.address")}>
        <Input {...form.register("address")} />
      </FormField>
      <FormRow>
        <FormField label={t("people.birthday")}>
          <Input type="date" {...form.register("birthday")} />
        </FormField>
        <FormField label={t("people.gender")}>
          <Input {...form.register("gender")} />
        </FormField>
      </FormRow>
      <FormRow>
        <FormField label={t("people.classification")}>
          <select className="native-select" {...form.register("classification")}>
            {classifications.map((value) => (
              <option key={value} value={value}>
                {t(`classifications.${value}`)}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label={t("people.status")}>
          <select className="native-select" {...form.register("currentStatusId")}>
            <option value="">{t("people.all")}</option>
            {statuses.map((status) => (
              <option key={status.id} value={status.id}>
                {status.label}
              </option>
            ))}
          </select>
        </FormField>
      </FormRow>
      <FormField label={t("people.locale")}>
        <select className="native-select" {...form.register("preferredLocale")}>
          <option value="vi">Tiếng Việt</option>
          <option value="en">English</option>
          <option value="ko">한국어</option>
        </select>
      </FormField>
      <FormField label={t("people.statusReason")}>
        <Input {...form.register("statusReason")} />
      </FormField>
      <FormField label={t("people.notes")}>
        <Textarea {...form.register("notes")} />
      </FormField>
      <FormActions>
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {t("people.save")}
        </Button>
      </FormActions>
    </FormCard>
  );
};
