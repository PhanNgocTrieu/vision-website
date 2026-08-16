import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations();

  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-4 p-8">
      <p className="text-lg font-medium">{t("errors.notFound")}</p>
      <Link href="/" className="text-primary underline">
        {t("nav.home")}
      </Link>
    </div>
  );
}
