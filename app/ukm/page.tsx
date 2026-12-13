"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PublicShell from "@/components/shell/PublicShell";
import PageHeader from "@/components/ui/PageHeader";
import Card, { CardBody } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import AntigravitySpark from "@/components/ui/AntigravitySpark";
import { ukmService } from "@/services/ukm.service";
import { BEM_ORGANIZATION } from "@/lib/tenant";
import type { UkmEntity } from "@/types/ukm";

const DIVISI_KABINET = [
  {
    nama: "Pengurus Inti (BPH)",
    deskripsi: "Ketua BEM, Wakil Ketua, Sekretaris Jenderal, dan Bendahara Umum yang mengoordinasikan arah kebijakan kabinet.",
    icon: "bi-award",
  },
  {
    nama: "Divisi PSDM & Kaderisasi",
    deskripsi: "Mengelola open recruitment, pembinaan anggota baru, serta peningkatan kapasitas kepemimpinan mahasiswa.",
    icon: "bi-people",
  },
  {
    nama: "Divisi Riset & Akademik",
    deskripsi: "Menyelenggarakan seminar teknologi, workshop keilmuan, dan forum diskusi pengembangan kompetensi.",
    icon: "bi-cpu",
  },
  {
    nama: "Divisi Kominfo & Media",
    deskripsi: "Mengelola publikasi digital, warta kampus, dokumentasi kegiatan, dan komunikasi informasi mahasiswa.",
    icon: "bi-megaphone",
  },
  {
    nama: "Divisi Sosial Masyarakat",
    deskripsi: "Menggerakkan program pengabdian masyarakat, bakti sosial, dan aksi tanggap kemanusiaan.",
    icon: "bi-heart-pulse",
  },
  {
    nama: "Divisi Ekonomi Kreatif",
    deskripsi: "Mendorong jiwa technopreneurship, kemitraan sponsor event, serta pengelolaan unit usaha mahasiswa.",
    icon: "bi-briefcase",
  },
];

export default function ProfilBemPage() {
  const [bem, setBem] = useState<UkmEntity | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ukmService
      .list({ limit: 10 })
      .then((res) => {
        const found =
          res.data.find((u) => u.kategori === "bem" || u.ukmSlug?.includes("bem")) ||
          res.data[0] ||
          null;
        setBem(found);
      })
      .catch(() => setBem(null))
      .finally(() => setLoading(false));
  }, []);

  const namaOrg = bem?.nama || BEM_ORGANIZATION.fullName;
  const visi =
    bem?.visi ||
    "Menjadi wadah pengembangan mahasiswa yang unggul, inovatif, dan berkontribusi positif untuk kemajuan kampus dan masyarakat.";
  const misi =
    bem?.misi ||
    "Mengembangkan potensi mahasiswa melalui program kreatif, memperkuat kolaborasi, menjadi representasi aspirasi mahasiswa yang profesional, dan menyelenggarakan kegiatan bermanfaat.";
  const email = bem?.email || BEM_ORGANIZATION.email;
  const alamat = bem?.alamat || BEM_ORGANIZATION.address;
  const slug = bem?.ukmSlug || BEM_ORGANIZATION.slug;

  return (
    <PublicShell>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <PageHeader
          title="Profil & Kabinet BEM El Rahma"
          subtitle="Informasi resmi organisasi Badan Eksekutif Mahasiswa STIKOM El Rahma"
          badge="Organisasi Tunggal BEM"
        />

        {/* Hero Card Profil BEM */}
        <Card outline outlineColor="gemini" className="p-6 sm:p-8">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-blue-500/15 via-indigo-500/20 to-violet-500/20 border border-blue-200/70 dark:border-blue-800/50 flex items-center justify-center p-2.5 shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={bem?.logoUrl || "/logo-bem.png"}
                alt={namaOrg}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {loading ? "Memuat profil BEM..." : namaOrg}
                </h2>
                <Badge variant="gemini" dot>
                  Aktif &amp; Terverifikasi
                </Badge>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {BEM_ORGANIZATION.description}
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <i className="bi bi-envelope text-blue-500" aria-hidden="true" />
                  {email}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <i className="bi bi-geo-alt text-indigo-500" aria-hidden="true" />
                  {alamat}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              <Link href={`/ukm/${slug}/recruitment`}>
                <Button variant="gemini" icon="bi-person-plus">
                  Open Recruitment
                </Button>
              </Link>
              <Link href="/events">
                <Button variant="outline" icon="bi-calendar-event">
                  Lihat Event
                </Button>
              </Link>
            </div>
          </div>
        </Card>

        {/* Visi & Misi */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardBody className="space-y-3">
              <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold text-sm">
                <AntigravitySpark size={15} />
                <span>Visi BEM El Rahma</span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {visi}
              </p>
            </CardBody>
          </Card>

          <Card>
            <CardBody className="space-y-3">
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold text-sm">
                <i className="bi bi-bullseye text-base" aria-hidden="true" />
                <span>Misi BEM El Rahma</span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {misi}
              </p>
            </CardBody>
          </Card>
        </div>

        {/* Struktur Divisi & Kabinet */}
        <div className="space-y-4">
          <div>
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Struktur Divisi Kabinet BEM
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Bidang dan divisi pelaksana program kerja BEM STIKOM El Rahma
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {DIVISI_KABINET.map((div) => (
              <Card key={div.nama} hoverable>
                <CardBody className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-800/50 flex items-center justify-center text-lg">
                    <i className={`bi ${div.icon}`} aria-hidden="true" />
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                    {div.nama}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {div.deskripsi}
                  </p>
                </CardBody>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
