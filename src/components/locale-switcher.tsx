"use client";

import { useLocale } from "next-intl";

import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

const labels: Record<string, string> = {
  vi: "Tiếng Việt",
  en: "English",
  ko: "한국어",
};

export const LocaleSwitcher = () => {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="sr-only">Language</span>
      <select
        className="h-11 min-w-28 rounded-md border border-input bg-background px-2"
        value={locale}
        onChange={(event) => {
          router.replace(pathname, { locale: event.target.value });
        }}
      >
        {routing.locales.map((code) => (
          <option key={code} value={code}>
            {labels[code]}
          </option>
        ))}
      </select>
    </label>
  );
};
