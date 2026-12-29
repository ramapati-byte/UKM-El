// components/shell/Sidebar.tsx — Clean White Playful Sidebar inspired by event-bem.vercel.app

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavSection } from "../../lib/navigation";

interface SidebarProps {
  sections: NavSection[];
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapse?: () => void;
  onCloseMobile: () => void;
  brandTitle?: string;
  brandLogo?: string;
  userRole?: string;
  user?: { name: string; email: string; role: string } | null;
  onLogout?: () => void;
}

function normalizePath(path: string): string {
  if (path.length > 1 && path.endsWith("/")) return path.slice(0, -1);
  return path;
}

function matchesPath(pathname: string, href: string): boolean {
  const path = normalizePath(pathname);
  const target = normalizePath(href);
  if (
    target === "/mahasiswa/tiket" &&
    ["/mahasiswa/tiket", "/mahasiswa/transaksi", "/mahasiswa/sertifikat", "/mahasiswa/diskusi"].some(
      (p) => path === p || path.startsWith(`${p}/`)
    )
  ) {
    return true;
  }
  return path === target || path.startsWith(`${target}/`);
}

export default function Sidebar({
  sections,
  collapsed,
  mobileOpen,
  onToggleCollapse,
  onCloseMobile,
  brandTitle = "BEM El Rahma",
  brandLogo = "/logo-bem.png",
  userRole,
  user,
  onLogout,
}: SidebarProps) {
  const pathname = usePathname();

  const activeHref = sections
    .flatMap((sec) => sec.items)
    .reduce<string | null>((best, item) => {
      if (!matchesPath(pathname, item.href)) return best;
      if (!best || item.href.length > best.length) return item.href;
      return best;
    }, null);

  const getRoleLabel = (role?: string) => {
    switch (role?.toLowerCase()) {
      case "superadmin":
        return "Admin BEM";
      case "penyelenggara":
        return "Pengurus BEM";
      case "mahasiswa":
        return "Mahasiswa";
      default:
        return "Portal BEM";
    }
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/45 backdrop-blur-xs lg:hidden transition-opacity duration-300"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed top-0 inset-y-0 left-0 z-40 flex flex-col h-screen shrink-0 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-r border-slate-200/80 dark:border-slate-800 transition-all duration-300 ease-in-out ${
          collapsed ? "lg:w-20 w-20" : "lg:w-68 w-68"
        } ${
          mobileOpen
            ? "translate-x-0 w-72 shadow-2xl"
            : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Brand Header */}
        <div className="h-18 px-5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800 shrink-0">
          <Link
            href="/"
            className="flex items-center gap-3 overflow-hidden text-decoration-none group"
          >
            <div className="w-9 h-9 rounded-xl bg-indigo-50/70 dark:bg-slate-800 flex items-center justify-center p-1 shrink-0 transition-transform duration-200 group-hover:scale-105">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={brandLogo}
                alt="Logo BEM El Rahma"
                className="w-full h-full object-contain drop-shadow-xs"
              />
            </div>
            {(!collapsed || mobileOpen) && (
              <div className="flex flex-col min-w-0">
                <span className="font-extrabold text-base tracking-tight text-slate-800 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  {brandTitle}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-500 dark:text-indigo-400 leading-tight">
                  {getRoleLabel(userRole || user?.role)}
                </span>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Tutup sidebar"
          >
            <i className="bi bi-x-lg text-base" aria-hidden="true" />
          </button>
        </div>

        {/* Collapse Toggle */}
        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Buka sidebar" : "Tutup sidebar"}
            className="hidden lg:flex absolute -right-3 top-22 w-6 h-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full shadow-xs items-center justify-center text-slate-400 hover:text-indigo-600 hover:border-indigo-300 transition-all z-30 active:scale-95 cursor-pointer"
          >
            <i
              className={`bi ${collapsed ? "bi-chevron-right" : "bi-chevron-left"} text-[10px]`}
              aria-hidden="true"
            />
          </button>
        )}

        {/* Navigation Sections */}
        <div className="flex-1 overflow-y-auto px-3.5 py-5 space-y-6 custom-scrollbar overflow-x-hidden">
          {sections.map((sec, sIdx) => (
            <div key={sIdx} className="space-y-1.5">
              {(!collapsed || mobileOpen) && (
                <p className="px-3 text-[10px] font-bold tracking-[0.15em] text-slate-400 dark:text-slate-500 uppercase mb-2">
                  {sec.section}
                </p>
              )}
              <ul className="space-y-1 list-none p-0 m-0">
                {sec.items.map((item, iIdx) => {
                  const isActive = item.href === activeHref;

                  return (
                    <li key={iIdx}>
                      <Link
                        href={item.href}
                        onClick={() => onCloseMobile()}
                        aria-current={isActive ? "page" : undefined}
                        title={collapsed && !mobileOpen ? item.label : undefined}
                        className={`group relative flex items-center gap-3 py-2.5 rounded-xl text-sm transition-all duration-150 ${
                          collapsed && !mobileOpen
                            ? "px-0 justify-center"
                            : "px-3 justify-start"
                        } ${
                          isActive
                            ? "bg-indigo-50 text-indigo-700 font-semibold shadow-2xs dark:bg-indigo-950/60 dark:text-indigo-300"
                            : "text-slate-600 dark:text-slate-400 font-medium hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100"
                        }`}
                      >
                        <div
                          className={`w-5 h-5 shrink-0 flex items-center justify-center transition-colors duration-150 ${
                            isActive
                              ? "text-indigo-600 dark:text-indigo-400"
                              : "text-slate-400 group-hover:text-indigo-500 dark:group-hover:text-indigo-400"
                          }`}
                        >
                          <i className={`bi ${item.icon} text-[17px] leading-none`} aria-hidden="true" />
                        </div>

                        {(!collapsed || mobileOpen) && (
                          <span className="truncate text-[13.5px] leading-snug whitespace-nowrap">
                            {item.label}
                          </span>
                        )}

                        {isActive && (!collapsed || mobileOpen) && (
                          <i
                            className="bi bi-chevron-right ml-auto text-[11px] text-indigo-400 transition-transform group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        {/* User Summary Footer */}
        {(!collapsed || mobileOpen) && user && (
          <div className="p-3.5 border-t border-slate-100 dark:border-slate-800 shrink-0">
            <div className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800">
              <div className="w-9 h-9 rounded-full bg-indigo-600 text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                {user.name ? user.name.charAt(0).toUpperCase() : "U"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-slate-900 dark:text-white truncate leading-tight">
                  {user.name}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {user.email}
                </p>
              </div>
              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  title="Keluar Akun"
                  aria-label="Keluar Akun"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                >
                  <i className="bi bi-box-arrow-right text-sm" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
