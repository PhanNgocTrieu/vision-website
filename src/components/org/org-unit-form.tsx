"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { orgUnitFormSchema } from "@/server/validation";
import type { z } from "zod";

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
    <form
      className="grid max-w-xl gap-4"
      onSubmit={form.handleSubmit(async (values) => onSubmit(values))}
    >
      <div className="grid gap-2">
        <Label>{t("org.name")}</Label>
        <Input className="h-11" {...form.register("name")} />
      </div>
      <div className="grid gap-2">
        <Label>{t("org.slug")}</Label>
        <Input className="h-11" {...form.register("slug")} />
      </div>
      <div className="grid gap-2">
        <Label>{t("org.type")}</Label>
        <select className="h-11 rounded-md border px-2" {...form.register("type")}>
          {types.map((type) => (
            <option key={type} value={type}>
              {t(`orgTypes.${type}`)}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-2">
        <Label>{t("org.parent")}</Label>
        <select className="h-11 rounded-md border px-2" {...form.register("parentId")}>
          <option value="">{t("org.none")}</option>
          {parents.map((parent) => (
            <option key={parent.id} value={parent.id}>
              {parent.name}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-2">
        <Label>{t("org.schedule")}</Label>
        <Input className="h-11" {...form.register("meetingSchedule")} />
      </div>
      <div className="grid gap-2">
        <Label>{t("org.location")}</Label>
        <Input className="h-11" {...form.register("location")} />
      </div>
      <Button type="submit" className="h-11 w-fit" disabled={form.formState.isSubmitting}>
        {t("people.save")}
      </Button>
    </form>
  );
};
