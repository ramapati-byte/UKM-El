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
import { programService } from "@/services/program.service";
import type { ProgramEntity, ProgramQuery, ProgramStatus } from "@/types/program";
import type { BadgeVariant } from "@/types/common";
import { formatDateShort, formatRupiah } from "@/lib/format";

const statusVariantMap: Record<ProgramStatus, BadgeVariant> = {
  draft: "secondary",
  aktif: "success",
  selesai: "primary",
  dibatalkan: "danger",
};

const statusLabelMap: Record<ProgramStatus, string> = {
  draft: "Rencana",
  aktif: "Berjalan",
  selesai: "Selesai",
  dibatalkan: "Ditunda",
};

export default function ProgramsPage() {
  const [programs, setPrograms] = useState<ProgramEntity[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [openCreate, setOpenCreate] = useState(false);
  const [form, setForm] = useState({
    nama: "",
    deskripsi: "",
    divisi: "",
    penanggungJawab: "",
    targetTanggal: "",
    anggaran: "0",
    status: "draft" as ProgramStatus,
    progress: "0",
  });

  const [openProgress, setOpenProgress] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState<ProgramEntity | null>(null);
  const [progressVal, setProgressVal] = useState<number>(0);

  const [query, setQuery] = useState<ProgramQuery>({
    page: 1,
    limit: 10,
    search: "",
    status: "all",
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await programService.list(query);
      setPrograms(res.data);
      setTotal(res.total);
      setError(null);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Gagal memuat data program";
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
      await programService.create({
        nama: form.nama,
        deskripsi: form.deskripsi || undefined,
        periode: String(new Date().getFullYear()),
        target: 100,
        realisasi: Math.min(100, Math.max(0, Number(form.progress) || 0)),
        satuan: "%",
        status: form.status,
        ukmId: "ukm-bem",
        divisi: form.divisi || undefined,
        penanggungJawab: form.penanggungJawab || undefined,
        anggaran: Number(form.anggaran) || 0,
        tanggalMulai: new Date().toISOString().slice(0, 10),
        tanggalSelesai: form.targetTanggal || "",
        createdBy: "user-001",
      });
      setOpenCreate(false);
      setForm({
        nama: "",
        deskripsi: "",
        divisi: "",
        penanggungJawab: "",
        targetTanggal: "",
        anggaran: "0",
        status: "draft",
        progress: "0",
      });
      load();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Gagal membuat program kerja";
      alert(message);
    } finally {
      setSaving(false);
    }
  };

  const handleOpenProgress = (prog: ProgramEntity) => {
    setSelectedProgram(prog);
    setProgressVal(prog.realisasi);
    setOpenProgress(true);
  };

  const handleProgressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProgram) return;
    try {
      await programService.updateProgress(
        selectedProgram.id,
        Math.min(100, Math.max(0, Number(progressVal) || 0))
      );
      setOpenProgress(false);
      setSelectedProgram(null);
      load();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Gagal memperbarui progres";
      alert(message);
    }
  };

  const handleDelete = async (id: string, nama: string) => {
    if (!confirm(`Hapus program kerja "${nama}"?`)) return;
    try {
      await programService.delete(id);
      load();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Gagal menghapus program";
      alert(message);
    }
  };

  const totalPages = Math.ceil(total / (query.limit || 10)) || 1;

  return (
    <AppShell
      title="Program Kerja BEM"
      subtitle="Penyusunan dan monitoring program kerja kabinet"
      breadcrumbs={[
        { label: "Dashboard", href: "/organizer/dashboard" },
        { label: "Program Kerja" },
      ]}
    >
      <div className="space-y-6">
        <PageHeader
          title="Daftar Program Kerja"
          actions={
            <Button onClick={() => setOpenCreate(true)}>
              <i className="bi bi-plus-lg mr-1.5" aria-hidden="true" /> Tambah Proker
            </Button>
          }
        />

        {/* Filter bar */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 shadow-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              icon="bi-search"
              placeholder="Cari program kerja..."
              value={query.search || ""}
              onChange={(e) =>
                setQuery((q) => ({ ...q, search: e.target.value, page: 1 }))
              }
            />
            <Select
              value={query.status || "all"}
              onChange={(v: string) =>
                setQuery((q) => ({ ...q, status: v as ProgramStatus | "all", page: 1 }))
              }
            >
              <option value="all">Semua Status</option>
              <option value="draft">Rencana</option>
              <option value="aktif">Berjalan</option>
              <option value="selesai">Selesai</option>
              <option value="dibatalkan">Ditunda</option>
            </Select>
            <Button
              variant="outline"
              onClick={() =>
                setQuery({
                  page: 1,
                  limit: 10,
                  search: "",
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
                  key: "nama",
                  label: "Program Kerja",
                  render: (row) => (
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {row.nama}
                      </p>
                      <p className="text-xs text-slate-500">
                        {[row.divisi, row.penanggungJawab].filter(Boolean).join(" • ") || "-"}
                      </p>
                    </div>
                  ),
                },
                {
                  key: "anggaran",
                  label: "Anggaran",
                  align: "right",
                  render: (row) => (
                    <span className="font-semibold tabular-nums text-xs">
                      {formatRupiah(row.anggaran ?? 0)}
                    </span>
                  ),
                },
                {
                  key: "tanggalSelesai",
                  label: "Target Tanggal",
                  render: (row) =>
                    row.tanggalSelesai ? formatDateShort(row.tanggalSelesai) : "-",
                },
                {
                  key: "progres",
                  label: "Progres",
                  render: (row) => {
                    const percent = Math.min(100, Math.max(0, Number(row.realisasi) || 0));
                    return (
                      <div className="w-36 space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-indigo-600 dark:text-indigo-400 font-bold">
                            {percent}%
                          </span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full transition-all duration-300"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    );
                  },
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
              ]}
              data={programs}
              rowActions={[
                {
                  label: "Update Progres",
                  onClick: (row) => handleOpenProgress(row),
                },
                {
                  label: "Hapus",
                  variant: "danger",
                  onClick: (row) => handleDelete(row.id, row.nama),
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

        {/* Modal Tambah Proker — aligned to programs table */}
        <Modal
          open={openCreate}
          onClose={() => setOpenCreate(false)}
          title="Tambah Program Kerja Baru"
          size="lg"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Nama Program Kerja"
              value={form.nama}
              onChange={(e) => setForm({ ...form, nama: e.target.value })}
              placeholder="Contoh: Seminar Nasional Teknologi & AI"
              required
            />

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Deskripsi Program
              </label>
              <textarea
                rows={3}
                value={form.deskripsi}
                onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
                placeholder="Tujuan dan gambaran singkat program kerja"
                className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:border-indigo-500 focus:ring-indigo-500/20"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Divisi"
                value={form.divisi}
                onChange={(e) => setForm({ ...form, divisi: e.target.value })}
                placeholder="Contoh: Riset & Akademik"
              />
              <Input
                label="Penanggung Jawab"
                value={form.penanggungJawab}
                onChange={(e) =>
                  setForm({ ...form, penanggungJawab: e.target.value })
                }
                placeholder="Nama ketua pelaksana"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Target Tanggal"
                type="date"
                value={form.targetTanggal}
                onChange={(e) =>
                  setForm({ ...form, targetTanggal: e.target.value })
                }
              />
              <Input
                label="Anggaran (Rp)"
                type="number"
                min="0"
                value={form.anggaran}
                onChange={(e) =>
                  setForm({ ...form, anggaran: e.target.value })
                }
              />
              <Select
                label="Status"
                value={form.status}
                onChange={(v: string) =>
                  setForm({ ...form, status: v as ProgramStatus })
                }
              >
                <option value="draft">Rencana</option>
                <option value="aktif">Berjalan</option>
                <option value="selesai">Selesai</option>
                <option value="dibatalkan">Ditunda</option>
              </Select>
            </div>

            <Input
              label="Progres Awal (%)"
              type="number"
              min="0"
              max="100"
              value={form.progress}
              onChange={(e) => setForm({ ...form, progress: e.target.value })}
            />

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpenCreate(false)}
              >
                Batal
              </Button>
              <Button type="submit" loading={saving} icon="bi-save">
                Simpan Proker
              </Button>
            </div>
          </form>
        </Modal>

        {/* Modal Update Progres */}
        <Modal
          open={openProgress}
          onClose={() => setOpenProgress(false)}
          title={`Update Progres: ${selectedProgram?.nama ?? ""}`}
        >
          <form onSubmit={handleProgressSubmit} className="space-y-4">
            <Input
              label="Progres Realisasi (0 - 100%)"
              type="number"
              min="0"
              max="100"
              value={progressVal}
              onChange={(e) => setProgressVal(Number(e.target.value))}
              required
            />

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpenProgress(false)}
              >
                Batal
              </Button>
              <Button type="submit" icon="bi-check2">
                Simpan Progres
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </AppShell>
  );
}
