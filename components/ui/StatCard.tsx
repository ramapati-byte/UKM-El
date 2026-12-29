// components/ui/StatCard.tsx — Fun & Crisp Metric Card

import React from "react";
import type { ExtendedBadgeVariant } from "./Badge";

export interface StatCardProps {
  title: string;
  value: string | number;
  icon: string;
  variant?: ExtendedBadgeVariant;
  subtitle?: string;
  trend?: {
    value: string;
    isUp?: boolean;
  };
  loading?: boolean;
  onClick?: () => void;
  className?: string;
}

const VARIANT_ACCENT: Record<
  ExtendedBadgeVariant,
  { iconBg: string; glow: string }
> = {
  primary: {
    iconBg: "bg-brand-soft text-brand-deep",
    glow: "hover:border-brand",
  },
  gemini: {
    iconBg: "bg-brand-soft text-brand-deep",
    glow: "hover:border-brand",
  },
  sunrise: {
    iconBg: "bg-warn/15 text-warn",
    glow: "hover:border-warn",
  },
  success: {
    iconBg: "bg-ok/15 text-ok",
    glow: "hover:border-ok",
  },
  info: {
    iconBg: "bg-brand-soft text-brand-deep",
    glow: "hover:border-brand",
  },
  warning: {
    iconBg: "bg-warn/15 text-warn",
    glow: "hover:border-warn",
  },
  danger: {
    iconBg: "bg-bad/15 text-bad",
    glow: "hover:border-bad",
  },
  secondary: {
    iconBg: "bg-surface-muted text-ink-2",
    glow: "hover:border-line-strong",
  },
};

export default function StatCard({
  title,
  value,
  icon,
  variant = "primary",
  subtitle,
  trend,
  loading = false,
  onClick,
  className = "",
}: StatCardProps) {
  const accent = VARIANT_ACCENT[variant] || VARIANT_ACCENT.primary;

  if (loading) {
    return (
      <div
        className={`bg-surface border border-line rounded-xl p-5 animate-pulse flex flex-col justify-between ${className}`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-3 flex-1">
            <div className="h-3 bg-surface-muted rounded w-24" />
            <div className="h-8 bg-surface-muted rounded-lg w-24" />
          </div>
          <div className="w-12 h-12 rounded-lg bg-surface-muted shrink-0" />
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className={`group relative bg-surface border border-line rounded-xl p-5 card-hover-antigravity flex flex-col justify-between ${
        accent.glow
      } ${onClick ? "cursor-pointer" : ""} ${className}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-ink-2 truncate">
            {title}
          </p>
          <p className="text-3xl font-extrabold text-ink mt-1.5 tracking-tight leading-tight tabular-nums truncate">
            {value}
          </p>
        </div>

        <div
          className={`w-11 h-11 rounded-lg flex items-center justify-center shrink-0 text-xl ${accent.iconBg}`}
        >
          <i className={`bi ${icon}`} aria-hidden="true" />
        </div>
      </div>

      {(subtitle || trend) && (
        <div className="flex items-center gap-2 mt-3.5 text-xs">
          {trend && (
            <span
              className={`font-semibold inline-flex items-center gap-1 px-2 py-0.5 rounded-md ${
                trend.isUp
                  ? "bg-ok/15 text-ok"
                  : "bg-bad/15 text-bad"
              }`}
            >
              <i
                className={`bi ${trend.isUp ? "bi-arrow-up-short" : "bi-arrow-down-short"} text-sm`}
                aria-hidden="true"
              />
              {trend.value}
            </span>
          )}
          {subtitle && (
            <span className="text-ink-muted truncate font-medium">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
