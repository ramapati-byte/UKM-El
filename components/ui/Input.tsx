// components/ui/Input.tsx — Modern Clean Input Field

import React, { forwardRef } from "react";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helper?: string;
  error?: string;
  icon?: string; // class Bootstrap Icons, e.g. "bi-search"
  fullWidth?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      helper,
      error,
      icon,
      fullWidth = true,
      className = "",
      id,
      required,
      disabled,
      ...props
    },
    ref
  ) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    return (
      <div className={`${fullWidth ? "w-full" : ""}`}>
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-bold uppercase tracking-wider text-[#334155] dark:text-slate-300 mb-1.5"
          >
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}

        <div className="relative">
          {icon && (
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#475569] dark:text-slate-400">
              <i className={`bi ${icon} text-base`} aria-hidden="true" />
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            required={required}
            className={`block w-full px-4 py-2.5 text-sm rounded-xl border bg-white dark:bg-slate-900 text-[#0F172A] dark:text-slate-100 placeholder-[#64748B] dark:placeholder-slate-500 transition-all focus:outline-none focus:ring-2 disabled:bg-slate-100 dark:disabled:bg-slate-800 disabled:text-slate-400 disabled:cursor-not-allowed shadow-2xs ${
              icon ? "pl-10" : ""
            } ${
              error
                ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20"
                : "border-[#64748B] dark:border-slate-700 focus:border-[#4F46E5] focus:ring-[#4F46E5]/20"
            } ${className}`}
            {...props}
          />
        </div>

        {error && (
          <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400 flex items-center gap-1.5">
            <i className="bi bi-exclamation-circle" aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}

        {!error && helper && (
          <p className="mt-1.5 text-xs text-[#475569] dark:text-slate-400">
            {helper}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
export default Input;
