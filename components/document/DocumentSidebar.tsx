"use client";

import { useMemo } from "react";
import { formatFileSize, getDocumentFileInfo } from "@/lib/document-file";
import type { DocumentEntity, DocumentFolder } from "@/types/document";
import FolderTree from "./FolderTree";

interface DocumentSidebarProps {
  folders: DocumentFolder[];
  documents: DocumentEntity[];
  location: string;
  currentFolderId: string | null;
  onNavigate: (location: string) => void;
  onCreateFolder: () => void;
  className?: string;
}

interface PlaceItem {
  key: string;
  label: string;
  icon: string;
  count: number;
}

export default function DocumentSidebar({
  folders,
  documents,
  location,
  currentFolderId,
  onNavigate,
  onCreateFolder,
  className = "",
}: DocumentSidebarProps) {
  const counts = useMemo(() => {
    let video = 0;
    let image = 0;
    let root = 0;
    let totalSize = 0;

    for (const doc of documents) {
      const info = getDocumentFileInfo(doc);
      if (info.kind === "video") video += 1;
      if (info.kind === "image") image += 1;
      if (!doc.folderId) root += 1;
      totalSize += doc.ukuranFile || 0;
    }

    return { video, image, root, totalSize };
  }, [documents]);

  const places: PlaceItem[] = [
    { key: "root", label: "Beranda", icon: "bi-house-door-fill", count: counts.root },
    { key: "all", label: "Semua Dokumen", icon: "bi-collection-fill", count: documents.length },
    { key: "video", label: "Video", icon: "bi-camera-video-fill", count: counts.video },
    { key: "image", label: "Gambar", icon: "bi-images", count: counts.image },
  ];

  return (
    <div
      className={`flex w-60 shrink-0 flex-col border-r border-[#94A3B8] bg-[#F8FAFC] dark:border-slate-800 dark:bg-slate-900/70 ${className}`}
    >
      <div className="custom-scrollbar min-h-0 flex-1 overflow-y-auto p-3">
        <p className="px-2 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#64748B] dark:text-slate-500">
          Tempat
        </p>
        <ul className="space-y-1">
          {places.map((place) => {
            const isActive = location === place.key;
            return (
              <li key={place.key}>
                <button
                  type="button"
                  onClick={() => onNavigate(place.key)}
                  className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold transition-colors ${
                    isActive
                      ? "bg-indigo-50 text-[#4F46E5] shadow-2xs dark:bg-indigo-950/60 dark:text-indigo-300"
                      : "text-[#334155] hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800/70"
                  }`}
                >
                  <i className={`bi ${place.icon} shrink-0 text-sm`} aria-hidden="true" />
                  <span className="truncate">{place.label}</span>
                  <span
                    className={`ml-auto shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                      isActive
                        ? "bg-white/80 text-[#4F46E5] dark:bg-indigo-900/70 dark:text-indigo-200"
                        : "bg-slate-200/80 text-[#475569] dark:bg-slate-800 dark:text-slate-400"
                    }`}
                  >
                    {place.count}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="mb-2 mt-5 flex items-center justify-between px-2">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#64748B] dark:text-slate-500">
            Folder
          </p>
          <button
            type="button"
            onClick={onCreateFolder}
            className="flex h-6 w-6 items-center justify-center rounded-md text-[#475569] transition-colors hover:bg-indigo-50 hover:text-[#4F46E5] dark:text-slate-400 dark:hover:bg-indigo-950/60 dark:hover:text-indigo-300"
            aria-label="Buat folder baru"
            title="Buat folder baru"
          >
            <i className="bi bi-folder-plus text-xs" aria-hidden="true" />
          </button>
        </div>

        <FolderTree
          folders={folders}
          documents={documents}
          selectedFolderId={currentFolderId}
          onSelect={(folderId) => onNavigate(`folder:${folderId}`)}
        />
      </div>

      <div className="border-t border-[#CBD5E1] px-3 py-3 dark:border-slate-800">
        <div className="rounded-xl border border-[#CBD5E1] bg-white p-2.5 shadow-2xs dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center justify-between text-[10px] font-semibold text-[#475569] dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <i className="bi bi-hdd text-xs" aria-hidden="true" />
              Total penyimpanan
            </span>
            <span className="font-bold tabular-nums text-[#0F172A] dark:text-slate-200">
              {formatFileSize(counts.totalSize)}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between text-[10px] text-[#64748B] dark:text-slate-500">
            <span>{documents.length} berkas</span>
            <span>{folders.length} folder</span>
          </div>
        </div>
      </div>
    </div>
  );
}
