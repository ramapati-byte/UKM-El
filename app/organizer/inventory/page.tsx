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
  InventoryItem,
  InventoryQuery,
  InventoryCategory,
  InventoryCondition,
} from "@/types/inventory";
import type { BadgeVariant } from "@/types/common";

const conditionVariantMap: Record<string, BadgeVariant> = {
  baik: "success",
  baru: "success",
  rusak_ringan: "warning",
  rusak_berat: "danger",
  hilang: "secondary",
};

const conditionLabelMap: Record<string, string> = {
  baik: "Baik",
  baru: "Baru",
  rusak_ringan: "Rusak Ringan",
  rusak_berat: "Rusak Berat",
  hilang: "Hilang",
};

const CATEGORY_OPTIONS = [
  { value: "umum", label: "Umum" },
  { value: "barang", label: "Barang" },
  { value: "ruang", label: "Ruang" },
  { value: "elektronik", label: "Elektronik" },
  { value: "perlengkapan", label: "Perlengkapan" },
];

export default function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState<{
    kode: string;
    nama: string;
    kategori: InventoryCategory;
    kondisi: InventoryCondition;
    jumlahTotal: number;
    stok: number;
    lokasi: string;
    keterangan: string;
  }>({
    kode: "",
    nama: "",
    kategori: "umum",
    kondisi: "baik",
    jumlahTotal: 1,
    stok: 1,
    lokasi: "",
    keterangan: "",
  });

  const [query, setQuery] = useState<InventoryQuery>({
    page: 1,
    limit: 10,
    search: "",
    kategori: "all",
    kondisi: "all",
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await inventoryService.list(query);
      setItems(res.data);
      setTotal(res.total);
      setError(null);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Gagal memuat data inventaris";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({
      kode: "",
      nama: "",
      kategori: "umum",
      kondisi: "baik",
      jumlahTotal: 1,
      stok: 1,
      lokasi: "",
      keterangan: "",
    });
    setOpen(true);
  };

  const openEditModal = (item: InventoryItem) => {
    setEditingId(item.id);
    setForm({
      kode: item.kode,
      nama: item.nama,
      kategori: item.kategori || "umum",
      kondisi: item.kondisi || "baik",
      jumlahTotal: item.jumlahTotal ?? item.stok,
      stok: item.stok,
      lokasi: item.lokasi || "",
      keterangan: item.keterangan || "",
    });
    setOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const totalQty = Math.max(1, Number(form.jumlahTotal) || 1);
      const availQty = editingId ? Math.min(totalQty, Math.max(0, Number(form.stok) || 0)) : totalQty;

      if (editingId) {
        await inventoryService.update(editingId, {
          kode: form.kode,
          nama: form.nama,
          kategori: form.kategori,
          kondisi: form.kondisi,
          jumlahTotal: totalQty,
          stok: availQty,
          lokasi: form.lokasi || undefined,
          keterangan: form.keterangan || undefined,
        });
      } else {
        await inventoryService.create({
          kode: form.kode,
          nama: form.nama,
          kategori: form.kategori,
          kondisi: form.kondisi,
          jumlahTotal: totalQty,
          stok: totalQty,
          lokasi: form.lokasi || undefined,
          keterangan: form.keterangan || undefined,
        });
      }
      setOpen(false);
      load();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Gagal menyimpan item inventaris";
      alert(message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, nama: string) => {
    if (!confirm(`Hapus item inventaris "${nama}"?`)) return;
    try {
      await inventoryService.delete(id);
      load();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Gagal menghapus item";
      alert(message);
    }
  };

  const totalPages = Math.ceil(total / (query.limit || 10)) || 1;

  return (
    <AppShell title="Inventaris BEM" subtitle="Kelola barang, perlengkapan, dan ruangan">
      <div className="space-y-6">
        <PageHeader
          title="Daftar Inventaris"
          actions={
            <div className="flex items-center gap-2">
              <Link href="/organizer/inventory/loans">
                <Button variant="outline">
                  <i className="bi bi-journal-bookmark mr-1.5" aria-hidden="true" />
                  Peminjaman
                </Button>
              </Link>
              <Button onClick={openCreateModal}>
                <i className="bi bi-plus-lg mr-1.5" aria-hidden="true" />
                Tambah Inventaris
              </Button>
            </div>
          }
        />

        {/* Filter bar */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 shadow-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <Input
              icon="bi-search"
              placeholder="Cari nama atau kode..."
              value={query.search || ""}
              onChange={(e) =>
                setQuery((q) => ({ ...q, search: e.target.value, page: 1 }))
              }
            />
            <Select
              value={query.kategori || "all"}
              onChange={(v: string) =>
                setQuery((q) => ({ ...q, kategori: v as InventoryCategory | "all", page: 1 }))
              }
            >
              <option value="all">Semua Kategori</option>
              {CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>
            <Select
              value={query.kondisi || "all"}
              onChange={(v: string) =>
                setQuery((q) => ({ ...q, kondisi: v as InventoryCondition | "all", page: 1 }))
              }
            >
              <option value="all">Semua Kondisi</option>
              <option value="baik">Baik</option>
              <option value="rusak_ringan">Rusak Ringan</option>
              <option value="rusak_berat">Rusak Berat</option>
            </Select>
            <Button
              variant="outline"
              onClick={() =>
                setQuery({
                  page: 1,
                  limit: 10,
                  search: "",
                  kategori: "all",
                  kondisi: "all",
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
                  key: "kode",
                  label: "Kode",
                  render: (row) => (
                    <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      {row.kode}
                    </span>
                  ),
                },
                {
                  key: "nama",
                  label: "Nama Barang / Ruang",
                  render: (row) => (
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {row.nama}
                      </p>
                      {row.keterangan && (
                        <p className="text-xs text-slate-500 truncate max-w-xs">
                          {row.keterangan}
                        </p>
                      )}
                    </div>
                  ),
                },
                {
                  key: "kategori",
                  label: "Kategori",
                  render: (row) => (
                    <Badge variant="primary" size="sm">
                      <span className="capitalize">{row.kategori}</span>
                    </Badge>
                  ),
                },
                {
                  key: "kondisi",
                  label: "Kondisi",
                  render: (row) => (
                    <Badge
                      variant={conditionVariantMap[row.kondisi] ?? "secondary"}
                      size="sm"
                      dot
                    >
                      {conditionLabelMap[row.kondisi] ?? row.kondisi}
                    </Badge>
                  ),
                },
                {
                  key: "stok",
                  label: "Tersedia / Total",
                  align: "center",
                  render: (row) => (
                    <span className="font-bold tabular-nums">
                      {row.stok} / {row.jumlahTotal ?? row.stok}
                    </span>
                  ),
                },
                {
                  key: "lokasi",
                  label: "Lokasi Simpan",
                  render: (row) => row.lokasi || "-",
                },
              ]}
              data={items}
              rowActions={[
                {
                  label: "Edit",
                  onClick: (row) => openEditModal(row),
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

        {/* Modal Tambah / Edit Inventaris — aligned to inventory_items */}
        <Modal
          open={open}
          onClose={() => setOpen(false)}
          title={editingId ? "Edit Item Inventaris" : "Tambah Item Inventaris"}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Kode Barang / Ruang"
                value={form.kode}
                onChange={(e) => setForm({ ...form, kode: e.target.value })}
                placeholder="Contoh: INV-001"
                required
              />
              <Select
                label="Kategori"
                required
                value={form.kategori}
                onChange={(v: string) => setForm({ ...form, kategori: v })}
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </Select>
            </div>

            <Input
              label="Nama Barang / Ruang"
              value={form.nama}
              onChange={(e) => setForm({ ...form, nama: e.target.value })}
              placeholder="Contoh: Proyektor Epson / Sound System"
              required
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Jumlah Total"
                type="number"
                min="1"
                value={form.jumlahTotal}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setForm((prev) => ({
                    ...prev,
                    jumlahTotal: val,
                    stok: editingId ? prev.stok : val,
                  }));
                }}
                required
              />
              {editingId && (
                <Input
                  label="Jumlah Tersedia"
                  type="number"
                  min="0"
                  max={form.jumlahTotal}
                  value={form.stok}
                  onChange={(e) => setForm({ ...form, stok: Number(e.target.value) })}
                  required
                />
              )}
              <div className={editingId ? "" : "sm:col-span-2"}>
                <Select
                  label="Kondisi"
                  required
                  value={form.kondisi}
                  onChange={(v: string) =>
                    setForm({ ...form, kondisi: v as InventoryCondition })
                  }
                >
                  <option value="baik">Baik</option>
                  <option value="rusak_ringan">Rusak Ringan</option>
                  <option value="rusak_berat">Rusak Berat</option>
                </Select>
              </div>
            </div>

            <Input
              label="Lokasi Simpan"
              value={form.lokasi}
              onChange={(e) => setForm({ ...form, lokasi: e.target.value })}
              placeholder="Contoh: Sekretariat BEM Lt. 2"
            />

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Catatan / Keterangan
              </label>
              <textarea
                rows={2}
                value={form.keterangan}
                onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
                placeholder="Spesifikasi atau keterangan tambahan"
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
                {editingId ? "Simpan Perubahan" : "Simpan Inventaris"}
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </AppShell>
  );
}
