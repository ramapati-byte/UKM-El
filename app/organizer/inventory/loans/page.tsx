"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageHeader from "@/components/ui/PageHeader";
import DataTable from "@/components/ui/DataTable";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Badge from "@/components/ui/Badge";
import Pagination from "@/components/ui/Pagination";
import { inventoryService } from "@/services/inventory.service";
import type {
  InventoryLoan,
  LoanQuery,
  LoanStatus,
  InventoryItem,
  InventoryCondition,
} from "@/types/inventory";
import type { BadgeVariant } from "@/types/common";
import { formatDateShort } from "@/lib/format";

const statusVariantMap: Record<LoanStatus, BadgeVariant> = {
  diajukan: "info",
  disetujui: "success",
  ditolak: "danger",
  dikembalikan: "secondary",
  terlambat: "danger",
};

const statusLabelMap: Record<LoanStatus, string> = {
  diajukan: "Diajukan",
  disetujui: "Disetujui",
  ditolak: "Ditolak",
  dikembalikan: "Dikembalikan",
  terlambat: "Terlambat",
};

export default function InventoryLoansPage() {
  const [loans, setLoans] = useState<InventoryLoan[]>([]);
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openCreate, setOpenCreate] = useState(false);
  const [openReturn, setOpenReturn] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState<InventoryLoan | null>(null);
  const [returnCondition, setReturnCondition] =
    useState<InventoryCondition>("baik");
  const [returnNote, setReturnNote] = useState("");

  const [form, setForm] = useState({
    itemId: "",
    namaPeminjam: "",
    kontakPeminjam: "",
    jumlah: 1,
    tanggalPinjam: new Date().toISOString().split("T")[0],
    tanggalKembaliRencana: "",
    catatanCheckout: "",
  });

  const [query, setQuery] = useState<LoanQuery>({
    page: 1,
    limit: 10,
    search: "",
    status: "all",
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [res, itemsRes] = await Promise.all([
        inventoryService.listLoans(query),
        inventoryService.list({ limit: 100 }),
      ]);
      setLoans(res.data);
      setTotal(res.total);
      setItems(itemsRes.data);
      setError(null);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Gagal memuat data peminjaman";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.itemId) {
      alert("Pilih barang atau ruang yang ingin dipinjam.");
      return;
    }
    if (!form.namaPeminjam.trim()) {
      alert("Nama peminjam wajib diisi.");
      return;
    }

    const selectedItem = items.find((i) => i.id === form.itemId);
    if (selectedItem && Number(form.jumlah) > selectedItem.stok) {
      alert(`Stok tersedia untuk "${selectedItem.nama}" hanya ${selectedItem.stok}.`);
      return;
    }

    setSaving(true);
    try {
      const available = await inventoryService.checkAvailability(
        form.itemId,
        form.tanggalPinjam,
        form.tanggalKembaliRencana
      );
      if (!available) {
        alert(
          "Peringatan: Stok item sedang habis atau tidak mencukupi."
        );
        return;
      }

      await inventoryService.createLoan({
        itemId: form.itemId,
        namaPeminjam: form.namaPeminjam.trim(),
        kontakPeminjam: form.kontakPeminjam.trim() || undefined,
        jumlah: Number(form.jumlah),
        tanggalPinjam: form.tanggalPinjam,
        tanggalKembaliRencana: form.tanggalKembaliRencana,
        catatanCheckout: form.catatanCheckout || undefined,
      });

      setOpenCreate(false);
      setForm({
        itemId: "",
        namaPeminjam: "",
        kontakPeminjam: "",
        jumlah: 1,
        tanggalPinjam: new Date().toISOString().split("T")[0],
        tanggalKembaliRencana: "",
        catatanCheckout: "",
      });
      load();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Gagal membuat pengajuan";
      alert(message);
    } finally {
      setSaving(false);
    }
  };

  const handleApprove = async (id: string, status: "disetujui" | "ditolak") => {
    const text = status === "disetujui" ? "Setujui" : "Tolak";
    if (!confirm(`${text} peminjaman ini?`)) return;
    try {
      await inventoryService.approveLoan(id, { status });
      load();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Gagal memperbarui status";
      alert(message);
    }
  };

  const handleOpenReturn = (loan: InventoryLoan) => {
    setSelectedLoan(loan);
    setReturnCondition("baik");
    setReturnNote("");
    setOpenReturn(true);
  };

  const handleReturnSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLoan) return;
    try {
      await inventoryService.returnLoan(
        selectedLoan.id,
        returnCondition,
        returnNote || undefined
      );
      setOpenReturn(false);
      setSelectedLoan(null);
      load();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Gagal mencatat pengembalian";
      alert(message);
    }
  };

  const totalPages = Math.ceil(total / (query.limit || 10)) || 1;

  return (
    <AppShell
      title="Peminjaman Inventaris"
      subtitle="Pengajuan, persetujuan, dan pengembalian barang/ruang"
      breadcrumbs={[
        { label: "Dashboard", href: "/organizer/dashboard" },
        { label: "Inventaris", href: "/organizer/inventory" },
        { label: "Peminjaman" },
      ]}
    >
      <div className="space-y-6">
        <PageHeader
          title="Daftar Peminjaman"
          actions={
            <div className="flex items-center gap-2">
              <Link href="/organizer/inventory">
                <Button variant="outline">
                  <i className="bi bi-box-seam mr-1.5" aria-hidden="true" />
                  Inventaris
                </Button>
              </Link>
              <Button onClick={() => setOpenCreate(true)}>
                <i className="bi bi-plus-lg mr-1.5" aria-hidden="true" />
                Catat Peminjaman
              </Button>
            </div>
          }
        />

        {/* Filter bar */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 shadow-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              icon="bi-search"
              placeholder="Cari item atau peminjam..."
              value={query.search || ""}
              onChange={(e) =>
                setQuery((q) => ({ ...q, search: e.target.value, page: 1 }))
              }
            />
            <Select
              value={query.status || "all"}
              onChange={(v: string) =>
                setQuery((q) => ({ ...q, status: v as LoanStatus | "all", page: 1 }))
              }
            >
              <option value="all">Semua Status</option>
              <option value="diajukan">Diajukan</option>
              <option value="disetujui">Disetujui</option>
              <option value="ditolak">Ditolak</option>
              <option value="dikembalikan">Dikembalikan</option>
              <option value="terlambat">Terlambat</option>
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
                  key: "nomorPinjam",
                  label: "Kode",
                  render: (row) => (
                    <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      {row.nomorPinjam}
                    </span>
                  ),
                },
                {
                  key: "itemNama",
                  label: "Barang / Ruang",
                  render: (row) => (
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {row.itemNama}
                      </p>
                      <p className="text-xs text-slate-500">
                        Jumlah: {row.jumlah} unit
                        {row.catatanCheckout ? ` • ${row.catatanCheckout}` : ""}
                      </p>
                    </div>
                  ),
                },
                {
                  key: "dipinjamOleh",
                  label: "Peminjam",
                  render: (row) => (
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white text-sm">
                        {row.dipinjamOleh}
                      </p>
                      {row.kontakPeminjam && (
                        <p className="text-xs text-slate-500">{row.kontakPeminjam}</p>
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
                  key: "tanggalPinjam",
                  label: "Tgl Pinjam",
                  render: (row) => formatDateShort(row.tanggalPinjam),
                },
                {
                  key: "tanggalKembaliRencana",
                  label: "Rencana Kembali",
                  render: (row) => formatDateShort(row.tanggalKembaliRencana),
                },
              ]}
              data={loans}
              rowActions={[
                {
                  label: (row) => (row.status === "diajukan" ? "Setujui" : ""),
                  variant: "success",
                  onClick: (row) => handleApprove(row.id, "disetujui"),
                },
                {
                  label: (row) => (row.status === "diajukan" ? "Tolak" : ""),
                  variant: "danger",
                  onClick: (row) => handleApprove(row.id, "ditolak"),
                },
                {
                  label: (row) =>
                    row.status === "disetujui" ? "Kembalikan" : "",
                  onClick: (row) => handleOpenReturn(row),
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

        {/* Modal Ajukan Peminjaman — aligned to inventory_loans */}
        <Modal
          open={openCreate}
          onClose={() => setOpenCreate(false)}
          title="Catat Peminjaman Barang / Ruang"
        >
          <form onSubmit={handleCreateSubmit} className="space-y-4">
            <Select
              label="Pilih Barang atau Ruang"
              required
              value={form.itemId}
              onChange={(v: string) => setForm({ ...form, itemId: v })}
            >
              <option value="">-- Pilih Barang / Ruang --</option>
              {items.map((i) => (
                <option key={i.id} value={i.id}>
                  [{String(i.kategori).toUpperCase()}] {i.nama} (Tersedia: {i.stok})
                </option>
              ))}
            </Select>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Nama Peminjam"
                value={form.namaPeminjam}
                onChange={(e) => setForm({ ...form, namaPeminjam: e.target.value })}
                placeholder="Nama lengkap peminjam / UKM"
                required
              />
              <Input
                label="Kontak Peminjam (WA / HP)"
                value={form.kontakPeminjam}
                onChange={(e) => setForm({ ...form, kontakPeminjam: e.target.value })}
                placeholder="08xxxxxxxxxx"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Jumlah"
                type="number"
                min="1"
                value={form.jumlah}
                onChange={(e) =>
                  setForm({ ...form, jumlah: Number(e.target.value) })
                }
                required
              />
              <Input
                label="Tanggal Pinjam"
                type="date"
                value={form.tanggalPinjam}
                onChange={(e) =>
                  setForm({ ...form, tanggalPinjam: e.target.value })
                }
                required
              />
              <Input
                label="Rencana Kembali"
                type="date"
                value={form.tanggalKembaliRencana}
                onChange={(e) =>
                  setForm({ ...form, tanggalKembaliRencana: e.target.value })
                }
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Keperluan Peminjaman
              </label>
              <textarea
                rows={2}
                value={form.catatanCheckout}
                onChange={(e) =>
                  setForm({ ...form, catatanCheckout: e.target.value })
                }
                placeholder="Contoh: Digunakan untuk Seminar Nasional BEM"
                className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:border-indigo-500 focus:ring-indigo-500/20"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpenCreate(false)}
              >
                Batal
              </Button>
              <Button type="submit" loading={saving} icon="bi-send">
                Ajukan Peminjaman
              </Button>
            </div>
          </form>
        </Modal>

        {/* Modal Catat Pengembalian */}
        <Modal
          open={openReturn}
          onClose={() => setOpenReturn(false)}
          title={`Pengembalian: ${selectedLoan?.itemNama ?? ""}`}
        >
          <form onSubmit={handleReturnSubmit} className="space-y-4">
            <Select
              label="Kondisi Barang Saat Dikembalikan"
              required
              value={returnCondition}
              onChange={(v: string) =>
                setReturnCondition(v as InventoryCondition)
              }
            >
              <option value="baik">Baik (Tanpa Kerusakan)</option>
              <option value="rusak_ringan">Rusak Ringan</option>
              <option value="rusak_berat">Rusak Berat</option>
            </Select>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Catatan Pengembalian
              </label>
              <textarea
                rows={2}
                value={returnNote}
                onChange={(e) => setReturnNote(e.target.value)}
                placeholder="Catatan kondisi atau kelengkapan barang saat dicek"
                className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:border-indigo-500 focus:ring-indigo-500/20"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpenReturn(false)}
              >
                Batal
              </Button>
              <Button type="submit" variant="success" icon="bi-check2-circle">
                Konfirmasi Kembali
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </AppShell>
  );
}
