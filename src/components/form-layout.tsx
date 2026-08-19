import type { ComponentProps, ReactNode } from "react";

import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export const FormCard = ({
  title,
  children,
  className,
  ...props
}: ComponentProps<"form"> & { title?: string }) => (
  <form
    className={cn(
      "grid w-full max-w-2xl gap-5 rounded-2xl bg-card/90 p-5 ring-1 ring-foreground/8 backdrop-blur-sm md:p-6",
      className,
    )}
    {...props}
  >
    {title ? (
      <h2 className="font-heading text-lg font-semibold tracking-tight text-balance">
        {title}
      </h2>
    ) : null}
    {children}
  </form>
);

export const FormRow = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => (
  <div className={cn("grid min-w-0 gap-4 sm:grid-cols-2", className)}>
    {children}
  </div>
);

export const FormField = ({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) => (
  <div className={cn("grid min-w-0 gap-1.5", className)}>
    <Label>{label}</Label>
    {children}
  </div>
);

export const FormActions = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-wrap items-center gap-2 pt-1">{children}</div>
);

export const FormCheck = ({
  children,
  className,
  ...props
}: ComponentProps<"input"> & { children: ReactNode }) => (
  <label className={cn("flex flex-row items-center gap-2.5 text-sm font-medium", className)}>
    <input type="checkbox" className="size-4 shrink-0 accent-primary" {...props} />
    <span className="text-pretty">{children}</span>
  </label>
);
