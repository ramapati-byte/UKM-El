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
  { cardBg: string; iconBg: string; iconText: string; glow: string; deco: string }
> = {
  primary: {
    cardBg: "bg-pastel-lavender/45",
    iconBg: "bg-surface/80",
    iconText: "text-ink-lavender",
    glow: "hover:border-brand/50",
    deco: "bg-brand/10",
  },
  gemini: {
    cardBg: "bg-pastel-lavender/45",
    iconBg: "bg-surface/80",
    iconText: "text-ink-lavender",
    glow: "hover:border-brand/50",
    deco: "bg-brand/10",
  },
  sunrise: {
    cardBg: "bg-pastel-butter/55",
    iconBg: "bg-surface/80",
    iconText: "text-ink-butter",
    glow: "hover:border-warn/50",
    deco: "bg-warn/10",
  },
  success: {
    cardBg: "bg-pastel-mint/55",
    iconBg: "bg-surface/80",
    iconText: "text-ink-mint",
    glow: "hover:border-ok/50",
    deco: "bg-ok/10",
  },
  info: {
    cardBg: "bg-pastel-lavender/45",
    iconBg: "bg-surface/80",
    iconText: "text-ink-lavender",
    glow: "hover:border-brand/50",
    deco: "bg-brand/10",
  },
  warning: {
    cardBg: "bg-pastel-peach/55",
    iconBg: "bg-surface/80",
    iconText: "text-ink-peach",
    glow: "hover:border-warn/50",
    deco: "bg-warn/10",
  },
  danger: {
    cardBg: "bg-pastel-coral/55",
    iconBg: "bg-surface/80",
    iconText: "text-ink-coral",
    glow: "hover:border-bad/50",
    deco: "bg-bad/10",
  },
  secondary: {
    cardBg: "bg-surface",
    iconBg: "bg-surface-muted",
    iconText: "text-ink-2",
    glow: "hover:border-line-strong",
    deco: "bg-line/30",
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
      className={`group relative overflow-hidden ${accent.cardBg} border border-line rounded-2xl p-5 card-hover-antigravity flex flex-col justify-between ${
        accent.glow
      } ${onClick ? "cursor-pointer" : ""} ${className}`}
    >
      <span
        className={`pointer-events-none absolute -right-4 -top-4 w-16 h-16 rounded-full ${accent.deco}`}
        aria-hidden="true"
      />
      <div className="relative flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-ink-2 truncate">
            {title}
          </p>
          <p className="text-3xl font-extrabold text-ink mt-1.5 tracking-tight leading-tight tabular-nums truncate">
            {value}
          </p>
        </div>

        <div
          className={`w-11 h-11 rounded-xl border border-line/60 flex items-center justify-center shrink-0 text-xl ${accent.iconBg} ${accent.iconText}`}
        >
          <i className={`bi ${icon}`} aria-hidden="true" />
        </div>
      </div>

      {(subtitle || trend) && (
        <div className="relative flex items-center gap-2 mt-3.5 text-xs">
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
