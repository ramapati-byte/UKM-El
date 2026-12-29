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
import { letterService } from "@/services/letter.service";
import type {
  LetterEntity,
  LetterQuery,
  LetterType,
  LetterStatus,
} from "@/types/letter";
import type { BadgeVariant } from "@/types/common";
import { formatDateShort } from "@/lib/format";

const statusVariantMap: Record<string, BadgeVariant> = {
  draft: "secondary",
  terkirim: "success",
  arsip: "info",
  diajukan: "info",
  disetujui: "success",
  ditolak: "danger",
  diarsip: "info",
};

const statusLabelMap: Record<string, string> = {
  draft: "Draft",
  terkirim: "Terkirim",
  arsip: "Arsip",
  diajukan: "Diajukan",
  disetujui: "Disetujui",
  ditolak: "Ditolak",
  diarsip: "Arsip",
};

const jenisLabelMap: Record<string, string> = {
  masuk: "Surat Masuk",
  surat_masuk: "Surat Masuk",
  keluar: "Surat Keluar",
  surat_keluar: "Surat Keluar",
  keputusan: "Surat Keputusan (SK)",
  tugas: "Surat Tugas",
};

export default function LettersPage() {
  const [letters, setLetters] = useState<LetterEntity[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState<{
    nomorSurat: string;
    jenis: LetterType;
    perihal: string;
    tujuan: string;
    isiSurat: string;
    tanggalSurat: string;
    status: LetterStatus;
  }>({
    nomorSurat: "",
    jenis: "keluar",
    perihal: "",
    tujuan: "",
    isiSurat: "",
    tanggalSurat: new Date().toISOString().split("T")[0],
    status: "draft",
  });

  const [query, setQuery] = useState<LetterQuery>({
    page: 1,
    limit: 10,
    search: "",
    jenis: "all",
    status: "all",
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await letterService.list(query);
      setLetters(res.data);
      setTotal(res.total);
      setError(null);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Gagal memuat data surat";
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
      await letterService.create({
        nomorSurat: form.nomorSurat.trim() || undefined,
        jenis: form.jenis,
        perihal: form.perihal,
        tujuan: form.tujuan.trim() || undefined,
        isiSurat: form.isiSurat.trim() || undefined,
        tanggalSurat: form.tanggalSurat,
        status: form.status,
      });
      setOpen(false);
      setForm({
        nomorSurat: "",
        jenis: "keluar",
        perihal: "",
        tujuan: "",
        isiSurat: "",
        tanggalSurat: new Date().toISOString().split("T")[0],
        status: "draft",
      });
      load();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Gagal membuat surat";
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, perihal: string) => {
    if (!confirm(`Hapus surat "${perihal}"?`)) return;
    try {
      await letterService.delete(id);
      load();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Gagal menghapus surat";
      setError(message);
    }
  };

  const totalPages = Math.ceil(total / (query.limit || 10)) || 1;

  return (
    <AppShell title="Surat Menyurat" subtitle="Kelola surat masuk, keluar, keputusan, dan tugas BEM">
      <div className="space-y-6">
        <PageHeader
          title="Daftar Surat"
          actions={
            <Button onClick={() => setOpen(true)}>
              <i className="bi bi-plus-lg mr-1.5" aria-hidden="true" /> Buat Surat
            </Button>
          }
        />

        {/* Filter bar */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 shadow-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <Input
              icon="bi-search"
              placeholder="Cari perihal atau nomor..."
              value={query.search || ""}
              onChange={(e) =>
                setQuery((q) => ({ ...q, search: e.target.value, page: 1 }))
              }
            />
            <Select
              value={query.jenis || "all"}
              onChange={(v: string) =>
                setQuery((q) => ({ ...q, jenis: v as LetterType | "all", page: 1 }))
              }
            >
              <option value="all">Semua Jenis</option>
              <option value="keluar">Surat Keluar</option>
              <option value="masuk">Surat Masuk</option>
              <option value="keputusan">Surat Keputusan (SK)</option>
              <option value="tugas">Surat Tugas</option>
            </Select>
            <Select
              value={query.status || "all"}
              onChange={(v: string) =>
                setQuery((q) => ({ ...q, status: v as LetterStatus | "all", page: 1 }))
              }
            >
              <option value="all">Semua Status</option>
              <option value="draft">Draft</option>
              <option value="terkirim">Terkirim</option>
              <option value="arsip">Arsip</option>
            </Select>
            <Button
              variant="outline"
              onClick={() =>
                setQuery({
                  page: 1,
                  limit: 10,
                  search: "",
                  jenis: "all",
                  status: "all",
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
                  key: "nomorSurat",
                  label: "Nomor Surat",
                  render: (row) => (
                    <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      {row.nomorSurat}
                    </span>
                  ),
                },
                {
                  key: "jenis",
                  label: "Jenis",
                  render: (row) => (
                    <Badge variant={row.jenis === "masuk" || row.jenis === "surat_masuk" ? "info" : "primary"} size="sm">
                      {jenisLabelMap[row.jenis] ?? row.jenis}
                    </Badge>
                  ),
                },
                {
                  key: "perihal",
                  label: "Perihal & Tujuan",
                  render: (row) => (
                    <div className="max-w-xs">
                      <p className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {row.perihal}
                      </p>
                      {row.tujuan && (
                        <p className="text-xs text-slate-500 truncate">
                          Tujuan/Pengirim: {row.tujuan}
                        </p>
                      )}
                    </div>
                  ),
                },
                {
                  key: "status",
                  label: "Status",
                  render: (row) => (
                    <Badge
                      variant={statusVariantMap[row.status] ?? "secondary"}
                      size="sm"
                      dot
                    >
                      {statusLabelMap[row.status] ?? row.status}
                    </Badge>
                  ),
                },
                {
                  key: "tanggalSurat",
                  label: "Tanggal",
                  render: (row) => formatDateShort(row.tanggalSurat),
                },
              ]}
              data={letters}
              rowActions={[
                {
                  label: "Detail & Cetak",
                  onClick: (row) => {
                    window.location.href = `/organizer/letters/${row.id}`;
                  },
                },
                {
                  label: "Hapus",
                  variant: "danger",
                  onClick: (row) => handleDelete(row.id, row.perihal),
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

        {/* Modal Buat Surat — aligned to letters table */}
        <Modal open={open} onClose={() => setOpen(false)} title="Buat Surat Baru" size="lg">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Nomor Surat (Opsional)"
                value={form.nomorSurat}
                onChange={(e) => setForm({ ...form, nomorSurat: e.target.value })}
                placeholder="Kosongkan untuk generate otomatis"
              />
              <Select
                label="Jenis Surat"
                required
                value={form.jenis}
                onChange={(v: string) =>
                  setForm({ ...form, jenis: v as LetterType })
                }
              >
                <option value="keluar">Surat Keluar</option>
                <option value="masuk">Surat Masuk</option>
                <option value="keputusan">Surat Keputusan (SK)</option>
                <option value="tugas">Surat Tugas</option>
              </Select>
            </div>

            <Input
              label="Perihal Surat"
              value={form.perihal}
              onChange={(e) => setForm({ ...form, perihal: e.target.value })}
              placeholder="Contoh: Permohonan Peminjaman Ruang Aula"
              required
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label={form.jenis === "masuk" ? "Pengirim Surat" : "Tujuan Surat"}
                value={form.tujuan}
                onChange={(e) => setForm({ ...form, tujuan: e.target.value })}
                placeholder={
                  form.jenis === "masuk"
                    ? "Contoh: Bagian Kemahasiswaan"
                    : "Contoh: Ketua STIKOM El Rahma"
                }
              />
              <Input
                label="Tanggal Surat"
                type="date"
                value={form.tanggalSurat}
                onChange={(e) =>
                  setForm({ ...form, tanggalSurat: e.target.value })
                }
                required
              />
              <Select
                label="Status"
                value={form.status}
                onChange={(v: string) =>
                  setForm({ ...form, status: v as LetterStatus })
                }
              >
                <option value="draft">Draft</option>
                <option value="terkirim">Terkirim</option>
                <option value="arsip">Arsip</option>
              </Select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Isi Surat
              </label>
              <textarea
                rows={5}
                value={form.isiSurat}
                onChange={(e) => setForm({ ...form, isiSurat: e.target.value })}
                placeholder="Tuliskan isi lengkap surat..."
                className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:border-indigo-500 focus:ring-indigo-500/20"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" loading={saving} icon="bi-save">
                Simpan Surat
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </AppShell>
  );
}
