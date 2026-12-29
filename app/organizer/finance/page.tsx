"use client";

import { useCallback, useEffect, useState } from "react";
import AppShell from "@/components/shell/AppShell";
import PageHeader from "@/components/ui/PageHeader";
import DataTable from "@/components/ui/DataTable";
import type { Column } from "@/components/ui/DataTable";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Badge from "@/components/ui/Badge";
import StatCard from "@/components/ui/StatCard";
import Pagination from "@/components/ui/Pagination";
import { financeService } from "@/services/finance.service";
import type {
  FinanceTransaction,
  FinanceQuery,
  FinanceStatus,
  FinanceType,
  FinanceCategory,
} from "@/types/finance";
import type { BadgeVariant } from "@/types/common";
import { formatRupiah, formatDateShort } from "@/lib/format";

const STATUS_VARIANT: Record<FinanceStatus, BadgeVariant> = {
  diajukan: "info",
  disetujui: "success",
  ditolak: "danger",
  dicairkan: "primary",
  dibatalkan: "secondary",
};

const STATUS_LABEL: Record<FinanceStatus, string> = {
  diajukan: "Diajukan",
  disetujui: "Disetujui",
  ditolak: "Ditolak",
  dicairkan: "Dicairkan",
  dibatalkan: "Dibatalkan",
};

const JENIS_VARIANT: Record<FinanceType, BadgeVariant> = {
  pemasukan: "success",
  pengeluaran: "danger",
};

const JENIS_LABEL: Record<FinanceType, string> = {
  pemasukan: "Pemasukan",
  pengeluaran: "Pengeluaran",
};

interface TransactionRow {
  id: string;
  nomorTransaksi: string;
  jenis: FinanceType;
  kategori: string;
  nominal: number;
  deskripsi: string;
  buktiFile?: string | null;
  catatan?: string | null;
  status: FinanceStatus;
  tanggalTransaksi: string;
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

const getTodayDate = () => new Date().toISOString().split("T")[0];

export default function FinancePage() {
  const [transactions, setTransactions] = useState<FinanceTransaction[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    nomorTransaksi: "",
    jenis: "pemasukan" as FinanceType,
    kategori: "operasional" as FinanceCategory,
    status: "diajukan" as FinanceStatus,
    nominal: "",
    deskripsi: "",
    tanggalTransaksi: getTodayDate(),
    buktiFile: "",
    catatan: "",
  });
  const [query, setQuery] = useState<FinanceQuery>({ page: 1, limit: 10 });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await financeService.list(query);
      setTransactions(res.data);
      setTotal(res.total);
      setError(null);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Gagal memuat data keuangan";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  const handleBuktiUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert("Ukuran file bukti maksimal 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, buktiFile: String(reader.result || "") }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await financeService.create({
        nomorTransaksi: form.nomorTransaksi.trim() || undefined,
        jenis: form.jenis,
        kategori: form.kategori,
        status: form.status,
        nominal: Number(form.nominal),
        deskripsi: form.deskripsi,
        tanggalTransaksi: form.tanggalTransaksi || getTodayDate(),
        buktiFile: form.buktiFile.trim() || null,
        catatan: form.catatan.trim() || null,
      });
      setOpen(false);
      setForm({
        nomorTransaksi: "",
        jenis: "pemasukan",
        kategori: "operasional",
        status: "diajukan",
        nominal: "",
        deskripsi: "",
        tanggalTransaksi: getTodayDate(),
        buktiFile: "",
        catatan: "",
      });
      load();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Gagal membuat transaksi";
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  const handleApprove = async (
    id: string,
    status: "disetujui" | "ditolak"
  ) => {
    try {
      await financeService.updateStatus(id, {
        status,
        catatan: status === "disetujui" ? "Disetujui" : "Ditolak",
      });
      load();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Gagal memperbarui status";
      setError(message);
    }
  };

  const handleDelete = async (id: string, nomor: string) => {
    if (!confirm(`Hapus transaksi "${nomor}"?`)) return;
    try {
      await financeService.delete(id);
      load();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Gagal menghapus transaksi";
      setError(message);
    }
  };

  const handleExportPdf = async () => {
    setExporting(true);
    try {
      const blob = await financeService.exportPdf();
      downloadBlob(blob, "laporan-keuangan.pdf");
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Gagal mengekspor PDF";
      setError(message);
    } finally {
      setExporting(false);
    }
  };

  const handleExportExcel = async () => {
    setExporting(true);
    try {
      const blob = await financeService.exportExcel();
      downloadBlob(blob, "laporan-keuangan.xlsx");
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Gagal mengekspor Excel";
      setError(message);
    } finally {
      setExporting(false);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery((prev) => ({ ...prev, search: e.target.value, page: 1 }));
  };

  const handleFilterChange = (
    key: "jenis" | "status" | "kategori",
    value: string
  ) => {
    setQuery((prev) => ({ ...prev, [key]: value || undefined, page: 1 }));
  };

  const handlePageChange = (page: number) => {
    setQuery((prev) => ({ ...prev, page }));
  };

  const totalPemasukan = transactions
    .filter((t) => t.jenis === "pemasukan")
    .reduce((s, t) => s + t.nominal, 0);
  const totalPengeluaran = transactions
    .filter((t) => t.jenis === "pengeluaran")
    .reduce((s, t) => s + t.nominal, 0);
  const saldo = totalPemasukan - totalPengeluaran;
  const totalPages = Math.max(1, Math.ceil(total / (query.limit ?? 10)));

  const columns: Column<TransactionRow>[] = [
    {
      key: "nomorTransaksi",
      label: "Nomor & Deskripsi",
      render: (row) => (
        <div>
          <p className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
            {row.nomorTransaksi}
          </p>
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100 line-clamp-1">
            {row.deskripsi || "-"}
          </p>
          {row.catatan && (
            <p className="text-[11px] text-slate-400 line-clamp-1">
              Catatan: {row.catatan}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "jenis",
      label: "Jenis",
      render: (row) => (
        <Badge variant={JENIS_VARIANT[row.jenis]} size="sm" dot>
          {JENIS_LABEL[row.jenis]}
        </Badge>
      ),
    },
    {
      key: "kategori",
      label: "Kategori",
      render: (row) => <span className="capitalize text-xs font-medium">{row.kategori}</span>,
    },
    {
      key: "nominal",
      label: "Nominal",
      align: "right",
      render: (row) => (
        <span className="font-bold tabular-nums">{formatRupiah(row.nominal)}</span>
      ),
    },
    {
      key: "buktiFile",
      label: "Bukti",
      align: "center",
      render: (row) =>
        row.buktiFile ? (
          <a
            href={row.buktiFile}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
          >
            <i className="bi bi-paperclip" aria-hidden="true" />
            Lihat
          </a>
        ) : (
          <span className="text-xs text-slate-400">-</span>
        ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <Badge variant={STATUS_VARIANT[row.status]} size="sm">
          {STATUS_LABEL[row.status]}
        </Badge>
      ),
    },
    {
      key: "tanggalTransaksi",
      label: "Tanggal",
      render: (row) => formatDateShort(row.tanggalTransaksi),
    },
  ];

  const tableData: TransactionRow[] = transactions.map((t) => ({
    id: t.id,
    nomorTransaksi: t.nomorTransaksi,
    jenis: t.jenis,
    kategori: t.kategori,
    nominal: t.nominal,
    deskripsi: t.deskripsi,
    buktiFile: t.buktiFile,
    catatan: t.catatan,
    status: t.status,
    tanggalTransaksi: t.tanggalTransaksi,
  }));

  return (
    <AppShell title="Keuangan BEM" subtitle="Catatan pemasukan & pengeluaran organisasi">
      <div className="space-y-6">
        <PageHeader
          title="Ledger Keuangan"
          actions={
            <div className="flex items-center gap-2 flex-wrap">
              <Button variant="outline" size="sm" onClick={handleExportPdf} disabled={exporting}>
                <i className="bi bi-file-earmark-pdf mr-1 text-rose-600" aria-hidden="true" />
                PDF
              </Button>
              <Button variant="outline" size="sm" onClick={handleExportExcel} disabled={exporting}>
                <i className="bi bi-file-earmark-excel mr-1 text-emerald-600" aria-hidden="true" />
                Excel
              </Button>
              <Button onClick={() => setOpen(true)}>
                <i className="bi bi-plus-lg mr-1.5" aria-hidden="true" />
                Tambah Transaksi
              </Button>
            </div>
          }
        />

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard
            title="Total Pemasukan"
            value={formatRupiah(totalPemasukan)}
            icon="bi-arrow-down-left-circle"
            variant="success"
          />
          <StatCard
            title="Total Pengeluaran"
            value={formatRupiah(totalPengeluaran)}
            icon="bi-arrow-up-right-circle"
            variant="danger"
          />
          <StatCard
            title="Saldo Kas"
            value={formatRupiah(saldo)}
            icon="bi-wallet2"
            variant="primary"
          />
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 shadow-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <Input
              type="text"
              icon="bi-search"
              placeholder="Cari nomor / deskripsi..."
              value={query.search ?? ""}
              onChange={handleSearchChange}
            />
            <Select
              value={query.jenis ?? "all"}
              onChange={(v: string) => handleFilterChange("jenis", v)}
            >
              <option value="all">Semua Jenis</option>
              <option value="pemasukan">Pemasukan</option>
              <option value="pengeluaran">Pengeluaran</option>
            </Select>
            <Select
              value={query.status ?? "all"}
              onChange={(v: string) => handleFilterChange("status", v)}
            >
              <option value="all">Semua Status</option>
              <option value="diajukan">Diajukan</option>
              <option value="disetujui">Disetujui</option>
              <option value="ditolak">Ditolak</option>
              <option value="dicairkan">Dicairkan</option>
              <option value="dibatalkan">Dibatalkan</option>
            </Select>
            <Select
              value={query.kategori ?? "all"}
              onChange={(v: string) => handleFilterChange("kategori", v)}
            >
              <option value="all">Semua Kategori</option>
              <option value="operasional">Operasional</option>
              <option value="kegiatan">Kegiatan</option>
              <option value="kepentingan">Kepentingan</option>
              <option value="lainnya">Lainnya</option>
            </Select>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-sm flex items-center justify-between">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError(null)}
              className="text-rose-500 hover:text-rose-700"
              aria-label="Tutup pesan error"
            >
              <i className="bi bi-x-lg" aria-hidden="true" />
            </button>
          </div>
        )}

        <DataTable<TransactionRow>
          columns={columns}
          data={tableData}
          loading={loading}
          emptyTitle="Belum ada transaksi"
          emptyMessage="Catat pemasukan atau pengeluaran pertama BEM El Rahma."
          rowActions={[
            {
              label: (row) => (row.status === "diajukan" ? "Setujui" : ""),
              variant: "success",
              onClick: (row: TransactionRow) =>
                handleApprove(row.id, "disetujui"),
            },
            {
              label: (row) => (row.status === "diajukan" ? "Tolak" : ""),
              variant: "danger",
              onClick: (row: TransactionRow) => handleApprove(row.id, "ditolak"),
            },
            {
              label: "Hapus",
              variant: "danger",
              onClick: (row: TransactionRow) =>
                handleDelete(row.id, row.nomorTransaksi),
            },
          ]}
        />

        {totalPages > 1 && (
          <Pagination
            currentPage={query.page ?? 1}
            totalPages={totalPages}
            totalRecords={total}
            onPageChange={handlePageChange}
          />
        )}
      </div>

      {/* Create Transaction Modal — aligned to finance_transactions table */}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Tambah Transaksi Keuangan"
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Nomor Transaksi (Opsional)"
              value={form.nomorTransaksi}
              onChange={(e) => setForm({ ...form, nomorTransaksi: e.target.value })}
              placeholder="Kosongkan untuk otomatis (TRX-...)"
            />
            <Input
              label="Tanggal Transaksi"
              type="date"
              value={form.tanggalTransaksi}
              onChange={(e) =>
                setForm({ ...form, tanggalTransaksi: e.target.value })
              }
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Select
              label="Jenis Transaksi"
              required
              value={form.jenis}
              onChange={(v: string) => setForm({ ...form, jenis: v as FinanceType })}
            >
              <option value="pemasukan">Pemasukan</option>
              <option value="pengeluaran">Pengeluaran</option>
            </Select>

            <Select
              label="Kategori"
              required
              value={form.kategori}
              onChange={(v: string) => setForm({ ...form, kategori: v as FinanceCategory })}
            >
              <option value="operasional">Operasional</option>
              <option value="kegiatan">Kegiatan</option>
              <option value="kepentingan">Kepentingan</option>
              <option value="lainnya">Lainnya</option>
            </Select>

            <Select
              label="Status"
              value={form.status}
              onChange={(v: string) => setForm({ ...form, status: v as FinanceStatus })}
            >
              <option value="diajukan">Diajukan</option>
              <option value="disetujui">Disetujui</option>
              <option value="dicairkan">Dicairkan</option>
              <option value="ditolak">Ditolak</option>
              <option value="dibatalkan">Dibatalkan</option>
            </Select>
          </div>

          <Input
            label="Nominal (Rp)"
            type="number"
            min="0"
            placeholder="Contoh: 250000"
            value={form.nominal}
            onChange={(e) => setForm({ ...form, nominal: e.target.value })}
            required
          />

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
              Deskripsi Transaksi <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              required
              value={form.deskripsi}
              onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
              placeholder="Contoh: Pembelian perlengkapan seminar & konsumsi panitia"
              className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:border-indigo-500 focus:ring-indigo-500/20"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Bukti Transaksi (Foto / PDF)
              </label>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={handleBuktiUpload}
                className="w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:text-indigo-700 file:font-semibold border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 cursor-pointer"
              />
              {form.buktiFile && (
                <p className="text-[11px] text-emerald-600 mt-1 font-medium">
                  Bukti terlampir siap disimpan.
                </p>
              )}
            </div>
            <Input
              label="Catatan (Opsional)"
              value={form.catatan}
              onChange={(e) => setForm({ ...form, catatan: e.target.value })}
              placeholder="Catatan tambahan"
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
            <Button type="submit" variant="primary" icon="bi-check-lg" loading={saving}>
              Simpan Transaksi
            </Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
