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
  tickets_sold?: number;
  estimated_revenue?: number;
}

interface RecentEvent {
  id: number;
  judul: string;
  tanggal_waktu: string;
  total_registrants: number;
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
          className="font-semibold text-slate-900 dark:text-slate-100 truncate block max-w-[280px]"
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
        <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400 whitespace-nowrap text-xs">
          <i className="bi bi-calendar3 text-indigo-500" aria-hidden="true" />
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
        <Badge variant="primary" size="sm">
          {ev.total_registrants} orang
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
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-600 hover:text-white transition-colors whitespace-nowrap"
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
      title="Dashboard Pengurus"
      subtitle={`Kelola kegiatan & program BEM El Rahma`}
      links={[]}
      onLogout={handleLogout}
    >
      <div className="space-y-6 pb-10">
        {/* Vibrant Welcome Banner with Compact Actions */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 text-white p-6 sm:p-8 shadow-lg shadow-indigo-600/15">
          <div className="absolute -top-12 -right-12 w-52 h-52 rounded-full bg-[#ffce31]/25 blur-2xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[#ffce31] text-[11px] font-extrabold uppercase tracking-wider">
                <i className="bi bi-lightning-charge-fill" aria-hidden="true" />
                Pengurus BEM El Rahma
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Hai, {user?.name ?? "Penyelenggara"}!
              </h2>
              <p className="text-xs sm:text-sm text-indigo-100 max-w-xl leading-relaxed">
                Pantau event aktif, pendaftar, dan ringkasan kegiatan kabinet dengan lebih ringkas.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                href="/organizer/create-event"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#ffce31] hover:bg-[#f2c124] text-[#163a4c] text-sm font-extrabold shadow-md transition-all hover:-translate-y-0.5"
              >
                <i className="bi bi-plus-lg" aria-hidden="true" />
                <span>Buat Event Baru</span>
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

        {/* 3 Crisp Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
          <StatCard
            title="Total Event"
            value={stats?.active_events ?? 0}
            icon="bi-calendar-event"
            variant="primary"
            subtitle="Event yang dikelola"
            loading={isLoading}
          />
          <StatCard
            title="Tiket Terjual"
            value={stats?.tickets_sold ?? 0}
            icon="bi-ticket-perforated"
            variant="success"
            subtitle="Peserta terdaftar"
            loading={isLoading}
          />
          <StatCard
            title="Estimasi Pendapatan"
            value={formatRupiah(stats?.estimated_revenue ?? 0)}
            icon="bi-cash-coin"
            variant="sunrise"
            subtitle="Dari tiket lunas"
            loading={isLoading}
          />
        </div>

        {/* Section Event & Tugas */}
        <div className={`grid grid-cols-1 ${tasks.length > 0 ? "lg:grid-cols-3" : ""} gap-6 items-start`}>
          <div className={tasks.length > 0 ? "lg:col-span-2 min-w-0" : "min-w-0"}>
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3 min-w-0">
                  <CardTitle icon="bi-clock-history">Event Terbaru</CardTitle>
                  {!isLoading && recentEvents.length > 0 && (
                    <Badge variant="primary" size="sm">
                      {recentEvents.length} event
                    </Badge>
                  )}
                </div>
                <Link
                  href="/organizer/events"
                  className="text-xs font-bold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 inline-flex items-center gap-1"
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
                  emptyMessage="Yuk mulai buat event pertama BEM El Rahma!"
                  emptyAction={
                    <Link
                      href="/organizer/create-event"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-xs"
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

          {tasks.length > 0 && (
            <div className="lg:col-span-1 min-w-0">
              <Card>
                <CardHeader>
                  <CardTitle icon="bi-check2-square">Tugas Tertunda</CardTitle>
                  <Badge variant="danger" size="sm" dot>
                    {tasks.length}
                  </Badge>
                </CardHeader>
                <CardBody className="space-y-3">
                  {tasks.map((task) => (
                    <div
                      key={task.id}
                      className="p-3.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 rounded-xl space-y-2"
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
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          <i className="bi bi-calendar3" aria-hidden="true" />
                          {formatDateShort(task.deadline)}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                        {task.judul}
                      </p>
                    </div>
                  ))}
                </CardBody>
              </Card>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
