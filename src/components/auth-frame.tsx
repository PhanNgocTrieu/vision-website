import type { ReactNode } from "react";

import { BrandMark } from "@/components/brand-mark";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { ThemeToggle } from "@/components/theme-toggle";

export const AuthFrame = ({
  title,
  note,
  children,
}: {
  title: string;
  note: string;
  children: ReactNode;
}) => (
  <div className="relative flex min-h-full flex-col items-center justify-center px-4 py-12">
    <div className="mb-8 flex w-full max-w-md items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <BrandMark />
        <h1 className="truncate font-heading text-lg font-semibold tracking-tight">
          {title}
        </h1>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <ThemeToggle />
        <LocaleSwitcher />
      </div>
    </div>
    {children}
    <p className="mt-6 max-w-md text-center text-sm leading-relaxed text-pretty text-muted-foreground">
      {note}
    </p>
  </div>
);
