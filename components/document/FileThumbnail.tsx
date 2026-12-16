"use client";

import { useMemo, useState } from "react";
import { resolveUploadUrl } from "@/lib/axios";
import { formatDuration, getDocumentFileInfo, type DocumentFileKind } from "@/lib/document-file";
import type { DocumentEntity } from "@/types/document";
import DocumentTypeIcon from "./DocumentTypeIcon";

interface FileThumbnailProps {
  doc: DocumentEntity;
  className?: string;
}

const TILE_TONE: Record<DocumentFileKind, string> = {
  video:
    "bg-gradient-to-br from-rose-100 via-orange-50 to-amber-50 dark:from-rose-950/50 dark:via-slate-900 dark:to-slate-950",
  image:
    "bg-gradient-to-br from-emerald-100 via-teal-50 to-cyan-50 dark:from-emerald-950/50 dark:via-slate-900 dark:to-slate-950",
  pdf: "bg-gradient-to-br from-red-100 via-rose-50 to-orange-50 dark:from-red-950/50 dark:via-slate-900 dark:to-slate-950",
  word: "bg-gradient-to-br from-blue-100 via-sky-50 to-indigo-50 dark:from-blue-950/50 dark:via-slate-900 dark:to-slate-950",
  spreadsheet:
    "bg-gradient-to-br from-teal-100 via-emerald-50 to-green-50 dark:from-teal-950/50 dark:via-slate-900 dark:to-slate-950",
  archive:
    "bg-gradient-to-br from-amber-100 via-yellow-50 to-orange-50 dark:from-amber-950/50 dark:via-slate-900 dark:to-slate-950",
  audio:
    "bg-gradient-to-br from-fuchsia-100 via-purple-50 to-indigo-50 dark:from-fuchsia-950/50 dark:via-slate-900 dark:to-slate-950",
  text: "bg-gradient-to-br from-slate-100 via-slate-50 to-white dark:from-slate-800 dark:via-slate-900 dark:to-slate-950",
  other:
    "bg-gradient-to-br from-indigo-100 via-violet-50 to-blue-50 dark:from-indigo-950/50 dark:via-slate-900 dark:to-slate-950",
};

export default function FileThumbnail({ doc, className = "" }: FileThumbnailProps) {
  const info = useMemo(() => getDocumentFileInfo(doc), [doc]);
  const src = resolveUploadUrl(doc.fileUrl);
  const [duration, setDuration] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center gap-2 ${TILE_TONE[info.kind]} ${className}`}
      >
        <DocumentTypeIcon kind={info.kind} size="lg" />
        {info.extension && (
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-600 dark:text-slate-300">
            {info.extension}
          </span>
        )}
      </div>
    );
  }

  if (info.kind === "video") {
    return (
      <div className={`relative h-full w-full overflow-hidden bg-slate-950 ${className}`}>
        <video
          src={src}
          muted
          playsInline
          preload="metadata"
          aria-hidden="true"
          className="h-full w-full object-cover"
          onLoadedMetadata={(event) => {
            const video = event.currentTarget;
            setDuration(video.duration);
            try {
              if (Number.isFinite(video.duration) && video.duration > 0) {
                video.currentTime = Math.min(Math.max(video.duration * 0.08, 0.1), 3);
              }
            } catch {
              // Beberapa browser tidak mengizinkan seek sebelum frame pertama siap.
            }
          }}
          onError={() => setFailed(true)}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent" />
        {duration && (
          <span className="pointer-events-none absolute bottom-1.5 right-1.5 rounded-md bg-slate-950/80 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-white shadow-sm backdrop-blur-sm">
            {formatDuration(duration)}
          </span>
        )}
      </div>
    );
  }

  if (info.kind === "image") {
    return (
      <img
        src={src}
        alt={doc.judul}
        loading="lazy"
        className={`h-full w-full object-cover ${className}`}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center gap-2 ${TILE_TONE[info.kind]} ${className}`}
    >
      <DocumentTypeIcon kind={info.kind} size="lg" />
      <div className="text-center">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-600 dark:text-slate-300">
          {info.extension || "FILE"}
        </p>
        <p className="mt-0.5 max-w-32 truncate px-2 text-[10px] font-medium text-slate-500 dark:text-slate-400">
          {info.typeLabel}
        </p>
      </div>
    </div>
  );
}
