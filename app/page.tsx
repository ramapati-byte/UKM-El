"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getBackendBaseUrl, resolveUploadUrl } from "@/lib/axios";
import api from "@/lib/axios";
import PublicShell from "@/components/shell/PublicShell";
import Card, { CardBody } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import LoadingSkeleton from "@/components/ui/LoadingSkeleton";
import Button from "@/components/ui/Button";
import EventCard from "@/components/events/EventCard";
import type { EventEntity } from "@/types/event";

interface RawWorkshop {
  id: number;
  judul: string;
  poster: string | null;
  tipe_event?: string;
  harga: number;
  ukm_penyelenggara?: string;
  nama_penyelenggara?: string;
  penyelenggara_id?: number;
  tanggal_waktu: string;
  jam_selesai?: string | null;
  lokasi: string;
  deskripsi?: string;
  visibilitas?: string;
  maksimal_peserta?: number;
  status?: string;
}

const FEATURES = [
  {
    title: "Keanggotaan & Rekrutmen Digital",
    description:
      "Open recruitment dengan form kustom per UKM, pipeline seleksi bertahap (daftar → verifikasi → seleksi → pengumuman), database anggota aktif, dan kartu anggota QR resmi.",
    icon: "bi-person-badge",
    accent: "text-sky-600 dark:text-sky-400",
    iconBg: "bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400",
  },
  {
    title: "Administrasi & Surat-menyurat",
    description:
      "Buat, ajukan, dan arsipkan surat organisasi dengan nomor otomatis, alur persetujuan digital, dan pencarian arsip. Tanpa bolak-balik fisik, tanpa berkas menumpuk.",
    icon: "bi-file-earmark-text",
    accent: "text-emerald-600 dark:text-emerald-400",
    iconBg: "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400",
  },
  {
    title: "Keuangan & Program Kerja",
    description:
      "Catat kas UKM, ajukan anggaran kegiatan, pantau realisasi proker per periode, dan ekspor laporan LPJ langsung dari sistem — tanpa spreadsheet berhamburan.",
    icon: "bi-graph-up-arrow",
    accent: "text-amber-600 dark:text-amber-400",
    iconBg: "bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400",
  },
];

const UKM_CATEGORIES = [
  { name: "Ketua UKM & Pengurus", icon: "bi-person-gear", count: "Dashboard & Approval", desc: "Kelola struktur org, approve event, pantau proker, dan buat laporan LPJ langsung dari sistem." },
  { name: "Pengurus Inti & Divisi", icon: "bi-people-fill", count: "Administrasi Harian", desc: "Urus keanggotaan, surat, kas UKM, inventaris, dan rekrutmen anggota baru dalam satu tempat." },
  { name: "Mahasiswa & Anggota", icon: "bi-mortarboard", count: "Portal Anggota", desc: "Ikuti event, unduh tiket QR, kumpulkan e-sertifikat, dan akses kartu anggota digital kapan saja." },
  { name: "Kemahasiswaan / Admin", icon: "bi-shield-check", count: "Pusat Kontrol", desc: "Pantau semua UKM, verifikasi organisasi, audit log aktivitas, dan lihat peringkat kinerja ormawa." },
];

const MISI = [
  "Mengembangkan potensi kepemimpinan mahasiswa melalui tata kelola organisasi modern.",
  "Membangun kolaborasi strategis lintas UKM, komunitas akademik, dan alumni kampus.",
  "Menyelenggarakan kegiatan inovatif berskala regional dan nasional secara berkala.",
  "Mendigitalisasi birokrasi perizinan, pendanaan, dan sertifikasi kegiatan kampus.",
];

function mapToEventEntity(w: RawWorkshop): EventEntity {
  const isFree = !w.harga || w.harga === 0 || w.tipe_event === "gratis";
  const posterUrl = w.poster
    ? w.poster.startsWith("http") || w.poster.startsWith("data:")
      ? w.poster
      : resolveUploadUrl(w.poster.replace(/^\/uploads\//, "").replace(/^\//, ""))
    : null;

  return {
    id: w.id,
    ukm_id: String(w.penyelenggara_id || 1),
    ukm_name: w.ukm_penyelenggara || w.nama_penyelenggara || "BEM El Rahma",
    title: w.judul || "Event Kampus",
    description: w.deskripsi || "",
    poster_url: posterUrl,
    starts_at: w.tanggal_waktu,
    ends_at: w.jam_selesai || null,
    location: w.lokasi || "Kampus El Rahma",
    visibility: (w.visibilitas as any) || "public",
    type: isFree ? "free" : "paid",
    price: Number(w.harga) || 0,
    penalty_amount: 0,
    max_participants: w.maksimal_peserta || 0,
    status: (w.status as any) || "approved",
    created_by: w.penyelenggara_id || 1,
    created_at: w.tanggal_waktu || new Date().toISOString(),
  };
}

export default function Home() {
  const [workshops, setWorkshops] = useState<EventEntity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWorkshops = async () => {
      try {
        const response = await api.get("/events");
        const rawData: RawWorkshop[] = Array.isArray(response.data) ? response.data : [];
        setWorkshops(rawData.map(mapToEventEntity));
      } catch (error) {
        console.error("Failed to fetch workshops:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchWorkshops();
  }, []);

  return (
    <PublicShell brandTitle="BEM EL RAHMA" heroOverlay>
      {/* =========================================================================
          HERO SECTION — BEM FH UI VIBE × STMIK EL RAHMA YOGYAKARTA
          ========================================================================= */}
      <section className="relative w-full min-h-[78vh] sm:min-h-[82vh] flex items-center overflow-hidden bg-[#0f1e36]">
        {/* Full-bleed Campus Photo Background */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/sunat_bareng.jpeg"
          alt="Kegiatan & Kampus STMIK El Rahma Yogyakarta"
          className="absolute inset-0 w-full h-full object-cover object-center scale-105"
        />

        {/* Deep Slate-Navy Architectural Overlay (FH UI style) */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b182e]/90 via-[#13294b]/78 to-[#0f1e36]/65" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b182e]/85 via-transparent to-[#0b182e]/40" />

        {/* Hero Copy */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-28 sm:pb-32 relative z-10 w-full">
          <div className="max-w-2xl space-y-5">
            <p className="text-sm sm:text-base font-medium text-slate-200 tracking-wide">
              Selamat Datang di Portal Resmi
            </p>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-white leading-[1.12]">
              BEM{" "}
              <span className="relative inline-block pb-1">
                EL RAHMA
                <span
                  className="absolute left-0 bottom-0 w-full h-1.5 bg-[#e06d2c] rounded-full"
                  aria-hidden="true"
                />
              </span>
              <span className="block mt-2 text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-100">
                Jago IT, Qur&apos;ani &amp; Memberi Arti
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
              Portal terpadu organisasi mahasiswa STMIK El Rahma Yogyakarta — menghubungkan kegiatan UKM, rekrutmen anggota digital, administrasi surat, hingga e-sertifikat dalam satu ekosistem.
            </p>

            <div className="pt-3 flex flex-wrap items-center gap-3.5">
              <a
                href="#who-we-are"
                className="inline-flex items-center gap-2 rounded-full bg-[#e06d2c] hover:bg-[#c85d22] text-white font-bold text-sm px-7 py-3.5 shadow-lg shadow-orange-950/30 transition-all active:scale-95"
              >
                Kenali Kami
              </a>

              <Link
                href="/events"
                className="inline-flex items-center gap-2 rounded-full bg-white/12 hover:bg-white/20 text-white border border-white/25 backdrop-blur-md font-semibold text-sm px-6 py-3.5 transition-all"
              >
                <i className="bi bi-calendar-event" aria-hidden="true" />
                Katalog Event
              </Link>

              <Link
                href="/ukm"
                className="inline-flex items-center gap-2 rounded-full text-amber-300 hover:text-white hover:bg-white/10 font-semibold text-sm px-5 py-3.5 transition-all"
              >
                <i className="bi bi-buildings" aria-hidden="true" />
                Direktori UKM
              </Link>
            </div>
          </div>
        </div>

        {/* Signature Curved Arch Bottom Divider (FH UI Style) */}
        <div className="absolute bottom-0 inset-x-0 z-10 pointer-events-none leading-none">
          <svg
            viewBox="0 0 1440 90"
            preserveAspectRatio="none"
            className="w-full h-12 sm:h-16 md:h-20 fill-[#faf6ef] dark:fill-slate-950"
          >
            <path d="M0,72 Q720,-20 1440,72 L1440,90 L0,90 Z" />
          </svg>
        </div>
      </section>

      {/* =========================================================================
          WHO WE ARE SECTION (WARM CREAM EDITORIAL — FH UI × EL RAHMA)
          ========================================================================= */}
      <section
        id="who-we-are"
        className="w-full bg-[#faf6ef] dark:bg-slate-950 pt-6 pb-14 sm:pb-18"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <div className="space-y-2">
            <h2 className="text-3xl sm:text-4xl font-black text-[#112240] dark:text-slate-100 tracking-tight">
              Who We Are
            </h2>
            <p className="text-sm sm:text-base font-semibold text-[#e06d2c]">
              Mengenal lebih dekat BEM &amp; Ormawa STMIK El Rahma Yogyakarta
            </p>
          </div>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl mx-auto">
            Berlandaskan semangat <strong className="text-[#112240] dark:text-white">&ldquo;Jago IT, Qur&apos;ani, Technopreneur&rdquo;</strong>, Badan Eksekutif Mahasiswa (BEM) STMIK El Rahma hadir sebagai motor kolaborasi lintas UKM dan himpunan mahasiswa untuk melahirkan talenta digital yang mandiri, berakhlak, dan berdampak bagi masyarakat.
          </p>

          {/* 3 Pillars of STMIK El Rahma */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-left">
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-amber-200/70 dark:border-slate-800 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-[#112240] text-amber-300 flex items-center justify-center text-lg mb-3">
                <i className="bi bi-cpu-fill" aria-hidden="true" />
              </div>
              <h3 className="font-bold text-sm text-[#112240] dark:text-slate-100">Unggul Aplikasi IT</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Digitalisasi penuh tata kelola kegiatan, presensi QR, hingga penerbitan e-sertifikat otomatis.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-amber-200/70 dark:border-slate-800 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-[#e06d2c]/15 text-[#e06d2c] flex items-center justify-center text-lg mb-3">
                <i className="bi bi-heart-pulse-fill" aria-hidden="true" />
              </div>
              <h3 className="font-bold text-sm text-[#112240] dark:text-slate-100">Karakter Qur&apos;ani</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Menumbuhkan kepemimpinan mahasiswa yang berintegritas, amanah, dan aktif mengabdi untuk sesama.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-amber-200/70 dark:border-slate-800 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 flex items-center justify-center text-lg mb-3">
                <i className="bi bi-rocket-takeoff-fill" aria-hidden="true" />
              </div>
              <h3 className="font-bold text-sm text-[#112240] dark:text-slate-100">Jiwa Technopreneur</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Mendorong kreativitas, kemandirian finansial UKM, dan inovasi karya teknologi mahasiswa.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          CAMPUS KEY METRICS STRIP
          ========================================================================= */}
      <section className="border-y border-amber-200/60 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div>
            <p className="text-2xl sm:text-3xl font-black text-[#112240] dark:text-white">
              13 Modul
            </p>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mt-0.5">Manajemen UKM Lengkap</p>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-black text-[#e06d2c]">
              10+ Ormawa
            </p>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mt-0.5">UKM &amp; HIMA Terintegrasi</p>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-black text-[#112240] dark:text-white">
              Rekrutmen QR
            </p>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mt-0.5">Kartu Anggota Digital</p>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-black text-[#e06d2c]">
              LPJ Otomatis
            </p>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mt-0.5">Surat &amp; Keuangan Digital</p>
          </div>
        </div>
      </section>

      {/* =========================================================================
          MAIN CONTENT CONTAINER
          ========================================================================= */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18 space-y-20 pb-28">
        {/* =======================================================================
            AGENDA TERKINI / EVENT SHOWCASE (USING EVENTCARD)
            ======================================================================= */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-widest">
                Agenda Kampus
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight mt-1">
                Kegiatan &amp; Workshop Mendatang
              </h2>
            </div>

            <Link
              href="/events"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-rose-600 hover:text-rose-700 dark:text-rose-400 transition-colors group"
            >
              <span>Lihat Semua Event ({workshops.length})</span>
              <i className="bi bi-arrow-right transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <LoadingSkeleton variant="card" count={3} />
          ) : workshops.length === 0 ? (
            <EmptyState
              icon="bi-calendar-x"
              title="Belum Ada Kegiatan Baru"
              message="Nantikan agenda seru lainnya dari BEM dan UKM El Rahma dalam waktu dekat!"
              action={
                <Link href="/events">
                  <Button variant="outline" size="sm" icon="bi-arrow-clockwise">
                    Muat Ulang Katalog
                  </Button>
                </Link>
              }
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {workshops.slice(0, 3).map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}
        </section>

        {/* =======================================================================
            PROGRAM UNGGULAN (FEATURES)
            ======================================================================= */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase tracking-widest">
                Fitur Utama Platform
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight mt-1">
                Lebih dari Sekadar Portal Event
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md">
              Platform pengelolaan organisasi mahasiswa terpadu — dari rekrutmen anggota baru hingga laporan LPJ akhir masa jabatan.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FEATURES.map((feature, idx) => (
              <Card key={idx} hoverable className="rounded-2xl p-6 space-y-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-2xs ${feature.iconBg}`}>
                  <i className={`bi ${feature.icon}`} aria-hidden="true" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                  {feature.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  {feature.description}
                </p>
              </Card>
            ))}
          </div>
        </section>

        {/* =======================================================================
            DIREKTORI UKM & ORMAWA SPOTLIGHT
            ======================================================================= */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">
                Untuk Siapa Platform Ini?
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight mt-1">
                Dirancang untuk Semua Pemangku Ormawa
              </h2>
            </div>

            <Link
              href="/ukm"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-rose-600 hover:text-rose-700 dark:text-rose-400 transition-colors group"
            >
              <span>Lihat Seluruh UKM</span>
              <i className="bi bi-arrow-right transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {UKM_CATEGORIES.map((cat, idx) => (
              <Card key={idx} hoverable className="rounded-2xl p-5 space-y-3">
                <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 flex items-center justify-center text-lg">
                  <i className={`bi ${cat.icon}`} aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{cat.name}</h3>
                  <p className="text-xs text-rose-600 dark:text-rose-400 font-semibold mt-0.5">{cat.count}</p>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {cat.desc}
                </p>
              </Card>
            ))}
          </div>
        </section>

        {/* =======================================================================
            TENTANG BEM EL RAHMA & VISI MISI
            ======================================================================= */}
        <section className="rounded-3xl bg-slate-900 text-white p-8 sm:p-12 border border-slate-800 shadow-xl relative overflow-hidden">
          {/* Subtle Ambient Glow */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left: About BEM & Photo */}
            <div className="lg:col-span-5 space-y-5">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">
                Profil Organisasi
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Tentang BEM El Rahma
              </h2>
              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                Badan Eksekutif Mahasiswa (BEM) El Rahma merupakan lembaga eksekutif tertinggi mahasiswa yang menjadi episentrum kolaborasi, kepemimpinan, dan aksi sosial nyata di lingkungan kampus maupun masyarakat luas.
              </p>

              <div className="pt-2 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/10 text-rose-400 flex items-center justify-center text-lg">
                  <i className="bi bi-shield-check" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-100">Inklusif &amp; Berintegritas</p>
                  <p className="text-[11px] text-slate-400">Menjembatani aspirasi mahasiswa dengan pimpinan kampus</p>
                </div>
              </div>
            </div>

            {/* Right: Visi & Misi Items */}
            <div className="lg:col-span-7 space-y-4">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">Visi Utama</span>
                <p className="text-xs sm:text-sm text-slate-200 mt-1 font-medium leading-relaxed">
                  Menjadi wadah pergerakan dan akselerasi potensi mahasiswa yang berkarakter, solutif, adaptif terhadap perkembangan teknologi, dan berjiwa sosial tinggi.
                </p>
              </div>

              <div className="space-y-2.5">
                <span className="text-[11px] font-bold text-rose-300 uppercase tracking-wider block">Empat Misi Penggerak</span>
                {MISI.map((m, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                    <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-amber-500 to-rose-500 text-white flex items-center justify-center shrink-0 text-xs font-black mt-0.5">
                      {i + 1}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-200 leading-snug">
                      {m}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* =======================================================================
            CALL TO ACTION BANNER (GABUNG SEKARANG)
            ======================================================================= */}
        <section className="rounded-3xl bg-gradient-to-r from-[#0f1e36] via-[#162d50] to-[#1e3a5f] text-white p-8 sm:p-12 shadow-xl border border-[#e06d2c]/30 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left max-w-xl">
            <span className="text-xs font-bold uppercase tracking-widest text-[#e06d2c]">
              Ekosistem Digital Kampus
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Kelola Organisasi Mahasiswa Lebih Efisien
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Dirancang untuk Ketua UKM, Pengurus Inti, dan Kemahasiswaan STMIK El Rahma yang ingin meninggalkan cara lama: grup WhatsApp sebagai arsip, spreadsheet yang berhamburan, dan berkas surat yang menumpuk.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link href="/register">
              <Button
                variant="primary"
                size="lg"
                icon="bi-buildings"
                className="bg-[#e06d2c] hover:bg-[#c85d22] text-white font-bold border-transparent rounded-full px-6 shadow-md"
              >
                Daftarkan Akun
              </Button>
            </Link>

            <Link href="/login">
              <Button
                variant="ghost"
                size="lg"
                icon="bi-box-arrow-in-right"
                className="text-white border border-white/25 hover:bg-white/15 font-bold rounded-full px-6"
              >
                Masuk Dashboard
              </Button>
            </Link>
          </div>
        </section>
      </div>
    </PublicShell>
  );
}
