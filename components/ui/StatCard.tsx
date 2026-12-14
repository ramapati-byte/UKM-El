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
  loading?: boolean;
  onClick?: () => void;
  className?: string;
}

const VARIANT_ACCENT: Record<
  ExtendedBadgeVariant,
  { iconBg: string; topBorder: string; text: string; glow: string }
> = {
  primary: {
    iconBg: "bg-blue-50 dark:bg-blue-950/70 text-[#2563EB] dark:text-blue-400 border border-blue-200 dark:border-blue-800/60",
    topBorder: "border-t-[3px] border-t-[#2563EB]",
    text: "text-[#2563EB] dark:text-blue-400",
    glow: "group-hover:border-blue-400 dark:group-hover:border-blue-500/60",
  },
  gemini: {
    iconBg: "bg-indigo-50 dark:bg-indigo-950/70 text-[#4F46E5] dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800/60",
    topBorder: "border-t-[3px] border-t-[#4F46E5]",
    text: "text-[#4F46E5] dark:text-indigo-400",
    glow: "group-hover:border-indigo-400 dark:group-hover:border-indigo-500/60",
  },
  sunrise: {
    iconBg: "bg-amber-50 dark:bg-amber-950/70 text-[#D97706] dark:text-amber-400 border border-amber-200 dark:border-amber-800/60",
    topBorder: "border-t-[3px] border-t-[#D97706]",
    text: "text-[#D97706] dark:text-amber-400",
    glow: "group-hover:border-amber-400 dark:group-hover:border-amber-500/60",
  },
  success: {
    iconBg: "bg-emerald-50 dark:bg-emerald-950/70 text-[#059669] dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60",
    topBorder: "border-t-[3px] border-t-[#059669]",
    text: "text-[#059669] dark:text-emerald-400",
    glow: "group-hover:border-emerald-400 dark:group-hover:border-emerald-500/60",
  },
  info: {
    iconBg: "bg-blue-50 dark:bg-blue-950/70 text-[#2563EB] dark:text-blue-400 border border-blue-200 dark:border-blue-800/60",
    topBorder: "border-t-[3px] border-t-[#2563EB]",
    text: "text-[#2563EB] dark:text-blue-400",
    glow: "group-hover:border-blue-400 dark:group-hover:border-blue-500/60",
  },
  warning: {
    iconBg: "bg-amber-50 dark:bg-amber-950/70 text-[#D97706] dark:text-amber-400 border border-amber-200 dark:border-amber-800/60",
    topBorder: "border-t-[3px] border-t-[#D97706]",
    text: "text-[#D97706] dark:text-amber-400",
    glow: "group-hover:border-amber-400 dark:group-hover:border-amber-500/60",
  },
  danger: {
    iconBg: "bg-red-50 dark:bg-red-950/70 text-[#DC2626] dark:text-red-400 border border-red-200 dark:border-red-800/60",
    topBorder: "border-t-[3px] border-t-[#DC2626]",
    text: "text-[#DC2626] dark:text-red-400",
    glow: "group-hover:border-red-400 dark:group-hover:border-red-500/60",
  },
  secondary: {
    iconBg: "bg-slate-100 dark:bg-slate-800 text-[#475569] dark:text-slate-300 border border-[#CBD5E1] dark:border-slate-700",
    topBorder: "border-t-[3px] border-t-[#64748B]",
    text: "text-[#475569] dark:text-slate-300",
    glow: "group-hover:border-slate-400 dark:group-hover:border-slate-500/60",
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
        className={`bg-white dark:bg-slate-900 border border-[#CBD5E1] dark:border-slate-800 ${accent.topBorder} rounded-2xl p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.06)] animate-pulse flex flex-col justify-between ${className}`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-3 flex-1">
            <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-24" />
            <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-lg w-28" />
          </div>
          <div className="w-12 h-12 rounded-xl bg-slate-200 dark:bg-slate-800 shrink-0" />
        </div>
        <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800">
          <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-32" />
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className={`group relative bg-white dark:bg-slate-900 border border-[#CBD5E1] dark:border-slate-800 ${accent.topBorder} rounded-2xl p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.06),0_1px_2px_rgba(15,23,42,0.04)] card-hover-antigravity flex flex-col justify-between ${
        accent.glow
      } ${onClick ? "cursor-pointer" : ""} ${className}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400 truncate">
            {title}
          </p>
          <p className="text-2xl sm:text-[28px] font-extrabold text-[#0F172A] dark:text-slate-100 mt-2 tracking-tight leading-tight tabular-nums truncate">
            {value}
          </p>
        </div>

        <div
          className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 text-xl transition-transform duration-200 group-hover:scale-105 ${accent.iconBg}`}
        >
          <i className={`bi ${icon}`} aria-hidden="true" />
        </div>
      </div>

      {(subtitle || trend) && (
        <div className="flex items-center gap-2 mt-4 pt-3.5 border-t border-slate-200/80 dark:border-white/[0.06] text-xs">
          {trend && (
            <span
              className={`font-semibold inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full ${
                trend.isUp
                  ? "bg-emerald-50 dark:bg-emerald-950/60 text-[#059669] dark:text-emerald-400"
                  : "bg-red-50 dark:bg-red-950/60 text-[#DC2626] dark:text-red-400"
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
            <span className="text-[#64748B] dark:text-slate-400 truncate font-medium">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
