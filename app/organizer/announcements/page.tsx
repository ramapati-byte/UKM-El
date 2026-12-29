"use client";

import { useEffect, useState, useCallback } from "react";
import AppShell from "@/components/shell/AppShell";
import PageHeader from "@/components/ui/PageHeader";
import DataTable from "@/components/ui/DataTable";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Badge from "@/components/ui/Badge";
import Pagination from "@/components/ui/Pagination";
import { announcementService } from "@/services/announcement.service";
import type {
  AnnouncementEntity,
  AnnouncementQuery,
} from "@/types/announcement";
import { formatDateShort } from "@/lib/format";

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<AnnouncementEntity[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    judul: "",
    isi: "",
    kategori: "Umum",
    status: "published" as "published" | "draft",
    isPinned: false,
  });

  const [query, setQuery] = useState<AnnouncementQuery>({
    page: 1,
    limit: 10,
    search: "",
    audience: "all",
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await announcementService.list(query);
      setAnnouncements(res.data);
      setTotal(res.total);
      setError(null);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Gagal memuat data pengumuman";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const today = new Date().toISOString().split("T")[0];
      await announcementService.create({
        judul: form.judul,
        isi: form.isi,
        audience: "semua",
        kategori: form.kategori,
        isPinned: form.isPinned,
        tanggalMulai: today,
        tanggalBerakhir: today,
        isActive: form.status === "published",
      });
      setOpen(false);
      setForm({
        judul: "",
        isi: "",
        kategori: "Umum",
        status: "published",
        isPinned: false,
      });
      load();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Gagal membuat pengumuman";
      alert(message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id: string) => {
    try {
      await announcementService.toggleActive(id);
      load();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Gagal mengubah status";
      alert(message);
    }
  };

  const handleDelete = async (id: string, judul: string) => {
    if (!confirm(`Hapus pengumuman "${judul}"?`)) return;
    try {
      await announcementService.delete(id);
      load();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Gagal menghapus pengumuman";
      alert(message);
    }
  };

  const totalPages = Math.ceil(total / (query.limit || 10)) || 1;

  return (
    <AppShell
      title="Pengumuman & Warta"
      subtitle="Publikasi informasi resmi BEM El Rahma"
      breadcrumbs={[
        { label: "Dashboard", href: "/organizer/dashboard" },
        { label: "Pengumuman" },
      ]}
    >
      <div className="space-y-6">
        <PageHeader
          title="Daftar Pengumuman"
          actions={
            <Button onClick={() => setOpen(true)}>
              <i className="bi bi-megaphone mr-1.5" aria-hidden="true" /> Tambah Pengumuman
            </Button>
          }
        />

        {/* Filter Bar */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 shadow-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              icon="bi-search"
              placeholder="Cari judul pengumuman..."
              value={query.search || ""}
              onChange={(e) =>
                setQuery((q) => ({ ...q, search: e.target.value, page: 1 }))
              }
            />
            <Select
              value={
                query.isActive === undefined
                  ? "all"
                  : query.isActive
                  ? "published"
                  : "draft"
              }
              onChange={(v: string) =>
                setQuery((q) => ({
                  ...q,
                  isActive: v === "all" ? undefined : v === "published",
                  page: 1,
                }))
              }
            >
              <option value="all">Semua Status</option>
              <option value="published">Dipublikasikan</option>
              <option value="draft">Draft</option>
            </Select>
            <Button
              variant="outline"
              onClick={() =>
                setQuery({
                  page: 1,
                  limit: 10,
                  search: "",
                  audience: "all",
                })
              }
            >
              <i className="bi bi-arrow-counterclockwise mr-1.5" aria-hidden="true" />
              Reset Filter
            </Button>
          </div>
        </div>

        {error ? (
          <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
            <p className="text-rose-600 mb-4">{error}</p>
            <Button onClick={load}>Coba Lagi</Button>
          </div>
        ) : (
          <div className="space-y-4">
            <DataTable
              loading={loading}
              columns={[
                {
                  key: "judul",
                  label: "Pengumuman",
                  render: (row) => (
                    <div>
                      <div className="flex items-center gap-2">
                        {row.isPinned && (
                          <i className="bi bi-pin-angle-fill text-amber-500 text-xs" aria-hidden="true" />
                        )}
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {row.judul}
                        </p>
                      </div>
                      <p className="text-xs text-slate-500 line-clamp-1 max-w-md">
                        {row.isi}
                      </p>
                    </div>
                  ),
                },
                {
                  key: "kategori",
                  label: "Kategori",
                  render: (row) => (
                    <Badge variant="info" size="sm">
                      {row.kategori || "Umum"}
                    </Badge>
                  ),
                },
                {
                  key: "isActive",
                  label: "Status",
                  render: (row) => (
                    <Badge variant={row.isActive ? "success" : "secondary"} size="sm" dot>
                      {row.isActive ? "Published" : "Draft"}
                    </Badge>
                  ),
                },
                {
                  key: "dibuatPada",
                  label: "Tanggal",
                  render: (row) => formatDateShort(row.dibuatPada),
                },
              ]}
              data={announcements}
              rowActions={[
                {
                  label: (row) => (row.isActive ? "Jadikan Draft" : "Publikasikan"),
                  onClick: (row) => handleToggle(row.id),
                },
                {
                  label: "Hapus",
                  variant: "danger",
                  onClick: (row) => handleDelete(row.id, row.judul),
                },
              ]}
            />

            {totalPages > 1 && (
              <Pagination
                currentPage={query.page || 1}
                totalPages={totalPages}
                totalRecords={total}
                onPageChange={(page) => setQuery((q) => ({ ...q, page }))}
              />
            )}
          </div>
        )}

        {/* Modal Tambah Pengumuman — aligned to announcements table */}
        <Modal
          open={open}
          onClose={() => setOpen(false)}
          title="Tambah Pengumuman Baru"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Judul Pengumuman"
              value={form.judul}
              onChange={(e) => setForm({ ...form, judul: e.target.value })}
              placeholder="Contoh: Jadwal Rapat Koordinasi Mingguan"
              required
            />

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Isi Pengumuman <span className="text-rose-500">*</span>
              </label>
              <textarea
                value={form.isi}
                onChange={(e) => setForm({ ...form, isi: e.target.value })}
                rows={4}
                className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:border-indigo-500 focus:ring-indigo-500/20"
                placeholder="Tuliskan isi pengumuman secara rinci..."
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Kategori"
                value={form.kategori}
                onChange={(v: string) => setForm({ ...form, kategori: v })}
              >
                <option value="Umum">Umum</option>
                <option value="Akademik">Akademik</option>
                <option value="Event">Event &amp; Seminar</option>
                <option value="Rekrutmen">Rekrutmen</option>
                <option value="Internal">Internal Pengurus</option>
              </Select>
              <Select
                label="Status Publikasi"
                value={form.status}
                onChange={(v: string) =>
                  setForm({ ...form, status: v as "published" | "draft" })
                }
              >
                <option value="published">Published (Langsung Tayang)</option>
                <option value="draft">Draft</option>
              </Select>
            </div>

            <label className="flex items-center gap-2.5 cursor-pointer text-sm text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={form.isPinned}
                onChange={(e) => setForm({ ...form, isPinned: e.target.checked })}
                className="w-4 h-4 rounded text-indigo-600"
              />
              <span>Sematkan pengumuman di paling atas (Pin)</span>
            </label>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" loading={saving} icon="bi-broadcast">
                Simpan Pengumuman
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </AppShell>
  );
}
