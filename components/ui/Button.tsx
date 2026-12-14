// components/ui/Button.tsx — Antigravity Precision Action Button

import React from "react";

export type ButtonVariant =
  | "primary"
  | "gemini"
  | "secondary"
  | "sunrise"
  | "success"
  | "danger"
  | "warning"
  | "info"
  | "outline"
  | "ghost";

export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: string;
  iconPosition?: "left" | "right";
}

const VARIANT_MAP: Record<ButtonVariant, string> = {
  primary:
    "bg-[#4F46E5] hover:bg-[#4338CA] active:bg-[#3730A3] text-white shadow-sm shadow-indigo-600/20 focus:ring-[#4F46E5]/30",
  gemini:
    "bg-[#4F46E5] hover:bg-[#4338CA] active:bg-[#3730A3] text-white shadow-sm shadow-indigo-600/20 focus:ring-[#4F46E5]/30 font-bold",
  sunrise:
    "bg-[#D97706] hover:bg-[#B45309] active:bg-[#92400E] text-white shadow-sm shadow-amber-600/20 focus:ring-[#D97706]/30 font-bold",
  secondary:
    "bg-[#E2E8F0] hover:bg-[#CBD5E1] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#0F172A] dark:text-slate-100 border border-[#94A3B8] dark:border-slate-600 shadow-2xs focus:ring-[#64748B]/40",
  success:
    "bg-[#059669] hover:bg-[#047857] text-white shadow-xs shadow-emerald-600/20 focus:ring-[#059669]/30",
  danger:
    "bg-[#DC2626] hover:bg-[#B91C1C] text-white shadow-xs shadow-red-600/20 focus:ring-[#DC2626]/30",
  warning:
    "bg-[#D97706] hover:bg-[#B45309] text-white font-bold shadow-xs shadow-amber-500/20 focus:ring-[#D97706]/30",
  info: "bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-xs shadow-blue-600/20 focus:ring-[#2563EB]/30",
  outline:
    "border border-[#94A3B8] dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-[#F1F5F9] dark:hover:bg-slate-800 text-[#0F172A] dark:text-slate-200 focus:ring-[#4F46E5]/20 shadow-2xs hover:border-[#64748B] dark:hover:border-slate-600",
  ghost:
    "hover:bg-[#E2E8F0] dark:hover:bg-slate-800/70 text-[#334155] dark:text-slate-300 focus:ring-slate-400/20",
};

const SIZE_MAP: Record<ButtonSize, string> = {
  sm: "text-xs px-3 py-1.5 gap-1.5 rounded-xl",
  md: "text-sm px-4 py-2.5 gap-2 rounded-xl",
  lg: "text-base px-6 py-3 gap-2.5 rounded-2xl",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  icon,
  iconPosition = "left",
  disabled,
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center font-semibold transition-all duration-150 focus:outline-none focus:ring-2 disabled:opacity-60 disabled:cursor-not-allowed select-none active:scale-[0.98] cursor-pointer ${VARIANT_MAP[variant]} ${SIZE_MAP[size]} ${className}`}
      {...props}
    >
      {loading && (
        <i
          className="bi bi-arrow-repeat animate-spin text-base"
          aria-hidden="true"
        />
      )}
      {!loading && icon && iconPosition === "left" && (
        <i className={`bi ${icon} text-base`} aria-hidden="true" />
      )}
      {children && <span>{children}</span>}
      {!loading && icon && iconPosition === "right" && (
        <i className={`bi ${icon} text-base`} aria-hidden="true" />
      )}
    </button>
  );
}
