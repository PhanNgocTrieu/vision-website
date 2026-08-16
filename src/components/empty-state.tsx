import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";

export const EmptyState = ({
  message,
  actionHref,
  actionLabel,
}: {
  message: string;
  actionHref?: string;
  actionLabel?: string;
}) => (
  <div className="flex flex-col items-start gap-4 rounded-xl bg-card px-6 py-10 ring-1 ring-foreground/8">
    <p className="max-w-md text-sm leading-relaxed text-muted-foreground">{message}</p>
    {actionHref && actionLabel ? (
      <Button asChild>
        <Link href={actionHref}>{actionLabel}</Link>
      </Button>
    ) : null}
  </div>
);
