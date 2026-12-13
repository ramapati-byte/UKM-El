"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { resolveUploadUrl } from "@/lib/axios";
import api from "@/lib/axios";
import PublicShell from "@/components/shell/PublicShell";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import LoadingSkeleton from "@/components/ui/LoadingSkeleton";
import Button from "@/components/ui/Button";
import EventCard from "@/components/events/EventCard";
import ScrollReveal from "@/components/ui/ScrollReveal";
import AntigravitySpark from "@/components/ui/AntigravitySpark";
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
    title: "Program Akademik & Riset",
    description:
      "Workshop, seminar teknologi, dan pendampingan akademik untuk mengakselerasi kompetensi mahasiswa.",
    icon: "bi-mortarboard",
    iconBg: "bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-800/50",
  },
  {
    title: "Pengabdian Masyarakat",
    description:
      "Aksi sosial, bakti desa binaan, dan pemberdayaan masyarakat yang membangun empati serta dampak nyata.",
    icon: "bi-heart-pulse",
    iconBg: "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800/50",
  },
  {
    title: "Kewirausahaan & Inovasi",
    description:
      "Inkubasi ide bisnis, pelatihan technopreneurship, dan kolaborasi kreatif untuk kemandirian mahasiswa.",
    icon: "bi-rocket-takeoff",
    iconBg: "bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400 border border-violet-100 dark:border-violet-800/50",
  },
];

const MISI = [
  "Mengembangkan potensi mahasiswa melalui program kerja yang kreatif, terukur, dan berdampak",
  "Memperkuat sinergi internal kabinet serta jejaring kolaborasi antar elemen kampus dan eksternal",
  "Menjadi representasi aspirasi mahasiswa yang responsif, transparan, dan profesional",
  "Menyelenggarakan kegiatan akademik, sosial, dan kemahasiswaan yang unggul bagi kampus dan masyarakat",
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
      {/* =========================================================================
          HERO SECTION — GOOGLE ANTIGRAVITY × GEMINI × BEM EL RAHMA
          ========================================================================= */}
      <section className="relative w-full min-h-[82vh] flex items-center overflow-hidden bg-[#060a13]">
        {/* Background Image with Architectural Deep Space Overlay */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/sunat_bareng.jpeg"
          alt="Kegiatan BEM STIKOM El Rahma"
          className="absolute inset-0 w-full h-full object-cover object-center scale-105 opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#060a13]/95 via-[#0b152a]/85 to-[#060a13]/70" />
        <div className="absolute inset-0 bg-antigravity-grid opacity-40 pointer-events-none" />

        {/* Luminous Gemini Aurora Orbs */}
        <div className="absolute -top-24 right-1/4 w-96 h-96 bg-blue-600/25 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-10 w-80 h-80 bg-violet-600/20 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-28 sm:pb-32 relative z-10 w-full">
          <div className="max-w-3xl space-y-6">
            <div
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-xs font-bold text-cyan-200 tracking-wide transition-all duration-700 ease-out ${
                heroMounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              }`}
            >
              <AntigravitySpark size={13} animated />
              <span>Portal Resmi Badan Eksekutif Mahasiswa</span>
            </div>

            <h1
              className={`text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-white leading-[1.08] transition-all duration-700 delay-150 ease-out ${
                heroMounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
              }`}
            >
              BEM{" "}
              <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-cyan-300 bg-clip-text text-transparent">
                El Rahma
              </span>
              <span className="block mt-2 text-2xl sm:text-4xl md:text-5xl font-extrabold text-slate-100">
                Pusat Kreativitas, Aksi &amp; Kepemimpinan
              </span>
            </h1>

            <p
              className={`text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl transition-all duration-700 delay-300 ease-out ${
                heroMounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
              }`}
            >
              Satu platform terpadu Badan Eksekutif Mahasiswa STIKOM El Rahma untuk informasi kegiatan kampus, pendaftaran event, kartu anggota digital, hingga tata kelola program kerja kabinet.
            </p>

            <div
              className={`pt-2 flex flex-wrap items-center gap-3.5 transition-all duration-700 delay-500 ease-out ${
                heroMounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
              }`}
            >
              <Link
                href="/events"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white font-bold text-sm px-7 py-3.5 shadow-lg shadow-blue-950/50 transition-all active:scale-95"
              >
                <i className="bi bi-calendar-event" aria-hidden="true" />
                Jelajahi Event BEM
              </Link>

              <Link
                href="/ukm"
                className="inline-flex items-center gap-2 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 backdrop-blur-md font-semibold text-sm px-6 py-3.5 transition-all"
              >
                <i className="bi bi-building" aria-hidden="true" />
                Profil &amp; Kabinet BEM
              </Link>

              <a
                href="#tentang-bem"
                className="inline-flex items-center gap-1.5 rounded-full text-cyan-300 hover:text-white hover:bg-white/10 font-semibold text-sm px-4 py-3.5 transition-all"
              >
                Visi &amp; Program
                <i className="bi bi-arrow-down-short text-lg" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Clean Curved Transition */}
        <div className="absolute bottom-0 inset-x-0 z-10 pointer-events-none leading-none">
          <svg
            viewBox="0 0 1440 84"
            preserveAspectRatio="none"
            className="w-full h-12 sm:h-16 md:h-20 fill-slate-50 dark:fill-[#060a13]"
          >
            <path d="M0,70 Q720,-15 1440,70 L1440,84 L0,84 Z" />
          </svg>
        </div>
      </section>

      {/* =========================================================================
          TENTANG BEM EL RAHMA
          ========================================================================= */}
      <section
        id="tentang-bem"
        className="w-full bg-slate-50 dark:bg-[#060a13] pt-6 pb-14 sm:pb-18"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">
              <AntigravitySpark size={12} />
              Organisasi Mahasiswa Tunggal
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
              Tentang BEM El Rahma
            </h2>
            <p className="text-sm sm:text-base font-medium text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
              Sinergi mahasiswa STIKOM El Rahma dalam berkarya, berorganisasi, dan memberi kontribusi nyata.
            </p>
          </div>

          {/* 3 Pilar Program Preview */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-4 text-left">
            {FEATURES.map((f, idx) => (
              <ScrollReveal key={idx} delay={idx * 110} threshold={0.2}>
                <div className="p-6 h-full rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-white/[0.08] shadow-2xs hover:shadow-md transition-all card-hover-antigravity">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-lg mb-4 ${f.iconBg}`}>
                    <i className={`bi ${f.icon}`} aria-hidden="true" />
                  </div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 tracking-tight">
                    {f.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {f.description}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          MAIN CONTENT CONTAINER
          ========================================================================= */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-20 pb-28">
        {/* =======================================================================
            KATALOG EVENT TERKINI
            ======================================================================= */}
        <ScrollReveal>
          <section className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
              <div>
                <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest">
                  Agenda Terbuka
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight mt-1">
                  Event BEM yang Sedang Buka Registrasi
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Ikuti seminar, workshop, dan agenda resmi BEM El Rahma dengan e-ticket &amp; sertifikat digital.
                </p>
              </div>

              <Link
                href="/events"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 transition-colors group"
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
                title="Belum Ada Agenda Baru"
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
                {workshops.slice(0, 3).map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            )}
          </section>
        </ScrollReveal>

        {/* =======================================================================
            VISI & MISI BEM EL RAHMA
            ======================================================================= */}
        <ScrollReveal>
          <section className="rounded-3xl bg-slate-950 text-white p-8 sm:p-12 border border-white/[0.08] shadow-2xl relative overflow-hidden">
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-violet-600/15 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 space-y-5">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-300 uppercase tracking-widest">
                  <AntigravitySpark size={12} />
                  Visi &amp; Misi BEM El Rahma
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug">
                  Wadah Pengembangan Mahasiswa yang Unggul &amp; Adaptif
                </h2>
                <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                  BEM El Rahma hadir sebagai organisasi eksekutif mahasiswa yang mendorong inovasi, kepemimpinan kolaboratif, dan tata kelola kegiatan kampus yang modern.
                </p>

                <div className="pt-2 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/10 text-cyan-300 flex items-center justify-center text-lg shrink-0">
                    <i className="bi bi-geo-alt-fill" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-100">Sekretariat BEM STIKOM El Rahma</p>
                    <p className="text-[11px] text-slate-400">
                      Jl. DR. Sumeru No. 21G, Kebon Kalapa, Bogor Tengah, Kota Bogor 16125
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-4">
                <Card className="bg-white/[0.06] border-white/10 p-5 text-white">
                  <span className="text-[11px] font-bold text-cyan-300 uppercase tracking-wider">
                    Visi Kabinet
                  </span>
                  <p className="text-xs sm:text-sm text-slate-100 mt-1.5 font-medium leading-relaxed">
                    Menjadi wadah pengembangan mahasiswa yang unggul, inovatif, dan berkontribusi positif untuk kemajuan kampus dan masyarakat.
                  </p>
                </Card>

                <div className="space-y-2.5">
                  <span className="text-[11px] font-bold text-cyan-300 uppercase tracking-wider block">
                    Misi Strategis
                  </span>
                  {MISI.map((m, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/[0.04] border border-white/[0.07]"
                    >
                      <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-blue-600 to-violet-600 text-white flex items-center justify-center shrink-0 text-xs font-black mt-0.5">
                        {i + 1}
                      </div>
                      <p className="text-xs sm:text-sm text-slate-200 leading-snug">{m}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </ScrollReveal>

        {/* =======================================================================
            CALL TO ACTION BANNER
            ======================================================================= */}
        <ScrollReveal>
          <section className="rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-700 text-white p-8 sm:p-12 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
            <div className="absolute inset-0 bg-antigravity-grid opacity-20 pointer-events-none" />
            <div className="space-y-2 text-center md:text-left max-w-xl relative z-10">
              <span className="text-xs font-bold uppercase tracking-widest text-cyan-200">
                Hubungi Kami &mdash; bemstikomelrahma25@gmail.com
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Siap Berkontribusi Bersama BEM El Rahma?
              </h2>
              <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
                Daftarkan akun mahasiswa Anda untuk mengikuti event, mengakses e-sertifikat, atau bergabung menjadi bagian dari kepengurusan BEM El Rahma.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0 relative z-10">
              <Link href="/register">
                <Button
                  variant="secondary"
                  size="lg"
                  icon="bi-person-plus"
                  className="bg-white text-slate-900 hover:bg-slate-100 rounded-full px-6 shadow-md font-bold"
                >
                  Daftar Akun
                </Button>
              </Link>

              <Link href="/login">
                <Button
                  variant="ghost"
                  size="lg"
                  icon="bi-box-arrow-in-right"
                  className="text-white border border-white/30 hover:bg-white/15 font-bold rounded-full px-6"
                >
                  Masuk Portal
                </Button>
              </Link>
            </div>
          </section>
        </ScrollReveal>
      </div>
    </PublicShell>
  );
}
