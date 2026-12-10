// components/shell/PublicShell.tsx — Modern Clean Public Portal Shell with Sunrise Glow

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Footer from "./Footer";
import { getStoredTheme, toggleTheme, type ThemeMode } from "../../lib/theme";
import {
  getDashboardPathByRole,
  getStoredToken,
  getStoredUser,
  subscribeSessionChange,
  verifySession,
  type SessionUser,
} from "../../lib/session";

interface PublicShellProps {
  children: React.ReactNode;
  brandTitle?: string;
  brandLogo?: string;
  heroOverlay?: boolean;
}

export default function PublicShell({
  children,
  brandTitle = "Sistem Event Kampus",
  brandLogo = "/logo-bem.png",
  heroOverlay = false,
}: PublicShellProps) {
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [user, setUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    setTheme(getStoredTheme());

    const syncUser = () => {
      const token = getStoredToken();
      const stored = getStoredUser();
      setUser(token && stored ? stored : null);
    };

    syncUser();

    if (getStoredToken()) {
      verifySession().then((verified) => {
        setUser(verified);
      });
    }

    return subscribeSessionChange(syncUser);
  }, []);

  const handleToggleTheme = () => {
    const next = toggleTheme();
    setTheme(next);
  };

  const getDashboardHref = () => {
    if (!user) return "/login";
    return getDashboardPathByRole(user.role);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#faf6ef] dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200">
      {/* Public Navbar */}
      <header
        className={
          heroOverlay
            ? "absolute top-0 inset-x-0 z-40 bg-gradient-to-b from-[#0b172a]/80 via-[#0b172a]/40 to-transparent transition-colors"
            : "sticky top-0 z-40 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 transition-colors"
        }
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div
              className={`relative w-10 h-10 rounded-xl flex items-center justify-center p-1.5 shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                heroOverlay
                  ? "bg-white/15 backdrop-blur-md border border-white/25"
                  : "bg-gradient-to-tr from-amber-500/20 via-orange-500/20 to-indigo-600/25 border border-amber-200/80 dark:border-slate-700 shadow-xs"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={brandLogo}
                alt="Logo"
                className="w-full h-full object-contain drop-shadow-xs"
              />
            </div>
            <div className="flex flex-col">
              <span
                className={`font-extrabold text-base tracking-tight transition-colors ${
                  heroOverlay
                    ? "text-white group-hover:text-amber-300"
                    : "text-slate-900 dark:text-slate-100 group-hover:text-[#e06d2c]"
                }`}
              >
                {brandTitle}
              </span>
              <span
                className={`text-[10px] font-bold tracking-wider uppercase ${
                  heroOverlay ? "text-amber-300/90" : "text-slate-400 dark:text-slate-500"
                }`}
              >
                Badan Eksekutif Mahasiswa
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-1 sm:gap-3">
            <Link
              href="/"
              className={`hidden md:inline-flex text-xs sm:text-sm font-semibold px-3 py-2 transition-colors ${
                heroOverlay
                  ? "text-white border-b-2 border-[#e06d2c]"
                  : "text-slate-600 dark:text-slate-300 hover:text-[#e06d2c] rounded-xl"
              }`}
            >
              Home
            </Link>

            <Link
              href="/events"
              className={`text-xs sm:text-sm font-semibold px-3 py-2 rounded-xl transition-colors ${
                heroOverlay
                  ? "text-white/85 hover:text-white hover:bg-white/10"
                  : "text-slate-600 dark:text-slate-300 hover:text-[#e06d2c] hover:bg-amber-50/70 dark:hover:bg-slate-800/60"
              }`}
            >
              Katalog Event
            </Link>

            <Link
              href="/ukm"
              className={`hidden sm:inline-flex text-xs sm:text-sm font-semibold px-3 py-2 rounded-xl transition-colors ${
                heroOverlay
                  ? "text-white/85 hover:text-white hover:bg-white/10"
                  : "text-slate-600 dark:text-slate-300 hover:text-[#e06d2c] hover:bg-amber-50/70 dark:hover:bg-slate-800/60"
              }`}
            >
              Direktori UKM
            </Link>

            <Link
              href="/berita"
              className={`hidden sm:inline-flex text-xs sm:text-sm font-semibold px-3 py-2 rounded-xl transition-colors ${
                heroOverlay
                  ? "text-white/85 hover:text-white hover:bg-white/10"
                  : "text-slate-600 dark:text-slate-300 hover:text-[#e06d2c] hover:bg-amber-50/70 dark:hover:bg-slate-800/60"
              }`}
            >
              Berita
            </Link>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={handleToggleTheme}
              className={`p-2 rounded-xl transition-all duration-200 hover:rotate-12 focus:outline-none ${
                heroOverlay
                  ? "text-white/85 hover:bg-white/10 hover:text-amber-300"
                  : "text-slate-600 dark:text-slate-300 hover:bg-amber-50 dark:hover:bg-slate-800 hover:text-amber-600"
              }`}
              title={`Ganti tema (${theme})`}
              aria-label="Ganti tema"
            >
              {theme === "dark" ? (
                <i className="bi bi-moon-stars text-base text-amber-400" aria-hidden="true" />
              ) : theme === "auto" ? (
                <i className="bi bi-circle-half text-base text-indigo-400" aria-hidden="true" />
              ) : (
                <i className="bi bi-sun-fill text-base text-amber-400" aria-hidden="true" />
              )}
            </button>

            {/* Auth CTA */}
            {user ? (
              <Link
                href={getDashboardHref()}
                className="inline-flex items-center gap-2 text-xs font-bold px-4 py-2.5 rounded-full bg-[#e06d2c] hover:bg-[#c85d22] text-white shadow-sm transition-all active:scale-95"
              >
                <i className="bi bi-speedometer2" aria-hidden="true" /> Dashboard
              </Link>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-2 text-xs font-bold px-4 py-2.5 rounded-full bg-[#e06d2c] hover:bg-[#c85d22] text-white shadow-sm transition-all active:scale-95"
              >
                <i className="bi bi-box-arrow-in-right" aria-hidden="true" /> Masuk
              </Link>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full">{children}</main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
