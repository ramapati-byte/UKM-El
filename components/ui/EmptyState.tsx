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
      className={`text-center py-12 px-6 bg-[#F8FAFC] dark:bg-slate-900/60 rounded-2xl border border-dashed border-[#CBD5E1] dark:border-slate-700 ${className}`}
    >
      <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 text-[#4F46E5] dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800/60 flex items-center justify-center mx-auto mb-4 text-2xl shadow-xs">
        <i className={`bi ${icon}`} aria-hidden="true" />
      </div>
      <h3 className="text-base font-bold text-[#0F172A] dark:text-slate-100 mb-1.5 tracking-tight">
        {title}
      </h3>
      {message && (
        <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 max-w-sm mx-auto mb-5 leading-relaxed">
          {message}
        </p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
