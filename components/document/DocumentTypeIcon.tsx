import type { DocumentFileKind } from "@/lib/document-file";

export type DocumentTypeIconSize = "sm" | "md" | "lg" | "xl";

interface DocumentTypeIconProps {
  kind: DocumentFileKind;
  size?: DocumentTypeIconSize;
  className?: string;
}

const ICON_MAP: Record<DocumentFileKind, string> = {
  video: "bi-file-earmark-play-fill",
  image: "bi-file-earmark-image-fill",
  pdf: "bi-file-earmark-pdf-fill",
  word: "bi-file-earmark-word-fill",
  spreadsheet: "bi-file-earmark-spreadsheet-fill",
  archive: "bi-file-earmark-zip-fill",
  audio: "bi-file-earmark-music-fill",
  text: "bi-file-earmark-text-fill",
  other: "bi-file-earmark-fill",
};

const TONE_MAP: Record<DocumentFileKind, string> = {
  video: "bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60",
  image:
    "bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60",
  pdf: "bg-red-50 text-red-600 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800/60",
  word: "bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/60",
  spreadsheet:
    "bg-teal-50 text-teal-600 border-teal-200 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-800/60",
  archive:
    "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60",
  audio:
    "bg-fuchsia-50 text-fuchsia-600 border-fuchsia-200 dark:bg-fuchsia-950/50 dark:text-fuchsia-300 dark:border-fuchsia-800/60",
  text: "bg-slate-100 text-slate-600 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
  other:
    "bg-indigo-50 text-indigo-600 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800/60",
};

const SIZE_MAP: Record<DocumentTypeIconSize, string> = {
  sm: "h-8 w-8 rounded-lg text-sm",
  md: "h-10 w-10 rounded-xl text-lg",
  lg: "h-14 w-14 rounded-2xl text-2xl",
  xl: "h-20 w-20 rounded-3xl text-4xl",
};

export default function DocumentTypeIcon({
  kind,
  size = "md",
  className = "",
}: DocumentTypeIconProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center border shadow-2xs ${TONE_MAP[kind]} ${SIZE_MAP[size]} ${className}`}
      aria-hidden="true"
    >
      <i className={`bi ${ICON_MAP[kind]}`} />
    </span>
  );
}
