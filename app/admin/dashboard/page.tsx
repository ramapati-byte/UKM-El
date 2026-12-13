"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/DashboardLayout";
import api from "@/lib/api";
import { clearSession, getStoredUser, subscribeSessionChange } from "@/lib/session";
import StatCard from "@/components/ui/StatCard";
import Callout from "@/components/ui/Callout";
import Button from "@/components/ui/Button";
import LoadingSkeleton from "@/components/ui/LoadingSkeleton";
import Card, { CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import AntigravitySpark from "@/components/ui/AntigravitySpark";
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
  pending_events?: number;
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

  const pendingEvents = stats?.pending_events ?? 0;

  return (
    <DashboardLayout
      user={user}
      title="Dashboard Pusat BEM"
      subtitle={`Selamat bertugas, ${user?.name ?? "Admin Pusat BEM El Rahma"}.`}
      links={[]}
      onLogout={handleLogout}
    >
      <div className="space-y-6 pb-10">
        {/* Export Action Bar */}
        <Card outline outlineColor="gemini">
          <CardBody className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 p-5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-800/50 flex items-center justify-center shrink-0">
                <AntigravitySpark size={18} />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Rekap Pelaporan Eksekutif BEM El Rahma
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Unduh kompilasi statistik partisipasi mahasiswa dan pelaksanaan kegiatan BEM
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={exporting}
                onClick={handleExportPdf}
              >
                <i className="bi bi-file-earmark-pdf mr-1 text-rose-600" aria-hidden="true" />
                Ekspor PDF
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={exporting}
                onClick={handleExportExcel}
              >
                <i className="bi bi-file-earmark-excel mr-1 text-emerald-600" aria-hidden="true" />
                Ekspor Excel
              </Button>
            </div>
          </CardBody>
        </Card>

        {isLoading ? (
          <LoadingSkeleton variant="card" count={4} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              title="Mahasiswa Aktif"
              value={stats?.active_students ?? 0}
              icon="bi-people"
              variant="primary"
              subtitle="Total akun mahasiswa aktif"
            />
            <StatCard
              title="Pengurus BEM"
              value={stats?.active_organizers ?? 0}
              icon="bi-person-badge"
              variant="gemini"
              subtitle="Akun penyelenggara aktif"
            />
            <StatCard
              title="Event Publikasi"
              value={stats?.published_events ?? 0}
              icon="bi-check-circle"
              variant="success"
              subtitle="Telah disetujui & tayang"
            />
            <StatCard
              title="Menunggu Persetujuan"
              value={pendingEvents}
              icon="bi-clock-history"
              variant="warning"
              subtitle="Proposal event draft"
            />
          </div>
        )}

        {!isLoading && pendingEvents > 0 && (
          <Callout variant="warning" title="Perlu Persetujuan">
            Ada <b>{pendingEvents}</b> event BEM yang menunggu persetujuan admin pusat.{" "}
            <Link
              href="/admin/events"
              className="font-semibold underline underline-offset-2"
            >
              Tinjau sekarang
            </Link>
          </Callout>
        )}

        {/* Ringkasan Organisasi BEM & Menu Pengawasan */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="flex items-center justify-between">
              <CardTitle icon="bi-building">Identitas Organisasi BEM</CardTitle>
              <Link
                href="/admin/ukm"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400"
              >
                Kelola Profil <i className="bi bi-arrow-right" aria-hidden="true" />
              </Link>
            </CardHeader>
            <CardBody className="space-y-3">
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/70 dark:border-blue-800/40">
                <div>
                  <span className="text-xs font-bold text-slate-900 dark:text-white block">
                    Badan Eksekutif Mahasiswa El Rahma
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Organisasi Mahasiswa Tunggal
                  </span>
                </div>
                <Badge variant="gemini" dot>Aktif</Badge>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/40">
                <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                  Event Disetujui
                </span>
                <Badge variant="success">{stats?.published_events ?? 0}</Badge>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-800/40">
                <span className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                  Menunggu Approval Pusat
                </span>
                <Badge variant="warning">{pendingEvents}</Badge>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader className="flex items-center justify-between">
              <CardTitle icon="bi-grid-1x2">Menu Pengawasan Pusat</CardTitle>
            </CardHeader>
            <CardBody className="grid grid-cols-2 gap-3">
              <Link
                href="/admin/events"
                className="p-4 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] hover:bg-blue-50/50 dark:hover:bg-slate-800/70 transition-all flex flex-col items-center text-center space-y-1.5"
              >
                <i className="bi bi-calendar-check text-2xl text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span className="font-semibold text-xs text-slate-800 dark:text-slate-200">
                  Approval Event
                </span>
                <span className="text-[10px] text-slate-500">Tinjau proposal</span>
              </Link>
              <Link
                href="/admin/ranking"
                className="p-4 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] hover:bg-blue-50/50 dark:hover:bg-slate-800/70 transition-all flex flex-col items-center text-center space-y-1.5"
              >
                <i className="bi bi-trophy text-2xl text-amber-500" aria-hidden="true" />
                <span className="font-semibold text-xs text-slate-800 dark:text-slate-200">
                  Keaktifan &amp; Kinerja
                </span>
                <span className="text-[10px] text-slate-500">Evaluasi partisipasi</span>
              </Link>
              <Link
                href="/admin/roles"
                className="p-4 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] hover:bg-blue-50/50 dark:hover:bg-slate-800/70 transition-all flex flex-col items-center text-center space-y-1.5"
              >
                <i className="bi bi-shield-check text-2xl text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span className="font-semibold text-xs text-slate-800 dark:text-slate-200">
                  Role &amp; Akses
                </span>
                <span className="text-[10px] text-slate-500">Matriks otorisasi</span>
              </Link>
              <Link
                href="/admin/audit"
                className="p-4 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] hover:bg-blue-50/50 dark:hover:bg-slate-800/70 transition-all flex flex-col items-center text-center space-y-1.5"
              >
                <i className="bi bi-journal-text text-2xl text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
                <span className="font-semibold text-xs text-slate-800 dark:text-slate-200">
                  Audit Trail
                </span>
                <span className="text-[10px] text-slate-500">Log aktivitas sistem</span>
              </Link>
            </CardBody>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
