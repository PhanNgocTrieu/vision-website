"use client";

import { useLocale } from "next-intl";

import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

const labels: Record<string, string> = {
  vi: "VI",
  en: "EN",
  ko: "KO",
};

export const LocaleSwitcher = () => {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  return (
    <div className="flex h-9 items-center rounded-full bg-secondary p-0.5">
      {routing.locales.map((code) => (
        <button
          key={code}
          type="button"
          aria-pressed={locale === code}
          className={
            locale === code
              ? "h-8 rounded-full bg-card px-2 text-xs font-semibold text-foreground"
              : "h-8 rounded-full px-2 text-xs font-medium text-muted-foreground hover:text-foreground"
          }
          onClick={() => router.replace(pathname, { locale: code })}
        >
          {labels[code]}
        </button>
      ))}
    </div>
  );
};
