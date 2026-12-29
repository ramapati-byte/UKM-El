"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import MahasiswaLayout from "../../../components/MahasiswaLayout";
import api from "../../../lib/api";
import { getStoredUser, subscribeSessionChange, type SessionUser } from "../../../lib/session";
import StatCard from "../../../components/ui/StatCard";
import Card, { CardBody, CardHeader, CardTitle } from "../../../components/ui/Card";
import Badge from "../../../components/ui/Badge";
import EmptyState from "../../../components/ui/EmptyState";
import EventThumbnail from "../../../components/ui/EventThumbnail";
import LoadingSkeleton from "../../../components/ui/LoadingSkeleton";

interface DashboardTiket {
  id: number;
  judul: string;
  poster?: string | null;
  tanggal_waktu: string;
  status_pembayaran: string;
}

interface DashboardAgenda {
  id: number;
  judul: string;
  poster?: string | null;
  tanggal_waktu: string;
  lokasi: string;
  tipe_event?: string;
  harga: number;
}

interface MahasiswaDashboardData {
  stats?: {
    event_diikuti: number;
    tiket_aktif: number;
    sertifikat: number;
  };
  tiket_saya?: DashboardTiket[];
  agendas?: DashboardAgenda[];
}

export default function MahasiswaDashboard() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [data, setData] = useState<MahasiswaDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setUser(getStoredUser());
    return subscribeSessionChange(() => setUser(getStoredUser()));
  }, []);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get("/mahasiswa/dashboard");
        setData(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const stats = data?.stats || { event_diikuti: 0, tiket_aktif: 0, sertifikat: 0 };
  const tiketSaya = data?.tiket_saya || [];
  const agendas = data?.agendas || [];

  return (
    <MahasiswaLayout>
      <div className="space-y-6 pb-10">
        <section className="relative overflow-hidden rounded-xl bg-brand-deep text-surface px-6 py-6 sm:px-8 sm:py-7 border border-brand/40">
          <div
            className="pointer-events-none absolute -right-10 -top-10 w-44 h-44 rounded-full border border-white/10"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute right-16 -bottom-16 w-32 h-32 rounded-full border border-white/10"
            aria-hidden="true"
          />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5">
            <div className="space-y-2 min-w-0">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/10 text-brand-soft text-[11px] font-bold uppercase tracking-wider">
                <i className="bi bi-stars" aria-hidden="true" />
                Portal Mahasiswa
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
                Hai, <span className="text-brand-soft">{user?.name || "Mahasiswa"}</span>
              </h2>
              <p className="text-xs sm:text-sm text-brand-soft/90 max-w-xl leading-relaxed">
                Temukan event BEM El Rahma, buka E-Ticket QR kamu, dan kumpulkan e-sertifikat di satu tempat.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                href="/mahasiswa/katalog"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-surface hover:bg-brand-soft text-brand-deep text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface"
              >
                <i className="bi bi-compass" aria-hidden="true" />
                <span>Cari Event</span>
              </Link>
              <Link
                href="/mahasiswa/kartu-anggota"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-white/30 text-surface hover:bg-white/10 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface"
              >
                <i className="bi bi-credit-card-2-front" aria-hidden="true" />
                <span>KTA Digital</span>
              </Link>
            </div>
          </div>
        </section>

        {loading ? (
          <LoadingSkeleton variant="card" count={3} />
        ) : (
          <section aria-label="Ringkasan aktivitas" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Link href="/mahasiswa/tiket" className="block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
              <StatCard
                title="Event Diikuti"
                value={stats.event_diikuti}
                icon="bi-calendar-heart"
                variant="primary"
                subtitle="Riwayat pendaftaran"
              />
            </Link>
            <Link href="/mahasiswa/tiket" className="block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
              <StatCard
                title="Tiket Aktif"
                value={stats.tiket_aktif}
                icon="bi-ticket-perforated"
                variant="success"
                subtitle="Siap untuk check-in"
              />
            </Link>
            <Link href="/mahasiswa/sertifikat" className="block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
              <StatCard
                title="E-Sertifikat"
                value={stats.sertifikat}
                icon="bi-award"
                variant="sunrise"
                subtitle="Klaim sertifikat kamu"
              />
            </Link>
          </section>
        )}

        <Card>
          <CardHeader>
            <CardTitle icon="bi-ticket-perforated">Tiket &amp; Event Saya</CardTitle>
            {tiketSaya.length > 0 && (
              <Link
                href="/mahasiswa/tiket"
                className="text-xs font-bold text-brand-deep hover:text-brand inline-flex items-center gap-1 focus-visible:outline-2 focus-visible:outline-brand rounded"
              >
                Lihat Semua
                <i className="bi bi-arrow-right" aria-hidden="true" />
              </Link>
            )}
          </CardHeader>

          <CardBody>
            {loading ? (
              <LoadingSkeleton variant="card" count={3} />
            ) : tiketSaya.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {tiketSaya.map((row) => {
                  const isPaid = row.status_pembayaran === "paid" || row.status_pembayaran === "free";
                  return (
                    <Link
                      key={row.id}
                      href={isPaid ? `/mahasiswa/tiket/${btoa(row.id.toString())}` : "/mahasiswa/transaksi"}
                      className="group bg-surface border border-line rounded-xl overflow-hidden flex flex-col hover:border-brand transition-colors focus-visible:outline-2 focus-visible:outline-brand"
                    >
                      <EventThumbnail poster={row.poster} alt={row.judul} className="h-36">
                        <div className="absolute top-3 right-3">
                          <Badge variant={isPaid ? "success" : "warning"} size="sm">
                            {isPaid ? "TERDAFTAR" : "MENUNGGU"}
                          </Badge>
                        </div>
                      </EventThumbnail>
                      <div className="p-4 flex-1 flex flex-col">
                        <h3 className="font-bold text-ink text-sm leading-snug line-clamp-2 group-hover:text-brand-deep transition-colors">
                          {row.judul}
                        </h3>
                        <p className="text-xs text-ink-2 mt-1.5 flex items-center gap-1.5">
                          <i className="bi bi-calendar3 text-brand-deep" aria-hidden="true" />
                          {new Date(row.tanggal_waktu).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </p>
                        <div className="mt-auto pt-3">
                          {isPaid ? (
                            <span className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-brand-soft text-brand-deep text-xs font-bold group-hover:bg-brand group-hover:text-surface transition-colors">
                              <i className="bi bi-qr-code" aria-hidden="true" />
                              Buka E-Ticket
                            </span>
                          ) : (
                            <span className="w-full py-2 rounded-lg bg-warn/15 text-warn border border-warn/30 text-xs font-bold text-center">
                              Selesaikan Pembayaran
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                icon="bi-ticket-perforated"
                title="Belum ada tiket event"
                message="Yuk eksplor katalog dan ikut event pertamamu!"
                action={
                  <Link
                    href="/mahasiswa/katalog"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-brand hover:bg-brand-deep text-surface text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-brand"
                  >
                    <i className="bi bi-compass" aria-hidden="true" />
                    Jelajahi Katalog Event
                  </Link>
                }
              />
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle icon="bi-calendar-event">Agenda Event Mendatang</CardTitle>
            <Link
              href="/mahasiswa/katalog"
              className="text-xs font-bold text-brand-deep hover:text-brand inline-flex items-center gap-1 focus-visible:outline-2 focus-visible:outline-brand rounded"
            >
              Semua Event
              <i className="bi bi-arrow-right" aria-hidden="true" />
            </Link>
          </CardHeader>

          <CardBody>
            {loading ? (
              <LoadingSkeleton variant="card" count={3} />
            ) : agendas.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {agendas.map((agenda) => (
                  <article
                    key={agenda.id}
                    className="group bg-surface border border-line rounded-xl overflow-hidden flex flex-col hover:border-brand transition-colors"
                  >
                    <EventThumbnail poster={agenda.poster} alt={agenda.judul} className="h-40">
                      <div className="absolute top-3 right-3">
                        <Badge
                          variant={agenda.tipe_event === "gratis" || agenda.harga <= 0 ? "success" : "sunrise"}
                          size="sm"
                        >
                          {agenda.tipe_event === "gratis" || agenda.harga <= 0
                            ? "GRATIS"
                            : `Rp ${Number(agenda.harga).toLocaleString("id-ID")}`}
                        </Badge>
                      </div>
                    </EventThumbnail>
                    <div className="p-4 flex-1 flex flex-col">
                      <h3 className="font-bold text-ink leading-snug line-clamp-2 mb-2 text-sm">
                        {agenda.judul}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-2 mb-4">
                        <span className="flex items-center gap-1">
                          <i className="bi bi-clock text-brand-deep" aria-hidden="true" />
                          {new Date(agenda.tanggal_waktu).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                          })}
                        </span>
                        <span className="flex items-center gap-1 truncate max-w-[160px]">
                          <i className="bi bi-geo-alt text-warn" aria-hidden="true" />
                          {agenda.lokasi}
                        </span>
                      </div>
                      <div className="mt-auto">
                        <Link
                          href={`/mahasiswa/katalog/${agenda.id}`}
                          className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-brand hover:bg-brand-deep text-surface text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                        >
                          Ikuti Event
                          <i className="bi bi-arrow-right" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <EmptyState
                icon="bi-calendar-event"
                title="Belum ada agenda baru"
                message="Nantikan event terbaru dari BEM El Rahma!"
              />
            )}
          </CardBody>
        </Card>
      </div>
    </MahasiswaLayout>
  );
}
