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
    "bg-blue-50 dark:bg-blue-950/70 text-[#2563EB] dark:text-blue-300 border-blue-200 dark:border-blue-800/60",
  gemini:
    "bg-indigo-50 text-[#4F46E5] border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800/60 font-bold",
  sunrise:
    "bg-amber-50 text-[#D97706] border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60 font-bold",
  success:
    "bg-emerald-50 dark:bg-emerald-950/70 text-[#059669] dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60",
  info: "bg-blue-50 dark:bg-blue-950/70 text-[#2563EB] dark:text-blue-300 border-blue-200 dark:border-blue-800/60",
  warning:
    "bg-amber-50 dark:bg-amber-950/70 text-[#D97706] dark:text-amber-300 border-amber-200 dark:border-amber-800/60",
  danger:
    "bg-red-50 dark:bg-red-950/70 text-[#DC2626] dark:text-red-300 border-red-200 dark:border-red-800/60",
  secondary:
    "bg-slate-100 dark:bg-slate-800 text-[#475569] dark:text-slate-300 border-[#CBD5E1] dark:border-slate-700",
};

const DOT_MAP: Record<ExtendedBadgeVariant, string> = {
  primary: "bg-[#2563EB]",
  gemini: "bg-[#4F46E5]",
  sunrise: "bg-[#D97706]",
  success: "bg-[#059669]",
  info: "bg-[#2563EB]",
  warning: "bg-[#D97706]",
  danger: "bg-[#DC2626]",
  secondary: "bg-[#64748B]",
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
