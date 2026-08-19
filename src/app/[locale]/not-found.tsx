import { getTranslations } from "next-intl/server";

import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations();

  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-4 p-8 text-center">
      <p className="font-heading text-2xl font-semibold tracking-tight">
        {t("errors.notFound")}
      </p>
      <Button asChild variant="outline">
        <Link href="/">{t("nav.home")}</Link>
      </Button>
    </div>
  );
}
