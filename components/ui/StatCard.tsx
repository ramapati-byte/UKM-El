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
    iconBg: "bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400",
    glow: "hover:border-indigo-200 dark:hover:border-indigo-800",
  },
  gemini: {
    iconBg: "bg-violet-50 dark:bg-violet-950/70 text-violet-600 dark:text-violet-400",
    glow: "hover:border-violet-200 dark:hover:border-violet-800",
  },
  sunrise: {
    iconBg: "bg-amber-50 dark:bg-amber-950/70 text-amber-500 dark:text-amber-400",
    glow: "hover:border-amber-200 dark:hover:border-amber-800",
  },
  success: {
    iconBg: "bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400",
    glow: "hover:border-emerald-200 dark:hover:border-emerald-800",
  },
  info: {
    iconBg: "bg-sky-50 dark:bg-sky-950/70 text-sky-600 dark:text-sky-400",
    glow: "hover:border-sky-200 dark:hover:border-sky-800",
  },
  warning: {
    iconBg: "bg-amber-50 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400",
    glow: "hover:border-amber-200 dark:hover:border-amber-800",
  },
  danger: {
    iconBg: "bg-rose-50 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400",
    glow: "hover:border-rose-200 dark:hover:border-rose-800",
  },
  secondary: {
    iconBg: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300",
    glow: "hover:border-slate-300 dark:hover:border-slate-700",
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
        className={`bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs animate-pulse flex flex-col justify-between ${className}`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-3 flex-1">
            <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-24" />
            <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-lg w-24" />
          </div>
          <div className="w-12 h-12 rounded-2xl bg-slate-200 dark:bg-slate-800 shrink-0" />
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className={`group relative bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs card-hover-antigravity flex flex-col justify-between ${
        accent.glow
      } ${onClick ? "cursor-pointer" : ""} ${className}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
            {title}
          </p>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 mt-1.5 tracking-tight leading-tight tabular-nums truncate">
            {value}
          </p>
        </div>

        <div
          className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 text-xl transition-transform duration-200 group-hover:scale-110 group-hover:rotate-3 ${accent.iconBg}`}
        >
          <i className={`bi ${icon}`} aria-hidden="true" />
        </div>
      </div>

      {(subtitle || trend) && (
        <div className="flex items-center gap-2 mt-3.5 text-xs">
          {trend && (
            <span
              className={`font-semibold inline-flex items-center gap-1 px-2 py-0.5 rounded-full ${
                trend.isUp
                  ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400"
                  : "bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400"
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
            <span className="text-slate-400 dark:text-slate-500 truncate font-medium">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
