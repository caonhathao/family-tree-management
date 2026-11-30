import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-border px-2 py-0.5 text-[0.75rem] font-medium leading-5 transition-colors",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground border-transparent",
        secondary:
          "bg-secondary-container text-on-secondary-container border-transparent",
        destructive:
          "bg-error-container text-on-error-container border-error/30",
        outline: "bg-transparent text-foreground",
        primary: "bg-primary/12 text-primary border-primary/28",
        tertiary: "bg-tertiary-container/20 text-tertiary border-tertiary/30",
        muted: "bg-muted text-muted-foreground border-transparent",
        danger: "bg-error-container text-on-error-container border-error/30",
        success: "bg-primary/12 text-primary border-primary/28",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return (
    <span
      data-slot={"badge"}
      data-variant={variant}
      className={cn(badgeVariants({ variant, className }))}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
