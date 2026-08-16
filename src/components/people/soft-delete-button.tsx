"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";

import { Button } from "@/components/ui/button";
import { softDeletePerson } from "@/server/people/actions";

export const SoftDeletePersonButton = ({ personId }: { personId: string }) => {
  const t = useTranslations();
  const router = useRouter();

  return (
    <Button
      type="button"
      variant="destructive"
      className="h-11"
      onClick={async () => {
        if (!window.confirm(t("people.deleteConfirm"))) {
          return;
        }
        await softDeletePerson(personId);
        router.push("/people");
      }}
    >
      {t("people.delete")}
    </Button>
  );
};
