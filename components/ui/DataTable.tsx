// components/ui/DataTable.tsx — Modern Responsive Data Table

"use client";

import React from "react";
import LoadingSkeleton from "./LoadingSkeleton";
import EmptyState from "./EmptyState";

export interface Column<T> {
  key: string;
  /** Label kolom — alias `header` untuk kompatibilitas */
  header?: string;
  /** Alias untuk `header` */
  label?: string;
  align?: "left" | "center" | "right";
  width?: string;
  render?: (row: T, index: number) => React.ReactNode;
}

export interface RowAction<T> {
  label: string | ((row: T) => string);
  onClick: (row: T) => void;
  variant?: "default" | "danger" | "warning" | "success";
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  /** Jika tidak disuplai, menggunakan field `id` pada row */
  keyExtractor?: (row: T) => string | number;
  loading?: boolean;
  emptyTitle?: string;
  emptyMessage?: string;
  emptyAction?: React.ReactNode;
  renderMobileCard?: (row: T, index: number) => React.ReactNode;
  className?: string;
  /** Tombol aksi per baris — opsional */
  rowActions?: RowAction<T>[];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function DataTable<T extends Record<string, any>>({
  columns,
  data,
  keyExtractor,
  loading = false,
  emptyTitle = "Tidak ada data",
  emptyMessage = "Belum ada data untuk ditampilkan saat ini.",
  emptyAction,
  renderMobileCard,
  className = "",
  rowActions = [],
}: DataTableProps<T>) {
  if (loading) {
    return <LoadingSkeleton variant="table" rows={5} />;
  }

  if (data.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        message={emptyMessage}
        action={emptyAction}
      />
    );
  }

  const getKey = (row: T, idx: number): string | number => {
    if (keyExtractor) return keyExtractor(row);
    if ("id" in row) return row["id"] as string | number;
    return idx;
  };

  const getColLabel = (col: Column<T>) => col.header ?? col.label ?? col.key;

  const getAlignClass = (align?: Column<T>["align"]) => {
    if (align === "center") return "text-center";
    if (align === "right") return "text-right";
    return "text-left";
  };

  const getActionVariantClass = (variant?: RowAction<T>["variant"]) => {
    switch (variant) {
      case "danger":
        return "text-[#B91C1C] hover:text-[#991B1B] dark:text-red-400 dark:hover:text-red-300";
      case "warning":
        return "text-[#B45309] hover:text-[#92400E] dark:text-amber-400";
      case "success":
        return "text-[#047857] hover:text-[#065F46] dark:text-emerald-400";
      default:
        return "text-[#4F46E5] hover:text-[#4338CA] dark:text-indigo-400 dark:hover:text-indigo-300";
    }
  };

  const resolveLabel = (action: RowAction<T>, row: T) =>
    typeof action.label === "function" ? action.label(row) : action.label;

  const hasActions = rowActions.length > 0;
  const allColumns = hasActions
    ? [...columns, { key: "__actions__", header: "Aksi", align: "right" as const }]
    : columns;

  return (
    <div
      className={`w-full bg-white dark:bg-slate-900 border border-[#94A3B8] dark:border-slate-800 rounded-2xl shadow-[0_1px_3px_rgba(15,23,42,0.06)] overflow-hidden ${className}`}
    >
      {/* ─── Desktop Table View (>= md) ────────────────── */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#E2E8F0] dark:bg-slate-800/60 border-b border-[#94A3B8] dark:border-slate-700">
              {allColumns.map((col) => (
                <th
                  key={col.key}
                  style={{ width: col.width }}
                  className={`px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-[#334155] dark:text-slate-300 border-l border-slate-300 dark:border-slate-700 first:border-l-0 ${getAlignClass(
                    col.align
                  )}`}
                >
                  {getColLabel(col)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-400 dark:divide-slate-800 text-sm">
            {data.map((row, idx) => (
              <tr
                key={getKey(row, idx)}
                className={`transition-colors ${
                  idx % 2 === 1 ? "bg-[#F8FAFC] dark:bg-slate-800/25" : "bg-white dark:bg-transparent"
                } hover:bg-indigo-50 dark:hover:bg-slate-800/40`}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-5 py-4 text-[#334155] dark:text-slate-200 align-middle border-l border-slate-300 dark:border-slate-700/70 first:border-l-0 ${getAlignClass(
                      col.align
                    )}`}
                  >
                    {col.render
                      ? col.render(row, idx)
                      : (row[col.key] as React.ReactNode) ?? "-"}
                  </td>
                ))}
                {hasActions && (
                  <td className="px-5 py-4 text-right align-middle">
                    <div className="flex items-center justify-end gap-3">
                      {rowActions.map((action, aIdx) => {
                        const lbl = resolveLabel(action, row);
                        if (!lbl || lbl === "-") return null;
                        return (
                          <button
                            key={aIdx}
                            onClick={() => action.onClick(row)}
                            className={`text-xs font-semibold px-2.5 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors ${getActionVariantClass(
                              action.variant
                            )}`}
                          >
                            {lbl}
                          </button>
                        );
                      })}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ─── Mobile Card View (< md) ────────────────────── */}
      <div className="md:hidden space-y-3 p-4">
        {data.map((row, idx) => {
          if (renderMobileCard) {
            return (
              <div key={getKey(row, idx)}>{renderMobileCard(row, idx)}</div>
            );
          }

          // Fallback auto card
          return (
            <div
              key={getKey(row, idx)}
              className="bg-white dark:bg-slate-900 border border-[#94A3B8] dark:border-slate-800 rounded-2xl p-4 shadow-[0_1px_3px_rgba(15,23,42,0.06)] space-y-2.5"
            >
              {columns.map((col) => (
                <div
                  key={col.key}
                  className="flex items-center justify-between text-xs gap-3"
                >
                  <span className="font-semibold text-[#475569] dark:text-slate-400">
                    {getColLabel(col)}
                  </span>
                  <div className="text-[#0F172A] dark:text-slate-100 font-medium text-right">
                    {col.render
                      ? col.render(row, idx)
                      : (row[col.key] as React.ReactNode) ?? "-"}
                  </div>
                </div>
              ))}
              {hasActions && (
                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-400 dark:border-slate-800">
                  {rowActions.map((action, aIdx) => {
                    const lbl = resolveLabel(action, row);
                    if (!lbl || lbl === "-") return null;
                    return (
                      <button
                        key={aIdx}
                        onClick={() => action.onClick(row)}
                        className={`text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 transition-colors ${getActionVariantClass(
                          action.variant
                        )}`}
                      >
                        {lbl}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
