"use client";

import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type DragEvent,
  type FormEvent,
} from "react";
import Swal from "sweetalert2";
import AppShell from "@/components/shell/AppShell";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import Select from "@/components/ui/Select";
import DocumentInspector from "@/components/document/DocumentInspector";
import DocumentPreview from "@/components/document/DocumentPreview";
import DocumentSidebar from "@/components/document/DocumentSidebar";
import DocumentTypeIcon from "@/components/document/DocumentTypeIcon";
import FileThumbnail from "@/components/document/FileThumbnail";
import { documentService } from "@/services/document.service";
import {
  DOCUMENT_TYPE_LABELS,
  formatFileSize,
  getDocumentFileInfo,
  getFileDescriptor,
} from "@/lib/document-file";
import {
  getChildFolders,
  getFolderById,
  getFolderOptions,
  getFolderPath,
  getFolderPathLabel,
} from "@/lib/document-folder";
import { formatDateShort } from "@/lib/format";
import type { DocumentEntity, DocumentFolder, DocumentType } from "@/types/document";

type ViewMode = "grid" | "details";
type SortKey = "name-asc" | "name-desc" | "date-desc" | "date-asc" | "size-desc" | "size-asc";

const FOLDER_PREFIX = "folder:";
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_FILE_TYPES =
  ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.rar,.7z,.txt,.md,.csv,.png,.jpg,.jpeg,.webp,.gif,.svg,.mp4,.webm,.mov,.m4v,.ogv,.avi,.mkv,.mp3,.wav,.ogg,.m4a";

const DOC_TYPE_OPTIONS: { value: DocumentType; label: string }[] = [
  { value: "surat", label: "Surat" },
  { value: "laporan", label: "Laporan" },
  { value: "proker", label: "Proker" },
  { value: "keuangan", label: "Keuangan" },
  { value: "kepengurusan", label: "Kepengurusan" },
  { value: "lainnya", label: "Lainnya" },
];

const LOCATION_META: Record<string, { title: string; icon: string }> = {
  root: { title: "Beranda", icon: "bi-house-door-fill" },
  all: { title: "Semua Dokumen", icon: "bi-collection-fill" },
  video: { title: "Video", icon: "bi-camera-video-fill" },
  image: { title: "Gambar", icon: "bi-images" },
};

function sortDocuments(list: DocumentEntity[], sortKey: SortKey): DocumentEntity[] {
  const sorted = [...list];
  sorted.sort((a, b) => {
    switch (sortKey) {
      case "name-desc":
        return b.judul.localeCompare(a.judul, "id", { sensitivity: "base" });
      case "date-desc":
        return new Date(b.diunggahPada).getTime() - new Date(a.diunggahPada).getTime();
      case "date-asc":
        return new Date(a.diunggahPada).getTime() - new Date(b.diunggahPada).getTime();
      case "size-desc":
        return b.ukuranFile - a.ukuranFile;
      case "size-asc":
        return a.ukuranFile - b.ukuranFile;
      case "name-asc":
      default:
        return a.judul.localeCompare(b.judul, "id", { sensitivity: "base" });
    }
  });
  return sorted;
}

function IconAction({
  label,
  icon,
  onClick,
  danger = false,
}: {
  label: string;
  icon: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      className={`flex h-7 w-7 items-center justify-center rounded-lg border shadow-sm backdrop-blur-sm transition-colors ${
        danger
          ? "border-red-200/80 bg-white/95 text-red-600 hover:bg-red-50 dark:border-red-800/60 dark:bg-slate-900/95 dark:text-red-300 dark:hover:bg-red-950/50"
          : "border-slate-200/80 bg-white/95 text-[#334155] hover:bg-white hover:text-[#4F46E5] dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-indigo-300"
      }`}
    >
      <i className={`bi ${icon} text-xs`} aria-hidden="true" />
    </button>
  );
}

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<DocumentEntity[]>([]);
  const [folders, setFolders] = useState<DocumentFolder[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [historyState, setHistoryState] = useState<{ items: string[]; index: number }>({
    items: ["all"],
    index: 0,
  });
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [showInfo, setShowInfo] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<DocumentType | "all">("all");
  const [sortBy, setSortBy] = useState<SortKey>("name-asc");

  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [form, setForm] = useState<{
    judul: string;
    tipe: DocumentType;
    folderId: string;
    deskripsi: string;
  }>({
    judul: "",
    tipe: "lainnya",
    folderId: "",
    deskripsi: "",
  });

  const [folderOpen, setFolderOpen] = useState(false);
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [folderError, setFolderError] = useState<string | null>(null);
  const [folderForm, setFolderForm] = useState<{ nama: string; parentId: string }>({
    nama: "",
    parentId: "",
  });

  const [mobileFoldersOpen, setMobileFoldersOpen] = useState(false);
  const [inspectorModalOpen, setInspectorModalOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<DocumentEntity | null>(null);
  const [notice, setNotice] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const location = historyState.items[historyState.index] ?? "all";
  const currentFolderId = location.startsWith(FOLDER_PREFIX)
    ? location.slice(FOLDER_PREFIX.length)
    : null;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [docsRes, foldersRes] = await Promise.all([
        documentService.listDocuments({ page: 1, limit: 1000, search: "", tipe: "all" }),
        documentService.listFolders(),
      ]);
      setDocuments(docsRes.data);
      setTotal(docsRes.total);
      setFolders(foldersRes);
      setError(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memuat data dokumen");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (selectedId && !documents.some((doc) => doc.id === selectedId)) {
      setSelectedId(null);
    }
  }, [documents, selectedId]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 4200);
    return () => clearTimeout(timer);
  }, [notice]);

  const currentFolder = useMemo(
    () => getFolderById(currentFolderId, folders),
    [currentFolderId, folders]
  );

  const folderPath = useMemo(
    () => getFolderPath(currentFolderId, folders),
    [currentFolderId, folders]
  );

  const folderOptions = useMemo(() => getFolderOptions(folders), [folders]);

  const selectedDoc = useMemo(
    () => documents.find((doc) => doc.id === selectedId) ?? null,
    [documents, selectedId]
  );

  const selectedFileInfo = useMemo(
    () => (selectedFile ? getFileDescriptor(selectedFile.name, selectedFile.type) : null),
    [selectedFile]
  );

  const locationMeta = LOCATION_META[location] ?? {
    title: currentFolder?.nama ?? "Folder",
    icon: "bi-folder-fill",
  };
  const locationTitle = search.trim() ? "Hasil Pencarian" : locationMeta.title;
  const locationIcon = search.trim() ? "bi-search" : locationMeta.icon;

  const breadcrumbItems = useMemo(() => {
    const items: { label: string; location: string }[] = [
      { label: "Beranda", location: "root" },
    ];

    if (location === "all") items.push({ label: "Semua Dokumen", location: "all" });
    else if (location === "video") items.push({ label: "Video", location: "video" });
    else if (location === "image") items.push({ label: "Gambar", location: "image" });
    else if (currentFolder) {
      for (const folder of folderPath) {
        items.push({ label: folder.nama, location: `${FOLDER_PREFIX}${folder.id}` });
      }
    }

    return items;
  }, [currentFolder, folderPath, location]);

  const scopedDocs = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (query) {
      return documents.filter((doc) => {
        const info = getDocumentFileInfo(doc);
        return (
          doc.judul.toLowerCase().includes(query) ||
          (doc.deskripsi ?? "").toLowerCase().includes(query) ||
          info.fileName.toLowerCase().includes(query) ||
          info.typeLabel.toLowerCase().includes(query)
        );
      });
    }

    if (location === "all") return documents;
    if (location === "video") {
      return documents.filter((doc) => getDocumentFileInfo(doc).isVideo);
    }
    if (location === "image") {
      return documents.filter((doc) => getDocumentFileInfo(doc).isImage);
    }
    if (currentFolderId) {
      return documents.filter((doc) => doc.folderId === currentFolderId);
    }
    return documents.filter((doc) => !doc.folderId);
  }, [currentFolderId, documents, location, search]);

  const visibleDocs = useMemo(() => {
    const filtered =
      typeFilter === "all"
        ? scopedDocs
        : scopedDocs.filter((doc) => doc.tipe === typeFilter);
    return sortDocuments(filtered, sortBy);
  }, [scopedDocs, sortBy, typeFilter]);

  const childFolders = useMemo(() => {
    if (search.trim()) return [];
    if (location !== "root" && !currentFolderId) return [];
    return getChildFolders(location === "root" ? null : currentFolderId, folders);
  }, [currentFolderId, folders, location, search]);

  const visibleTotalSize = useMemo(
    () => visibleDocs.reduce((sum, doc) => sum + (doc.ukuranFile || 0), 0),
    [visibleDocs]
  );

  const showDocLocation =
    Boolean(search.trim()) ||
    location === "all" ||
    location === "video" ||
    location === "image";

  const canGoUp = location !== "root";
  const canGoBack = historyState.index > 0;
  const canGoForward = historyState.index < historyState.items.length - 1;

  const navigate = useCallback((next: string) => {
    setSelectedId(null);
    setInspectorModalOpen(false);
    setHistoryState((prev) => {
      if (prev.items[prev.index] === next) return prev;
      const items = [...prev.items.slice(0, prev.index + 1), next];
      return { items, index: items.length - 1 };
    });
  }, []);

  const goBack = () => {
    if (!canGoBack) return;
    setSelectedId(null);
    setHistoryState((prev) => ({ ...prev, index: Math.max(0, prev.index - 1) }));
  };

  const goForward = () => {
    if (!canGoForward) return;
    setSelectedId(null);
    setHistoryState((prev) => ({
      ...prev,
      index: Math.min(prev.items.length - 1, prev.index + 1),
    }));
  };

  const goUp = () => {
    if (!canGoUp) return;
    if (currentFolder?.parentId) navigate(`${FOLDER_PREFIX}${currentFolder.parentId}`);
    else navigate("root");
  };

  const openUploadModal = () => {
    setForm({
      judul: "",
      tipe: "lainnya",
      folderId: currentFolderId ?? "",
      deskripsi: "",
    });
    setSelectedFile(null);
    setUploadError(null);
    setDragActive(false);
    setUploadOpen(true);
  };

  const openFolderModal = () => {
    setFolderForm({ nama: "", parentId: currentFolderId ?? "" });
    setFolderError(null);
    setMobileFoldersOpen(false);
    setFolderOpen(true);
  };

  const applySelectedFile = (file: File) => {
    if (file.size > MAX_FILE_SIZE) {
      setUploadError("Ukuran berkas melebihi 5 MB. Pilih berkas yang lebih kecil.");
      setSelectedFile(null);
      return;
    }
    setUploadError(null);
    setSelectedFile(file);
    setForm((prev) => ({
      ...prev,
      judul: prev.judul.trim() ? prev.judul : file.name.replace(/\.[^.]+$/, ""),
    }));
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);
    const file = event.dataTransfer.files?.[0];
    if (file) applySelectedFile(file);
  };

  const handleUpload = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedFile) {
      setUploadError("Silakan pilih berkas terlebih dahulu.");
      return;
    }

    const fd = new FormData();
    fd.append("judul", form.judul);
    fd.append("tipe", form.tipe);
    if (form.folderId) fd.append("folderId", form.folderId);
    if (form.deskripsi) fd.append("deskripsi", form.deskripsi);
    fd.append("file", selectedFile);

    setUploading(true);
    setUploadError(null);
    try {
      await documentService.upload(fd);
      setUploadOpen(false);
      setForm({ judul: "", tipe: "lainnya", folderId: "", deskripsi: "" });
      setSelectedFile(null);
      if (search) setSearch("");
      if (typeFilter !== "all") setTypeFilter("all");
      if (!currentFolderId && location !== "root") navigate("all");
      await load();
      setNotice({ type: "success", message: "Berkas berhasil diunggah ke repositori." });
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : "Gagal mengunggah berkas.");
    } finally {
      setUploading(false);
    }
  };

  const handleCreateFolder = async (event: FormEvent) => {
    event.preventDefault();
    const nama = folderForm.nama.trim();
    if (!nama) {
      setFolderError("Nama folder wajib diisi.");
      return;
    }

    setCreatingFolder(true);
    setFolderError(null);
    try {
      await documentService.createFolder({
        nama,
        parentId: folderForm.parentId || null,
      });
      const parentLocation = folderForm.parentId
        ? `${FOLDER_PREFIX}${folderForm.parentId}`
        : "root";
      setFolderOpen(false);
      setFolderForm({ nama: "", parentId: "" });
      if (search) setSearch("");
      if (typeFilter !== "all") setTypeFilter("all");
      await load();
      navigate(parentLocation);
      setNotice({ type: "success", message: `Folder "${nama}" berhasil dibuat.` });
    } catch (err: unknown) {
      setFolderError(err instanceof Error ? err.message : "Gagal membuat folder.");
    } finally {
      setCreatingFolder(false);
    }
  };

  const handleDownload = async (doc: DocumentEntity) => {
    try {
      const info = getDocumentFileInfo(doc);
      const blob = await documentService.download(doc.id);
      const mimeToExt: Record<string, string> = {
        "application/pdf": "pdf",
        "image/png": "png",
        "image/jpeg": "jpg",
        "image/webp": "webp",
        "application/zip": "zip",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
        "video/mp4": "mp4",
        "video/webm": "webm",
        "video/quicktime": "mov",
        "audio/mpeg": "mp3",
      };
      const ext = info.extension || mimeToExt[blob.type] || "bin";
      const baseName = (info.fileName || doc.judul).replace(/[^a-zA-Z0-9._-]+/g, "_");
      const downloadName = baseName.toLowerCase().endsWith(`.${ext}`)
        ? baseName
        : `${baseName}.${ext}`;
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = downloadName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (err: unknown) {
      setNotice({
        type: "error",
        message: err instanceof Error ? err.message : "Gagal mengunduh berkas.",
      });
    }
  };

  const handleDelete = async (doc: DocumentEntity) => {
    const result = await Swal.fire({
      title: "Hapus berkas?",
      text: `"${doc.judul}" akan dihapus permanen dari repositori.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Hapus",
      cancelButtonText: "Batal",
      confirmButtonColor: "#DC2626",
      cancelButtonColor: "#64748B",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    try {
      await documentService.delete(doc.id);
      if (selectedId === doc.id) setSelectedId(null);
      if (previewDoc?.id === doc.id) setPreviewDoc(null);
      await load();
      setNotice({ type: "success", message: "Berkas berhasil dihapus." });
    } catch (err: unknown) {
      setNotice({
        type: "error",
        message: err instanceof Error ? err.message : "Gagal menghapus berkas.",
      });
    }
  };

  const handleSelectDoc = (doc: DocumentEntity) => {
    setSelectedId(doc.id);
    setShowInfo(true);
    if (typeof window !== "undefined" && window.matchMedia("(max-width: 1279px)").matches) {
      setInspectorModalOpen(true);
    }
  };

  const handlePreviewDoc = (doc: DocumentEntity) => {
    setSelectedId(doc.id);
    setPreviewDoc(doc);
  };

  const handleToggleInfo = () => {
    if (typeof window !== "undefined" && window.matchMedia("(max-width: 1279px)").matches) {
      setInspectorModalOpen(true);
    } else {
      setShowInfo((prev) => !prev);
    }
  };

  const handleRevealFolder = (folderId: string) => {
    navigate(`${FOLDER_PREFIX}${folderId}`);
    setInspectorModalOpen(false);
  };

  const resetFilters = () => {
    setSearch("");
    setTypeFilter("all");
    setSortBy("name-asc");
  };

  const renderGrid = () => (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
      {childFolders.map((folder) => {
        const directCount = documents.filter((doc) => doc.folderId === folder.id).length;
        const subfolderCount = getChildFolders(folder.id, folders).length;
        return (
          <button
            key={folder.id}
            type="button"
            onClick={() => navigate(`${FOLDER_PREFIX}${folder.id}`)}
            className="group flex h-full min-h-40 flex-col overflow-hidden rounded-xl border border-[#CBD5E1] bg-white text-left shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#94A3B8] hover:shadow-md dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600"
            title={`Buka folder ${folder.nama}`}
          >
            <div className="flex aspect-[16/10] w-full items-center justify-center bg-gradient-to-br from-amber-100 via-amber-50 to-orange-50 dark:from-amber-950/40 dark:via-slate-900 dark:to-slate-950">
              <i
                className="bi bi-folder-fill text-6xl text-amber-500 drop-shadow-sm transition-transform duration-200 group-hover:scale-105 dark:text-amber-400"
                aria-hidden="true"
              />
            </div>
            <div className="w-full p-2.5">
              <p className="truncate text-[11px] font-bold text-[#0F172A] dark:text-slate-100">
                {folder.nama}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-[10px] text-[#475569] dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <i className="bi bi-file-earmark" aria-hidden="true" />
                  {directCount}
                </span>
                <span className="text-slate-300 dark:text-slate-600">·</span>
                <span className="inline-flex items-center gap-1">
                  <i className="bi bi-folder" aria-hidden="true" />
                  {subfolderCount}
                </span>
              </p>
            </div>
          </button>
        );
      })}

      {visibleDocs.map((doc) => {
        const info = getDocumentFileInfo(doc);
        const isSelected = selectedId === doc.id;
        return (
          <div
            key={doc.id}
            className={`group relative flex h-full flex-col overflow-hidden rounded-xl border bg-white shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:bg-slate-900 ${
              isSelected
                ? "border-[#4F46E5] ring-2 ring-[#4F46E5]/30 dark:border-indigo-500"
                : "border-[#CBD5E1] hover:border-[#94A3B8] dark:border-slate-700 dark:hover:border-slate-600"
            }`}
          >
            <button
              type="button"
              onClick={() => handleSelectDoc(doc)}
              onDoubleClick={() => handlePreviewDoc(doc)}
              className="absolute inset-0 z-0 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] focus-visible:ring-offset-2"
              aria-label={`Pilih berkas ${doc.judul}`}
            />

            <div className="pointer-events-none relative z-10 flex h-full flex-col">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-950">
                <FileThumbnail doc={doc} />
                <span className="absolute left-1.5 top-1.5 rounded-md border border-white/20 bg-slate-950/70 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white shadow-sm backdrop-blur-sm">
                  {info.extension || "FILE"}
                </span>
                {info.isVideo && (
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      handlePreviewDoc(doc);
                    }}
                    className="pointer-events-auto absolute inset-0 z-20 flex items-center justify-center"
                    aria-label={`Putar video ${doc.judul}`}
                    title="Putar video"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-slate-950/55 text-white shadow-lg backdrop-blur-sm transition-transform duration-150 group-hover:scale-110">
                      <i className="bi bi-play-fill ml-0.5 text-xl" aria-hidden="true" />
                    </span>
                  </button>
                )}
              </div>

              <div className="flex flex-1 flex-col p-2.5">
                <p className="line-clamp-2 min-h-8 text-[11px] font-bold leading-snug text-[#0F172A] dark:text-slate-100">
                  {doc.judul}
                </p>
                <div className="mt-1 flex items-center justify-between gap-2 text-[10px] text-[#475569] dark:text-slate-400">
                  <span className="truncate">{info.typeLabel}</span>
                  <span className="shrink-0 tabular-nums">{formatFileSize(doc.ukuranFile)}</span>
                </div>
                {showDocLocation && (
                  <p className="mt-1 flex items-center gap-1 truncate text-[10px] text-[#64748B] dark:text-slate-500">
                    <i className="bi bi-folder2 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {getFolderPathLabel(doc.folderId, folders) || "Tanpa folder"}
                    </span>
                  </p>
                )}
              </div>
            </div>

            <div
              className={`absolute right-1.5 top-1.5 z-20 flex items-center gap-1 transition-opacity ${
                isSelected
                  ? "opacity-100"
                  : "opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
              }`}
            >
              <IconAction
                label="Lihat informasi"
                icon="bi-info-circle"
                onClick={() => handleSelectDoc(doc)}
              />
              <IconAction
                label="Unduh berkas"
                icon="bi-download"
                onClick={() => handleDownload(doc)}
              />
              <IconAction
                label="Hapus berkas"
                icon="bi-trash3"
                danger
                onClick={() => handleDelete(doc)}
              />
            </div>
          </div>
        );
      })}
    </div>
  );

  const renderDetails = () => (
    <div className="overflow-hidden rounded-xl border border-[#CBD5E1] bg-white shadow-2xs dark:border-slate-700 dark:bg-slate-900">
      <div className="hidden grid-cols-[minmax(0,1fr)_150px_90px_120px_96px] items-center gap-3 border-b border-[#CBD5E1] bg-[#F1F5F9] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#64748B] dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-400 md:grid">
        <span>Nama</span>
        <span>Jenis</span>
        <span className="text-right">Ukuran</span>
        <span>Diunggah</span>
        <span className="text-right">Aksi</span>
      </div>

      {childFolders.map((folder) => {
        const directCount = documents.filter((doc) => doc.folderId === folder.id).length;
        return (
          <div
            key={folder.id}
            className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-slate-200 px-3 py-2 transition-colors last:border-b-0 hover:bg-[#F8FAFC] dark:border-slate-800 dark:hover:bg-slate-800/50 md:grid-cols-[minmax(0,1fr)_150px_90px_120px_96px]"
          >
            <button
              type="button"
              onClick={() => navigate(`${FOLDER_PREFIX}${folder.id}`)}
              className="flex min-w-0 items-center gap-2.5 text-left"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-500 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300">
                <i className="bi bi-folder-fill text-sm" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-bold text-[#0F172A] dark:text-slate-100">
                  {folder.nama}
                </span>
                <span className="mt-0.5 block text-[10px] text-[#64748B] dark:text-slate-500 md:hidden">
                  Folder · {directCount} berkas
                </span>
              </span>
            </button>
            <span className="hidden text-xs text-[#475569] dark:text-slate-400 md:block">
              Folder
            </span>
            <span className="hidden text-right text-xs tabular-nums text-[#475569] dark:text-slate-400 md:block">
              {directCount} berkas
            </span>
            <span className="hidden text-xs text-[#475569] dark:text-slate-400 md:block">—</span>
            <div className="flex justify-end">
              <IconAction
                label={`Buka folder ${folder.nama}`}
                icon="bi-chevron-right"
                onClick={() => navigate(`${FOLDER_PREFIX}${folder.id}`)}
              />
            </div>
          </div>
        );
      })}

      {visibleDocs.map((doc) => {
        const info = getDocumentFileInfo(doc);
        const isSelected = selectedId === doc.id;
        return (
          <div
            key={doc.id}
            className={`group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-slate-200 px-3 py-2 transition-colors last:border-b-0 dark:border-slate-800 md:grid-cols-[minmax(0,1fr)_150px_90px_120px_96px] ${
              isSelected
                ? "bg-indigo-50/80 dark:bg-indigo-950/30"
                : "hover:bg-[#F8FAFC] dark:hover:bg-slate-800/50"
            }`}
          >
            <button
              type="button"
              onClick={() => handleSelectDoc(doc)}
              onDoubleClick={() => handlePreviewDoc(doc)}
              className="flex min-w-0 items-center gap-2.5 text-left"
              title={doc.judul}
            >
              <DocumentTypeIcon kind={info.kind} size="sm" />
              <span className="min-w-0">
                <span className="block truncate text-xs font-bold text-[#0F172A] dark:text-slate-100">
                  {doc.judul}
                </span>
                <span className="mt-0.5 block truncate text-[10px] text-[#64748B] dark:text-slate-500 md:hidden">
                  {info.typeLabel} · {formatFileSize(doc.ukuranFile)} ·{" "}
                  {formatDateShort(doc.diunggahPada)}
                </span>
                {showDocLocation && (
                  <span className="mt-0.5 hidden items-center gap-1 truncate text-[10px] text-[#64748B] dark:text-slate-500 sm:flex">
                    <i className="bi bi-folder2 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {getFolderPathLabel(doc.folderId, folders) || "Tanpa folder"}
                    </span>
                  </span>
                )}
              </span>
            </button>
            <span className="hidden text-xs text-[#475569] dark:text-slate-400 md:block">
              {info.typeLabel}
            </span>
            <span className="hidden text-right text-xs tabular-nums text-[#475569] dark:text-slate-400 md:block">
              {formatFileSize(doc.ukuranFile)}
            </span>
            <span className="hidden text-xs text-[#475569] dark:text-slate-400 md:block">
              {formatDateShort(doc.diunggahPada)}
            </span>
            <div className="flex justify-end gap-1">
              <IconAction
                label="Lihat informasi"
                icon="bi-info-circle"
                onClick={() => handleSelectDoc(doc)}
              />
              <IconAction
                label="Unduh berkas"
                icon="bi-download"
                onClick={() => handleDownload(doc)}
              />
              <IconAction
                label="Hapus berkas"
                icon="bi-trash3"
                danger
                onClick={() => handleDelete(doc)}
              />
            </div>
          </div>
        );
      })}
    </div>
  );

  const hasResults = childFolders.length > 0 || visibleDocs.length > 0;

  return (
    <AppShell
      title="Dokumen & Arsip"
      subtitle="Repositori berkas resmi dan arsip kegiatan UKM"
      breadcrumbs={[
        { label: "Dashboard", href: "/organizer/dashboard" },
        { label: "Dokumen & Arsip" },
      ]}
    >
      <div className="space-y-4">
        <PageHeader
          title="Jelajahi Dokumen"
          subtitle="Telusuri folder, unggah berkas, dan periksa metadata atau pratinjau video langsung dari repositori."
          actions={
            <>
              <Button variant="outline" size="sm" icon="bi-folder-plus" onClick={openFolderModal}>
                Folder Baru
              </Button>
              <Button size="sm" icon="bi-cloud-arrow-up" onClick={openUploadModal}>
                Unggah Berkas
              </Button>
            </>
          }
        />

        <div className="flex min-h-[560px] flex-col overflow-hidden rounded-2xl border border-[#94A3B8] bg-white shadow-[0_10px_30px_rgba(15,23,42,0.12)] dark:border-slate-800 dark:bg-slate-900 lg:h-[calc(100vh-250px)] lg:max-h-[900px]">
          <div className="border-b border-[#94A3B8] bg-[#F8FAFC] px-2.5 py-2 dark:border-slate-800 dark:bg-slate-900/80">
            <div className="flex items-center gap-1.5">
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={goBack}
                  disabled={!canGoBack}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-[#334155] transition-colors hover:bg-white hover:text-[#4F46E5] disabled:cursor-not-allowed disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-indigo-300"
                  aria-label="Kembali"
                  title="Kembali"
                >
                  <i className="bi bi-arrow-left" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={goForward}
                  disabled={!canGoForward}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-[#334155] transition-colors hover:bg-white hover:text-[#4F46E5] disabled:cursor-not-allowed disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-indigo-300"
                  aria-label="Maju"
                  title="Maju"
                >
                  <i className="bi bi-arrow-right" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={goUp}
                  disabled={!canGoUp}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-[#334155] transition-colors hover:bg-white hover:text-[#4F46E5] disabled:cursor-not-allowed disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-indigo-300"
                  aria-label="Naik satu folder"
                  title="Naik satu folder"
                >
                  <i className="bi bi-arrow-up" aria-hidden="true" />
                </button>
              </div>

              <div className="scrollbar-hide flex h-9 min-w-0 flex-1 items-center gap-1 overflow-x-auto rounded-lg border border-[#94A3B8] bg-white px-2.5 shadow-inner dark:border-slate-700 dark:bg-slate-950/60">
                <i
                  className="bi bi-hdd-fill shrink-0 text-xs text-[#4F46E5] dark:text-indigo-400"
                  aria-hidden="true"
                />
                {breadcrumbItems.map((item, index) => (
                  <Fragment key={`${item.location}-${index}`}>
                    {index > 0 && (
                      <i
                        className="bi bi-chevron-right shrink-0 text-[9px] text-[#94A3B8]"
                        aria-hidden="true"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => navigate(item.location)}
                      className={`max-w-44 shrink-0 truncate rounded px-1 py-0.5 text-xs transition-colors ${
                        index === breadcrumbItems.length - 1
                          ? "font-bold text-[#0F172A] dark:text-slate-100"
                          : "font-medium text-[#475569] hover:bg-slate-100 hover:text-[#4F46E5] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-indigo-300"
                      }`}
                      title={item.label}
                    >
                      {item.label}
                    </button>
                  </Fragment>
                ))}
              </div>

              <div className="hidden w-52 md:block xl:w-64">
                <Input
                  icon="bi-search"
                  placeholder="Cari dokumen..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  aria-label="Cari dokumen"
                  className="!h-9 !rounded-lg !py-1.5 !text-xs"
                />
              </div>

              <div className="flex items-center rounded-lg border border-[#94A3B8] bg-white p-0.5 shadow-2xs dark:border-slate-700 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-label="Tampilan ikon"
                  aria-pressed={viewMode === "grid"}
                  title="Tampilan ikon"
                  className={`flex h-8 w-8 items-center justify-center rounded-md text-xs transition-colors ${
                    viewMode === "grid"
                      ? "bg-[#4F46E5] text-white shadow-sm"
                      : "text-[#475569] hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                  }`}
                >
                  <i className="bi bi-grid-3x3-gap-fill" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("details")}
                  aria-label="Tampilan detail"
                  aria-pressed={viewMode === "details"}
                  title="Tampilan detail"
                  className={`flex h-8 w-8 items-center justify-center rounded-md text-xs transition-colors ${
                    viewMode === "details"
                      ? "bg-[#4F46E5] text-white shadow-sm"
                      : "text-[#475569] hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                  }`}
                >
                  <i className="bi bi-list-ul" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setMobileFoldersOpen(true)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#334155] transition-colors hover:bg-white hover:text-[#4F46E5] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-indigo-300 lg:hidden"
                aria-label="Jelajahi folder"
                title="Jelajahi folder"
              >
                <i className="bi bi-folder2-open" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={handleToggleInfo}
                className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                  showInfo
                    ? "bg-indigo-50 text-[#4F46E5] dark:bg-indigo-950/60 dark:text-indigo-300"
                    : "text-[#334155] hover:bg-white hover:text-[#4F46E5] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-indigo-300"
                }`}
                aria-label="Tampilkan panel informasi"
                aria-pressed={showInfo}
                title="Panel informasi"
              >
                <i className="bi bi-info-circle" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-2 px-0.5 md:hidden">
              <Input
                icon="bi-search"
                placeholder="Cari dokumen..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Cari dokumen"
                className="!h-9 !rounded-lg !py-1.5 !text-xs"
              />
            </div>
          </div>

          <div className="flex min-h-0 flex-1">
            <DocumentSidebar
              folders={folders}
              documents={documents}
              location={location}
              currentFolderId={currentFolderId}
              onNavigate={navigate}
              onCreateFolder={openFolderModal}
              className="hidden lg:flex"
            />

            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#94A3B8] bg-white px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900">
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-bold text-[#0F172A] dark:text-slate-100">
                    {locationTitle}
                  </h2>
                  <p className="mt-0.5 text-[11px] text-[#475569] dark:text-slate-400">
                    {loading
                      ? "Memuat isi folder..."
                      : `${childFolders.length} folder · ${visibleDocs.length} berkas`}
                    {search.trim() && " di seluruh repositori"}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <Select
                    value={typeFilter}
                    onChange={(value) => setTypeFilter(value as DocumentType | "all")}
                    fullWidth={false}
                    aria-label="Filter tipe dokumen"
                    className="!w-auto !rounded-lg !border-[#94A3B8] !py-1.5 !text-xs dark:!border-slate-700"
                  >
                    <option value="all">Semua tipe</option>
                    {DOC_TYPE_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </Select>

                  <Select
                    value={sortBy}
                    onChange={(value) => setSortBy(value as SortKey)}
                    fullWidth={false}
                    aria-label="Urutkan dokumen"
                    className="!w-auto !rounded-lg !border-[#94A3B8] !py-1.5 !text-xs dark:!border-slate-700"
                  >
                    <option value="name-asc">Nama A–Z</option>
                    <option value="name-desc">Nama Z–A</option>
                    <option value="date-desc">Terbaru</option>
                    <option value="date-asc">Terlama</option>
                    <option value="size-desc">Ukuran terbesar</option>
                    <option value="size-asc">Ukuran terkecil</option>
                  </Select>
                </div>
              </div>

              <div className="custom-scrollbar min-h-0 flex-1 overflow-y-auto bg-[#F8FAFC] p-3 dark:bg-slate-950/30">
                {error ? (
                  <ErrorState
                    title="Gagal memuat dokumen"
                    message={error}
                    onRetry={load}
                  />
                ) : loading ? (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                    {Array.from({ length: 8 }).map((_, index) => (
                      <div
                        key={index}
                        className="animate-pulse overflow-hidden rounded-xl border border-[#CBD5E1] bg-white dark:border-slate-700 dark:bg-slate-900"
                      >
                        <div className="aspect-[16/10] bg-slate-200/80 dark:bg-slate-800" />
                        <div className="space-y-2 p-2.5">
                          <div className="h-3 w-4/5 rounded bg-slate-200 dark:bg-slate-800" />
                          <div className="h-2.5 w-1/2 rounded bg-slate-200 dark:bg-slate-800" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : !hasResults ? (
                  <EmptyState
                    icon={search.trim() ? "bi-search" : "bi-folder2-open"}
                    title={
                      search.trim()
                        ? "Tidak ada hasil"
                        : typeFilter !== "all"
                          ? "Tidak ada berkas dengan tipe ini"
                          : "Folder masih kosong"
                    }
                    message={
                      search.trim()
                        ? `Tidak ada dokumen yang cocok dengan pencarian "${search}".`
                        : "Unggah berkas baru atau buat folder untuk mulai menata arsip UKM."
                    }
                    action={
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        {(search.trim() || typeFilter !== "all") && (
                          <Button variant="outline" size="sm" icon="bi-x-circle" onClick={resetFilters}>
                            Hapus filter
                          </Button>
                        )}
                        <Button size="sm" icon="bi-cloud-arrow-up" onClick={openUploadModal}>
                          Unggah Berkas
                        </Button>
                      </div>
                    }
                  />
                ) : viewMode === "grid" ? (
                  renderGrid()
                ) : (
                  renderDetails()
                )}
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-[#94A3B8] bg-[#F8FAFC] px-3 py-1.5 text-[10px] text-[#475569] dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-400">
                <div className="flex min-w-0 items-center gap-2">
                  <i className="bi bi-collection shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {childFolders.length} folder · {visibleDocs.length} berkas
                    {selectedDoc && (
                      <>
                        <span className="mx-1.5 text-slate-300 dark:text-slate-600">|</span>
                        Dipilih: {selectedDoc.judul}
                      </>
                    )}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="hidden tabular-nums sm:inline">{formatFileSize(visibleTotalSize)}</span>
                  <span className="hidden tabular-nums md:inline">
                    {documents.length}
                    {total > documents.length ? ` / ${total}` : ""} berkas dimuat
                  </span>
                  <span className="rounded-md border border-[#CBD5E1] bg-white px-1.5 py-0.5 font-semibold dark:border-slate-700 dark:bg-slate-900">
                    {viewMode === "grid" ? "Ikon" : "Detail"}
                  </span>
                </div>
              </div>
            </div>

            {showInfo && (
              <aside className="hidden w-[300px] shrink-0 border-l border-[#94A3B8] dark:border-slate-800 xl:flex">
                <DocumentInspector
                  doc={selectedDoc}
                  folders={folders}
                  documents={documents}
                  currentFolder={currentFolder}
                  locationTitle={locationTitle}
                  locationIcon={locationIcon}
                  onClose={() => setShowInfo(false)}
                  onDownload={handleDownload}
                  onDelete={handleDelete}
                  onPreview={handlePreviewDoc}
                  onRevealFolder={handleRevealFolder}
                />
              </aside>
            )}
          </div>
        </div>
      </div>

      {notice && (
        <div
          className={`fixed bottom-20 right-4 z-[60] flex max-w-sm items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-semibold shadow-xl md:bottom-6 ${
            notice.type === "success"
              ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/90 dark:text-emerald-200"
              : "border-red-300 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950/90 dark:text-red-200"
          }`}
          role="status"
        >
          <i
            className={`bi ${
              notice.type === "success" ? "bi-check-circle-fill" : "bi-exclamation-triangle-fill"
            } text-base`}
            aria-hidden="true"
          />
          <span>{notice.message}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="ml-1 rounded p-0.5 opacity-70 hover:opacity-100"
            aria-label="Tutup notifikasi"
          >
            <i className="bi bi-x text-sm" aria-hidden="true" />
          </button>
        </div>
      )}

      <Modal
        open={mobileFoldersOpen}
        onClose={() => setMobileFoldersOpen(false)}
        title="Jelajahi Folder"
        size="sm"
      >
        <div className="-m-6 h-[70vh]">
          <DocumentSidebar
            folders={folders}
            documents={documents}
            location={location}
            currentFolderId={currentFolderId}
            onNavigate={(next) => {
              navigate(next);
              setMobileFoldersOpen(false);
            }}
            onCreateFolder={openFolderModal}
            className="!w-full !border-r-0"
          />
        </div>
      </Modal>

      <Modal
        open={inspectorModalOpen}
        onClose={() => setInspectorModalOpen(false)}
        title={selectedDoc ? "Informasi Berkas" : "Informasi Lokasi"}
        size="md"
      >
        <div className="-m-6 h-[72vh]">
          <DocumentInspector
            doc={selectedDoc}
            folders={folders}
            documents={documents}
            currentFolder={currentFolder}
            locationTitle={locationTitle}
            locationIcon={locationIcon}
            onDownload={handleDownload}
            onDelete={handleDelete}
            onPreview={handlePreviewDoc}
            onRevealFolder={handleRevealFolder}
            embedded
          />
        </div>
      </Modal>

      <Modal
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.judul ?? "Pratinjau Berkas"}
        size="xl"
        footer={
          previewDoc ? (
            <>
              <Button variant="outline" size="sm" onClick={() => setPreviewDoc(null)}>
                Tutup
              </Button>
              <Button
                size="sm"
                icon="bi-download"
                onClick={() => handleDownload(previewDoc)}
              >
                Unduh Berkas
              </Button>
            </>
          ) : undefined
        }
      >
        {previewDoc && (
          <div className="space-y-3">
            <div className="aspect-video max-h-[60vh] overflow-hidden rounded-2xl border border-[#94A3B8] bg-slate-950 dark:border-slate-700">
              <DocumentPreview doc={previewDoc} />
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-4">
              <div className="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
                <p className="text-[9px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-500">
                  Jenis
                </p>
                <p className="mt-0.5 truncate font-semibold text-[#0F172A] dark:text-slate-200">
                  {getDocumentFileInfo(previewDoc).typeLabel}
                </p>
              </div>
              <div className="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
                <p className="text-[9px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-500">
                  Ukuran
                </p>
                <p className="mt-0.5 font-semibold text-[#0F172A] dark:text-slate-200">
                  {formatFileSize(previewDoc.ukuranFile)}
                </p>
              </div>
              <div className="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
                <p className="text-[9px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-500">
                  Tipe arsip
                </p>
                <p className="mt-0.5 truncate font-semibold text-[#0F172A] dark:text-slate-200">
                  {DOCUMENT_TYPE_LABELS[previewDoc.tipe]}
                </p>
              </div>
              <div className="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
                <p className="text-[9px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-500">
                  Diunggah
                </p>
                <p className="mt-0.5 truncate font-semibold text-[#0F172A] dark:text-slate-200">
                  {formatDateShort(previewDoc.diunggahPada)}
                </p>
              </div>
            </div>
            {previewDoc.deskripsi && (
              <p className="text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                {previewDoc.deskripsi}
              </p>
            )}
          </div>
        )}
      </Modal>

      <Modal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Unggah Berkas Baru"
        size="lg"
      >
        <form onSubmit={handleUpload} className="space-y-4">
          <div>
            <input
              id="document-upload-file"
              type="file"
              accept={ACCEPTED_FILE_TYPES}
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) applySelectedFile(file);
                event.target.value = "";
              }}
            />

            {selectedFile && selectedFileInfo ? (
              <div className="flex items-center gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/60 p-3 dark:border-indigo-800/60 dark:bg-indigo-950/30">
                <DocumentTypeIcon kind={selectedFileInfo.kind} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-[#0F172A] dark:text-slate-100">
                    {selectedFile.name}
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#475569] dark:text-slate-400">
                    {selectedFileInfo.typeLabel} · {formatFileSize(selectedFile.size)}
                  </p>
                </div>
                <label
                  htmlFor="document-upload-file"
                  className="shrink-0 cursor-pointer rounded-lg border border-[#94A3B8] bg-white px-2.5 py-1.5 text-[10px] font-bold text-[#334155] transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Ganti
                </label>
                <button
                  type="button"
                  onClick={() => setSelectedFile(null)}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-white hover:text-red-600 dark:hover:bg-slate-800 dark:hover:text-red-300"
                  aria-label="Hapus berkas terpilih"
                >
                  <i className="bi bi-x-lg text-[10px]" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <div
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                className={`rounded-2xl border-2 border-dashed p-5 text-center transition-colors ${
                  dragActive
                    ? "border-[#4F46E5] bg-indigo-50 dark:border-indigo-500 dark:bg-indigo-950/30"
                    : "border-[#94A3B8] bg-[#F8FAFC] dark:border-slate-700 dark:bg-slate-950/40"
                }`}
              >
                <label htmlFor="document-upload-file" className="block cursor-pointer">
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-200 bg-white text-xl text-[#4F46E5] shadow-2xs dark:border-indigo-800/60 dark:bg-slate-900 dark:text-indigo-300">
                    <i className="bi bi-cloud-arrow-up" aria-hidden="true" />
                  </span>
                  <span className="mt-2.5 block text-xs font-bold text-[#0F172A] dark:text-slate-100">
                    Klik untuk memilih berkas
                  </span>
                  <span className="mt-1 block text-[10px] text-[#475569] dark:text-slate-400">
                    atau seret berkas ke area ini · PDF, Office, ZIP, gambar, video, audio · maks. 5 MB
                  </span>
                </label>
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#334155] dark:text-slate-300">
              Judul Berkas *
            </label>
            <Input
              value={form.judul}
              onChange={(event) => setForm({ ...form, judul: event.target.value })}
              placeholder="Contoh: Dokumentasi Kegiatan Festival Seni 2026"
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#334155] dark:text-slate-300">
                Tipe Arsip *
              </label>
              <Select
                value={form.tipe}
                onChange={(value) => setForm({ ...form, tipe: value as DocumentType })}
              >
                {DOC_TYPE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#334155] dark:text-slate-300">
                Folder Tujuan
              </label>
              <Select
                value={form.folderId}
                onChange={(value) => setForm({ ...form, folderId: value })}
              >
                <option value="">Beranda / tanpa folder</option>
                {folderOptions.map((option) => (
                  <option key={option.folder.id} value={option.folder.id}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#334155] dark:text-slate-300">
              Deskripsi
            </label>
            <Input
              value={form.deskripsi}
              onChange={(event) => setForm({ ...form, deskripsi: event.target.value })}
              placeholder="Catatan singkat atau keterangan berkas"
            />
          </div>

          {uploadError && (
            <p className="flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
              <i className="bi bi-exclamation-circle" aria-hidden="true" />
              {uploadError}
            </p>
          )}

          <div className="flex justify-end gap-2 border-t border-slate-300 pt-4 dark:border-slate-800">
            <Button type="button" variant="outline" onClick={() => setUploadOpen(false)}>
              Batal
            </Button>
            <Button type="submit" icon="bi-upload" loading={uploading}>
              Unggah Berkas
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={folderOpen}
        onClose={() => setFolderOpen(false)}
        title="Buat Folder Baru"
        size="sm"
      >
        <form onSubmit={handleCreateFolder} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#334155] dark:text-slate-300">
              Nama Folder *
            </label>
            <Input
              value={folderForm.nama}
              onChange={(event) => setFolderForm({ ...folderForm, nama: event.target.value })}
              placeholder="Contoh: Dokumentasi 2026"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#334155] dark:text-slate-300">
              Lokasi Induk
            </label>
            <Select
              value={folderForm.parentId}
              onChange={(value) => setFolderForm({ ...folderForm, parentId: value })}
            >
              <option value="">Beranda / root</option>
              {folderOptions.map((option) => (
                <option key={option.folder.id} value={option.folder.id}>
                  {option.label}
                </option>
              ))}
            </Select>
            <p className="mt-1.5 text-[10px] text-[#64748B] dark:text-slate-500">
              Folder baru akan muncul di dalam lokasi induk yang dipilih.
            </p>
          </div>

          {folderError && (
            <p className="flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
              <i className="bi bi-exclamation-circle" aria-hidden="true" />
              {folderError}
            </p>
          )}

          <div className="flex justify-end gap-2 border-t border-slate-300 pt-4 dark:border-slate-800">
            <Button type="button" variant="outline" onClick={() => setFolderOpen(false)}>
              Batal
            </Button>
            <Button type="submit" icon="bi-folder-plus" loading={creatingFolder}>
              Buat Folder
            </Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
