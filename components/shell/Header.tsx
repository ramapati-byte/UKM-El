"use client";

import { useState } from "react";
import { getStoredTheme, toggleTheme, type ThemeMode } from "../../lib/theme";
import NotificationCenter from "../notification/NotificationCenter";

interface HeaderProps {
  title?: string;
  subtitle?: string;
  onOpenMobileMenu?: () => void;
}

export default function Header({ title, subtitle, onOpenMobileMenu }: HeaderProps) {
  const [theme, setTheme] = useState<ThemeMode>(() => getStoredTheme());

  const handleToggleTheme = () => {
    setTheme(toggleTheme());
  };

  return (
    <header className="h-18 px-4 sm:px-6 sticky top-0 z-30 glass-header border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between transition-colors duration-200">
      <div className="flex items-center gap-3 min-w-0">
        {onOpenMobileMenu && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Buka menu navigasi"
          >
            <i className="bi bi-list text-xl" aria-hidden="true" />
          </button>
        )}
        {title && (
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-slate-100 leading-tight truncate tracking-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5 font-medium">
                {subtitle}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <NotificationCenter />
        <button
          type="button"
          onClick={handleToggleTheme}
          className="p-2 rounded-xl text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all duration-200 focus:outline-none cursor-pointer"
          title={"Ganti tema (saat ini: " + theme + ")"}
          aria-label="Ganti mode gelap/terang"
        >
          {theme === "dark" ? (
            <i className="bi bi-moon-stars text-base text-indigo-400" aria-hidden="true" />
          ) : theme === "auto" ? (
            <i className="bi bi-circle-half text-base text-blue-500" aria-hidden="true" />
          ) : (
            <i className="bi bi-sun-fill text-base text-amber-500" aria-hidden="true" />
          )}
        </button>
      </div>
    </header>
  );
}
