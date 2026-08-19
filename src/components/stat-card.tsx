import type { ComponentType } from "react";

import { Card, CardContent } from "@/components/ui/card";

export const StatCard = ({
  title,
  value,
  icon: Icon,
  delay = 0,
}: {
  title: string;
  value: number;
  icon?: ComponentType<{ className?: string }>;
  delay?: number;
}) => (
  <Card
    className="stat-card border-none transition-transform duration-300 hover:-translate-y-0.5 hover:ring-foreground/14"
    style={{ animationDelay: `${delay}ms` }}
  >
    <CardContent className="pt-1">
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 truncate text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {title}
        </p>
        {Icon ? (
          <Icon className="size-4 shrink-0 text-primary/70" />
        ) : null}
      </div>
      <p className="mt-2 text-2xl font-semibold tracking-tight whitespace-nowrap tabular-nums">
        {value}
      </p>
    </CardContent>
  </Card>
);
