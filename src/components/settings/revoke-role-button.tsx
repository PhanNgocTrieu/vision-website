"use client";

import { useTranslations } from "next-intl";
import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import { revokeUserRole } from "@/server/settings/actions";

export const RevokeRoleButton = ({ userRoleId }: { userRoleId: string }) => {
  const t = useTranslations();
  const [pending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      disabled={pending}
      onClick={() => startTransition(async () => revokeUserRole(userRoleId))}
    >
      {t("access.revoke")}
    </Button>
  );
};
