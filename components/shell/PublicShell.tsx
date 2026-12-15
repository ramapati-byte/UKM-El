"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Footer from "./Footer";
import { getStoredTheme, toggleTheme, type ThemeMode } from "../../lib/theme";
import AntigravitySpark from "../ui/AntigravitySpark";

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
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#060a13] text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200">
      <header
        className={
          heroOverlay
            ? "absolute top-0 inset-x-0 z-40 bg-gradient-to-b from-[#060a13]/85 via-[#060a13]/45 to-transparent transition-colors"
            : "sticky top-0 z-40 glass-header border-b border-slate-200/80 dark:border-white/[0.08] transition-colors"
        }
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div
              className={
                "relative w-10 h-10 rounded-2xl flex items-center justify-center p-1.5 shrink-0 transition-transform duration-200 group-hover:scale-105 " +
                (heroOverlay
                  ? "bg-white/15 backdrop-blur-md border border-white/25"
                  : "bg-gradient-to-tr from-blue-500/15 via-indigo-500/20 to-violet-500/20 border border-blue-200/70 dark:border-white/[0.1] shadow-2xs")
              }
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={brandLogo}
                alt="Logo BEM El Rahma"
                className="w-full h-full object-contain"
              />
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-white dark:bg-slate-900 flex items-center justify-center shadow-2xs border border-slate-200/80 dark:border-slate-700">
                <AntigravitySpark size={9} />
              </span>
            </div>
            <div className="flex flex-col">
              <span
                className={
                  "font-extrabold text-base tracking-tight transition-colors " +
                  (heroOverlay
                    ? "text-white group-hover:text-cyan-300"
                    : "text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400")
                }
              >
                {brandTitle}
              </span>
              <span
                className={
                  "text-[10px] font-bold tracking-wider uppercase " +
                  (heroOverlay ? "text-cyan-200/90" : "text-slate-400 dark:text-slate-500")
                }
              >
                Badan Eksekutif Mahasiswa
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleToggleTheme}
              className={
                "p-2 rounded-xl transition-all duration-200 hover:rotate-12 focus:outline-none " +
                (heroOverlay
                  ? "text-white/85 hover:bg-white/10 hover:text-cyan-300"
                  : "text-slate-600 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-600")
              }
              title={"Ganti tema (" + theme + ")"}
              aria-label="Ganti tema"
            >
              {isClient && theme === "dark" ? (
                <i className="bi bi-moon-stars text-base text-indigo-400" aria-hidden="true" />
              ) : isClient && theme === "auto" ? (
                <i className="bi bi-circle-half text-base text-cyan-400" aria-hidden="true" />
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
