"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import { clearSession, getStoredUser, subscribeSessionChange } from "@/lib/session";
import DashboardLayout from "@/components/DashboardLayout";
import StatCard from "@/components/ui/StatCard";
import Card, {
  CardBody,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import DataTable, { type Column } from "@/components/ui/DataTable";
import Pagination from "@/components/ui/Pagination";
import { dashboardService } from "@/services/dashboard.service";
import type { TaskItem } from "@/types/dashboard";
import { formatDateShort } from "@/lib/format";

interface UserData {
  user_id: number;
  name: string;
  email: string;
  role: string;
}

interface OrganizerStats {
  active_events?: number;
  draft_events?: number;
  tickets_sold?: number;
  estimated_revenue?: number;
}

interface RecentEvent {
  id: number;
  judul: string;
  tanggal_waktu: string;
  total_registrants: number;
  status: string;
}

export default function OrganizerDashboard() {
  const [user, setUser] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState<OrganizerStats | null>(null);
  const [recentEvents, setRecentEvents] = useState<RecentEvent[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [exporting, setExporting] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const totalPages = Math.ceil(recentEvents.length / itemsPerPage);
  const paginatedEvents = recentEvents.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    setUser(getStoredUser() as UserData | null);
    fetchStats();
    return subscribeSessionChange(() => setUser(getStoredUser() as UserData | null));
  }, []);

  const fetchStats = async () => {
    try {
      setIsLoading(true);
      const [res, taskData] = await Promise.all([
        api.get("/events/organizer/stats"),
        dashboardService.getTasks(),
      ]);
      setStats(res.data.stats);
      setRecentEvents(res.data.recent_events || []);
      setTasks(taskData);
    } catch (err) {
      console.error("Gagal memuat stats penyelenggara:", err);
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
      a.download = "laporan-kegiatan-bem-elrahma.pdf";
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
      a.download = "rekap-kegiatan-bem-elrahma.xlsx";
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

  const formatRupiah = (num: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(num);

  const handleLogout = () => {
    clearSession();
    if (typeof window !== "undefined") {
      window.location.replace("/login/admin");
    }
  };

  const columns: Column<RecentEvent>[] = [
    {
      key: "judul",
      header: "Nama Event",
      width: "40%",
      render: (ev) => (
        <span
          className="font-semibold text-[#0F172A] dark:text-slate-100 truncate block max-w-[280px]"
          title={ev.judul}
        >
          {ev.judul}
        </span>
      ),
    },
    {
      key: "tanggal_waktu",
      header: "Tanggal",
      render: (ev) => (
        <span className="inline-flex items-center gap-1.5 text-[#64748B] dark:text-slate-400 whitespace-nowrap">
          <i className="bi bi-calendar3 text-xs" aria-hidden="true" />
          {new Date(ev.tanggal_waktu).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </span>
      ),
    },
    {
      key: "total_registrants",
      header: "Peserta",
      align: "center",
      render: (ev) => (
        <span className="font-bold text-[#0F172A] dark:text-slate-100 tabular-nums">
          {ev.total_registrants}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      align: "center",
      render: (ev) => (
        <Badge
          variant={ev.status === "approved" ? "success" : "warning"}
          size="sm"
          dot
        >
          {ev.status === "approved" ? "PUBLISHED" : "DRAFT"}
        </Badge>
      ),
    },
    {
      key: "aksi",
      header: "Aksi",
      align: "right",
      render: (ev) => (
        <Link
          href={`/organizer/pendaftar/${ev.id}`}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#CBD5E1] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-[#4F46E5] dark:text-indigo-400 hover:bg-[#F1F5F9] hover:border-[#4F46E5]/50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
        >
          Kelola
          <i className="bi bi-arrow-right-short" aria-hidden="true" />
        </Link>
      ),
    },
  ];

  return (
    <DashboardLayout
      user={user}
      title="Dashboard Pengurus BEM"
      subtitle={`${user?.name ?? "Pengurus BEM"} — kelola seluruh kegiatan & program BEM El Rahma.`}
      links={[]}
      onLogout={handleLogout}
    >
      <div className="space-y-5 sm:space-y-6 pb-10">
        {/* Welcome Header */}
        <Card className="shadow-[0_2px_8px_rgba(15,23,42,0.06)]">
          <CardBody className="p-6 sm:p-7">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
              <div className="min-w-0 border-l-4 border-l-[#4F46E5] pl-4 sm:pl-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#4F46E5] dark:text-indigo-400 mb-1.5">
                  Dashboard Pengurus BEM
                </p>
                <h2 className="text-2xl sm:text-[28px] font-extrabold text-[#0F172A] dark:text-slate-100 leading-tight tracking-tight">
                  Selamat datang, {user?.name ?? "Penyelenggara"}
                </h2>
                <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1.5 leading-relaxed max-w-xl">
                  Pantau event, pendaftar, dan pendapatan Anda dalam satu tempat.
                  Semua ringkasan kegiatan BEM El Rahma tersedia di sini.
                </p>
              </div>
              <Link
                href="/organizer/create-event"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] active:bg-[#3730A3] text-white text-sm font-semibold shadow-sm shadow-indigo-600/20 transition-colors shrink-0 w-full md:w-auto"
              >
                <i className="bi bi-plus-lg text-base" aria-hidden="true" />
                <span>Buat Event Baru</span>
              </Link>
            </div>
          </CardBody>
        </Card>

        {/* Export Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-900 border border-[#CBD5E1] dark:border-slate-800 rounded-2xl p-5 shadow-[0_1px_3px_rgba(15,23,42,0.06)]">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-[#4F46E5] dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800/60 flex items-center justify-center shrink-0 text-lg">
              <i className="bi bi-file-earmark-bar-graph" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-[#0F172A] dark:text-white">
                Laporan Kegiatan &amp; Evaluasi
              </h2>
              <p className="text-xs sm:text-[13px] text-[#64748B] dark:text-slate-400 mt-0.5 leading-relaxed">
                Unduh rekapitulasi kegiatan, pendaftar, dan keuangan organisasi
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0 w-full sm:w-auto">
            <Button
              variant="outline"
              size="sm"
              disabled={exporting}
              onClick={handleExportPdf}
              className="flex-1 sm:flex-none"
            >
              <i className="bi bi-file-earmark-pdf mr-1 text-[#DC2626]" aria-hidden="true" />
              Ekspor PDF
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={exporting}
              onClick={handleExportExcel}
              className="flex-1 sm:flex-none"
            >
              <i className="bi bi-file-earmark-excel mr-1 text-[#059669]" aria-hidden="true" />
              Ekspor Excel
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
          <StatCard
            title="Event Aktif"
            value={stats?.active_events ?? 0}
            icon="bi-calendar-event"
            variant="primary"
            subtitle="Event yang telah dipublikasikan"
            loading={isLoading}
          />
          <StatCard
            title="Event Draft"
            value={stats?.draft_events ?? 0}
            icon="bi-file-earmark-text"
            variant="secondary"
            subtitle="Event yang belum dipublikasikan"
            loading={isLoading}
          />
          <StatCard
            title="Tiket Terjual"
            value={stats?.tickets_sold ?? 0}
            icon="bi-ticket-perforated"
            variant="success"
            subtitle="Total tiket terdaftar"
            loading={isLoading}
          />
          <StatCard
            title="Estimasi Pendapatan"
            value={formatRupiah(stats?.estimated_revenue ?? 0)}
            icon="bi-cash-coin"
            variant="warning"
            subtitle="Dari tiket lunas"
            loading={isLoading}
          />
        </div>

        {/* Section Event & Tugas Tertunda */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6 items-start">
          <div className="lg:col-span-2 min-w-0">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3 min-w-0">
                  <CardTitle icon="bi-clock-history">Event Terbaru Anda</CardTitle>
                  {!isLoading && recentEvents.length > 0 && (
                    <Badge variant="secondary" size="sm">
                      {recentEvents.length} event
                    </Badge>
                  )}
                </div>
                <Link
                  href="/organizer/events"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#CBD5E1] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-[#4F46E5] dark:text-indigo-400 hover:bg-indigo-50 hover:border-[#4F46E5]/50 dark:hover:bg-indigo-950/40 transition-colors shrink-0"
                >
                  Lihat Semua
                  <i className="bi bi-arrow-right" aria-hidden="true" />
                </Link>
              </CardHeader>

              <CardBody className="p-0">
                <DataTable
                  columns={columns}
                  data={paginatedEvents}
                  keyExtractor={(ev) => ev.id}
                  loading={isLoading}
                  emptyTitle="Belum ada event"
                  emptyMessage="Event yang Anda buat akan tampil di sini. Mulai dengan membuat event pertama Anda."
                  emptyAction={
                    <Link
                      href="/organizer/create-event"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] active:bg-[#3730A3] text-white text-sm font-semibold shadow-sm shadow-indigo-600/20 transition-colors"
                    >
                      <i className="bi bi-plus-lg" aria-hidden="true" />
                      Buat Event Baru
                    </Link>
                  }
                  className="rounded-none border-0 shadow-none"
                />
              </CardBody>

              {totalPages > 1 && (
                <CardFooter className="block p-0">
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    totalRecords={recentEvents.length}
                    onPageChange={setCurrentPage}
                    className="border-t-0"
                  />
                </CardFooter>
              )}
            </Card>
          </div>

          {/* Tugas Tertunda Widget */}
          <div className="lg:col-span-1 min-w-0">
            <Card>
              <CardHeader>
                <CardTitle icon="bi-check2-square">Tugas Tertunda</CardTitle>
                {!isLoading && tasks.length > 0 && (
                  <Badge variant="danger" size="sm" dot>
                    {tasks.length} tugas
                  </Badge>
                )}
              </CardHeader>
              <CardBody className="space-y-3">
                {isLoading ? (
                  <div className="space-y-3 animate-pulse" aria-hidden="true">
                    {[0, 1, 2].map((i) => (
                      <div
                        key={i}
                        className="p-3.5 bg-[#F8FAFC] dark:bg-slate-800/60 border border-[#CBD5E1] dark:border-slate-800 rounded-xl space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <div className="h-5 w-16 bg-slate-200 dark:bg-slate-700 rounded-full" />
                          <div className="h-3 w-14 bg-slate-200 dark:bg-slate-700 rounded" />
                        </div>
                        <div className="h-3.5 w-3/4 bg-slate-200 dark:bg-slate-700 rounded" />
                      </div>
                    ))}
                  </div>
                ) : tasks.length === 0 ? (
                  <div className="text-center py-8 px-3">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-[#059669] dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60 flex items-center justify-center mx-auto mb-3.5 text-2xl">
                      <i className="bi bi-check2-circle" aria-hidden="true" />
                    </div>
                    <p className="text-sm font-bold text-[#0F172A] dark:text-slate-100">
                      Tidak ada tugas tertunda
                    </p>
                    <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 leading-relaxed">
                      Semua tugas selesai. Pekerjaan baru akan muncul di sini.
                    </p>
                  </div>
                ) : (
                  tasks.map((task) => (
                    <div
                      key={task.id}
                      className="p-3.5 bg-[#F8FAFC] dark:bg-slate-800/60 border border-[#CBD5E1] dark:border-slate-800 rounded-xl space-y-2 hover:border-slate-400 dark:hover:border-slate-600 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Badge
                          variant={
                            task.prioritas === "tinggi"
                              ? "danger"
                              : task.prioritas === "normal"
                              ? "info"
                              : "secondary"
                          }
                          size="sm"
                          dot
                        >
                          {task.prioritas.toUpperCase()}
                        </Badge>
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#64748B] dark:text-slate-400 whitespace-nowrap">
                          <i className="bi bi-calendar3" aria-hidden="true" />
                          {formatDateShort(task.deadline)}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-[#0F172A] dark:text-slate-100 leading-snug">
                        {task.judul}
                      </p>
                      <p className="text-[11px] font-medium text-[#64748B] dark:text-slate-400 capitalize">
                        Status: {task.status}
                      </p>
                    </div>
                  ))
                )}
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
