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
    <header className="h-16 px-4 sm:px-6 sticky top-0 z-30 bg-header border-b border-line flex items-center justify-between transition-colors duration-200">
      <div className="flex items-center gap-3 min-w-0">
        {onOpenMobileMenu && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-lg text-ink-2 hover:bg-surface-muted hover:text-ink transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-brand"
            aria-label="Buka menu navigasi"
          >
            <i className="bi bi-list text-xl" aria-hidden="true" />
          </button>
        )}
        {title && (
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-extrabold text-ink leading-tight truncate tracking-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs text-ink-2 truncate mt-0.5 font-medium">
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
          className="p-2 rounded-lg text-ink-2 hover:bg-surface-muted hover:text-brand-deep transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-brand cursor-pointer"
          title={"Ganti tema (saat ini: " + theme + ")"}
          aria-label="Ganti mode gelap/terang"
        >
          {theme === "dark" ? (
            <i className="bi bi-moon-stars text-base text-brand" aria-hidden="true" />
          ) : theme === "auto" ? (
            <i className="bi bi-circle-half text-base text-brand-deep" aria-hidden="true" />
          ) : (
            <i className="bi bi-sun-fill text-base text-warn" aria-hidden="true" />
          )}
        </button>
      </div>
    </header>
  );
}
