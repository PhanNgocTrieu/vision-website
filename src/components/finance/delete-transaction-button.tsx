"use client";

import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { softDeleteTransaction } from "@/server/finance/actions";

export const DeleteTransactionButton = ({ id }: { id: string }) => {
  const t = useTranslations();
  const router = useRouter();

  return (
    <Button
      variant="outline"
      className="h-11"
      onClick={async () => {
        await softDeleteTransaction(id);
        router.refresh();
      }}
    >
      {t("people.delete")}
    </Button>
  );
};
