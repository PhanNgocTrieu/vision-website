"use client";

import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

import { FormActions, FormCard, FormRow } from "@/components/form-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { addChecklistItem, createTask, toggleChecklistItem } from "@/server/tasks/actions";

export const TaskForm = ({
  orgUnits,
  people,
}: {
  orgUnits: Array<{ id: string; name: string }>;
  people: Array<{ id: string; label: string }>;
}) => {
  const t = useTranslations();
  const router = useRouter();

  return (
    <FormCard
      title={t("tasks.new")}
      action={async (formData) => {
        const assigneeIds = formData.getAll("assigneeIds").map(String);
        const result = await createTask({
          title: String(formData.get("title") ?? ""),
          description: String(formData.get("description") ?? ""),
          orgUnitId: String(formData.get("orgUnitId") ?? ""),
          dueOn: String(formData.get("dueOn") ?? ""),
          status: String(formData.get("status") ?? "open"),
          assigneeIds,
        });
        router.push(`/tasks/${result.id}`);
      }}
    >
      <Label>
        {t("tasks.titleField")}
        <Input name="title" required />
      </Label>
      <Label>
        {t("tasks.description")}
        <Textarea name="description" />
      </Label>
      <FormRow>
        <Label>
          {t("tasks.dueOn")}
          <Input type="date" name="dueOn" />
        </Label>
        <Label>
          {t("org.title")}
          <select className="native-select" name="orgUnitId">
            <option value="">{t("org.none")}</option>
            {orgUnits.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.name}
              </option>
            ))}
          </select>
        </Label>
      </FormRow>
      <Label>
        {t("tasks.assignees")}
        <select className="native-select py-2" name="assigneeIds" multiple>
          {people.map((person) => (
            <option key={person.id} value={person.id}>
              {person.label}
            </option>
          ))}
        </select>
      </Label>
      <input type="hidden" name="status" value="open" />
      <FormActions>
        <Button type="submit">{t("people.save")}</Button>
      </FormActions>
    </FormCard>
  );
};

export const ChecklistForm = ({
  taskId,
  items,
}: {
  taskId: string;
  items: Array<{ id: string; label: string; isDone: boolean }>;
}) => {
  const t = useTranslations();
  const router = useRouter();

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <label key={item.id} className="flex min-h-11 items-center gap-2.5">
          <input
            type="checkbox"
            className="size-4 accent-primary"
            defaultChecked={item.isDone}
            onChange={async (event) => {
              await toggleChecklistItem(item.id, taskId, event.target.checked);
              router.refresh();
            }}
          />
          <span className={item.isDone ? "text-muted-foreground line-through" : ""}>
            {item.label}
          </span>
        </label>
      ))}
      <form
        className="flex min-w-0 gap-2"
        action={async (formData) => {
          await addChecklistItem(taskId, String(formData.get("label") ?? ""));
          router.refresh();
        }}
      >
        <Input name="label" placeholder={t("tasks.checklist")} />
        <Button type="submit" className="shrink-0">
          {t("people.save")}
        </Button>
      </form>
    </div>
  );
};
