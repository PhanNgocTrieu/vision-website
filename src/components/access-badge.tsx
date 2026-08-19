import { Badge } from "@/components/ui/badge";
import type { AccessTier } from "@/server/access-policy";
import { cn } from "@/lib/utils";

export const AccessBadge = ({
  tier,
  label,
}: {
  tier: AccessTier;
  label: string;
}) => (
  <Badge
    variant="secondary"
    className={cn(
      "font-medium tracking-wide uppercase",
      tier === "manage" && "bg-primary/12 text-primary",
      tier === "edit" && "bg-gold/20 text-foreground",
      tier === "view" && "text-muted-foreground",
    )}
  >
    {label}
  </Badge>
);
