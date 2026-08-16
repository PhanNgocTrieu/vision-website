import { cn } from "@/lib/utils";

export const BrandMark = ({ className }: { className?: string }) => (
  <span
    aria-hidden
    className={cn(
      "relative inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground",
      className,
    )}
  >
    <span className="absolute h-3.5 w-px rounded-full bg-current" />
    <span className="absolute h-px w-3.5 rounded-full bg-current" />
    <span className="absolute inset-0 rounded-full ring-1 ring-gold/50 ring-offset-1 ring-offset-background" />
  </span>
);
