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
    "bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-700 hover:from-blue-700 hover:via-indigo-700 hover:to-indigo-800 text-white shadow-sm shadow-blue-600/20 focus:ring-blue-500/30",
  gemini:
    "bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-700 hover:via-indigo-700 hover:to-violet-700 text-white shadow-md shadow-indigo-600/25 focus:ring-indigo-500/30 font-bold",
  sunrise:
    "bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 hover:from-amber-600 hover:via-orange-600 hover:to-rose-600 text-white shadow-md shadow-orange-500/25 focus:ring-orange-500/30 font-bold",
  secondary:
    "bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white shadow-xs focus:ring-slate-500/30",
  success:
    "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-xs shadow-emerald-600/20 focus:ring-emerald-500/30",
  danger:
    "bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 text-white shadow-xs shadow-rose-600/20 focus:ring-rose-500/30",
  warning:
    "bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-950 font-bold shadow-xs shadow-amber-500/20 focus:ring-amber-500/30",
  info: "bg-gradient-to-r from-sky-500 to-cyan-600 hover:from-sky-600 hover:to-cyan-700 text-white shadow-xs shadow-sky-500/20 focus:ring-sky-500/30",
  outline:
    "border border-slate-200 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/60 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 focus:ring-blue-500/20 shadow-2xs hover:border-slate-300 dark:hover:border-slate-600",
  ghost:
    "hover:bg-slate-100/80 dark:hover:bg-slate-800/70 text-slate-700 dark:text-slate-300 focus:ring-slate-400/20",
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
