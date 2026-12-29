// components/events/ParticipantTypeModal.tsx — Dialog Konfirmasi Peserta (Mahasiswa vs Umum)

"use client";

import React from "react";
import { useRouter } from "next/navigation";
import Modal from "../ui/Modal";

export interface ParticipantTypeModalProps {
  open: boolean;
  onClose: () => void;
  eventId: number | null;
  eventTitle?: string;
}

export default function ParticipantTypeModal({
  open,
  onClose,
  eventId,
  eventTitle,
}: ParticipantTypeModalProps) {
  const router = useRouter();

  if (!eventId) return null;

  const handleChooseMahasiswa = () => {
    onClose();
    router.push(`/login?redirect=${encodeURIComponent(`/mahasiswa/katalog/${eventId}`)}`);
  };

  const handleChooseUmum = () => {
    onClose();
    router.push(`/events/${eventId}/daftar`);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Konfirmasi Kategori Peserta"
      size="md"
    >
      <div className="space-y-5">
        <div className="rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60 p-4 flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 text-lg shadow-xs">
            <i className="bi bi-ticket-perforated-fill" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Pendaftaran Event
            </p>
            <p className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug mt-0.5">
              {eventTitle || "Kegiatan BEM El Rahma"}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Sebelum melanjutkan, pilih status keikutsertaan Anda:
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* Pilihan Mahasiswa */}
          <button
            type="button"
            onClick={handleChooseMahasiswa}
            className="group text-left p-4 rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-500 dark:hover:border-indigo-500 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/30 transition-all duration-200 cursor-pointer flex flex-col justify-between gap-3 active:scale-[0.98]"
          >
            <div className="space-y-2.5">
              <div className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-2xl group-hover:scale-105 transition-transform">
                <i className="bi bi-mortarboard-fill" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  Mahasiswa
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Login akun mahasiswa kampus untuk simpan tiket, riwayat transaksi, &amp; klaim e-sertifikat otomatis.
                </p>
              </div>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 pt-1">
              <span>Login Mahasiswa</span>
              <i className="bi bi-arrow-right transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </div>
          </button>

          {/* Pilihan Umum */}
          <button
            type="button"
            onClick={handleChooseUmum}
            className="group text-left p-4 rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-amber-400 dark:hover:border-amber-500 hover:bg-amber-50/40 dark:hover:bg-amber-950/20 transition-all duration-200 cursor-pointer flex flex-col justify-between gap-3 active:scale-[0.98]"
          >
            <div className="space-y-2.5">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center text-2xl group-hover:scale-105 transition-transform">
                <i className="bi bi-person-badge-fill" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                  Umum
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Daftar langsung tanpa login. Cocok untuk tamu eksternal &amp; masyarakat umum.
                </p>
              </div>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-400 pt-1">
              <span>Daftar Langsung</span>
              <i className="bi bi-arrow-right transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </div>
          </button>
        </div>
      </div>
    </Modal>
  );
}
