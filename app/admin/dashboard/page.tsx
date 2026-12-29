"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/DashboardLayout";
import api from "@/lib/api";
import { clearSession, getStoredUser, subscribeSessionChange } from "@/lib/session";
import StatCard from "@/components/ui/StatCard";
import Button from "@/components/ui/Button";
import LoadingSkeleton from "@/components/ui/LoadingSkeleton";
import Card, { CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { dashboardService } from "@/services/dashboard.service";

interface UserData {
  user_id?: number;
  id?: number;
  name: string;
  email: string;
  role: string;
}

interface AdminStats {
  active_students?: number;
  total_students?: number;
  active_organizers?: number;
  published_events?: number;
}

export default function AdminDashboard() {
  const [user, setUser] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    setUser(getStoredUser());
    fetchStats();
    return subscribeSessionChange(() => setUser(getStoredUser()));
  }, []);

  const fetchStats = async () => {
    try {
      setIsLoading(true);
      const resStats = await api.get("/admin/dashboard/stats");
      setStats(resStats.data.stats);
    } catch (err) {
      console.error("Gagal memuat stats:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportPdf = async () => {
    setExporting(true);
    try {
      const blob = await dashboardService.exportPdf();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "laporan-eksekutif-bem-elrahma.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      alert("Gagal mengunduh laporan PDF");
    } finally {
      setExporting(false);
    }
  };

  const handleExportExcel = async () => {
    setExporting(true);
    try {
      const blob = await dashboardService.exportExcel();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "data-agregat-bem-elrahma.xlsx";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      alert("Gagal mengunduh laporan Excel");
    } finally {
      setExporting(false);
    }
  };

  const handleLogout = () => {
    clearSession();
    if (typeof window !== "undefined") {
      window.location.replace("/login/admin");
    }
  };

  const quickMenus = [
    {
      href: "/admin/events",
      icon: "bi-calendar-check",
      title: "Kelola Event",
      desc: "Pantau & atur event BEM",
      tone: "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400",
    },
    {
      href: "/admin/mahasiswa",
      icon: "bi-mortarboard",
      title: "Data Mahasiswa",
      desc: "Verifikasi & akun kampus",
      tone: "bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400",
    },
    {
      href: "/admin/ranking",
      icon: "bi-trophy",
      title: "Keaktifan & Kinerja",
      desc: "Evaluasi partisipasi",
      tone: "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400",
    },
    {
      href: "/admin/roles",
      icon: "bi-shield-check",
      title: "Role & Akses",
      desc: "Matriks otorisasi sistem",
      tone: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400",
    },
  ];

  return (
    <DashboardLayout
      user={user}
      title="Dashboard Pusat BEM"
      subtitle="Ringkasan aktivitas & kontrol sistem BEM El Rahma"
      links={[]}
      onLogout={handleLogout}
    >
      <div className="space-y-6 pb-10">
        {/* Fun Welcome Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 text-white p-6 sm:p-8 shadow-lg shadow-indigo-600/15">
          <div className="absolute -top-12 -right-12 w-52 h-52 rounded-full bg-[#ffce31]/25 blur-2xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[#ffce31] text-[11px] font-extrabold uppercase tracking-wider">
                <i className="bi bi-shield-fill-check" aria-hidden="true" />
                Admin Pusat BEM
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Selamat bertugas, {user?.name ?? "Admin BEM"}!
              </h2>
              <p className="text-xs sm:text-sm text-indigo-100 max-w-xl leading-relaxed">
                Pantau seluruh mahasiswa, pengurus, serta pelaksanaan event BEM El Rahma dari satu tempat.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                href="/admin/events"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#ffce31] hover:bg-[#f2c124] text-[#163a4c] text-sm font-extrabold shadow-md transition-all hover:-translate-y-0.5"
              >
                <i className="bi bi-calendar-check" aria-hidden="true" />
                <span>Kelola Event</span>
              </Link>
              <Button
                variant="ghost"
                size="sm"
                disabled={exporting}
                onClick={handleExportPdf}
                className="bg-white/15 hover:bg-white/25 text-white rounded-full px-3.5"
              >
                <i className="bi bi-file-earmark-pdf mr-1" aria-hidden="true" />
                PDF
              </Button>
              <Button
                variant="ghost"
                size="sm"
                disabled={exporting}
                onClick={handleExportExcel}
                className="bg-white/15 hover:bg-white/25 text-white rounded-full px-3.5"
              >
                <i className="bi bi-file-earmark-excel mr-1" aria-hidden="true" />
                Excel
              </Button>
            </div>
          </div>
        </div>

        {/* 4 Crisp Stat Cards */}
        {isLoading ? (
          <LoadingSkeleton variant="card" count={4} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              title="Mahasiswa Aktif"
              value={stats?.active_students ?? 0}
              icon="bi-people"
              variant="primary"
              subtitle="Akun mahasiswa aktif"
            />
            <StatCard
              title="Pengurus BEM"
              value={stats?.active_organizers ?? 0}
              icon="bi-person-badge"
              variant="gemini"
              subtitle="Penyelenggara aktif"
            />
            <StatCard
              title="Total Mahasiswa"
              value={stats?.total_students ?? 0}
              icon="bi-mortarboard"
              variant="info"
              subtitle="Terdaftar di portal"
            />
            <StatCard
              title="Event Terdaftar"
              value={stats?.published_events ?? 0}
              icon="bi-calendar-check"
              variant="success"
              subtitle="Total event BEM"
            />
          </div>
        )}

        {/* Akses Cepat Pusat */}
        <Card>
          <CardHeader>
            <CardTitle icon="bi-grid-1x2">Menu Cepat Pengawasan</CardTitle>
          </CardHeader>
          <CardBody className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickMenus.map((m) => (
              <Link
                key={m.href}
                href={m.href}
                className="group p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-md transition-all flex flex-col gap-3"
              >
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center text-xl group-hover:scale-110 transition-transform ${m.tone}`}>
                  <i className={`bi ${m.icon}`} aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {m.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {m.desc}
                  </p>
                </div>
              </Link>
            ))}
          </CardBody>
        </Card>
      </div>
    </DashboardLayout>
  );
}
