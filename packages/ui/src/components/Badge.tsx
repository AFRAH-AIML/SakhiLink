"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "bg-maroon/10 text-maroon border border-maroon/20",
        terracotta: "bg-terracotta/10 text-terracotta border border-terracotta/20",
        gold: "bg-gold/20 text-gold-dark border border-gold/30",
        green: "bg-leaf-green/10 text-leaf-green border border-leaf-green/20",
        cream: "bg-cream border border-beige text-charcoal",
        destructive: "bg-red-100 text-red-700 border border-red-200",
        outline: "border border-current bg-transparent",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
