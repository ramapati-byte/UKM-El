// components/ui/Badge.tsx — Antigravity Status Pill Badge

import React from "react";
import type { BadgeVariant } from "../../types/common";

export type ExtendedBadgeVariant = BadgeVariant | "sunrise" | "gemini";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: ExtendedBadgeVariant;
  pill?: boolean;
  size?: "sm" | "md";
  dot?: boolean;
  pulse?: boolean;
}

const VARIANT_MAP: Record<ExtendedBadgeVariant, string> = {
  primary:
    "bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border-blue-200/70 dark:border-blue-800/60",
  gemini:
    "bg-gradient-to-r from-blue-50 via-indigo-50 to-violet-50 text-indigo-700 border-indigo-200/80 dark:from-blue-950/60 dark:via-indigo-950/60 dark:to-violet-950/60 dark:text-indigo-300 dark:border-indigo-800/60 font-bold",
  sunrise:
    "bg-gradient-to-r from-amber-50 to-orange-50 text-orange-700 border-orange-200/80 dark:from-orange-950/40 dark:to-amber-950/40 dark:text-orange-300 dark:border-orange-800/60 font-bold",
  success:
    "bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border-emerald-200/70 dark:border-emerald-800/60",
  info: "bg-cyan-50 dark:bg-cyan-950/70 text-cyan-700 dark:text-cyan-300 border-cyan-200/70 dark:border-cyan-800/60",
  warning:
    "bg-amber-50 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border-amber-200/70 dark:border-amber-800/60",
  danger:
    "bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border-rose-200/70 dark:border-rose-800/60",
  secondary:
    "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700",
};

const DOT_MAP: Record<ExtendedBadgeVariant, string> = {
  primary: "bg-blue-600",
  gemini: "bg-indigo-600",
  sunrise: "bg-orange-500",
  success: "bg-emerald-600",
  info: "bg-cyan-600",
  warning: "bg-amber-500",
  danger: "bg-rose-600",
  secondary: "bg-slate-500",
};

export default function Badge({
  children,
  variant = "secondary",
  pill = true,
  size = "md",
  dot = false,
  pulse = false,
  className = "",
  ...props
}: BadgeProps) {
  const sizeClass = size === "sm" ? "text-[10px] px-2 py-0.5" : "text-xs px-2.5 py-1";
  const radiusClass = pill ? "rounded-full" : "rounded-lg";

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold border tracking-tight ${VARIANT_MAP[variant]} ${sizeClass} ${radiusClass} ${className}`}
      {...props}
    >
      {dot && (
        <span className="relative flex h-2 w-2 shrink-0">
          {pulse && (
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${DOT_MAP[variant]}`}
            />
          )}
          <span
            className={`relative inline-flex rounded-full h-2 w-2 ${DOT_MAP[variant]}`}
          />
        </span>
      )}
      <span>{children}</span>
    </span>
  );
}
