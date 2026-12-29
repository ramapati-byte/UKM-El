"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { resolveUploadUrl } from "@/lib/axios";
import api from "@/lib/axios";
import PublicShell from "@/components/shell/PublicShell";
import EmptyState from "@/components/ui/EmptyState";
import LoadingSkeleton from "@/components/ui/LoadingSkeleton";
import Button from "@/components/ui/Button";
import EventCard from "@/components/events/EventCard";
import ScrollReveal from "@/components/ui/ScrollReveal";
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
    title: "Program Akademik",
    description:
      "Workshop, seminar teknologi, dan kelas pengembangan skill untuk mahasiswa & umum.",
    icon: "bi-mortarboard-fill",
    iconBg: "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400",
  },
  {
    title: "Pengabdian Masyarakat",
    description:
      "Aksi sosial, bakti desa, dan kolaborasi nyata untuk memberi dampak positif bagi sekitar.",
    icon: "bi-heart-pulse-fill",
    iconBg: "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400",
  },
  {
    title: "Kewirausahaan & Karya",
    description:
      "Pelatihan bisnis kreatif, mentoring ide usaha, dan ruang aktualisasi potensi mahasiswa.",
    icon: "bi-rocket-takeoff-fill",
    iconBg: "bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400",
  },
];

const MISI = [
  "Mengembangkan potensi mahasiswa melalui program kreatif dan menyenangkan",
  "Memperkuat kolaborasi antar elemen kampus maupun komunitas eksternal",
  "Menjadi representasi aspirasi mahasiswa yang responsif dan profesional",
  "Menyelenggarakan kegiatan yang bermanfaat bagi kampus dan masyarakat luas",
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
    ukm_id: "bem-el-rahma",
    ukm_name: "BEM El Rahma",
    title: w.judul || "Event BEM El Rahma",
    description: w.deskripsi || "",
    poster_url: posterUrl,
    starts_at: w.tanggal_waktu,
    ends_at: w.jam_selesai || null,
    location: w.lokasi || "Kampus STIKOM El Rahma",
    visibility: (w.visibilitas as EventEntity["visibility"]) || "public",
    type: isFree ? "free" : "paid",
    price: Number(w.harga) || 0,
    penalty_amount: 0,
    max_participants: w.maksimal_peserta || 0,
    status: (w.status as EventEntity["status"]) || "approved",
    created_by: w.penyelenggara_id || 1,
    created_at: w.tanggal_waktu || new Date().toISOString(),
  };
}

export default function Home() {
  const [workshops, setWorkshops] = useState<EventEntity[]>([]);
  const [loading, setLoading] = useState(true);
  const [heroMounted, setHeroMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setHeroMounted(true), 60);
    return () => clearTimeout(timer);
  }, []);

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
    <PublicShell brandTitle="BEM El Rahma" heroOverlay>
      {/* HERO SECTION */}
      <section className="relative w-full min-h-[78vh] flex items-center overflow-hidden bg-slate-900">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/sunat_bareng.jpeg"
          alt="Kegiatan BEM STIKOM El Rahma"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-950/95 via-slate-900/90 to-slate-900/90" />

        {/* Playful Aurora Blobs */}
        <div className="absolute top-1/4 left-10 w-64 h-64 bg-indigo-500/30 rounded-full blur-3xl animate-pulse pointer-events-none" />
        <div className="absolute top-1/3 right-10 w-64 h-64 bg-purple-500/25 rounded-full blur-3xl animate-pulse pointer-events-none" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-24 relative z-10 w-full text-center flex flex-col items-center">
          <div
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-md mb-6 transition-all duration-700 ${
              heroMounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-[#ffce31] animate-pulse" />
            <span className="text-xs font-bold tracking-wide uppercase text-indigo-100">
              Badan Eksekutif Mahasiswa
            </span>
          </div>

          <h1
            className={`text-4xl sm:text-5xl md:text-6xl font-extrabold text-white leading-tight mb-5 max-w-4xl transition-all duration-700 delay-150 ${
              heroMounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
            }`}
          >
            BEM El Rahma{" "}
            <span className="block mt-1 text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-purple-300 to-[#ffce31]">
              Wadah Kreativitas &amp; Inovasi
            </span>
          </h1>

          <p
            className={`text-sm sm:text-lg text-slate-300 max-w-2xl mb-9 leading-relaxed transition-all duration-700 delay-300 ${
              heroMounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
            }`}
          >
            Temukan berbagai seminar, workshop seru, dan kegiatan kolaboratif bersama BEM STIKOM El Rahma. Terbuka untuk mahasiswa maupun peserta umum!
          </p>

          <div
            className={`flex flex-wrap items-center justify-center gap-3.5 transition-all duration-700 delay-500 ${
              heroMounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
            }`}
          >
            <a
              href="#agenda"
              className="px-7 py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-full font-bold text-sm sm:text-base shadow-lg shadow-indigo-600/30 transition-all hover:-translate-y-0.5 inline-flex items-center gap-2"
            >
              <span>Ikuti Kegiatan</span>
              <i className="bi bi-arrow-right" aria-hidden="true" />
            </a>
            <a
              href="#tentang-bem"
              className="px-7 py-3.5 bg-white/10 border border-white/20 text-white rounded-full font-bold text-sm sm:text-base hover:bg-white/20 backdrop-blur-md transition-all"
            >
              Jelajahi BEM Kami
            </a>
          </div>
        </div>
      </section>

      {/* KATALOG EVENT TERBARU (Prioritaskan di atas agar user langsung lihat event seru!) */}
      <section id="agenda" className="py-16 sm:py-20 bg-slate-50 dark:bg-[#090d16]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Katalog Event Terbaru
              </h2>
              <div className="w-20 h-1.5 bg-[#ffce31] rounded-full mt-2.5 mb-3" />
              <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 max-w-2xl">
                Pilih event yang ingin kamu ikuti — bisa untuk mahasiswa maupun peserta umum!
              </p>
            </div>

            <Link
              href="/events"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 transition-colors group shrink-0"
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
              title="Belum Ada Event Baru"
              message="Nantikan agenda terbaru dari BEM El Rahma dalam waktu dekat!"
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
              {workshops.slice(0, 6).map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* PROGRAM UNGGULAN & TENTANG BEM */}
      <section
        id="tentang-bem"
        className="py-16 sm:py-20 bg-white dark:bg-slate-900/50 border-y border-slate-200/70 dark:border-slate-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#163a4c] dark:text-white tracking-tight">
              Program Unggulan BEM El Rahma
            </h2>
            <div className="w-20 h-1.5 bg-[#ffce31] mx-auto rounded-full my-3" />
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Berbagai kegiatan inspiratif untuk pengembangan diri, kreativitas, dan kontribusi sosial bersama.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FEATURES.map((f, idx) => (
              <ScrollReveal key={idx} delay={idx * 100} threshold={0.15}>
                <div className="h-full bg-slate-50/70 dark:bg-slate-900 rounded-2xl p-7 border border-slate-200/80 dark:border-slate-800 border-t-4 border-t-[#ffce31] hover:shadow-lg hover:-translate-y-1 transition-all">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-5 text-2xl ${f.iconBg}`}>
                    <i className={`bi ${f.icon}`} aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                    {f.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {f.description}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>

          {/* Visi Misi Singkat */}
          <ScrollReveal>
            <div className="rounded-3xl bg-[#163a4c] text-white p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-xl">
              <div className="lg:col-span-5 space-y-4">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#ffce31] text-xs font-bold uppercase tracking-wider">
                  Tentang Kami
                </span>
                <h3 className="text-2xl sm:text-3xl font-extrabold leading-snug">
                  Wadah Pengembangan Mahasiswa yang Unggul
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Menjadi wadah pengembangan mahasiswa yang unggul, inovatif, dan berkontribusi positif untuk kemajuan kampus dan masyarakat.
                </p>
                <div className="pt-2 flex flex-wrap gap-3">
                  <Link href="/register">
                    <Button variant="sunrise" size="md" className="rounded-full">
                      Gabung Mahasiswa
                    </Button>
                  </Link>
                  <Link href="/events">
                    <Button
                      variant="ghost"
                      size="md"
                      className="rounded-full text-white border border-white/25 hover:bg-white/15"
                    >
                      Lihat Event
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {MISI.map((m, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-2xl bg-white/10 border border-white/10 flex items-start gap-3"
                  >
                    <span className="w-7 h-7 rounded-lg bg-[#ffce31] text-[#163a4c] font-extrabold text-xs flex items-center justify-center shrink-0">
                      {i + 1}
                    </span>
                    <p className="text-xs sm:text-sm text-slate-100 leading-relaxed">{m}</p>
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </PublicShell>
  );
}
