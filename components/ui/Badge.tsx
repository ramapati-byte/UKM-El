// components/ui/Badge.tsx — Crisp Status Pill Badge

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
  primary: "bg-brand-soft text-brand-deep border-brand/25",
  gemini: "bg-brand-soft text-brand-deep border-brand/30 font-bold",
  sunrise: "bg-warn/15 text-warn border-warn/30 font-bold",
  success: "bg-ok/15 text-ok border-ok/30",
  info: "bg-brand-soft text-brand-deep border-brand/25",
  warning: "bg-warn/15 text-warn border-warn/30",
  danger: "bg-bad/15 text-bad border-bad/30",
  secondary: "bg-surface-muted text-ink-2 border-line",
};

const DOT_MAP: Record<ExtendedBadgeVariant, string> = {
  primary: "bg-brand",
  gemini: "bg-brand",
  sunrise: "bg-warn",
  success: "bg-ok",
  info: "bg-brand",
  warning: "bg-warn",
  danger: "bg-bad",
  secondary: "bg-ink-muted",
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
  const radiusClass = pill ? "rounded-full" : "rounded-md";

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
