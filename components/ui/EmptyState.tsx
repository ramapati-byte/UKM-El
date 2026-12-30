// components/ui/EmptyState.tsx — Modern Clean Empty State

import React from "react";

export interface EmptyStateProps {
  icon?: string; // class Bootstrap Icons, default "bi-inbox"
  title: string;
  message?: string;
  action?: React.ReactNode;
  className?: string;
}

export default function EmptyState({
  icon = "bi-inbox",
  title,
  message,
  action,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={`text-center py-12 px-6 bg-pastel-lavender/30 rounded-2xl border border-dashed border-brand/25 ${className}`}
    >
      <div className="w-14 h-14 rounded-2xl bg-pastel-butter text-ink-lavender border border-warn/20 flex items-center justify-center mx-auto mb-4 text-2xl">
        <i className={`bi ${icon}`} aria-hidden="true" />
      </div>
      <h3 className="text-base font-bold text-ink mb-1.5 tracking-tight">
        {title}
      </h3>
      {message && (
        <p className="text-xs sm:text-sm text-ink-2 max-w-sm mx-auto mb-5 leading-relaxed">
          {message}
        </p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
