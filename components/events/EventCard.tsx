// components/events/EventCard.tsx — Fun & Clean Event Card with Participant Confirmation Dialog

"use client";

import React, { useState } from "react";
import Link from "next/link";
import Badge from "../ui/Badge";
import ParticipantTypeModal from "./ParticipantTypeModal";
import type { EventEntity } from "../../types/event";
import { formatRupiah, formatDateShort, formatTime } from "../../lib/format";
import { resolveUploadUrl } from "../../lib/axios";

export interface EventCardProps {
  event: EventEntity;
  className?: string;
}

export default function EventCard({ event, className = "" }: EventCardProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const isFree = event.type === "free" || event.price <= 0;
  const posterSrc = event.poster_url ? resolveUploadUrl(event.poster_url) : null;

  return (
    <>
      <article
        className={`group bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-200 flex flex-col h-full ${className}`}
      >
        {/* Poster Media Header */}
        <div className="h-48 sm:h-52 bg-slate-100 dark:bg-slate-800 relative overflow-hidden shrink-0">
          {posterSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={posterSrc}
              alt={event.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-indigo-500/20 via-purple-500/20 to-amber-400/25 dark:from-indigo-950/60 dark:via-purple-950/50 dark:to-amber-950/30 flex flex-col items-center justify-center text-slate-700 dark:text-white/70 p-4">
              <i
                className="bi bi-calendar-event text-5xl mb-2 text-indigo-500/80 group-hover:scale-110 transition-transform duration-300"
                aria-hidden="true"
              />
              <span className="text-xs font-bold tracking-wider uppercase opacity-75">
                {event.ukm_name || "BEM El Rahma"}
              </span>
            </div>
          )}

          {/* Overlay Gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent pointer-events-none" />

          {/* Top Badges */}
          <div className="absolute top-3 left-3 z-10">
            <Badge
              variant="secondary"
              size="sm"
              className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-xs font-bold text-[10px] border-0 shadow-xs"
            >
              {event.visibility === "public" ? (
                <>
                  <i className="bi bi-globe2 mr-1 text-indigo-500" aria-hidden="true" /> Terbuka
                </>
              ) : (
                <>
                  <i className="bi bi-lock-fill mr-1 text-amber-500" aria-hidden="true" /> Internal
                </>
              )}
            </Badge>
          </div>

          <div className="absolute top-3 right-3 z-10">
            <span
              className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-xs ${
                isFree
                  ? "bg-emerald-500 text-white"
                  : "bg-[#ffce31] text-[#163a4c]"
              }`}
            >
              {isFree ? "Gratis" : formatRupiah(event.price)}
            </span>
          </div>

          {/* Bottom Banner inside Poster */}
          <div className="absolute bottom-3 left-3 right-3 z-10 flex items-center justify-between text-white text-xs">
            <span className="font-semibold text-amber-200 truncate flex items-center gap-1.5">
              <i className="bi bi-building text-[11px]" aria-hidden="true" />
              {event.ukm_name || "BEM El Rahma"}
            </span>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2 leading-snug">
              {event.title}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
              {event.description || "Ikuti keseruan kegiatan ini bersama BEM El Rahma."}
            </p>
          </div>

          {/* Metadata Details */}
          <div className="space-y-1.5 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <i className="bi bi-calendar3 text-indigo-500 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {formatDateShort(event.starts_at)} &bull; {formatTime(event.starts_at)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <i className="bi bi-geo-alt text-amber-500 shrink-0" aria-hidden="true" />
              <span className="truncate">{event.location}</span>
            </div>
          </div>

          {/* CTA Footer */}
          <div className="pt-1 flex items-center gap-2">
            <Link
              href={`/events/${event.id}`}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              <span>Detail</span>
            </Link>
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-all active:scale-95 cursor-pointer"
            >
              <i className="bi bi-ticket-perforated" aria-hidden="true" />
              <span>Daftar</span>
            </button>
          </div>
        </div>
      </article>

      <ParticipantTypeModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        eventId={event.id}
        eventTitle={event.title}
      />
    </>
  );
}
