// services/dashboard.service.ts — Kontrak & adapter Dasbor (FE-9)

import type {
  DashboardStats,
  DashboardService,
  DashboardWidget,
  TaskItem,
} from "../types/dashboard";
import api from "../lib/api";
import { isMockEnabled } from "../lib/env";
import { getStoredUser } from "../lib/session";
import { buildSimplePdfBlob, buildCsvBlob } from "../lib/pdf";
import { MOCK_DASHBOARD_STATS, MOCK_DASHBOARD_TASKS } from "../mocks/dashboard.mock";

class DashboardMockService implements DashboardService {
  async getStats(ukmId?: string): Promise<DashboardStats> {
    return { ...MOCK_DASHBOARD_STATS, ukmId: ukmId ?? MOCK_DASHBOARD_STATS.ukmId };
  }

  async getWidgets(_ukmId?: string): Promise<DashboardWidget[]> {
    return [
      { id: "widget-1", judul: "Total Anggota", tipe: "statcard", data: { value: MOCK_DASHBOARD_STATS.totalAnggota }, updatedAt: new Date().toISOString() },
      { id: "widget-2", judul: "Total Kegiatan", tipe: "statcard", data: { value: MOCK_DASHBOARD_STATS.totalKegiatan }, updatedAt: new Date().toISOString() },
      { id: "widget-3", judul: "Total Anggaran", tipe: "statcard", data: { value: MOCK_DASHBOARD_STATS.totalAnggaran }, updatedAt: new Date().toISOString() },
      { id: "widget-4", judul: "Tugas Tertunda", tipe: "statcard", data: { value: MOCK_DASHBOARD_STATS.tugasTertunda }, updatedAt: new Date().toISOString() },
    ];
  }

  async getTasks(_ukmId?: string): Promise<TaskItem[]> {
    return [...MOCK_DASHBOARD_TASKS];
  }

  async exportPdf(): Promise<Blob> {
    return new Blob(["PDF"], { type: "application/pdf" });
  }

  async exportExcel(): Promise<Blob> {
    return new Blob(["Excel"], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  }
}

class DashboardRealService implements DashboardService {
  async getStats(ukmId?: string): Promise<DashboardStats> {
    const role = getStoredUser()?.role;
    if (role === "superadmin") {
      try {
        const res = await api.get<{
          stats?: {
            active_students?: number;
            total_students?: number;
            active_organizers?: number;
            published_events?: number;
            pending_events?: number;
          };
        }>("/admin/dashboard/stats");
        const s = res.data?.stats || {};
        return {
          totalAnggota: Number(s.active_students ?? s.total_students ?? 0),
          totalKegiatan: Number((s.published_events ?? 0) + (s.pending_events ?? 0)),
          totalAnggaran: 0,
          tugasTertunda: Number(s.pending_events ?? 0),
          ukmId,
        };
      } catch {
        // fallback ke organizer stats
      }
    }

    const res = await api.get<{
      stats?: {
        active_events?: number;
        draft_events?: number;
        tickets_sold?: number;
        estimated_revenue?: number;
      };
    }>("/events/organizer/stats");
    const s = res.data?.stats || {};
    return {
      totalAnggota: Number(s.tickets_sold ?? 0),
      totalKegiatan: Number((s.active_events ?? 0) + (s.draft_events ?? 0)),
      totalAnggaran: Number(s.estimated_revenue ?? 0),
      tugasTertunda: Number(s.draft_events ?? 0),
      ukmId,
    };
  }

  async getWidgets(ukmId?: string): Promise<DashboardWidget[]> {
    const stats = await this.getStats(ukmId);
    const now = new Date().toISOString();
    return [
      { id: "widget-1", judul: "Total Anggota", tipe: "statcard", data: { value: stats.totalAnggota }, updatedAt: now },
      { id: "widget-2", judul: "Total Kegiatan", tipe: "statcard", data: { value: stats.totalKegiatan }, updatedAt: now },
      { id: "widget-3", judul: "Total Anggaran", tipe: "statcard", data: { value: stats.totalAnggaran }, updatedAt: now },
      { id: "widget-4", judul: "Tugas Tertunda", tipe: "statcard", data: { value: stats.tugasTertunda }, updatedAt: now },
    ];
  }

  async getTasks(): Promise<TaskItem[]> {
    const tasks: TaskItem[] = [];
    const [evRes, progRes, loanRes] = await Promise.allSettled([
      api.get<{
        data?: Array<{
          id: number;
          judul: string;
          tanggal_waktu: string;
          status: string;
          lpj_data?: { status?: string } | null;
        }>;
      }>("/events/manage", { params: { limit: 20 } }),
      api.get<{
        data?: Array<{
          id: number;
          nama_program: string;
          target_tanggal?: string | null;
          status: string;
          progress?: number;
        }>;
      }>("/organizer/programs"),
      api.get<{
        data?: Array<{
          id: number;
          nama_barang?: string;
          nama_peminjam?: string;
          tanggal_kembali_rencana?: string | null;
          status: string;
        }>;
      }>("/organizer/inventory/loans"),
    ]);

    if (evRes.status === "fulfilled") {
      for (const ev of evRes.value.data?.data ?? []) {
        if (ev.status === "draft") {
          tasks.push({
            id: `ev-draft-${ev.id}`,
            judul: `Tinjau/Ajukan Event: ${ev.judul}`,
            deadline: ev.tanggal_waktu,
            prioritas: "tinggi",
            status: "belum",
          });
        } else if (
          ev.status === "approved" &&
          new Date(ev.tanggal_waktu) < new Date() &&
          (!ev.lpj_data || ev.lpj_data.status === "draft")
        ) {
          tasks.push({
            id: `ev-lpj-${ev.id}`,
            judul: `Lengkapi LPJ: ${ev.judul}`,
            deadline: ev.tanggal_waktu,
            prioritas: "tinggi",
            status: "proses",
          });
        }
      }
    }

    if (loanRes.status === "fulfilled") {
      for (const loan of loanRes.value.data?.data ?? []) {
        if (loan.status === "diajukan") {
          tasks.push({
            id: `loan-${loan.id}`,
            judul: `Approval Pinjaman: ${loan.nama_barang || "Inventaris"} (${loan.nama_peminjam || "-"})`,
            deadline: loan.tanggal_kembali_rencana || new Date().toISOString(),
            prioritas: "normal",
            status: "belum",
          });
        }
      }
    }

    if (progRes.status === "fulfilled") {
      for (const prog of progRes.value.data?.data ?? []) {
        if (prog.status === "rencana" || (prog.status === "berjalan" && (prog.progress ?? 0) < 100)) {
          tasks.push({
            id: `prog-${prog.id}`,
            judul: `Proker: ${prog.nama_program} (${prog.progress ?? 0}%)`,
            deadline: prog.target_tanggal || new Date().toISOString(),
            prioritas: prog.status === "berjalan" ? "normal" : "rendah",
            status: prog.status === "berjalan" ? "proses" : "belum",
          });
        }
      }
    }

    return tasks.slice(0, 6);
  }

  async exportPdf(): Promise<Blob> {
    const stats = await this.getStats();
    return buildSimplePdfBlob("Laporan Ringkasan Dashboard BEM El Rahma", [
      `Tanggal Cetak  : ${new Date().toLocaleDateString("id-ID")}`,
      `Total Anggota  : ${stats.totalAnggota}`,
      `Total Kegiatan : ${stats.totalKegiatan}`,
      `Total Anggaran : Rp ${stats.totalAnggaran.toLocaleString("id-ID")}`,
      `Tugas Tertunda : ${stats.tugasTertunda}`,
    ]);
  }

  async exportExcel(): Promise<Blob> {
    const stats = await this.getStats();
    return buildCsvBlob(
      ["Metrik", "Nilai"],
      [
        ["Total Anggota", stats.totalAnggota],
        ["Total Kegiatan", stats.totalKegiatan],
        ["Total Anggaran", stats.totalAnggaran],
        ["Tugas Tertunda", stats.tugasTertunda],
      ]
    );
  }
}

const mockAdapter = new DashboardMockService();
const realAdapter = new DashboardRealService();

export const dashboardService: DashboardService = new Proxy({} as DashboardService, {
  get(_target, prop: keyof DashboardService) {
    const adapter = isMockEnabled() ? mockAdapter : realAdapter;
    const value = adapter[prop];
    if (typeof value === "function") return value.bind(adapter);
    return value;
  },
});