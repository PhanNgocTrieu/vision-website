import { cn } from "@/lib/utils";

export const BrandMark = ({ className }: { className?: string }) => (
  <span
    aria-hidden
    className={cn(
      "inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-[12px] font-bold tracking-tight text-primary-foreground shadow-sm",
      className,
    )}
  >
    V
  </span>
);
