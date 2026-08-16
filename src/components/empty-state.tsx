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
  <div className="flex flex-col items-start gap-4 rounded-lg border border-dashed p-8">
    <p className="text-muted-foreground">{message}</p>
    {actionHref && actionLabel ? (
      <Button asChild>
        <Link href={actionHref}>{actionLabel}</Link>
      </Button>
    ) : null}
  </div>
);
