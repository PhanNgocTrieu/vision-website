import { getTranslations } from "next-intl/server";

import { BrandMark } from "@/components/brand-mark";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export const PublicHeader = async () => {
  const t = await getTranslations();

  return (
    <header className="sticky top-0 z-20 border-b border-border/70 bg-background/75 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl min-w-0 items-center justify-between gap-3 px-4">
        <Link href="/" className="flex min-w-0 items-center gap-2.5">
          <BrandMark />
          <span className="truncate font-heading font-semibold tracking-tight">
            {t("brand.name")}
          </span>
        </Link>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Link
            href="/news"
            className="hidden items-center px-2 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
          >
            {t("nav.news")}
          </Link>
          <Link
            href="/guide"
            className="hidden items-center px-2 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground md:inline-flex"
          >
            {t("nav.guide")}
          </Link>
          <ThemeToggle />
          <LocaleSwitcher />
          <Button asChild size="sm">
            <Link href="/sign-in">{t("nav.signIn")}</Link>
          </Button>
        </div>
      </div>
    </header>
  );
};
