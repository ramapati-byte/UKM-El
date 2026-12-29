"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import QRCode from "react-qr-code";
import Swal from "sweetalert2";
import PublicShell from "@/components/shell/PublicShell";
import Card, { CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Callout from "@/components/ui/Callout";
import LoadingSkeleton from "@/components/ui/LoadingSkeleton";
import EmptyState from "@/components/ui/EmptyState";
import api from "@/lib/api";
import { resolveUploadUrl } from "@/lib/axios";
import { formatDateLong, formatRupiah, formatTime } from "@/lib/format";

interface FormFieldItem {
  id: number;
  label: string;
  field_type: "text" | "email" | "tel" | "select" | "radio" | "textarea";
  options?: string;
  is_required?: number | boolean;
  placeholder?: string;
}

interface RawPublicEvent {
  id: number;
  judul: string;
  deskripsi?: string;
  poster?: string | null;
  tanggal_waktu: string;
  jam_selesai?: string | null;
  lokasi: string;
  visibilitas?: string;
  tipe_event?: string;
  harga: number | string;
  maksimal_peserta?: number;
  total_participants?: number;
  nama_penyelenggara?: string;
  ukm_penyelenggara?: string;
  form_fields?: FormFieldItem[];
}

interface ParticipantForm {
  nama_peserta: string;
  email_peserta: string;
  telepon_peserta: string;
  jenis_kelamin: string;
  jawaban_custom: Record<string, string>;
}

interface CreatedTicket {
  id: number;
  kode_unik: string;
  nama_peserta: string;
  email_peserta: string;
  status_pembayaran: string;
}

export default function PublicEventDaftarPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = Number(params.id);

  const [event, setEvent] = useState<RawPublicEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [issuedTickets, setIssuedTickets] = useState<CreatedTicket[]>([]);

  const [participants, setParticipants] = useState<ParticipantForm[]>([
    {
      nama_peserta: "",
      email_peserta: "",
      telepon_peserta: "",
      jenis_kelamin: "",
      jawaban_custom: {},
    },
  ]);

  useEffect(() => {
    if (!eventId || isNaN(eventId)) {
      setLoading(false);
      return;
    }

    let active = true;
    api
      .get<RawPublicEvent>(`/events/${eventId}`)
      .then((res) => {
        if (!active) return;
        const ev = res.data;
        if (ev.visibilitas && ev.visibilitas !== "public") {
          setEvent(null);
        } else {
          setEvent(ev);
        }
      })
      .catch(() => {
        if (active) setEvent(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [eventId]);

  const addParticipant = () => {
    setParticipants((prev) => [
      ...prev,
      {
        nama_peserta: "",
        email_peserta: "",
        telepon_peserta: "",
        jenis_kelamin: "",
        jawaban_custom: {},
      },
    ]);
  };

  const removeParticipant = (index: number) => {
    setParticipants((prev) => prev.filter((_, idx) => idx !== index));
  };

  const updateParticipant = (
    index: number,
    field: keyof ParticipantForm | number,
    value: string,
    isCustom = false
  ) => {
    setParticipants((prev) =>
      prev.map((item, idx) => {
        if (idx !== index) return item;
        if (isCustom) {
          return {
            ...item,
            jawaban_custom: {
              ...item.jawaban_custom,
              [String(field)]: value,
            },
          };
        }
        return {
          ...item,
          [field]: value,
        };
      })
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!event) return;

    for (let i = 0; i < participants.length; i++) {
      const p = participants[i];
      if (!p.nama_peserta || !p.email_peserta || !p.telepon_peserta || !p.jenis_kelamin) {
        Swal.fire(
          "Data Belum Lengkap",
          `Mohon lengkapi seluruh data utama untuk Peserta ${i + 1}.`,
          "warning"
        );
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = await api.post(`/events/${eventId}/daftar-umum`, { participants });

      if (res.data?.payment_url) {
        window.location.href = res.data.payment_url;
        return;
      }

      const tickets: CreatedTicket[] = Array.isArray(res.data?.tickets) ? res.data.tickets : [];
      setIssuedTickets(tickets);
      Swal.fire({
        icon: "success",
        title: "Pendaftaran Berhasil!",
        text: "E-Ticket Anda sudah terbit. Simpan atau screenshot QR Code Anda.",
        timer: 2200,
        showConfirmButton: false,
      });
    } catch (err: unknown) {
      const apiMsg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Gagal melakukan pendaftaran. Coba lagi.";
      Swal.fire("Pendaftaran Gagal", apiMsg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <PublicShell>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
          <LoadingSkeleton variant="card" count={2} />
        </div>
      </PublicShell>
    );
  }

  if (!event) {
    return (
      <PublicShell>
        <div className="max-w-3xl mx-auto px-4 py-20">
          <EmptyState
            icon="bi-calendar-x"
            title="Event Tidak Tersedia untuk Pendaftaran Umum"
            message="Event yang Anda cari mungkin tidak ditemukan atau hanya terbuka khusus untuk internal mahasiswa BEM."
            action={
              <Link href="/events">
                <Button variant="primary" icon="bi-arrow-left">
                  Kembali ke Katalog Event
                </Button>
              </Link>
            }
          />
        </div>
      </PublicShell>
    );
  }

  const hargaNum = Number(event.harga || 0);
  const isFree = event.tipe_event === "gratis" || hargaNum <= 0;
  const maxQuota = Number(event.maksimal_peserta || 0);
  const usedQuota = Number(event.total_participants || 0);
  const isQuotaFull = maxQuota > 0 && usedQuota >= maxQuota;
  const posterSrc = event.poster ? resolveUploadUrl(event.poster) : null;
  const formFields = event.form_fields || [];

  // Halaman sukses dengan E-Ticket + QR Code langsung untuk Peserta Umum
  if (issuedTickets.length > 0) {
    return (
      <PublicShell>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
          <div className="rounded-3xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white p-6 sm:p-8 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center text-2xl shrink-0">
                <i className="bi bi-check-circle-fill" aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold">
                  Yeay! Pendaftaran Umum Berhasil
                </h1>
                <p className="text-xs sm:text-sm text-emerald-50 mt-1">
                  Simpan atau cetak E-Ticket QR di bawah ini untuk ditunjukkan saat registrasi ulang di lokasi acara.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="secondary"
                size="sm"
                icon="bi-printer"
                onClick={() => window.print()}
                className="bg-white text-emerald-700 hover:bg-emerald-50 border-0"
              >
                Cetak Tiket
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            {issuedTickets.map((t) => (
              <Card key={t.id} className="overflow-hidden">
                <div className="flex flex-col md:flex-row">
                  <div className="md:w-2/3 p-6 space-y-4 border-b md:border-b-0 md:border-r border-dashed border-slate-200 dark:border-slate-800">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant={t.status_pembayaran === "free" || t.status_pembayaran === "paid" ? "success" : "warning"} dot>
                        {t.status_pembayaran === "free" || t.status_pembayaran === "paid"
                          ? "E-Ticket Aktif (Umum)"
                          : "Menunggu Pembayaran"}
                      </Badge>
                      <span className="text-xs font-mono text-slate-400">BEM EL RAHMA</span>
                    </div>

                    <div>
                      <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                        {event.judul}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {formatDateLong(event.tanggal_waktu)} &bull; {formatTime(event.tanggal_waktu)} WIB &bull; {event.lokasi}
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Peserta Terdaftar
                      </p>
                      <p className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                        {t.nama_peserta}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{t.email_peserta}</p>
                    </div>
                  </div>

                  <div className="md:w-1/3 p-6 bg-slate-50/70 dark:bg-slate-900/50 flex flex-col items-center justify-center text-center gap-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Kode Tiket
                    </p>
                    <p className="text-base font-mono font-extrabold text-indigo-600 dark:text-indigo-400">
                      {t.kode_unik}
                    </p>
                    <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs">
                      <QRCode value={t.kode_unik} size={140} />
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Tunjukkan QR ke panitia saat hadir
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 print:hidden">
            <Link href="/events">
              <Button variant="primary" icon="bi-grid-3x3-gap">
                Lihat Event Lainnya
              </Button>
            </Link>
            <Button
              variant="outline"
              icon="bi-arrow-left"
              onClick={() => router.push(`/events/${event.id}`)}
            >
              Kembali ke Detail Event
            </Button>
          </div>
        </div>
      </PublicShell>
    );
  }

  return (
    <PublicShell>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 pb-20 space-y-6">
        {/* Top Navigation & Info */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/events/${event.id}`}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 transition-colors"
          >
            <i className="bi bi-arrow-left" aria-hidden="true" />
            <span>Kembali ke Detail Event</span>
          </Link>
          <Badge variant="sunrise" dot>
            Pendaftaran Peserta Umum (Tanpa Login)
          </Badge>
        </div>

        <Callout variant="info" title="Mendaftar sebagai Peserta Umum">
          Anda dapat langsung mengisi formulir di bawah ini tanpa perlu login akun kampus. Apakah Anda mahasiswa STIKOM El Rahma?{" "}
          <Link
            href={`/login?redirect=${encodeURIComponent(`/mahasiswa/katalog/${event.id}`)}`}
            className="font-bold underline underline-offset-2 text-indigo-700 dark:text-indigo-300"
          >
            Login sebagai Mahasiswa di sini
          </Link>
          .
        </Callout>

        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Form Column */}
          <div className="w-full lg:w-2/3">
            <Card>
              <CardHeader>
                <CardTitle icon="bi-pencil-square">Formulir Pendaftaran Umum</CardTitle>
              </CardHeader>
              <CardBody>
                {isQuotaFull ? (
                  <EmptyState
                    icon="bi-x-circle"
                    title="Kuota Peserta Sudah Penuh"
                    message="Mohon maaf, kapasitas peserta untuk event ini telah mencapai batas maksimal."
                    action={
                      <Link href="/events">
                        <Button variant="primary">Cari Event Lain</Button>
                      </Link>
                    }
                  />
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {participants.map((p, index) => (
                      <div
                        key={index}
                        className="p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-4"
                      >
                        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-700">
                          <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">
                              {index + 1}
                            </span>
                            Data Peserta {index + 1}
                          </h3>
                          {participants.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeParticipant(index)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 hover:bg-red-100 text-xs font-bold cursor-pointer"
                            >
                              <i className="bi bi-trash" aria-hidden="true" />
                              Hapus
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <Input
                            label="Nama Lengkap"
                            icon="bi-person"
                            placeholder="Nama lengkap peserta"
                            value={p.nama_peserta}
                            onChange={(e) =>
                              updateParticipant(index, "nama_peserta", e.target.value)
                            }
                            required
                          />
                          <Input
                            label="Email Aktif"
                            type="email"
                            icon="bi-envelope"
                            placeholder="email@contoh.com"
                            value={p.email_peserta}
                            onChange={(e) =>
                              updateParticipant(index, "email_peserta", e.target.value)
                            }
                            required
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <Input
                            label="No. WhatsApp"
                            type="tel"
                            icon="bi-whatsapp"
                            placeholder="08xxxxxxxxxx"
                            value={p.telepon_peserta}
                            onChange={(e) =>
                              updateParticipant(index, "telepon_peserta", e.target.value)
                            }
                            required
                          />
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                              Jenis Kelamin <span className="text-red-500">*</span>
                            </label>
                            <div className="flex gap-3">
                              {["Laki-laki", "Perempuan"].map((jk) => (
                                <label key={jk} className="flex-1 cursor-pointer">
                                  <input
                                    type="radio"
                                    name={`jk_umum_${index}`}
                                    value={jk}
                                    checked={p.jenis_kelamin === jk}
                                    onChange={(e) =>
                                      updateParticipant(index, "jenis_kelamin", e.target.value)
                                    }
                                    className="peer sr-only"
                                    required
                                  />
                                  <div className="text-center py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 peer-checked:bg-indigo-50 dark:peer-checked:bg-indigo-950/60 peer-checked:text-indigo-700 dark:peer-checked:text-indigo-300 peer-checked:border-indigo-500 transition-colors bg-white dark:bg-slate-900">
                                    {jk}
                                  </div>
                                </label>
                              ))}
                            </div>
                          </div>
                        </div>

                        {formFields.length > 0 && (
                          <div className="pt-4 border-t border-slate-200 dark:border-slate-700 space-y-4">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                              Informasi Tambahan Event
                            </h4>
                            {formFields.map((f) => (
                              <div key={f.id}>
                                {f.field_type === "select" ? (
                                  <Select
                                    label={f.label}
                                    required={!!f.is_required}
                                    value={p.jawaban_custom[String(f.id)] || ""}
                                    onChange={(val) =>
                                      updateParticipant(index, f.id, val, true)
                                    }
                                    options={[
                                      { value: "", label: "- Pilih -" },
                                      ...(f.options
                                        ? f.options.split(",").map((opt) => ({
                                            value: opt.trim(),
                                            label: opt.trim(),
                                          }))
                                        : []),
                                    ]}
                                  />
                                ) : f.field_type === "radio" ? (
                                  <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2">
                                      {f.label}
                                      {!!f.is_required && <span className="text-red-500 ml-1">*</span>}
                                    </label>
                                    <div className="space-y-2">
                                      {(f.options ? f.options.split(",") : []).map((opt) => {
                                        const cleanOpt = opt.trim();
                                        return (
                                          <label
                                            key={cleanOpt}
                                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 cursor-pointer hover:border-indigo-400"
                                          >
                                            <input
                                              type="radio"
                                              name={`custom_umum_${index}_${f.id}`}
                                              value={cleanOpt}
                                              checked={p.jawaban_custom[String(f.id)] === cleanOpt}
                                              onChange={(e) =>
                                                updateParticipant(index, f.id, e.target.value, true)
                                              }
                                              required={!!f.is_required}
                                              className="w-4 h-4 text-indigo-600"
                                            />
                                            <span className="text-sm text-slate-700 dark:text-slate-200">
                                              {cleanOpt}
                                            </span>
                                          </label>
                                        );
                                      })}
                                    </div>
                                  </div>
                                ) : f.field_type === "textarea" ? (
                                  <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                                      {f.label}
                                      {!!f.is_required && <span className="text-red-500 ml-1">*</span>}
                                    </label>
                                    <textarea
                                      rows={3}
                                      required={!!f.is_required}
                                      placeholder={f.placeholder || ""}
                                      value={p.jawaban_custom[String(f.id)] || ""}
                                      onChange={(e) =>
                                        updateParticipant(index, f.id, e.target.value, true)
                                      }
                                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:border-indigo-500 focus:ring-indigo-500/20"
                                    />
                                  </div>
                                ) : (
                                  <Input
                                    label={f.label}
                                    type={
                                      f.field_type === "email"
                                        ? "email"
                                        : f.field_type === "tel"
                                        ? "tel"
                                        : "text"
                                    }
                                    required={!!f.is_required}
                                    placeholder={f.placeholder}
                                    value={p.jawaban_custom[String(f.id)] || ""}
                                    onChange={(e) =>
                                      updateParticipant(index, f.id, e.target.value, true)
                                    }
                                  />
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={addParticipant}
                      className="w-full border-2 border-dashed border-indigo-200 dark:border-indigo-900 text-indigo-600 dark:text-indigo-400 bg-indigo-50/40 dark:bg-indigo-950/20 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 font-bold py-3 rounded-2xl transition-all flex justify-center items-center gap-2 text-sm cursor-pointer"
                    >
                      <i className="bi bi-plus-lg" aria-hidden="true" />
                      Tambah Peserta Lain
                    </button>

                    <div className="rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-5 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-md">
                      <div>
                        <p className="text-indigo-100 text-xs font-bold uppercase tracking-wider">
                          Total Biaya Pendaftaran
                        </p>
                        <p className="text-2xl font-black text-[#ffce31] mt-0.5">
                          {isFree ? "Gratis" : formatRupiah(hargaNum * participants.length)}
                        </p>
                        <p className="text-xs text-indigo-100 mt-0.5">
                          {participants.length} Peserta Umum
                        </p>
                      </div>
                      <Button
                        type="submit"
                        variant="warning"
                        size="lg"
                        icon="bi-ticket-perforated-fill"
                        loading={submitting}
                        className="bg-[#ffce31] hover:bg-[#f2c124] text-[#163a4c] font-extrabold border-0 shadow-md"
                      >
                        {submitting
                          ? "Memproses..."
                          : isFree
                          ? "Konfirmasi & Terbitkan Tiket"
                          : "Lanjut ke Pembayaran"}
                      </Button>
                    </div>
                  </form>
                )}
              </CardBody>
            </Card>
          </div>

          {/* Summary Sidebar */}
          <div className="w-full lg:w-1/3 lg:sticky lg:top-24">
            <Card className="overflow-hidden">
              <div className="h-44 bg-slate-100 dark:bg-slate-800 relative">
                {posterSrc ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={posterSrc}
                    alt={event.judul}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white/70">
                    <i className="bi bi-calendar-event text-5xl" aria-hidden="true" />
                  </div>
                )}
                <div className="absolute top-3 right-3">
                  <Badge variant={isFree ? "success" : "warning"}>
                    {isFree ? "GRATIS" : formatRupiah(hargaNum)}
                  </Badge>
                </div>
              </div>
              <CardBody className="space-y-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    {event.ukm_penyelenggara || "BEM El Rahma"}
                  </p>
                  <h2 className="font-extrabold text-lg text-slate-900 dark:text-white leading-snug mt-0.5">
                    {event.judul}
                  </h2>
                </div>
                <div className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-start gap-2">
                    <i className="bi bi-calendar-event text-indigo-500 mt-0.5" aria-hidden="true" />
                    <span>{formatDateLong(event.tanggal_waktu)}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <i className="bi bi-clock text-amber-500 mt-0.5" aria-hidden="true" />
                    <span>
                      Pukul {formatTime(event.tanggal_waktu)}
                      {event.jam_selesai && ` - ${formatTime(event.jam_selesai)}`} WIB
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <i className="bi bi-geo-alt text-rose-500 mt-0.5" aria-hidden="true" />
                    <span>{event.lokasi}</span>
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
