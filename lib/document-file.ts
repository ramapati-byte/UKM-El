import type { DocumentEntity, DocumentType } from "../types/document";

export type DocumentFileKind =
  | "video"
  | "image"
  | "pdf"
  | "word"
  | "spreadsheet"
  | "archive"
  | "audio"
  | "text"
  | "other";

export interface DocumentFileDescriptor {
  fileName: string;
  mimeType: string;
  extension: string;
  kind: DocumentFileKind;
  typeLabel: string;
}

export interface DocumentFileInfo extends DocumentFileDescriptor {
  isVideo: boolean;
  isImage: boolean;
  isPreviewable: boolean;
}

const MIME_EXTENSION: Record<string, string> = {
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "application/vnd.ms-excel": "xls",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
  "application/vnd.ms-powerpoint": "ppt",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": "pptx",
  "application/zip": "zip",
  "application/x-zip-compressed": "zip",
  "application/x-rar-compressed": "rar",
  "application/x-7z-compressed": "7z",
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg",
  "image/bmp": "bmp",
  "image/avif": "avif",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
  "video/x-msvideo": "avi",
  "video/x-matroska": "mkv",
  "video/x-m4v": "m4v",
  "video/ogg": "ogv",
  "audio/mpeg": "mp3",
  "audio/wav": "wav",
  "audio/ogg": "ogg",
  "audio/mp4": "m4a",
  "text/plain": "txt",
  "text/markdown": "md",
  "text/csv": "csv",
};

const EXTENSION_MIME: Record<string, string> = Object.entries(MIME_EXTENSION).reduce(
  (acc, [mime, ext]) => {
    if (!acc[ext]) acc[ext] = mime;
    return acc;
  },
  {} as Record<string, string>
);

const EXTENSION_KIND: Record<string, DocumentFileKind> = {
  pdf: "pdf",
  doc: "word",
  docx: "word",
  odt: "word",
  rtf: "word",
  xls: "spreadsheet",
  xlsx: "spreadsheet",
  csv: "spreadsheet",
  ods: "spreadsheet",
  ppt: "other",
  pptx: "other",
  zip: "archive",
  rar: "archive",
  "7z": "archive",
  tar: "archive",
  gz: "archive",
  png: "image",
  jpg: "image",
  jpeg: "image",
  webp: "image",
  gif: "image",
  svg: "image",
  bmp: "image",
  avif: "image",
  mp4: "video",
  webm: "video",
  mov: "video",
  avi: "video",
  mkv: "video",
  m4v: "video",
  ogv: "video",
  mp3: "audio",
  wav: "audio",
  ogg: "audio",
  m4a: "audio",
  txt: "text",
  md: "text",
};

const KIND_BASE_LABEL: Record<DocumentFileKind, string> = {
  video: "Video",
  image: "Gambar",
  pdf: "Dokumen",
  word: "Dokumen",
  spreadsheet: "Spreadsheet",
  archive: "Arsip",
  audio: "Audio",
  text: "Teks",
  other: "Berkas",
};

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  surat: "Surat",
  laporan: "Laporan",
  proker: "Proker",
  keuangan: "Keuangan",
  kepengurusan: "Kepengurusan",
  lainnya: "Lainnya",
};

function getMimeFromDataUrl(value?: string | null): string {
  if (!value?.startsWith("data:")) return "";
  const match = value.match(/^data:([^;,]+)/i);
  return match?.[1]?.toLowerCase() ?? "";
}

function getExtensionFromName(name: string): string {
  const clean = name.split(/[?#]/)[0];
  const base = clean.split(/[\\/]/).pop() ?? "";
  const match = base.match(/\.([a-z0-9]{1,10})$/i);
  return match?.[1]?.toLowerCase() ?? "";
}

function getFileNameFromUrl(value?: string | null): string {
  if (!value || value.startsWith("data:")) return "";
  try {
    const clean = value.split(/[?#]/)[0];
    return decodeURIComponent(clean.split(/[\\/]/).pop() ?? "");
  } catch {
    return value.split(/[?#]/)[0].split(/[\\/]/).pop() ?? "";
  }
}

function getKind(extension: string, mimeType: string): DocumentFileKind {
  if (extension && EXTENSION_KIND[extension]) return EXTENSION_KIND[extension];
  if (mimeType.startsWith("video/")) return "video";
  if (mimeType.startsWith("image/")) return "image";
  if (mimeType.startsWith("audio/")) return "audio";
  if (mimeType === "application/pdf") return "pdf";
  if (mimeType.includes("word") || mimeType === "application/msword") return "word";
  if (mimeType.includes("sheet") || mimeType.includes("excel") || mimeType === "text/csv") {
    return "spreadsheet";
  }
  if (mimeType.includes("zip") || mimeType.includes("rar") || mimeType.includes("compressed")) {
    return "archive";
  }
  if (mimeType.startsWith("text/")) return "text";
  return "other";
}

function getTypeLabel(kind: DocumentFileKind, extension: string): string {
  if (!extension) return KIND_BASE_LABEL[kind];
  if (kind === "pdf") return "Dokumen PDF";
  return `${KIND_BASE_LABEL[kind]} ${extension.toUpperCase()}`;
}

export function getFileDescriptor(
  fileName?: string | null,
  mimeType?: string | null
): DocumentFileDescriptor {
  const safeName = (fileName ?? "").trim();
  let mime = (mimeType ?? "").toLowerCase();
  let extension = getExtensionFromName(safeName);

  if (!extension && mime) extension = MIME_EXTENSION[mime] ?? "";
  if (!mime && extension) mime = EXTENSION_MIME[extension] ?? "";

  const kind = getKind(extension, mime);

  return {
    fileName: safeName,
    mimeType: mime,
    extension,
    kind,
    typeLabel: getTypeLabel(kind, extension),
  };
}

export function getDocumentFileInfo(doc: DocumentEntity): DocumentFileInfo {
  const dataUrlMime = getMimeFromDataUrl(doc.fileUrl);
  const urlFileName = getFileNameFromUrl(doc.fileUrl);
  const titleExtension = getExtensionFromName(doc.judul);

  const sourceName =
    urlFileName && getExtensionFromName(urlFileName) ? urlFileName : doc.judul;

  const descriptor = getFileDescriptor(sourceName, dataUrlMime);
  const extension = descriptor.extension || titleExtension;
  const fileName =
    urlFileName && getExtensionFromName(urlFileName)
      ? urlFileName
      : extension && !titleExtension
        ? `${doc.judul}.${extension}`
        : doc.judul;

  return {
    ...descriptor,
    fileName,
    extension,
    isVideo: descriptor.kind === "video",
    isImage: descriptor.kind === "image",
    isPreviewable: ["video", "image", "pdf", "audio"].includes(descriptor.kind),
  };
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) {
    const kb = bytes / 1024;
    return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
  }
  if (bytes < 1024 * 1024 * 1024) {
    const mb = bytes / (1024 * 1024);
    return `${mb < 10 ? mb.toFixed(1) : Math.round(mb)} MB`;
  }
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "";
  const total = Math.round(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const remaining = total % 60;
  const pad = (value: number) => String(value).padStart(2, "0");
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(remaining)}` : `${minutes}:${pad(remaining)}`;
}
