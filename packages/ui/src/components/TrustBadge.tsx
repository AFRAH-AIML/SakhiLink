"use client";

import * as React from "react";
import { cn } from "../lib/utils";

interface TrustBadgeProps {
  type: "handmade" | "women-led" | "fair-wage" | "verified" | "cluster";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const BADGE_CONFIG = {
  handmade: {
    label: "Handmade",
    icon: "🤲",
    bg: "bg-terracotta/10",
    border: "border-terracotta/30",
    text: "text-terracotta",
  },
  "women-led": {
    label: "Women-Led Production",
    icon: "👩",
    bg: "bg-maroon/10",
    border: "border-maroon/20",
    text: "text-maroon",
  },
  "fair-wage": {
    label: "Fair Wage Verified",
    icon: "✓",
    bg: "bg-gold/15",
    border: "border-gold/30",
    text: "text-gold-dark",
  },
  verified: {
    label: "Authenticity Verified",
    icon: "🏅",
    bg: "bg-leaf-green/10",
    border: "border-leaf-green/20",
    text: "text-leaf-green",
  },
  cluster: {
    label: "Cluster Certified",
    icon: "🏘",
    bg: "bg-sky/10",
    border: "border-sky/20",
    text: "text-sky",
  },
};

const SIZE_CLASSES = {
  sm: "text-xs px-2 py-0.5 gap-1",
  md: "text-xs px-3 py-1 gap-1.5",
  lg: "text-sm px-4 py-1.5 gap-2",
};

export function TrustBadge({ type, size = "md", className }: TrustBadgeProps) {
  const config = BADGE_CONFIG[type];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border font-medium",
        config.bg,
        config.border,
        config.text,
        SIZE_CLASSES[size],
        className
      )}
    >
      <span aria-hidden="true">{config.icon}</span>
      {config.label}
    </span>
  );
}
