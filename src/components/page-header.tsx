import type { ReactNode } from "react";

import { Link } from "@/i18n/navigation";

export const PageHeader = ({
  title,
  description,
  actions,
  guideHref,
  guideLabel,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  guideHref?: string;
  guideLabel?: string;
}) => (
  <div className="page-enter flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
    <div className="min-w-0 flex-1 space-y-1">
      <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
        <h1 className="font-heading text-xl font-semibold tracking-tight text-balance md:text-3xl">
          {title}
        </h1>
        {guideHref && guideLabel ? (
          <Link
            href={guideHref}
            className="shrink-0 text-xs font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-primary"
          >
            {guideLabel}
          </Link>
        ) : null}
      </div>
      {description ? (
        <p className="max-w-2xl text-sm leading-relaxed text-pretty text-muted-foreground">
          {description}
        </p>
      ) : null}
    </div>
    {actions ? (
      <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
    ) : null}
  </div>
);
