"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/shell/AppShell";
import PageHeader from "@/components/ui/PageHeader";
import DataTable from "@/components/ui/DataTable";
import Badge from "@/components/ui/Badge";
import api from "@/lib/api";

interface StudentRankRow {
  id: number;
  nama_lengkap: string;
  nim: string;
  prodi?: string | null;
  total_event: number;
  total_hadir: number;
  total_sertifikat: number;
  poin_keaktifan: number;
}

export default function RankingPage() {
  const [ranking, setRanking] = useState<StudentRankRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<{ data?: StudentRankRow[] }>("/admin/ranking")
      .then((res) => {
        setRanking(res.data?.data ?? []);
      })
      .catch(() => setRanking([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell
      title="Keaktifan & Kinerja"
      subtitle="Indeks keaktifan mahasiswa pada agenda kegiatan BEM El Rahma"
      role="superadmin"
      breadcrumbs={[
        { label: "Dashboard", href: "/admin/dashboard" },
        { label: "Keaktifan & Kinerja" },
      ]}
    >
      <div className="space-y-6">
        <PageHeader
          title="Peringkat Keaktifan Mahasiswa BEM"
          subtitle="Diukur dari total partisipasi event, kehadiran terverifikasi QR, dan perolehan e-sertifikat"
          badge="Evaluasi BEM El Rahma"
        />

        {/* Podium Top 3 */}
        {!loading && ranking.length >= 3 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white/95 dark:bg-slate-900/90 border border-slate-200/80 dark:border-white/[0.08] rounded-2xl p-5 text-center order-2 md:order-1 flex flex-col items-center justify-center">
              <span className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center font-bold mb-2">
                #2
              </span>
              <h3 className="font-bold text-slate-900 dark:text-white">
                {ranking[1].nama_lengkap}
              </h3>
              <p className="text-xs text-slate-500 mb-2">{ranking[1].nim}</p>
              <Badge variant="secondary">{ranking[1].poin_keaktifan} Poin</Badge>
            </div>

            <div className="bg-gradient-to-b from-blue-50/80 to-white dark:from-blue-950/30 dark:to-slate-900 border-2 border-blue-400/70 dark:border-blue-600/60 rounded-2xl p-6 text-center order-1 md:order-2 flex flex-col items-center justify-center shadow-sm">
              <span className="w-12 h-12 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-extrabold text-lg mb-2 shadow-sm">
                #1
              </span>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                {ranking[0].nama_lengkap}
              </h3>
              <p className="text-xs text-blue-600 dark:text-blue-400 font-semibold mb-2">
                Mahasiswa Paling Aktif &bull; {ranking[0].nim}
              </p>
              <Badge variant="gemini">{ranking[0].poin_keaktifan} Poin</Badge>
            </div>

            <div className="bg-white/95 dark:bg-slate-900/90 border border-slate-200/80 dark:border-white/[0.08] rounded-2xl p-5 text-center order-3 flex flex-col items-center justify-center">
              <span className="w-10 h-10 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 flex items-center justify-center font-bold mb-2">
                #3
              </span>
              <h3 className="font-bold text-slate-900 dark:text-white">
                {ranking[2].nama_lengkap}
              </h3>
              <p className="text-xs text-slate-500 mb-2">{ranking[2].nim}</p>
              <Badge variant="secondary">{ranking[2].poin_keaktifan} Poin</Badge>
            </div>
          </div>
        )}

        <DataTable
          loading={loading}
          columns={[
            {
              key: "peringkat",
              label: "Peringkat",
              align: "center",
              render: (_row, idx) => (
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  #{idx + 1}
                </span>
              ),
            },
            {
              key: "nama_lengkap",
              label: "Mahasiswa",
              render: (row) => (
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {row.nama_lengkap}
                  </p>
                  <p className="text-xs text-slate-500">
                    {row.nim} {row.prodi ? `• ${row.prodi}` : ""}
                  </p>
                </div>
              ),
            },
            {
              key: "poin_keaktifan",
              label: "Poin Keaktifan",
              render: (row) => (
                <Badge variant="primary" dot>
                  {row.poin_keaktifan} Poin
                </Badge>
              ),
            },
            {
              key: "total_event",
              label: "Event Diikuti",
              align: "center",
              render: (row) => `${row.total_event} Event`,
            },
            {
              key: "total_hadir",
              label: "Kehadiran Terverifikasi",
              align: "center",
              render: (row) => `${row.total_hadir} Kali`,
            },
          ]}
          data={ranking}
          emptyTitle="Belum ada data keaktifan"
          emptyMessage="Data peringkat keaktifan mahasiswa akan muncul setelah kegiatan BEM berjalan."
          rowActions={[]}
        />
      </div>
    </AppShell>
  );
}
