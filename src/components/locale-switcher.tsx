"use client";

import { useLocale } from "next-intl";

import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/utils";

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
    <div className="flex h-9 items-center rounded-full bg-secondary/80 p-0.5 ring-1 ring-foreground/6">
      {routing.locales.map((code) => (
        <button
          key={code}
          type="button"
          aria-pressed={locale === code}
          className={cn(
            "h-8 rounded-full px-2.5 text-xs font-semibold tracking-wide whitespace-nowrap transition-all",
            locale === code
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
          onClick={() => router.replace(pathname, { locale: code })}
        >
          {labels[code]}
        </button>
      ))}
    </div>
  );
};
