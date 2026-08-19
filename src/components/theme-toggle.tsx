"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { oppositeTheme, themeFromClassName } from "@/lib/theme";

export const ThemeToggle = () => {
  const t = useTranslations();
  const { setTheme } = useTheme();

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="size-9"
      aria-label={t("theme.toggle")}
      title={t("theme.toggle")}
      onClick={() =>
        setTheme(oppositeTheme(themeFromClassName(document.documentElement.className)))
      }
    >
      <Sun className="hidden size-4 dark:block" />
      <Moon className="size-4 dark:hidden" />
    </Button>
  );
};
