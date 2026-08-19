import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export const SurfaceList = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => (
  <div
    className={cn(
      "divide-y divide-border/70 overflow-hidden rounded-xl bg-card ring-1 ring-foreground/8",
      className,
    )}
  >
    {children}
  </div>
);

export const SurfaceRow = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => (
  <div
    className={cn(
      "flex min-w-0 items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-muted/45",
      className,
    )}
  >
    {children}
  </div>
);
