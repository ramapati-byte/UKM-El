"use client";

import { useMemo, useState } from "react";
import { resolveUploadUrl } from "@/lib/axios";
import { getDocumentFileInfo } from "@/lib/document-file";
import type { DocumentEntity } from "@/types/document";
import DocumentTypeIcon from "./DocumentTypeIcon";

export interface MediaMetadata {
  duration?: number;
  width?: number;
  height?: number;
}

interface DocumentPreviewProps {
  doc: DocumentEntity;
  className?: string;
  onMetadata?: (metadata: MediaMetadata) => void;
}

export default function DocumentPreview({
  doc,
  className = "",
  onMetadata,
}: DocumentPreviewProps) {
  const info = useMemo(() => getDocumentFileInfo(doc), [doc]);
  const src = resolveUploadUrl(doc.fileUrl);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = Boolean(src) && failedSrc === src;

  if (!src || failed) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center gap-3 bg-slate-100 p-6 text-center dark:bg-slate-900 ${className}`}
      >
        <DocumentTypeIcon kind={info.kind} size="xl" />
        <div>
          <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
            Pratinjau tidak tersedia
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Unduh berkas untuk membukanya di perangkat Anda.
          </p>
        </div>
      </div>
    );
  }

  if (info.kind === "video") {
    return (
      <video
        key={doc.id}
        src={src}
        controls
        playsInline
        preload="metadata"
        className={`h-full w-full bg-slate-950 object-contain ${className}`}
        onLoadedMetadata={(event) => {
          const video = event.currentTarget;
          onMetadata?.({
            duration: video.duration,
            width: video.videoWidth,
            height: video.videoHeight,
          });
        }}
        onError={() => setFailedSrc(src)}
      >
        Browser Anda tidak mendukung pemutaran video.
      </video>
    );
  }

  if (info.kind === "image") {
    return (
      <img
        src={src}
        alt={doc.judul}
        className={`h-full w-full bg-slate-100 object-contain dark:bg-slate-950 ${className}`}
        onLoad={(event) => {
          onMetadata?.({
            width: event.currentTarget.naturalWidth,
            height: event.currentTarget.naturalHeight,
          });
        }}
        onError={() => setFailedSrc(src)}
      />
    );
  }

  if (info.kind === "audio") {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center gap-4 bg-slate-100 p-6 dark:bg-slate-900 ${className}`}
      >
        <DocumentTypeIcon kind="audio" size="xl" />
        <audio src={src} controls className="w-full max-w-sm" onError={() => setFailedSrc(src)}>
          Browser Anda tidak mendukung pemutaran audio.
        </audio>
      </div>
    );
  }

  if (info.kind === "pdf") {
    return (
      <object
        data={`${src}#toolbar=0&navpanes=0`}
        type="application/pdf"
        className={`h-full w-full bg-slate-100 dark:bg-slate-950 ${className}`}
        aria-label={`Pratinjau PDF ${doc.judul}`}
      >
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
          <DocumentTypeIcon kind="pdf" size="xl" />
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Pratinjau PDF tidak tersedia di browser ini.
          </p>
        </div>
      </object>
    );
  }

  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center gap-3 bg-slate-100 p-6 text-center dark:bg-slate-900 ${className}`}
    >
      <DocumentTypeIcon kind={info.kind} size="xl" />
      <div>
        <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
          {info.typeLabel}
        </p>
        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
          Pratinjau belum tersedia untuk jenis berkas ini.
        </p>
      </div>
    </div>
  );
}
