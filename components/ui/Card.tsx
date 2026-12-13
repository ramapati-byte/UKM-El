// components/ui/Card.tsx — Antigravity Precision Surface Card

import React from "react";

export type CardOutlineColor = "primary" | "sunrise" | "gemini" | "success" | "warning" | "danger" | "info";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  outline?: boolean;
  outlineColor?: CardOutlineColor;
  hoverable?: boolean;
}

const ACCENT_STRIP_MAP: Record<CardOutlineColor, string> = {
  primary: "before:bg-gradient-to-r before:from-blue-600 before:to-indigo-600",
  gemini: "before:bg-gradient-to-r before:from-blue-600 before:via-indigo-600 before:to-cyan-500",
  sunrise: "before:bg-gradient-to-r before:from-amber-400 before:via-orange-500 before:to-indigo-600",
  success: "before:bg-emerald-500",
  warning: "before:bg-amber-500",
  danger: "before:bg-rose-500",
  info: "before:bg-sky-500",
};

export function Card({
  children,
  outline = false,
  outlineColor = "gemini",
  hoverable = false,
  className = "",
  ...props
}: CardProps) {
  const accentClass = outline
    ? `relative before:absolute before:top-0 before:left-0 before:right-0 before:h-1 ${ACCENT_STRIP_MAP[outlineColor]}`
    : "";

  return (
    <div
      className={`bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm border border-slate-200/80 dark:border-white/[0.08] rounded-2xl shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden transition-all duration-200 ${
        hoverable ? "card-hover-antigravity cursor-pointer" : ""
      } ${accentClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  children,
  className = "",
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`px-6 py-4 border-b border-slate-100 dark:border-white/[0.06] flex items-center justify-between gap-4 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardTitle({
  children,
  icon,
  iconBg = "bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-100/80 dark:border-blue-800/40",
  className = "",
  ...props
}: React.HTMLAttributes<HTMLHeadingElement> & { icon?: string; iconBg?: string }) {
  return (
    <h3
      className={`text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2.5 m-0 leading-tight tracking-tight ${className}`}
      {...props}
    >
      {icon && (
        <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-sm ${iconBg}`}>
          <i className={`bi ${icon}`} aria-hidden="true" />
        </span>
      )}
      <span>{children}</span>
    </h3>
  );
}

export function CardTools({
  children,
  className = "",
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`flex items-center gap-2 shrink-0 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function CardBody({
  children,
  className = "",
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`p-6 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({
  children,
  className = "",
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`px-6 py-3.5 bg-slate-50/75 dark:bg-slate-950/50 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;
