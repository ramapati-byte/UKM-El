"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Footer from "./Footer";
import { getStoredTheme, toggleTheme, type ThemeMode } from "../../lib/theme";

const emptySubscribe = () => () => {};

interface PublicShellProps {
  children: React.ReactNode;
  brandTitle?: string;
  brandLogo?: string;
  heroOverlay?: boolean;
}

export default function PublicShell({
  children,
  brandTitle = "BEM El Rahma",
  brandLogo = "/logo-bem.png",
  heroOverlay = false,
}: PublicShellProps) {
  const isClient = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [theme, setTheme] = useState<ThemeMode>(() => getStoredTheme());

  const handleToggleTheme = () => {
    setTheme(toggleTheme());
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#090d16] text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200">
      <header
        className={
          heroOverlay
            ? "absolute top-0 inset-x-0 z-40 bg-gradient-to-b from-slate-950/75 via-slate-950/35 to-transparent transition-colors"
            : "sticky top-0 z-40 glass-header border-b border-slate-200/80 dark:border-slate-800 transition-colors"
        }
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            <div
              className={
                "w-10 h-10 rounded-xl flex items-center justify-center p-1.5 shrink-0 transition-transform duration-200 group-hover:scale-105 " +
                (heroOverlay
                  ? "bg-white/15 backdrop-blur-md border border-white/25"
                  : "bg-indigo-50 dark:bg-slate-800 border border-indigo-100 dark:border-slate-700")
              }
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={brandLogo}
                alt="Logo BEM El Rahma"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-col">
              <span
                className={
                  "font-extrabold text-base sm:text-lg tracking-tight transition-colors " +
                  (heroOverlay
                    ? "text-white group-hover:text-[#ffce31]"
                    : "text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400")
                }
              >
                {brandTitle}
              </span>
              <span
                className={
                  "text-[10px] font-bold tracking-wider uppercase hidden sm:block " +
                  (heroOverlay ? "text-indigo-200/90" : "text-slate-400 dark:text-slate-500")
                }
              >
                Badan Eksekutif Mahasiswa
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              href="/events"
              className={
                "hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold transition-colors " +
                (heroOverlay
                  ? "text-slate-100 hover:text-[#ffce31]"
                  : "text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400")
              }
            >
              Event
            </Link>

            <Link
              href="/login"
              className={
                "text-sm font-semibold transition-colors px-2 py-1 " +
                (heroOverlay
                  ? "text-slate-100 hover:text-[#ffce31]"
                  : "text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400")
              }
            >
              Login
            </Link>

            <Link
              href="/register"
              className="px-4 sm:px-5 py-2 text-xs sm:text-sm font-bold bg-[#ffce31] text-[#163a4c] rounded-full hover:bg-[#f2c124] shadow-md shadow-[#ffce31]/25 transition-all hover:-translate-y-0.5"
            >
              Daftar
            </Link>

            <button
              type="button"
              onClick={handleToggleTheme}
              className={
                "p-2 rounded-xl transition-all duration-200 hover:rotate-12 focus:outline-none cursor-pointer " +
                (heroOverlay
                  ? "text-white/85 hover:bg-white/10 hover:text-[#ffce31]"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-indigo-600")
              }
              title={"Ganti tema (" + theme + ")"}
              aria-label="Ganti tema"
            >
              {isClient && theme === "dark" ? (
                <i className="bi bi-moon-stars text-base text-indigo-400" aria-hidden="true" />
              ) : isClient && theme === "auto" ? (
                <i className="bi bi-circle-half text-base text-blue-400" aria-hidden="true" />
              ) : (
                <i className="bi bi-sun-fill text-base text-amber-400" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full">{children}</main>

      <Footer />
    </div>
  );
}
