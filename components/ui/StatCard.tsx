// components/ui/StatCard.tsx — Antigravity Metric Card with Tabular Numerals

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
  onClick?: () => void;
  className?: string;
}

const VARIANT_ACCENT: Record<
  ExtendedBadgeVariant,
  { iconBg: string; text: string; glow: string }
> = {
  primary: {
    iconBg: "bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-800/60",
    text: "text-blue-600 dark:text-blue-400",
    glow: "group-hover:border-blue-300 dark:group-hover:border-blue-600/60",
  },
  gemini: {
    iconBg: "bg-gradient-to-tr from-blue-500/15 via-indigo-500/20 to-violet-500/20 text-indigo-600 dark:text-indigo-400 border border-indigo-200/80 dark:border-indigo-800/60",
    text: "text-indigo-600 dark:text-indigo-400",
    glow: "group-hover:border-indigo-300 dark:group-hover:border-indigo-600/60",
  },
  sunrise: {
    iconBg: "bg-gradient-to-tr from-amber-500/15 via-orange-500/20 to-rose-500/20 text-orange-600 dark:text-orange-400 border border-orange-200/80 dark:border-orange-800/60",
    text: "text-orange-600 dark:text-orange-400",
    glow: "group-hover:border-orange-300 dark:group-hover:border-orange-600/60",
  },
  success: {
    iconBg: "bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800/60",
    text: "text-emerald-600 dark:text-emerald-400",
    glow: "group-hover:border-emerald-300 dark:group-hover:border-emerald-600/60",
  },
  info: {
    iconBg: "bg-cyan-50 dark:bg-cyan-950/70 text-cyan-600 dark:text-cyan-400 border border-cyan-100 dark:border-cyan-800/60",
    text: "text-cyan-600 dark:text-cyan-400",
    glow: "group-hover:border-cyan-300 dark:group-hover:border-cyan-600/60",
  },
  warning: {
    iconBg: "bg-amber-50 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-800/60",
    text: "text-amber-600 dark:text-amber-400",
    glow: "group-hover:border-amber-300 dark:group-hover:border-amber-600/60",
  },
  danger: {
    iconBg: "bg-rose-50 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-800/60",
    text: "text-rose-600 dark:text-rose-400",
    glow: "group-hover:border-rose-300 dark:group-hover:border-rose-600/60",
  },
  secondary: {
    iconBg: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700",
    text: "text-slate-600 dark:text-slate-400",
    glow: "group-hover:border-slate-300 dark:group-hover:border-slate-600/60",
  },
};

export default function StatCard({
  title,
  value,
  icon,
  variant = "primary",
  subtitle,
  trend,
  onClick,
  className = "",
}: StatCardProps) {
  const accent = VARIANT_ACCENT[variant] || VARIANT_ACCENT.primary;

  return (
    <div
      onClick={onClick}
      className={`group relative bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm border border-slate-200/80 dark:border-white/[0.08] rounded-2xl p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] card-hover-antigravity flex flex-col justify-between ${
        accent.glow
      } ${onClick ? "cursor-pointer" : ""} ${className}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 truncate">
            {title}
          </p>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 mt-2 tracking-tight leading-none tabular-nums">
            {value}
          </p>
        </div>

        <div
          className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 text-xl transition-transform duration-200 group-hover:scale-105 ${accent.iconBg}`}
        >
          <i className={`bi ${icon}`} aria-hidden="true" />
        </div>
      </div>

      {(subtitle || trend) && (
        <div className="flex items-center gap-2 mt-4 pt-3.5 border-t border-slate-100 dark:border-white/[0.06] text-xs">
          {trend && (
            <span
              className={`font-semibold inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full ${
                trend.isUp
                  ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400"
                  : "bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400"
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
            <span className="text-slate-500 dark:text-slate-400 truncate font-medium">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
