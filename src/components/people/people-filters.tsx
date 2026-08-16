import { getTranslations } from "next-intl/server";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Option = { id: string; label: string };

export const PeopleFilters = async ({
  classifications,
  statuses,
  orgUnits,
  values,
}: {
  classifications: Array<{ value: string; label: string }>;
  statuses: Option[];
  orgUnits: Option[];
  values: {
    q?: string;
    classification?: string;
    statusId?: string;
    orgUnitId?: string;
  };
}) => {
  const t = await getTranslations();

  return (
    <form className="grid gap-3 rounded-lg border p-4 md:grid-cols-4" method="get">
      <Input
        className="h-11"
        name="q"
        defaultValue={values.q}
        placeholder={t("people.search")}
      />
      <select
        className="h-11 rounded-md border px-2"
        name="classification"
        defaultValue={values.classification ?? ""}
      >
        <option value="">{t("people.classification")}: {t("people.all")}</option>
        {classifications.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>
      <select
        className="h-11 rounded-md border px-2"
        name="statusId"
        defaultValue={values.statusId ?? ""}
      >
        <option value="">{t("people.status")}: {t("people.all")}</option>
        {statuses.map((item) => (
          <option key={item.id} value={item.id}>
            {item.label}
          </option>
        ))}
      </select>
      <div className="flex gap-2">
        <select
          className="h-11 flex-1 rounded-md border px-2"
          name="orgUnitId"
          defaultValue={values.orgUnitId ?? ""}
        >
          <option value="">{t("people.orgUnit")}: {t("people.all")}</option>
          {orgUnits.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
        <Button type="submit" className="h-11">
          {t("people.search")}
        </Button>
      </div>
    </form>
  );
};
