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
          className="fixed inset-0 z-40 bg-foreground/35 lg:hidden transition-opacity duration-300"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed top-0 inset-y-0 left-0 z-40 flex flex-col h-screen shrink-0 bg-sidebar text-ink-2 border-r border-line transition-all duration-300 ease-in-out ${
          collapsed ? "lg:w-20 w-20" : "lg:w-68 w-68"
        } ${
          mobileOpen
            ? "translate-x-0 w-72 shadow-md"
            : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Brand Header */}
        <div className="h-18 px-5 flex items-center justify-between border-b border-line shrink-0">
          <Link
            href="/"
            className="flex items-center gap-3 overflow-hidden text-decoration-none group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand rounded-lg"
          >
            <div className="w-9 h-9 rounded-lg bg-surface border border-line flex items-center justify-center p-1 shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={brandLogo}
                alt="Logo BEM El Rahma"
                className="w-full h-full object-contain"
              />
            </div>
            {(!collapsed || mobileOpen) && (
              <div className="flex flex-col min-w-0">
                <span className="font-extrabold text-[15px] tracking-tight text-ink truncate group-hover:text-brand-deep transition-colors">
                  {brandTitle}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-brand-deep leading-tight">
                  {getRoleLabel(userRole || user?.role)}
                </span>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-surface transition-colors focus-visible:outline-2 focus-visible:outline-brand"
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
            className="hidden lg:flex absolute -right-3 top-22 w-6 h-6 bg-surface border border-line rounded-full items-center justify-center text-ink-muted hover:text-brand-deep hover:border-brand transition-colors z-30 cursor-pointer focus-visible:outline-2 focus-visible:outline-brand"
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
                <p className="px-3 text-[10px] font-bold tracking-[0.15em] text-ink-muted uppercase mb-2">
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
                        className={`group relative flex items-center gap-3 py-2.5 rounded-lg text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-brand ${
                          collapsed && !mobileOpen
                            ? "px-0 justify-center"
                            : "px-3 justify-start"
                        } ${
                          isActive
                            ? "bg-brand-soft text-brand-deep font-semibold before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[3px] before:rounded-r before:bg-brand"
                            : "text-ink-2 font-medium hover:bg-surface hover:text-ink"
                        }`}
                      >
                        <div
                          className={`w-5 h-5 shrink-0 flex items-center justify-center transition-colors duration-150 ${
                            isActive
                              ? "text-brand-deep"
                              : "text-ink-muted group-hover:text-brand-deep"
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
                            className="bi bi-chevron-right ml-auto text-[11px] text-brand"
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
          <div className="p-3.5 border-t border-line shrink-0">
            <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-surface border border-line">
              <div className="w-9 h-9 rounded-full bg-brand text-surface font-extrabold text-xs flex items-center justify-center shrink-0">
                {user.name ? user.name.charAt(0).toUpperCase() : "U"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-ink truncate leading-tight">
                  {user.name}
                </p>
                <p className="text-[11px] text-ink-2 truncate mt-0.5">
                  {user.email}
                </p>
              </div>
              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  title="Keluar Akun"
                  aria-label="Keluar Akun"
                  className="p-1.5 rounded-lg text-ink-muted hover:text-bad hover:bg-bad/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-brand"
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
