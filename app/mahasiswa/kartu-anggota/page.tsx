// app/mahasiswa/kartu-anggota/page.tsx — Halaman Keanggotaan Saya (status + kartu + riwayat)
"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import AppShell from "../../../components/shell/AppShell";
import { Card, CardBody, CardHeader, CardTitle } from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import MemberStatusBadge from "../../../components/members/MemberStatusBadge";
import LoadingSkeleton from "../../../components/ui/LoadingSkeleton";
import EmptyState from "../../../components/ui/EmptyState";
import ErrorState from "../../../components/ui/ErrorState";
import { memberService } from "../../../services/member.service";
import type { MemberActivityLog, MemberCard, MyMembership } from "../../../types/member";

// QR code di-render via <img> dari API CDN (tidak perlu install library)
function QRCodeImage({ data, size = 160 }: { data: string; size?: number }) {
  const encoded = encodeURIComponent(data);
  return (
    <img
      src={`https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encoded}&margin=10`}
      alt="QR Code kartu anggota"
      width={size}
      height={size}
      className="rounded-xl"
    />
  );
}

function formatDate(value?: string | null) {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

function formatDateTime(value?: string | null) {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

function aksiLabel(aksi?: string) {
  const map: Record<string, string> = {
    masuk: "Masuk / Ditambahkan",
    tambah: "Ditambahkan",
    update: "Data diperbarui",
    keluar: "Dikeluarkan",
    nonaktif: "Dinonaktifkan",
    aktif: "Diaktifkan",
  };
  return map[String(aksi || "").toLowerCase()] || aksi || "Perubahan";
}

export default function KartuAnggotaPage() {
  const router = useRouter();
  const [membership, setMembership] = useState<MyMembership | null>(null);
  const [card, setCard] = useState<MemberCard | null>(null);
  const [riwayat, setRiwayat] = useState<MemberActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const load = () => {
    setLoading(true);
    setError(null);
    memberService.getMyMembership()
      .then((data) => {
        setMembership(data.membership);
        setCard(data.card);
        setRiwayat(data.riwayat || []);
      })
      .catch(() => setError("Gagal memuat data keanggotaan. Silakan coba lagi."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    memberService.getMyMembership()
      .then((data) => {
        if (!active) return;
        setMembership(data.membership);
        setCard(data.card);
        setRiwayat(data.riwayat || []);
      })
      .catch(() => {
        if (active) setError("Gagal memuat data keanggotaan. Silakan coba lagi.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const handleDownload = async () => {
    const source = card || (membership ? {
      id: `KTA-${membership.id}`,
      memberId: membership.id,
      mahasiswaId: membership.mahasiswaId,
      ukmId: membership.ukmId,
      namaLengkap: membership.namaLengkap,
      nim: membership.nim,
      prodi: membership.prodi,
      fotoUrl: membership.fotoUrl,
      ukmNama: membership.ukmNama,
      ukmLogo: membership.ukmLogo,
      jabatan: membership.jabatan,
      divisi: membership.divisi,
      status: membership.status,
      periodeAktif: membership.periodeAktif || "-",
      qrData: JSON.stringify({ member_id: membership.id, nim: membership.nim, nama: membership.namaLengkap, status: membership.status }),
      issuedAt: membership.periodeGabung || new Date().toISOString(),
    } : null);
    if (!source) return;
    setDownloading(true);
    try {
      const canvas = document.createElement("canvas");
      const W = 800;
      const H = 480;
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, "#4338ca");
      grad.addColorStop(1, "#6366f1");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(0, 0, W, H, 24);
      ctx.fill();

      ctx.strokeStyle = "rgba(255,255,255,0.15)";
      ctx.lineWidth = 80;
      ctx.beginPath();
      ctx.arc(W - 60, -60, 200, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.font = "bold 28px sans-serif";
      ctx.fillText(source.ukmNama, 48, 72);

      ctx.fillStyle = "rgba(255,255,255,0.6)";
      ctx.font = "16px sans-serif";
      ctx.fillText(source.status === "aktif" ? "KARTU ANGGOTA" : `KARTU ANGGOTA (${String(source.status || "").toUpperCase()})`, 48, 104);

      ctx.fillStyle = "rgba(255,255,255,0.2)";
      ctx.beginPath();
      ctx.arc(100, 240, 60, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "white";
      ctx.font = "bold 42px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(source.namaLengkap.charAt(0).toUpperCase(), 100, 256);
      ctx.textAlign = "left";

      ctx.fillStyle = "white";
      ctx.font = "bold 26px sans-serif";
      ctx.fillText(source.namaLengkap, 192, 204);

      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.font = "18px sans-serif";
      ctx.fillText(`NIM: ${source.nim}`, 192, 232);
      ctx.fillText(source.prodi ?? "", 192, 258);

      if (source.jabatan) {
        ctx.fillStyle = "rgba(255,255,255,0.6)";
        ctx.font = "16px sans-serif";
        ctx.fillText(`${source.jabatan}${source.divisi ? " — " + source.divisi : ""}`, 192, 282);
      }

      ctx.fillStyle = "rgba(255,255,255,0.5)";
      ctx.font = "14px sans-serif";
      ctx.fillText(source.periodeAktif, 192, 308);

      ctx.fillStyle = "rgba(0,0,0,0.2)";
      ctx.beginPath();
      ctx.roundRect(0, H - 64, W, 64, [0, 0, 24, 24]);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.5)";
      ctx.font = "13px sans-serif";
      ctx.fillText(`ID: ${source.id}`, 48, H - 24);

      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `kartu-anggota-${source.nim}.png`;
      a.click();
    } finally {
      setDownloading(false);
    }
  };

  const isActive = membership?.status === "aktif";

  return (
    <AppShell
      title="Keanggotaan Saya"
      subtitle="Status keanggotaan, kartu anggota digital, dan riwayat"
      breadcrumbs={[
        { label: "Mahasiswa", href: "/mahasiswa/dashboard" },
        { label: "Keanggotaan Saya" },
      ]}
    >
      <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-6">
        {loading ? (
          <LoadingSkeleton variant="card" rows={8} />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : !membership && riwayat.length === 0 ? (
          <EmptyState
            icon="bi-person-badge"
            title="Belum Terdaftar sebagai Anggota"
            message="Anda belum memiliki data keanggotaan BEM El Rahma. Jika pendaftaran dibuka, Anda bisa mendaftar melalui halaman UKM. Jika sudah ditambahkan pengurus, status akan muncul di sini."
            action={
              <Button variant="primary" icon="bi-person-plus" onClick={() => router.push("/ukm")}>
                Lihat Profil & Rekrutmen BEM
              </Button>
            }
          />
        ) : !membership ? (
          <>
            <Card>
              <CardBody className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 flex items-center justify-center shrink-0">
                    <i className="bi bi-person-dash text-xl" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Status Keanggotaan</p>
                    <p className="text-base font-bold text-slate-800 dark:text-slate-100">Tidak ada keanggotaan aktif</p>
                    <p className="text-sm text-slate-500 mt-0.5">Anda tidak tercatat sebagai anggota aktif saat ini. Riwayat keanggotaan tetap tersimpan di bawah.</p>
                  </div>
                </div>
                <Button variant="outline" icon="bi-person-plus" size="sm" onClick={() => router.push("/ukm")}>
                  Lihat Profil & Rekrutmen BEM
                </Button>
              </CardBody>
            </Card>
            <Card>
              <CardHeader><CardTitle icon="bi-clock-history">Riwayat Keanggotaan</CardTitle></CardHeader>
              <CardBody>
                <div className="space-y-3">
                  {riwayat.map((r) => (
                    <div key={String(r.id)} className="flex gap-3 items-start border-b border-slate-100 dark:border-slate-800 pb-3 last:border-0 last:pb-0">
                      <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 flex items-center justify-center shrink-0">
                        <i className="bi bi-activity" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{aksiLabel(r.aksi)}</p>
                          <span className="text-[11px] text-slate-400">{formatDateTime(r.createdAt)}</span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                          {[r.divisi, r.jabatan].filter(Boolean).join(" — ") || "Keanggotaan BEM"}
                          {(r.statusSebelum || r.statusSesudah) && (
                            <span className="text-slate-400"> • {r.statusSebelum || "-"} → {r.statusSesudah || "-"}</span>
                          )}
                        </p>
                        {r.catatan && <p className="text-xs text-slate-500 mt-1">{r.catatan}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
          </>
        ) : (
          <>
            <Card>
              <CardHeader>
                <CardTitle icon="bi-person-badge">Status Keanggotaan</CardTitle>
                <MemberStatusBadge status={membership.status} />
              </CardHeader>
              <CardBody className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-slate-500">Nama</p>
                    <p className="font-semibold text-slate-800 dark:text-slate-100">{membership.namaLengkap}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">NIM</p>
                    <p className="font-semibold text-slate-800 dark:text-slate-100">{membership.nim}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Organisasi</p>
                    <p className="font-semibold text-slate-800 dark:text-slate-100">{membership.ukmNama}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Divisi / Jabatan</p>
                    <p className="font-semibold text-slate-800 dark:text-slate-100">{membership.divisi || "Anggota"}{membership.jabatan ? ` — ${membership.jabatan}` : ""}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Periode Bergabung</p>
                    <p className="font-semibold text-slate-800 dark:text-slate-100">{formatDate(membership.periodeGabung)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Periode Keluar</p>
                    <p className="font-semibold text-slate-800 dark:text-slate-100">{membership.periodeKeluar ? formatDate(membership.periodeKeluar) : (isActive ? "Masih aktif" : "-")}</p>
                  </div>
                </div>

                {!isActive && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-300 p-3 text-sm flex gap-2">
                    <i className="bi bi-info-circle mt-0.5" />
                    <p>Status keanggotaan Anda saat ini <b>{membership.status}</b>. Kartu digital hanya aktif untuk anggota dengan status aktif, namun data keanggotaan dan riwayat tetap tersimpan.</p>
                  </div>
                )}
              </CardBody>
            </Card>

            {/* Kartu digital */}
            <div ref={cardRef}>
              <div className={`relative rounded-3xl overflow-hidden shadow-2xl text-white p-7 min-h-[240px] ${isActive ? "bg-gradient-to-br from-indigo-700 to-indigo-500" : "bg-gradient-to-br from-slate-700 to-slate-500"}`}>
                <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-white/10" aria-hidden="true" />
                <div className="absolute top-4 right-4 w-24 h-24 rounded-full bg-white/5" aria-hidden="true" />

                <div className="relative flex items-start justify-between mb-6">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-white/70 mb-0.5">Kartu Anggota</p>
                    <p className="text-lg font-bold">{membership.ukmNama}</p>
                  </div>
                  <MemberStatusBadge status={membership.status} />
                </div>

                <div className="relative flex items-center gap-5">
                  <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-3xl font-bold shrink-0">
                    {membership.namaLengkap.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xl font-bold truncate">{membership.namaLengkap}</p>
                    <p className="text-sm text-white/80">{membership.nim}</p>
                    {membership.prodi && <p className="text-sm text-white/80 truncate">{membership.prodi}</p>}
                    {(membership.jabatan || membership.divisi) && (
                      <p className="text-xs text-white/70 mt-1">{[membership.jabatan, membership.divisi].filter(Boolean).join(" — ")}</p>
                    )}
                    <p className="text-xs text-white/70 mt-1">
                      <i className="bi bi-calendar3 mr-1" />
                      {membership.periodeAktif || "-"}
                    </p>
                  </div>
                </div>

                <div className="relative mt-4 pt-4 border-t border-white/20 flex items-center justify-between">
                  <p className="text-[10px] text-white/70 font-mono">{card?.id || `MBR-${membership.id}`}</p>
                  <p className="text-[10px] text-white/70">{isActive ? "Kartu aktif" : `Status: ${membership.status}`}</p>
                </div>
              </div>
            </div>

            {/* QR Code */}
            <Card>
              <CardHeader>
                <CardTitle icon="bi-qr-code">Kode QR Verifikasi</CardTitle>
              </CardHeader>
              <CardBody className="flex flex-col sm:flex-row items-center gap-6">
                {isActive && card?.qrData ? (
                  <>
                    <div className="bg-white rounded-2xl p-3 shadow-sm border border-slate-300 dark:border-slate-800 shrink-0">
                      <QRCodeImage data={card.qrData} size={160} />
                    </div>
                    <div className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                      <p>Tunjukkan kode QR ini saat verifikasi kehadiran, absensi UKM, atau peminjaman fasilitas.</p>
                      <p className="text-xs text-[#475569] dark:text-slate-400 font-mono break-all">{card.qrData}</p>
                    </div>
                  </>
                ) : (
                  <div className="w-full rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-5 text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/40">
                    <p className="font-semibold mb-1">QR tidak aktif</p>
                    <p>QR verifikasi hanya tersedia saat status keanggotaan Anda <b>aktif</b>. Hubungi pengurus BEM jika status ini perlu diperbarui.</p>
                  </div>
                )}
              </CardBody>
            </Card>

            {/* Tombol unduh */}
            <Card>
              <CardBody className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-slate-800 dark:text-slate-100">Unduh Kartu Anggota</p>
                  <p className="text-xs text-[#475569] dark:text-slate-400">
                    Simpan sebagai gambar PNG untuk arsip atau ditampilkan secara digital.
                  </p>
                </div>
                <Button variant="primary" icon="bi-download" loading={downloading} onClick={handleDownload}>
                  Unduh PNG
                </Button>
              </CardBody>
            </Card>

            {/* Riwayat */}
            <Card>
              <CardHeader>
                <CardTitle icon="bi-clock-history">Riwayat Keanggotaan</CardTitle>
              </CardHeader>
              <CardBody>
                {riwayat.length === 0 ? (
                  <p className="text-sm text-slate-500">Belum ada riwayat keanggotaan yang tercatat.</p>
                ) : (
                  <div className="space-y-3">
                    {riwayat.map((r) => (
                      <div key={String(r.id)} className="flex gap-3 items-start border-b border-slate-100 dark:border-slate-800 pb-3 last:border-0 last:pb-0">
                        <div className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-300 flex items-center justify-center shrink-0">
                          <i className="bi bi-activity" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{aksiLabel(r.aksi)}</p>
                            <span className="text-[11px] text-slate-400">{formatDateTime(r.createdAt)}</span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                            {[r.divisi, r.jabatan].filter(Boolean).join(" — ") || "Keanggotaan BEM"}
                            {(r.statusSebelum || r.statusSesudah) && (
                              <span className="text-slate-400"> • {r.statusSebelum || "-"} → {r.statusSesudah || "-"}</span>
                            )}
                          </p>
                          {r.catatan && <p className="text-xs text-slate-500 mt-1">{r.catatan}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardBody>
            </Card>

            <div className="bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 rounded-xl p-4 text-sm text-sky-800 dark:text-sky-300 flex items-start gap-3">
              <i className="bi bi-info-circle text-lg shrink-0 mt-0.5" />
              <p>
                Data keanggotaan ini disinkronkan dengan pengurus BEM. Jika ada perubahan status (aktif/nonaktif/alumni/keluar), halaman ini akan mengikuti data terbaru.
              </p>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
