"use client";

import { useMemo, useState, type ReactNode } from "react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import {
  DOCUMENT_TYPE_LABELS,
  formatDuration,
  formatFileSize,
  getDocumentFileInfo,
} from "@/lib/document-file";
import { getChildFolders, getFolderPathLabel } from "@/lib/document-folder";
import { formatDateTime } from "@/lib/format";
import type { DocumentEntity, DocumentFolder } from "@/types/document";
import DocumentPreview, { type MediaMetadata } from "./DocumentPreview";
import DocumentTypeIcon from "./DocumentTypeIcon";

interface DocumentInspectorProps {
  doc: DocumentEntity | null;
  folders: DocumentFolder[];
  documents: DocumentEntity[];
  currentFolder: DocumentFolder | null;
  locationTitle: string;
  locationIcon?: string;
  onClose?: () => void;
  onDownload: (doc: DocumentEntity) => void;
  onDelete: (doc: DocumentEntity) => void;
  onPreview: (doc: DocumentEntity) => void;
  onRevealFolder?: (folderId: string) => void;
  embedded?: boolean;
  className?: string;
}

function MetaRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[92px_minmax(0,1fr)] gap-3 border-b border-slate-200/80 py-2 last:border-b-0 dark:border-slate-800/80">
      <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#64748B] dark:text-slate-500">
        {label}
      </dt>
      <dd className="min-w-0 text-xs font-medium text-[#0F172A] dark:text-slate-200">
        {children}
      </dd>
    </div>
  );
}

export default function DocumentInspector({
  doc,
  folders,
  documents,
  currentFolder,
  locationTitle,
  locationIcon = "bi-collection-fill",
  onClose,
  onDownload,
  onDelete,
  onPreview,
  onRevealFolder,
  embedded = false,
  className = "",
}: DocumentInspectorProps) {
  const [mediaMeta, setMediaMeta] = useState<MediaMetadata & { docId?: string }>({});

  const fileInfo = useMemo(() => (doc ? getDocumentFileInfo(doc) : null), [doc]);

  const folderPathLabel = doc?.folderId ? getFolderPathLabel(doc.folderId, folders) : "";

  const folderSummary = useMemo(() => {
    if (!currentFolder) {
      return {
        childCount: 0,
        fileCount: documents.length,
        totalSize: documents.reduce((sum, item) => sum + (item.ukuranFile || 0), 0),
      };
    }
    const directDocs = documents.filter((item) => item.folderId === currentFolder.id);
    return {
      childCount: getChildFolders(currentFolder.id, folders).length,
      fileCount: directDocs.length,
      totalSize: directDocs.reduce((sum, item) => sum + (item.ukuranFile || 0), 0),
    };
  }, [currentFolder, documents, folders]);

  const activeMeta = mediaMeta.docId === doc?.id ? mediaMeta : {};
  const isVideo = fileInfo?.isVideo ?? false;
  const isImage = fileInfo?.isImage ?? false;

  return (
    <div className={`flex h-full min-h-0 flex-col bg-[#F8FAFC] dark:bg-slate-900/60 ${className}`}>
      {!embedded && (
        <div className="flex items-center justify-between gap-3 border-b border-[#94A3B8] px-4 py-3 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <i className="bi bi-info-circle text-sm text-[#4F46E5] dark:text-indigo-400" aria-hidden="true" />
            <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#334155] dark:text-slate-300">
              Informasi
            </h2>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-[#475569] transition-colors hover:bg-slate-200 hover:text-[#0F172A] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              aria-label="Tutup panel informasi"
            >
              <i className="bi bi-x-lg text-[10px]" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      <div className="custom-scrollbar min-h-0 flex-1 overflow-y-auto p-4">
        {!doc || !fileInfo ? (
          <div className="space-y-4">
            <div className="flex flex-col items-center rounded-2xl border border-[#CBD5E1] bg-white px-4 py-6 text-center shadow-2xs dark:border-slate-700 dark:bg-slate-900">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-200 bg-amber-50 text-3xl text-amber-500 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300">
                <i className={`bi ${currentFolder ? "bi-folder-fill" : locationIcon}`} aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-bold text-[#0F172A] dark:text-slate-100">
                {currentFolder?.nama ?? locationTitle}
              </p>
              <p className="mt-1 max-w-56 text-[11px] leading-relaxed text-[#475569] dark:text-slate-400">
                {currentFolder
                  ? getFolderPathLabel(currentFolder.id, folders, " / ")
                  : "Pilih salah satu berkas untuk melihat metadata lengkap dan pratinjau."}
              </p>
            </div>

            <dl className="rounded-2xl border border-[#CBD5E1] bg-white px-4 py-2 shadow-2xs dark:border-slate-700 dark:bg-slate-900">
              <MetaRow label="Lokasi">
                <span className="line-clamp-2">{currentFolder?.nama ?? locationTitle}</span>
              </MetaRow>
              <MetaRow label="Folder">
                <span>{folderSummary.childCount} subfolder</span>
              </MetaRow>
              <MetaRow label="Berkas">
                <span>{folderSummary.fileCount} berkas</span>
              </MetaRow>
              <MetaRow label="Ukuran">
                <span>{formatFileSize(folderSummary.totalSize)}</span>
              </MetaRow>
            </dl>

            <div className="rounded-2xl border border-dashed border-[#94A3B8] bg-white/60 p-4 text-center dark:border-slate-700 dark:bg-slate-900/40">
              <i className="bi bi-mouse2 text-lg text-[#64748B] dark:text-slate-500" aria-hidden="true" />
              <p className="mt-2 text-[11px] leading-relaxed text-[#475569] dark:text-slate-400">
                Klik berkas untuk memilih. Klik dua kali untuk membuka pratinjau.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="overflow-hidden rounded-2xl border border-[#94A3B8] bg-slate-950 shadow-sm dark:border-slate-700">
              <div className="aspect-video w-full">
                <DocumentPreview
                  doc={doc}
                  onMetadata={(metadata) =>
                    setMediaMeta({ ...metadata, docId: doc.id })
                  }
                />
              </div>
            </div>

            <div>
              <div className="flex items-start gap-2">
                <DocumentTypeIcon kind={fileInfo.kind} size="md" />
                <div className="min-w-0 flex-1">
                  <h3 className="line-clamp-3 text-sm font-bold leading-snug text-[#0F172A] dark:text-slate-100">
                    {doc.judul}
                  </h3>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <Badge variant="gemini" size="sm">
                      {DOCUMENT_TYPE_LABELS[doc.tipe]}
                    </Badge>
                    <Badge variant="secondary" size="sm">
                      {fileInfo.typeLabel}
                    </Badge>
                  </div>
                </div>
              </div>
              {doc.deskripsi && (
                <p className="mt-3 rounded-xl bg-white p-3 text-[11px] leading-relaxed text-[#475569] shadow-2xs dark:bg-slate-900 dark:text-slate-400">
                  {doc.deskripsi}
                </p>
              )}
            </div>

            <dl className="rounded-2xl border border-[#CBD5E1] bg-white px-4 py-2 shadow-2xs dark:border-slate-700 dark:bg-slate-900">
              <MetaRow label="Nama berkas">
                <span className="break-all">{fileInfo.fileName}</span>
              </MetaRow>
              <MetaRow label="Jenis">
                <span>{fileInfo.typeLabel}</span>
              </MetaRow>
              <MetaRow label="Ukuran">
                <span>{formatFileSize(doc.ukuranFile)}</span>
              </MetaRow>
              <MetaRow label="Lokasi">
                {doc.folderId && onRevealFolder ? (
                  <button
                    type="button"
                    onClick={() => onRevealFolder(doc.folderId!)}
                    className="inline-flex max-w-full items-center gap-1 text-left font-semibold text-[#4F46E5] hover:underline dark:text-indigo-300"
                    title="Buka folder lokasi berkas"
                  >
                    <i className="bi bi-folder2-open shrink-0" aria-hidden="true" />
                    <span className="truncate">{folderPathLabel || "Folder"}</span>
                  </button>
                ) : (
                  <span>Tanpa folder</span>
                )}
              </MetaRow>
              <MetaRow label="Diunggah">
                <span>{formatDateTime(doc.diunggahPada)}</span>
              </MetaRow>
              <MetaRow label="Pengunggah">
                <span>{doc.diunggahOleh || "Organizer"}</span>
              </MetaRow>
              <MetaRow label="Versi">
                <span>v{doc.versi}</span>
              </MetaRow>
              {isVideo && (
                <>
                  <MetaRow label="Durasi">
                    <span>{activeMeta.duration ? formatDuration(activeMeta.duration) : "Memuat..."}</span>
                  </MetaRow>
                  <MetaRow label="Resolusi">
                    <span>
                      {activeMeta.width && activeMeta.height
                        ? `${activeMeta.width} × ${activeMeta.height} px`
                        : "Memuat..."}
                    </span>
                  </MetaRow>
                </>
              )}
              {isImage && (
                <MetaRow label="Dimensi">
                  <span>
                    {activeMeta.width && activeMeta.height
                      ? `${activeMeta.width} × ${activeMeta.height} px`
                      : "Memuat..."}
                  </span>
                </MetaRow>
              )}
              {fileInfo.mimeType && (
                <MetaRow label="MIME">
                  <span className="break-all font-mono text-[10px]">{fileInfo.mimeType}</span>
                </MetaRow>
              )}
            </dl>
          </div>
        )}
      </div>

      {doc && (
        <div className="border-t border-[#94A3B8] bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              icon="bi-download"
              onClick={() => onDownload(doc)}
              className="flex-1"
            >
              Unduh
            </Button>
            {fileInfo?.isPreviewable && (
              <Button
                size="sm"
                variant="outline"
                icon="bi-play-circle"
                onClick={() => onPreview(doc)}
                aria-label="Buka pratinjau"
                title="Buka pratinjau"
              />
            )}
            <Button
              size="sm"
              variant="danger"
              icon="bi-trash3"
              onClick={() => onDelete(doc)}
              aria-label="Hapus berkas"
              title="Hapus berkas"
            />
          </div>
        </div>
      )}
    </div>
  );
}
