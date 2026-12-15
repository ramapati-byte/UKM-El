"use client";

import { useState } from "react";
import { getStoredTheme, toggleTheme, type ThemeMode } from "../../lib/theme";
import NotificationCenter from "../notification/NotificationCenter";

interface HeaderProps {
  title?: string;
  subtitle?: string;
}

export default function Header({ title, subtitle }: HeaderProps) {
  const [theme, setTheme] = useState<ThemeMode>(() => getStoredTheme());

  const handleToggleTheme = () => {
    setTheme(toggleTheme());
  };

  return (
    <header className="h-18 px-4 sm:px-6 sticky top-0 z-30 glass-header border-b border-[#64748B] dark:border-white/[0.08] shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex items-center justify-between transition-colors duration-200">
      <div className="min-w-0">
        {title && (
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-extrabold text-[#0F172A] dark:text-slate-100 leading-tight truncate tracking-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs text-[#475569] dark:text-slate-400 truncate mt-0.5 font-medium">
                {subtitle}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <NotificationCenter />
        <button
          type="button"
          onClick={handleToggleTheme}
          className="p-2 rounded-xl text-[#475569] dark:text-slate-300 hover:bg-[#E2E8F0] dark:hover:bg-slate-800 hover:text-[#4F46E5] dark:hover:text-indigo-400 transition-all duration-200 focus:outline-none border border-transparent hover:border-[#94A3B8] dark:hover:border-slate-700"
          title={"Ganti tema (saat ini: " + theme + ")"}
          aria-label="Ganti mode gelap/terang"
        >
          {theme === "dark" ? (
            <i className="bi bi-moon-stars text-base text-indigo-400" aria-hidden="true" />
          ) : theme === "auto" ? (
            <i className="bi bi-circle-half text-base text-[#2563EB]" aria-hidden="true" />
          ) : (
            <i className="bi bi-sun-fill text-base text-[#D97706]" aria-hidden="true" />
          )}
        </button>
      </div>
    </header>
  );
}
