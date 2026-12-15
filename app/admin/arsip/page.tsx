"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import AppShell from "@/components/shell/AppShell";
import PageHeader from "@/components/ui/PageHeader";
import DataTable from "@/components/ui/DataTable";
import Badge from "@/components/ui/Badge";
import Callout from "@/components/ui/Callout";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { formatDateShort } from "@/lib/format";

interface ArchiveItem {
  id: string;
  kode: string;
  judul: string;
  kategori: "event" | "mahasiswa" | "dokumen" | "keuangan";
  tahun: string;
  penyelenggaraAsal: string;
  statusArsip: "selesai" | "terarsip";
  tanggalArsip: string;
}

export default function BemArchivePage() {
  const [data, setData] = useState<ArchiveItem[]>([]);
  const [search, setSearch] = useState("");
  const [kategori, setKategori] = useState("all");

  useEffect(() => {
    api
      .get<{
        data?: Array<{
          id: number | string;
          kode?: string;
          judul: string;
          kategori?: ArchiveItem["kategori"];
          tanggal_waktu?: string;
          ukm_penyelenggara?: string;
          penyelenggara_nama?: string;
          status?: string;
        }>;
      }>("/admin/arsip", { params: { limit: 200 } })
      .then((res) => {
        const rows = res.data?.data ?? [];
        setData(
          rows.map((r) => ({
            id: String(r.id),
            kode: r.kode || `BEM-${r.id}`,
            judul: r.judul,
            kategori: r.kategori || "event",
            tahun: r.tanggal_waktu ? String(new Date(r.tanggal_waktu).getFullYear()) : "-",
            penyelenggaraAsal: r.ukm_penyelenggara || r.penyelenggara_nama || "BEM El Rahma",
            statusArsip: r.status === "approved" ? "selesai" : "terarsip",
            tanggalArsip: r.tanggal_waktu || new Date().toISOString(),
          }))
        );
      })
      .catch(() => setData([]));
  }, []);

  const handleExport = () => {
    const header = ["Kode Arsip","Judul","Kategori","Tahun","Penyelenggara","Status","Tanggal"];
    const body = filtered.map((r) => [r.kode, r.judul, r.kategori, r.tahun, r.penyelenggaraAsal, r.statusArsip, formatDateShort(r.tanggalArsip)]);
    const csv = "\uFEFF" + [header, ...body].map((r) => r.map((v) => '"' + String(v ?? "").replace(/"/g,'""') + '"').join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url; a.download="laporan-arsip-bem.csv"; a.click(); URL.revokeObjectURL(url);
  };

  const filtered = data.filter((item) => {
    const matchSearch =
      search === "" ||
      item.judul.toLowerCase().includes(search.toLowerCase()) ||
      item.kode.toLowerCase().includes(search.toLowerCase());
    const matchKategori = kategori === "all" || item.kategori === kategori;
    return matchSearch && matchKategori;
  });

  return (
    <AppShell
      title="Arsip Kegiatan BEM"
      subtitle="Rekam jejak historis kegiatan, dokumen, dan laporan BEM El Rahma"
      role="superadmin"
      breadcrumbs={[
        { label: "Dashboard", href: "/admin/dashboard" },
        { label: "Arsip Kegiatan" },
      ]}
    >
      <div className="space-y-6">
        <PageHeader title="Arsip Kegiatan & Dokumen BEM El Rahma" />

        <Callout variant="info" title="Repositori Arsip Read-Only">
          Data pada halaman ini adalah rekaman historis kegiatan BEM El Rahma yang telah selesai dilaksanakan untuk kebutuhan audit trail dan pelaporan periode kepengurusan.
        </Callout>

        <div className="bg-white/95 dark:bg-slate-900/90 border border-slate-200/80 dark:border-white/[0.08] rounded-2xl p-4 shadow-2xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#475569] dark:text-slate-400 mb-1">
                Pencarian
              </label>
              <Input
                placeholder="Cari kode atau judul arsip..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#475569] dark:text-slate-400 mb-1">
                Kategori Data
              </label>
              <Select value={kategori} onChange={(v: string) => setKategori(v)}>
                <option value="all">Semua Kategori</option>
                <option value="event">Event / Kegiatan</option>
                <option value="mahasiswa">Data Mahasiswa</option>
                <option value="dokumen">Dokumen &amp; SK</option>
                <option value="keuangan">Keuangan &amp; LPJ</option>
              </Select>
            </div>
            <div className="flex items-end">
              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  setSearch("");
                  setKategori("all");
                }}
              >
                <i className="bi bi-arrow-counterclockwise mr-1.5" aria-hidden="true" />
                Reset
              </Button>
            </div>
          </div>
        </div>

        <DataTable
          columns={[
            {
              key: "kode",
              label: "Kode Arsip",
              render: (row) => (
                <span className="font-semibold text-slate-700 dark:text-slate-300 font-mono text-xs">
                  {row.kode}
                </span>
              ),
            },
            {
              key: "judul",
              label: "Judul Kegiatan",
              render: (row) => (
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {row.judul}
                  </p>
                  <p className="text-xs text-[#475569]">
                    Penyelenggara: {row.penyelenggaraAsal}
                  </p>
                </div>
              ),
            },
            {
              key: "kategori",
              label: "Kategori",
              render: (row) => (
                <Badge
                  variant={
                    row.kategori === "event"
                      ? "primary"
                      : row.kategori === "keuangan"
                      ? "warning"
                      : row.kategori === "dokumen"
                      ? "info"
                      : "secondary"
                  }
                >
                  {row.kategori.toUpperCase()}
                </Badge>
              ),
            },
            {
              key: "tahun",
              label: "Tahun",
              align: "center",
              render: (row) => row.tahun,
            },
            {
              key: "statusArsip",
              label: "Status",
              render: (row) => (
                <Badge
                  variant={row.statusArsip === "selesai" ? "success" : "secondary"}
                  dot
                >
                  {row.statusArsip === "selesai" ? "Terlaksana" : "Arsip Statis"}
                </Badge>
              ),
            },
            {
              key: "tanggalArsip",
              label: "Tanggal",
              render: (row) => formatDateShort(row.tanggalArsip),
            },
          ]}
          data={filtered}
          emptyTitle="Belum ada arsip kegiatan"
          emptyMessage="Kegiatan yang telah melewati tanggal pelaksanaan akan otomatis terarsip di sini."
          rowActions={[
            {
              label: "Lihat Detail",
              onClick: (row) => {
                alert(
                  `Arsip "${row.judul}" (${row.kode})\nKategori: ${row.kategori}\nTahun: ${row.tahun}\nStatus: Terarsip (Read-Only)`
                );
              },
            },
          ]}
        />
      </div>
    </AppShell>
  );
}
