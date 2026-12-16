"use client";

import { useMemo, useState, type ReactNode } from "react";
import type { DocumentEntity, DocumentFolder } from "@/types/document";

interface FolderTreeProps {
  folders: DocumentFolder[];
  documents: DocumentEntity[];
  selectedFolderId: string | null;
  onSelect: (folderId: string) => void;
}

export default function FolderTree({
  folders,
  documents,
  selectedFolderId,
  onSelect,
}: FolderTreeProps) {
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  const childrenMap = useMemo(() => {
    const map = new Map<string | null, DocumentFolder[]>();
    for (const folder of folders) {
      const parent = folder.parentId ?? null;
      const list = map.get(parent) ?? [];
      list.push(folder);
      map.set(parent, list);
    }
    for (const list of map.values()) {
      list.sort((a, b) => a.nama.localeCompare(b.nama, "id", { sensitivity: "base" }));
    }
    return map;
  }, [folders]);

  const directCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const doc of documents) {
      if (!doc.folderId) continue;
      counts.set(doc.folderId, (counts.get(doc.folderId) ?? 0) + 1);
    }
    return counts;
  }, [documents]);

  const toggleFolder = (folderId: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(folderId)) next.delete(folderId);
      else next.add(folderId);
      return next;
    });
  };

  const renderBranch = (parentId: string | null, depth: number): ReactNode => {
    const items = childrenMap.get(parentId) ?? [];

    return items.map((folder) => {
      const children = childrenMap.get(folder.id) ?? [];
      const isCollapsed = collapsed.has(folder.id);
      const isSelected = selectedFolderId === folder.id;
      const directCount = directCounts.get(folder.id) ?? 0;

      return (
        <div key={folder.id}>
          <div
            className={`group flex items-center gap-1 rounded-lg pr-1.5 transition-colors ${
              isSelected
                ? "bg-indigo-50 text-[#4F46E5] dark:bg-indigo-950/60 dark:text-indigo-300"
                : "text-[#334155] hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800/70"
            }`}
            style={{ paddingLeft: 6 + depth * 14 }}
          >
            {children.length > 0 ? (
              <button
                type="button"
                onClick={() => toggleFolder(folder.id)}
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[10px] text-[#64748B] hover:bg-slate-200/80 dark:text-slate-400 dark:hover:bg-slate-700"
                aria-label={isCollapsed ? `Buka folder ${folder.nama}` : `Tutup folder ${folder.nama}`}
                aria-expanded={!isCollapsed}
              >
                <i
                  className={`bi ${isCollapsed ? "bi-chevron-right" : "bi-chevron-down"}`}
                  aria-hidden="true"
                />
              </button>
            ) : (
              <span className="h-6 w-6 shrink-0" aria-hidden="true" />
            )}

            <button
              type="button"
              onClick={() => onSelect(folder.id)}
              className="flex min-w-0 flex-1 items-center gap-2 py-1.5 text-left text-xs font-semibold"
              title={folder.nama}
            >
              <i
                className={`bi ${
                  isSelected
                    ? children.length > 0 && !isCollapsed
                      ? "bi-folder2-open"
                      : "bi-folder-fill"
                    : "bi-folder"
                } shrink-0 text-sm`}
                aria-hidden="true"
              />
              <span className="truncate">{folder.nama}</span>
              {directCount > 0 && (
                <span
                  className={`ml-auto shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                    isSelected
                      ? "bg-white/80 text-[#4F46E5] dark:bg-indigo-900/70 dark:text-indigo-200"
                      : "bg-slate-200/80 text-[#475569] dark:bg-slate-800 dark:text-slate-400"
                  }`}
                >
                  {directCount}
                </span>
              )}
            </button>
          </div>

          {!isCollapsed && children.length > 0 && renderBranch(folder.id, depth + 1)}
        </div>
      );
    });
  };

  const rootFolders = childrenMap.get(null) ?? [];

  if (rootFolders.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-[#94A3B8] px-3 py-4 text-center text-[11px] text-[#475569] dark:border-slate-700 dark:text-slate-400">
        Belum ada folder.
      </p>
    );
  }

  return <div className="space-y-0.5">{renderBranch(null, 0)}</div>;
}
