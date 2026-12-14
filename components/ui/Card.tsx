// components/ui/Card.tsx — Antigravity Precision Surface Card

import React from "react";

export type CardOutlineColor = "primary" | "sunrise" | "gemini" | "success" | "warning" | "danger" | "info";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  outline?: boolean;
  outlineColor?: CardOutlineColor;
  hoverable?: boolean;
}

const ACCENT_STRIP_MAP: Record<CardOutlineColor, string> = {
  primary: "before:bg-[#2563EB]",
  gemini: "before:bg-[#4F46E5]",
  sunrise: "before:bg-[#D97706]",
  success: "before:bg-[#059669]",
  warning: "before:bg-[#D97706]",
  danger: "before:bg-[#DC2626]",
  info: "before:bg-[#2563EB]",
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
      className={`bg-white dark:bg-slate-900 border border-[#CBD5E1] dark:border-slate-800 rounded-2xl shadow-[0_1px_3px_rgba(15,23,42,0.06),0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden transition-all duration-200 ${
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
      className={`px-6 py-4 bg-slate-50/70 dark:bg-slate-900/60 border-b border-[#CBD5E1]/80 dark:border-slate-800 flex items-center justify-between gap-4 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardTitle({
  children,
  icon,
  iconBg = "bg-indigo-50 dark:bg-indigo-950/60 text-[#4F46E5] dark:text-indigo-400 border border-indigo-200/80 dark:border-indigo-800/40",
  className = "",
  ...props
}: React.HTMLAttributes<HTMLHeadingElement> & { icon?: string; iconBg?: string }) {
  return (
    <h3
      className={`text-base font-bold text-[#0F172A] dark:text-slate-100 flex items-center gap-2.5 m-0 leading-tight tracking-tight ${className}`}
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
      className={`px-6 py-3.5 bg-[#F1F5F9]/80 dark:bg-slate-950/50 border-t border-[#CBD5E1]/80 dark:border-white/[0.06] flex items-center justify-between text-xs text-[#64748B] dark:text-slate-400 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;
