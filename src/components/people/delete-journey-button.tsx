"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";

import { Button } from "@/components/ui/button";
import { deleteJourneyEntry } from "@/server/people/related-actions";

export const DeleteJourneyButton = ({
  entryId,
  personId,
}: {
  entryId: string;
  personId: string;
}) => {
  const t = useTranslations();
  const router = useRouter();

  return (
    <Button
      type="button"
      variant="ghost"
      className="h-11"
      onClick={async () => {
        await deleteJourneyEntry(entryId, personId);
        router.refresh();
      }}
    >
      {t("people.delete")}
    </Button>
  );
};
