"use client";

import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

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
    <form
      className="grid max-w-xl gap-3 rounded-lg border p-4"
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
      <p className="font-medium">{t("tasks.new")}</p>
      <Label>
        {t("tasks.titleField")}
        <Input className="mt-1 h-11" name="title" required />
      </Label>
      <Label>
        {t("tasks.description")}
        <Textarea className="mt-1" name="description" />
      </Label>
      <Label>
        {t("tasks.dueOn")}
        <Input className="mt-1 h-11" type="date" name="dueOn" />
      </Label>
      <Label>
        {t("org.title")}
        <select className="mt-1 native-select" name="orgUnitId">
          <option value="">{t("org.none")}</option>
          {orgUnits.map((unit) => (
            <option key={unit.id} value={unit.id}>
              {unit.name}
            </option>
          ))}
        </select>
      </Label>
      <Label>
        {t("tasks.assignees")}
        <select className="native-select mt-1 min-h-24 py-2" name="assigneeIds" multiple>
          {people.map((person) => (
            <option key={person.id} value={person.id}>
              {person.label}
            </option>
          ))}
        </select>
      </Label>
      <input type="hidden" name="status" value="open" />
      <Button type="submit" className="h-11 w-fit">
        {t("people.save")}
      </Button>
    </form>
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
        <label key={item.id} className="flex min-h-11 items-center gap-2">
          <input
            type="checkbox"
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
        className="flex gap-2"
        action={async (formData) => {
          await addChecklistItem(taskId, String(formData.get("label") ?? ""));
          router.refresh();
        }}
      >
        <Input className="h-11" name="label" placeholder={t("tasks.checklist")} />
        <Button type="submit" className="h-11">
          {t("people.save")}
        </Button>
      </form>
    </div>
  );
};
