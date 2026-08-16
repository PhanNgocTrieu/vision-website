import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";

export const PermissionEmpty = async () => {
  const t = await getTranslations();

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
      <p className="text-lg font-medium">{t("dashboard.noAccess")}</p>
      <Button asChild variant="outline">
        <Link href="/dashboard">{t("empty.back")}</Link>
      </Button>
    </div>
  );
};
