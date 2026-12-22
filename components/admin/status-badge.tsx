"use client";

import React from "react";
import { cn } from "@/lib/utils";

type BadgeVariant =
  | "success"
  | "warning"
  | "danger"
  | "neutral"
  | "info"
  | "primary";

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  success:
    "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  warning:
    "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  danger:
    "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
  info: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
  primary:
    "bg-primary/10 text-primary border-primary/20",
  neutral:
    "bg-muted text-muted-foreground border-border",
};

export function StatusBadge({
  label,
  variant = "neutral",
  className,
}: {
  label: string;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize",
        VARIANT_CLASSES[variant],
        className
      )}
    >
      {label}
    </span>
  );
}
