// components/shell/AppShell.tsx — Master Application Shell with Sunrise Mesh & Tactile Energy

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Sidebar from "./Sidebar";
import Header from "./Header";
import Footer from "./Footer";
import LegacyBanner from "../migration/LegacyBanner";
import { getNavByRole, type NavSection } from "../../lib/navigation";
import { OrgProvider } from "../org/OrgContext";
import api from "../../lib/axios";
import {
  clearSession,
  getDashboardPathByRole,
  getLoginPathByPath,
  getLoginPathByRole,
  getStoredToken,
  getStoredUser,
  isProtectedPath,
  isRoleAllowedForPath,
  subscribeSessionChange,
  verifySession,
  type SessionUser,
} from "../../lib/session";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface AppShellProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
  actions?: React.ReactNode;
  navSections?: NavSection[];
  role?: string;
  brandTitle?: string;
}

export default function AppShell({
  children,
  title,
  subtitle,
  breadcrumbs,
  actions,
  navSections,
  role,
  brandTitle = "BEM El Rahma",
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const protectedRoute = isProtectedPath(pathname);

  const [user, setUser] = useState<SessionUser | null>(null);
  const [authChecked, setAuthChecked] = useState<boolean>(!protectedRoute);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let active = true;

    const evaluateSession = async (shouldVerifyServer: boolean) => {
      const token = getStoredToken();
      const stored = getStoredUser();

      if (!protectedRoute) {
        if (active) {
          setUser(stored);
          setAuthChecked(true);
        }
        return;
      }

      if (!token || !stored) {
        clearSession();
        if (active) {
          setUser(null);
          setAuthChecked(false);
        }
        router.replace(getLoginPathByPath(pathname));
        return;
      }

      if (!isRoleAllowedForPath(stored.role, pathname)) {
        if (active) {
          setAuthChecked(false);
        }
        router.replace(getDashboardPathByRole(stored.role));
        return;
      }

      if (active) {
        setUser(stored);
        setAuthChecked(true);
      }

      if (shouldVerifyServer) {
        const verified = await verifySession();
        if (!active) return;

        if (!verified) {
          clearSession();
          setUser(null);
          setAuthChecked(false);
          router.replace(`${getLoginPathByPath(pathname)}?reason=session_expired`);
          return;
        }

        if (!isRoleAllowedForPath(verified.role, pathname)) {
          setAuthChecked(false);
          router.replace(getDashboardPathByRole(verified.role));
          return;
        }

        setUser(verified);
      }
    };

    evaluateSession(true);

    const unsubscribe = subscribeSessionChange(() => {
      evaluateSession(false);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [pathname, protectedRoute, router]);

  // Role ditentukan dari segmen URL atau user terautentikasi
  const urlRole = pathname.startsWith("/admin")
    ? "superadmin"
    : pathname.startsWith("/organizer")
      ? "penyelenggara"
      : pathname.startsWith("/mahasiswa")
        ? "mahasiswa"
        : null;

  const activeRole = user?.role || urlRole || role || "penyelenggara";
  const sections = navSections || getNavByRole(activeRole);

  const handleLogout = () => {
    const loginTarget = getLoginPathByRole(user?.role || urlRole || role);
    api.post("/auth/logout").catch(() => {});
    clearSession();
    if (typeof window !== "undefined") {
      window.location.replace(loginTarget);
    }
  };

  // Tampilkan loading guard sebelum sesi terverifikasi di rute terproteksi
  if (protectedRoute && !authChecked) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="w-10 h-10 rounded-full border-3 border-indigo-200 dark:border-indigo-900 border-t-indigo-600 animate-spin" />
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Memverifikasi sesi Anda...
          </p>
        </div>
      </div>
    );
  }

  // Primary links untuk Mobile Bottom Navigation (ambil 4-5 item pertama dari menu)
  const mobileBottomItems = sections.flatMap((s) => s.items).slice(0, 5);

  return (
    <OrgProvider>
    <div className="min-h-screen bg-sunrise-mesh text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
      {/* Shell Container */}
      <div className="flex-1 flex flex-row relative overflow-x-hidden">
        {/* Sidebar Component */}
        <Sidebar
          sections={sections}
          collapsed={collapsed}
          mobileOpen={mobileOpen}
          onToggleCollapse={() => setCollapsed(!collapsed)}
          onCloseMobile={() => setMobileOpen(false)}
          brandTitle={brandTitle}
          userRole={activeRole}
          user={user}
        />

        {/* Main Content Area — margin-left kompensasi sidebar fixed di desktop */}
        <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${collapsed ? "lg:ml-20" : "lg:ml-68"}`}>
          {/* Header */}
          <Header
            user={user}
            onToggleMobile={() => setMobileOpen(true)}
            onLogout={handleLogout}
            title={title}
            subtitle={subtitle}
            actions={actions}
          />

          {/* Legacy Migration Banner if enabled */}
          <LegacyBanner />

          {/* Page Content Header (Breadcrumbs + Title + Action Buttons) */}
          {(breadcrumbs || (title && !subtitle)) && (
            <div className="px-4 sm:px-6 lg:px-8 pt-5 pb-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                {/* Breadcrumbs */}
                {breadcrumbs && breadcrumbs.length > 0 && (
                  <nav aria-label="Breadcrumb" className="mb-2">
                    <ol className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 p-0 m-0 list-none">
                      <li>
                        <Link
                          href="/"
                          className="hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                        >
                          <i className="bi bi-house-door" aria-hidden="true" />
                        </Link>
                      </li>
                      {breadcrumbs.map((b, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <span className="text-slate-300 dark:text-slate-600">/</span>
                          {b.href ? (
                            <Link
                              href={b.href}
                              className="hover:text-rose-600 dark:hover:text-rose-400 transition-colors font-medium"
                            >
                              {b.label}
                            </Link>
                          ) : (
                            <span className="font-bold text-slate-800 dark:text-slate-200">
                              {b.label}
                            </span>
                          )}
                        </li>
                      ))}
                    </ol>
                  </nav>
                )}
              </div>

              {actions && (
                <div className="flex items-center gap-2.5 shrink-0">{actions}</div>
              )}
            </div>
          )}

          {/* Main Body with smooth Entrance */}
          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-5 pb-24 md:pb-8 w-full max-w-7xl mx-auto animate-fade-in-up">
            {children}
          </main>

          {/* Footer */}
          <Footer />
        </div>
      </div>

      {/* MOBILE BOTTOM NAVIGATION BAR (Dengan Aksen RedSun Glow) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200/80 dark:border-slate-800/80 z-40 flex justify-around items-center h-16 px-1 shadow-[0_-4px_20px_rgba(244,63,94,0.06)]">
        {mobileBottomItems.map((item, index) => {
          const isActive =
            pathname === item.href ||
            (pathname.startsWith(item.href) &&
              item.href !== "/organizer/dashboard" &&
              item.href !== "/admin/dashboard" &&
              item.href !== "/mahasiswa/dashboard");

          return (
            <Link
              key={index}
              href={item.href}
              className={`flex flex-1 flex-col items-center justify-center h-full space-y-1 relative transition-all duration-150 active:scale-95 ${
                isActive
                  ? "text-rose-600 dark:text-rose-400 font-bold"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              {/* Active top glowing indicator bar */}
              {isActive && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-1 bg-gradient-to-r from-amber-500 via-rose-500 to-indigo-600 rounded-b-full shadow-xs" />
              )}
              <div className="shrink-0 flex items-center justify-center">
                <i className={`bi ${item.icon} text-lg leading-none`} />
              </div>
              <span className="text-[10px] font-semibold tracking-tight truncate max-w-[62px] text-center leading-none">
                {item.label}
              </span>
            </Link>
          );
        })}

        {/* Menu drawer trigger if there are more items */}
        {sections.flatMap((s) => s.items).length > 5 && (
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="flex flex-1 flex-col items-center justify-center h-full space-y-1 text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 active:scale-95 transition-colors"
          >
            <i className="bi bi-grid text-lg leading-none" />
            <span className="text-[10px] font-semibold tracking-tight text-center leading-none">
              Lainnya
            </span>
          </button>
        )}
      </nav>
    </div>
    </OrgProvider>
  );
}
