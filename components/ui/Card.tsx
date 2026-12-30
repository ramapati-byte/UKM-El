// components/ui/Card.tsx — Clean Playful Surface Card

import React from "react";

export type CardOutlineColor = "primary" | "sunrise" | "gemini" | "success" | "warning" | "danger" | "info";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  outline?: boolean;
  outlineColor?: CardOutlineColor;
  hoverable?: boolean;
}

const ACCENT_STRIP_MAP: Record<CardOutlineColor, string> = {
  primary: "before:bg-brand",
  gemini: "before:bg-brand",
  sunrise: "before:bg-warn",
  success: "before:bg-ok",
  warning: "before:bg-warn",
  danger: "before:bg-bad",
  info: "before:bg-brand",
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
      className={`bg-surface border border-line rounded-2xl overflow-hidden transition-all duration-200 ${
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
      className={`px-6 py-4 bg-surface border-b border-line flex items-center justify-between gap-4 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardTitle({
  children,
  icon,
  iconBg = "bg-brand-soft text-brand-deep",
  className = "",
  ...props
}: React.HTMLAttributes<HTMLHeadingElement> & { icon?: string; iconBg?: string }) {
  return (
    <h3
      className={`text-base font-bold text-ink flex items-center gap-2.5 m-0 leading-tight tracking-tight ${className}`}
      {...props}
    >
      {icon && (
        <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-sm ${iconBg}`}>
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
      className={`px-6 py-3.5 bg-surface-muted border-t border-line flex items-center justify-between text-xs text-ink-2 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;
