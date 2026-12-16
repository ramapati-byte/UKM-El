// components/events/EventCalendarToolbar.tsx — Toolbar kontrol kalender BEM El Rahma

"use client";

import React from "react";
import Button from "../ui/Button";
import Link from "next/link";
import { formatMonthYear } from "../../lib/date";
import type { CalendarViewMode } from "../../hooks/useEventCalendar";

interface EventCalendarToolbarProps {
  currentDate: Date;
  viewMode: CalendarViewMode;
  onViewModeChange: (mode: CalendarViewMode) => void;
  onNext: () => void;
  onPrev: () => void;
  onToday: () => void;
  selectedUkm: string;
  onUkmChange: (ukmId: string) => void;
}

export default function EventCalendarToolbar({
  currentDate,
  viewMode,
  onViewModeChange,
  onNext,
  onPrev,
  onToday,
}: EventCalendarToolbarProps) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 p-4 bg-white/95 dark:bg-slate-900/90 border border-slate-200/80 dark:border-white/[0.08] rounded-2xl shadow-2xs">
      {/* Sisi Kiri: Navigasi & Judul Bulan */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <Button
          variant="outline"
          size="sm"
          onClick={onToday}
          className="font-bold"
        >
          Hari Ini
        </Button>

        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="sm"
            icon="bi-chevron-left"
            onClick={onPrev}
            aria-label="Sebelumnya"
          />
          <Button
            variant="outline"
            size="sm"
            icon="bi-chevron-right"
            onClick={onNext}
            aria-label="Berikutnya"
          />
        </div>

        <h2 className="text-lg sm:text-xl font-bold text-slate-800 dark:text-slate-100 ml-1">
          {formatMonthYear(currentDate)}
        </h2>
      </div>

      {/* Sisi Kanan: Switcher Mode & Tombol Buat */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="inline-flex rounded-xl border border-slate-400 dark:border-slate-700 p-0.5 bg-slate-50 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => onViewModeChange("month")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              viewMode === "month"
                ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <i className="bi bi-calendar3" aria-hidden="true" />
            <span>Bulan</span>
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange("week")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              viewMode === "week"
                ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <i className="bi bi-calendar-week" aria-hidden="true" />
            <span>Minggu</span>
          </button>
        </div>

        {/* Tombol Buat Event Baru */}
        <Link href="/organizer/create-event">
          <Button
            variant="gemini"
            size="sm"
            icon="bi-plus-lg"
            className="font-bold shadow-xs"
          >
            Buat Event
          </Button>
        </Link>
      </div>
    </div>
  );
}
