import type { ReactNode } from "react";

import { BrandMark } from "@/components/brand-mark";
import { LocaleSwitcher } from "@/components/locale-switcher";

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
    <div className="mb-8 flex w-full max-w-md items-center justify-between">
      <div className="flex items-center gap-2.5">
        <BrandMark />
        <h1 className="text-lg font-semibold tracking-tight">{title}</h1>
      </div>
      <LocaleSwitcher />
    </div>
    {children}
    <p className="mt-6 max-w-md text-center text-sm leading-relaxed text-muted-foreground">
      {note}
    </p>
  </div>
);
