// components/ui/Button.tsx — Friendly Modern Action Button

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
    "bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white shadow-xs shadow-indigo-600/20 focus:ring-indigo-500/30",
  gemini:
    "bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-sm shadow-indigo-600/25 focus:ring-indigo-500/30 font-bold",
  sunrise:
    "bg-[#ffce31] hover:bg-[#f2c124] text-[#163a4c] shadow-sm shadow-[#ffce31]/30 focus:ring-amber-400/40 font-bold",
  secondary:
    "bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 focus:ring-slate-400/30",
  success:
    "bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs shadow-emerald-600/20 focus:ring-emerald-500/30",
  danger:
    "bg-rose-600 hover:bg-rose-700 text-white shadow-xs shadow-rose-600/20 focus:ring-rose-500/30",
  warning:
    "bg-amber-500 hover:bg-amber-600 text-white font-bold shadow-xs shadow-amber-500/20 focus:ring-amber-400/30",
  info: "bg-sky-600 hover:bg-sky-700 text-white shadow-xs shadow-sky-600/20 focus:ring-sky-500/30",
  outline:
    "border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 focus:ring-indigo-500/20 hover:border-indigo-300 dark:hover:border-slate-600",
  ghost:
    "hover:bg-slate-100 dark:hover:bg-slate-800/70 text-slate-600 dark:text-slate-300 focus:ring-slate-400/20",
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
