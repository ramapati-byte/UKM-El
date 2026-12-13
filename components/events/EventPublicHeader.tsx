// components/events/EventPublicHeader.tsx — Antigravity Hero Header untuk Katalog Event BEM

"use client";

import React from "react";
import Input from "../ui/Input";
import AntigravitySpark from "../ui/AntigravitySpark";

export interface EventPublicFilterState {
  search: string;
  ukm: string;
  type: string;
}

interface EventPublicHeaderProps {
  filter: EventPublicFilterState;
  onChangeFilter: (f: Partial<EventPublicFilterState>) => void;
  totalEvents?: number;
}

const VISIBILITY_OPTIONS = [
  { value: "", label: "Semua Visibilitas" },
  { value: "public", label: "Terbuka (Publik)" },
  { value: "internal", label: "Internal BEM" },
];

const TYPE_OPTIONS = [
  { value: "", label: "Semua Tipe" },
  { value: "free", label: "Gratis (Free)" },
  { value: "paid", label: "Berbayar (Paid)" },
];

export default function EventPublicHeader({
  filter,
  onChangeFilter,
  totalEvents,
}: EventPublicHeaderProps) {
  return (
    <section className="relative overflow-hidden bg-[#060a13] text-white pt-14 pb-20 px-4 sm:px-6 lg:px-8 rounded-b-[2.5rem] shadow-xl">
      {/* Ambient Aurora Orbs + Architectural Grid */}
      <div className="absolute inset-0 bg-antigravity-grid opacity-35 pointer-events-none" />
      <div className="absolute top-0 right-0 -mt-12 -mr-12 w-80 h-80 bg-blue-600/25 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-72 h-72 bg-violet-600/20 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-5xl mx-auto relative z-10 text-center space-y-4">
        {/* Pill Tag */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-cyan-200 text-xs font-bold uppercase tracking-widest">
          <AntigravitySpark size={12} />
          <span>Agenda Resmi BEM El Rahma</span>
        </div>

        {/* Heading */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-tight">
          Jelajahi{" "}
          <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-cyan-300 bg-clip-text text-transparent">
            Event &amp; Seminar
          </span>{" "}
          BEM El Rahma
        </h1>

        <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
          Temukan berbagai workshop, seminar teknologi, pelatihan kepemimpinan, dan kegiatan sosial yang diselenggarakan oleh Badan Eksekutif Mahasiswa El Rahma.
        </p>

        {/* Search & Filter Bar Box */}
        <div className="pt-4 max-w-3xl mx-auto">
          <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-3 sm:p-4 rounded-2xl shadow-2xl border border-white/20 text-slate-800 dark:text-slate-100 flex flex-col sm:flex-row gap-3 items-center">
            <div className="w-full sm:flex-1">
              <Input
                placeholder="Cari judul event, pembicara, atau lokasi..."
                icon="bi-search"
                value={filter.search}
                onChange={(e) => onChangeFilter({ search: e.target.value })}
                className="bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
              />
            </div>

            {/* Filter Visibilitas */}
            <div className="w-full sm:w-48">
              <select
                value={filter.ukm}
                onChange={(e) => onChangeFilter({ ukm: e.target.value })}
                className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
              >
                {VISIBILITY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Filter Tipe */}
            <div className="w-full sm:w-40">
              <select
                value={filter.type}
                onChange={(e) => onChangeFilter({ type: e.target.value })}
                className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
              >
                {TYPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {totalEvents !== undefined && (
            <p className="text-xs text-slate-300 text-left sm:text-center mt-3 font-medium">
              Menemukan <span className="font-bold text-white">{totalEvents}</span> kegiatan BEM El Rahma yang tersedia
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
