"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import AppShell from "@/components/shell/AppShell";
import PageHeader from "@/components/ui/PageHeader";
import DataTable from "@/components/ui/DataTable";
import Button from "@/components/ui/Button";

interface AuditRow {
  id: number | string;
  aktor: string;
  aksi: string;
  target: string;
  tanggal: string;
  detail: string;
}

export default function AuditPage() {
  const [rows, setRows] = useState<AuditRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<{
        data?: Array<{
          id: number;
          user_name?: string;
          user_role?: string;
          aksi: string;
          modul: string;
          detail?: string;
          created_at?: string;
        }>;
      }>("/admin/audit")
      .then((res) => {
        const list = res.data?.data ?? [];
        setRows(
          list.map((r) => ({
            id: r.id,
            aktor: r.user_name || r.user_role || "sistem",
            aksi: r.aksi,
            target: r.modul,
            tanggal: r.created_at ? new Date(r.created_at).toLocaleString("id-ID") : "-",
            detail: r.detail || "-",
          }))
        );
      })
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, []);

  const handleExport = () => {
    const header = ["Aktor", "Aksi", "Target/Modul", "Tanggal", "Detail"];
    const body = rows.map((r) => [r.aktor, r.aksi, r.target, r.tanggal, r.detail]);
    const csv = "\uFEFF" + [header, ...body].map((r) => r.map((v) => '"' + String(v ?? "").replace(/"/g, '""') + '"').join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "laporan-audit-log.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell title="Audit Log" subtitle="Riwayat aktivitas sistem">
      <div className="flex items-center justify-between gap-3 mb-4">
        <PageHeader title="Audit Trail" />
        <Button variant="outline" icon="bi-download" size="sm" onClick={handleExport}>
          Ekspor CSV
        </Button>
      </div>
      <DataTable
        loading={loading}
        columns={[
          { key: "aktor", label: "Aktor" },
          { key: "aksi", label: "Aksi" },
          { key: "target", label: "Target" },
          { key: "tanggal", label: "Tanggal" },
          { key: "detail", label: "Detail" },
        ]}
        data={rows}
        emptyTitle="Belum ada audit log"
        emptyMessage="Aktivitas sistem akan tercatat di sini."
      />
    </AppShell>
  );
}
