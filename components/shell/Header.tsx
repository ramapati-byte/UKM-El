// components/shell/Header.tsx — Antigravity Frosted Top Bar (Singular BEM El Rahma)

"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { getStoredTheme, toggleTheme, type ThemeMode } from "../../lib/theme";
import NotificationCenter from "../notification/NotificationCenter";
import AntigravitySpark from "../ui/AntigravitySpark";

interface HeaderUser {
  name: string;
  email: string;
  role: string;
  foto_profil?: string;
}

interface HeaderProps {
  user: HeaderUser | null;
  onToggleSidebar?: () => void;
  onToggleMobile: () => void;
  onLogout: () => void;
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export default function Header({
  user,
  onToggleMobile,
  onLogout,
  title,
  subtitle,
  actions,
}: HeaderProps) {
  const [theme, setTheme] = useState<ThemeMode>(() => getStoredTheme());
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!profileOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("click", handleOutside);
    return () => document.removeEventListener("click", handleOutside);
  }, [profileOpen]);

  const handleToggleTheme = () => {
    const next = toggleTheme();
    setTheme(next);
  };

  return (
    <header className="h-18 px-4 sm:px-6 sticky top-0 z-30 glass-header border-b border-[#CBD5E1] dark:border-white/[0.08] shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex items-center justify-between transition-colors duration-200">
      {/* Left: Mobile Menu & Page Title */}
      <div className="flex items-center gap-3.5 min-w-0">
        <button
          type="button"
          onClick={onToggleMobile}
          className="lg:hidden p-2 rounded-xl text-[#0F172A] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#4F46E5] dark:hover:text-indigo-400 transition-colors focus:outline-none border border-[#CBD5E1]/70 dark:border-slate-700"
          aria-label="Buka menu navigasi"
        >
          <i className="bi bi-list text-xl leading-none" aria-hidden="true" />
        </button>

        {title && (
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-extrabold text-[#0F172A] dark:text-slate-100 leading-tight truncate tracking-tight">
                {title}
              </h1>
            </div>
            {subtitle && (
              <p className="text-xs text-[#64748B] dark:text-slate-400 truncate mt-0.5 font-medium">
                {subtitle}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Right: Organization Pill + Actions + Notification + Theme + Profile */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {actions && <div className="hidden sm:flex items-center gap-2">{actions}</div>}

        <div className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F1F5F9] dark:bg-slate-800/80 border border-[#CBD5E1] dark:border-white/[0.08] text-[11px] font-bold text-[#0F172A] dark:text-slate-300">
          <AntigravitySpark size={12} />
          <span>BEM El Rahma</span>
        </div>

        <NotificationCenter />

        <button
          type="button"
          onClick={handleToggleTheme}
          className="p-2 rounded-xl text-[#64748B] dark:text-slate-300 hover:bg-[#F1F5F9] dark:hover:bg-slate-800 hover:text-[#4F46E5] dark:hover:text-indigo-400 transition-all duration-200 focus:outline-none border border-transparent hover:border-[#CBD5E1] dark:hover:border-slate-700"
          title={`Ganti tema (saat ini: ${theme})`}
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

        {user ? (
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-2.5 p-1.5 pl-2 pr-3 rounded-full bg-[#F1F5F9] dark:bg-slate-800/80 border border-[#CBD5E1] dark:border-white/[0.08] hover:border-[#4F46E5] dark:hover:border-indigo-500 hover:bg-white dark:hover:bg-slate-800 transition-all duration-150 focus:outline-none shadow-2xs group"
              aria-expanded={profileOpen}
              aria-haspopup="true"
            >
              <div className="w-8 h-8 rounded-full bg-[#4F46E5] text-white font-extrabold text-xs flex items-center justify-center uppercase shadow-xs transition-transform group-hover:scale-105">
                {user.name ? user.name.charAt(0) : "U"}
              </div>
              <div className="hidden sm:block text-left text-xs leading-none">
                <span className="font-bold block truncate max-w-[120px] text-[#0F172A] dark:text-slate-100 group-hover:text-[#4F46E5] dark:group-hover:text-indigo-400 transition-colors">
                  {user.name}
                </span>
                <span className="text-[10px] text-[#64748B] dark:text-slate-400 capitalize mt-0.5 block font-medium">
                  {user.role === "superadmin"
                    ? "Admin Pusat BEM"
                    : user.role === "penyelenggara"
                    ? "Pengurus BEM"
                    : user.role}
                </span>
              </div>
              <i
                className="bi bi-chevron-down text-[10px] text-[#64748B] ml-0.5 transition-transform duration-200 group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-60 rounded-2xl shadow-lg bg-white dark:bg-slate-900 border border-[#CBD5E1] dark:border-white/[0.08] py-1.5 z-50 animate-in fade-in zoom-in-95 duration-150 overflow-hidden">
                <div className="px-4.5 py-3.5 border-b border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-slate-800/40">
                  <p className="text-xs font-extrabold text-[#0F172A] dark:text-slate-100 truncate">
                    {user.name}
                  </p>
                  <p className="text-[11px] text-[#64748B] dark:text-slate-400 truncate mt-0.5">
                    {user.email}
                  </p>
                  <span className="inline-block mt-2 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-[#4F46E5] dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/60">
                    {user.role === "superadmin"
                      ? "Admin Pusat BEM"
                      : user.role === "penyelenggara"
                      ? "Pengurus BEM"
                      : user.role}
                  </span>
                </div>

                <div className="p-1.5 space-y-0.5">
                  <Link
                    href={
                      user.role === "mahasiswa"
                        ? "/mahasiswa/profil"
                        : user.role === "superadmin"
                        ? "/admin/dashboard"
                        : "/organizer/dashboard"
                    }
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-xl text-[#0F172A] dark:text-slate-300 hover:bg-[#F1F5F9] dark:hover:bg-slate-800 hover:text-[#4F46E5] dark:hover:text-indigo-400 transition-colors"
                  >
                    <i className="bi bi-person text-sm text-[#64748B]" aria-hidden="true" /> Profil &amp; Akun
                  </Link>

                  <div className="border-t border-slate-200 dark:border-white/[0.06] my-1" />

                  <button
                    type="button"
                    onClick={onLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-xl text-[#DC2626] dark:text-rose-400 hover:bg-red-50 dark:hover:bg-rose-950/30 text-left transition-colors"
                  >
                    <i className="bi bi-box-arrow-right text-sm" aria-hidden="true" /> Keluar Akun
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <Link
            href="/login"
            className="text-xs font-bold px-4.5 py-2 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white shadow-sm transition active:scale-95"
          >
            Masuk
          </Link>
        )}
      </div>
    </header>
  );
}
