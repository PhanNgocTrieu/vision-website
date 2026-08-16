import { getTranslations } from "next-intl/server";

import { BrandMark } from "@/components/brand-mark";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { Link } from "@/i18n/navigation";

export const PublicHeader = async () => {
  const t = await getTranslations();

  return (
    <header className="sticky top-0 z-20 border-b border-border/80 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4">
        <Link href="/" className="flex items-center gap-2.5">
          <BrandMark />
          <span className="font-semibold tracking-tight">{t("brand.name")}</span>
        </Link>
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/news"
            className="hidden h-11 items-center px-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
          >
            {t("nav.news")}
          </Link>
          <LocaleSwitcher />
          <Link
            href="/sign-in"
            className="inline-flex h-11 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {t("nav.signIn")}
          </Link>
        </div>
      </div>
    </header>
  );
};
