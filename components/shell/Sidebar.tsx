// components/shell/Sidebar.tsx — Antigravity Frosted Sidebar for BEM El Rahma

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavSection } from "../../lib/navigation";
import AntigravitySpark from "../ui/AntigravitySpark";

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
}

function normalizePath(path: string): string {
  if (path.length > 1 && path.endsWith("/")) return path.slice(0, -1);
  return path;
}

function matchesPath(pathname: string, href: string): boolean {
  const path = normalizePath(pathname);
  const target = normalizePath(href);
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
        return "Admin Pusat BEM";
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
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden transition-opacity duration-300"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed top-0 inset-y-0 left-0 z-40 flex flex-col h-screen shrink-0 bg-[#172554] text-slate-100 border-r border-[#1E3A8A]/80 shadow-xl transition-all duration-300 ease-in-out ${
          collapsed ? "lg:w-20 w-20" : "lg:w-68 w-68"
        } ${
          mobileOpen
            ? "translate-x-0 w-72 shadow-2xl"
            : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Brand Header */}
        <div className="h-18 px-5 flex items-center justify-between border-b border-white/10 shrink-0 relative bg-[#131F48]">
          <Link
            href="/"
            className="flex items-center gap-3 overflow-hidden text-decoration-none group"
          >
            <div className="relative w-10 h-10 rounded-xl bg-white border border-indigo-200/30 flex items-center justify-center p-1.5 shrink-0 transition-transform duration-200 group-hover:scale-105 shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={brandLogo}
                alt="Logo BEM El Rahma"
                className="w-full h-full object-contain"
              />
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#4F46E5] flex items-center justify-center shadow-xs border border-[#172554]">
                <AntigravitySpark size={9} />
              </span>
            </div>
            {(!collapsed || mobileOpen) && (
              <div className="flex flex-col min-w-0">
                <span className="font-extrabold text-base tracking-tight text-white truncate group-hover:text-indigo-200 transition-colors">
                  {brandTitle}
                </span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-indigo-200/90 leading-tight">
                    {getRoleLabel(userRole || user?.role)}
                  </span>
                </div>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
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
            className="hidden lg:flex absolute -right-3.5 top-6 w-7 h-7 bg-white dark:bg-slate-900 border border-[#CBD5E1] dark:border-slate-700 rounded-full shadow-sm items-center justify-center text-[#172554] dark:text-slate-300 hover:bg-[#4F46E5] hover:text-white hover:border-[#4F46E5] transition-all z-30 active:scale-95"
          >
            <i
              className={`bi ${collapsed ? "bi-chevron-right" : "bi-chevron-left"} text-[10px]`}
              aria-hidden="true"
            />
          </button>
        )}

        {/* Navigation Sections */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5 custom-scrollbar overflow-x-hidden">
          {sections.map((sec, sIdx) => (
            <div
              key={sIdx}
              className={`space-y-1.5 ${
                sIdx > 0 ? "pt-4 border-t border-white/10" : ""
              }`}
            >
              {(!collapsed || mobileOpen) && (
                <p className="px-3 text-[10px] font-bold tracking-[0.14em] text-indigo-200/70 uppercase mb-2 flex items-center justify-between">
                  <span>{sec.section}</span>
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
                            ? "bg-[#4F46E5] text-white font-semibold shadow-sm shadow-indigo-950/50"
                            : "text-slate-300 font-medium hover:bg-white/[0.08] hover:text-white"
                        }`}
                      >
                        {isActive && (!collapsed || mobileOpen) && (
                          <span
                            className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-white rounded-r-full"
                            aria-hidden="true"
                          />
                        )}

                        <div
                          className={`w-5 h-5 shrink-0 flex items-center justify-center transition-colors duration-150 ${
                            isActive
                              ? "text-white"
                              : "text-indigo-200/75 group-hover:text-white"
                          }`}
                        >
                          <i className={`bi ${item.icon} text-base leading-none`} aria-hidden="true" />
                        </div>

                        {(!collapsed || mobileOpen) && (
                          <span className="truncate text-[13.5px] leading-snug whitespace-nowrap">
                            {item.label}
                          </span>
                        )}

                        {isActive && (!collapsed || mobileOpen) && (
                          <i
                            className="bi bi-chevron-right ml-auto text-[11px] text-indigo-200 transition-transform group-hover:translate-x-0.5"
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
          <div className="p-3 border-t border-white/10 shrink-0 bg-[#131F48]">
            <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/[0.06] border border-white/10">
              <div className="relative w-9 h-9 rounded-full bg-[#4F46E5] text-white font-extrabold text-xs flex items-center justify-center shrink-0 shadow-xs ring-2 ring-indigo-400/30">
                {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 border-2 border-[#131F48] rounded-full" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-white truncate leading-tight">
                  {user.name}
                </p>
                <p className="text-[11px] text-indigo-200/75 truncate mt-0.5">
                  {user.email}
                </p>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
