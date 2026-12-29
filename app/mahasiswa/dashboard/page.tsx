"use client";

import { resolveUploadUrl } from "@/lib/axios";
import { useEffect, useState } from "react";
import Link from "next/link";
import MahasiswaLayout from "../../../components/MahasiswaLayout";
import api from "../../../lib/api";
import { getStoredUser, subscribeSessionChange, type SessionUser } from "../../../lib/session";
import StatCard from "../../../components/ui/StatCard";
import Card, { CardBody, CardHeader, CardTitle } from "../../../components/ui/Card";
import Badge from "../../../components/ui/Badge";
import EmptyState from "../../../components/ui/EmptyState";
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
        {/* Fun Gradient Welcome Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 text-white p-6 sm:p-8 shadow-lg shadow-indigo-600/15">
          <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-[#ffce31]/25 blur-2xl pointer-events-none" />
          <div className="absolute -bottom-12 left-1/3 w-40 h-40 rounded-full bg-white/10 blur-2xl pointer-events-none" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[#ffce31] text-[11px] font-extrabold uppercase tracking-wider">
                <i className="bi bi-stars" aria-hidden="true" />
                Portal Mahasiswa
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Hai, {user?.name || "Mahasiswa"}!
              </h2>
              <p className="text-xs sm:text-sm text-indigo-100 max-w-xl leading-relaxed">
                Temukan event seru BEM El Rahma, buka E-Ticket QR kamu, dan kumpulkan e-sertifikat di sini.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                href="/mahasiswa/katalog"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#ffce31] hover:bg-[#f2c124] text-[#163a4c] text-sm font-extrabold shadow-md transition-all hover:-translate-y-0.5"
              >
                <i className="bi bi-compass" aria-hidden="true" />
                <span>Cari Event Seru</span>
              </Link>
              <Link
                href="/mahasiswa/kartu-anggota"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-bold backdrop-blur-xs transition-colors"
              >
                <i className="bi bi-credit-card-2-front" aria-hidden="true" />
                <span>KTA Digital</span>
              </Link>
            </div>
          </div>
        </div>

        {/* 3 Crisp Stat Cards */}
        {loading ? (
          <LoadingSkeleton variant="card" count={3} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Link href="/mahasiswa/tiket" className="block">
              <StatCard
                title="Event Diikuti"
                value={stats.event_diikuti}
                icon="bi-calendar-heart"
                variant="primary"
                subtitle="Riwayat pendaftaran"
              />
            </Link>
            <Link href="/mahasiswa/tiket" className="block">
              <StatCard
                title="Tiket Aktif"
                value={stats.tiket_aktif}
                icon="bi-ticket-perforated"
                variant="success"
                subtitle="Siap untuk check-in"
              />
            </Link>
            <Link href="/mahasiswa/sertifikat" className="block">
              <StatCard
                title="E-Sertifikat"
                value={stats.sertifikat}
                icon="bi-award"
                variant="sunrise"
                subtitle="Klaim sertifikat kamu"
              />
            </Link>
          </div>
        )}

        {/* Tiket Saya */}
        <Card>
          <CardHeader>
            <CardTitle icon="bi-ticket-perforated">Tiket &amp; Event Saya</CardTitle>
            {tiketSaya.length > 0 && (
              <Link
                href="/mahasiswa/tiket"
                className="text-xs font-bold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 inline-flex items-center gap-1"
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
                      className="group bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col hover:shadow-md hover:-translate-y-0.5 transition-all"
                    >
                      <div className="h-36 bg-slate-100 dark:bg-slate-800 relative overflow-hidden">
                        {row.poster ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={resolveUploadUrl(row.poster)}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            alt={row.judul}
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/50 dark:to-purple-950/40 flex items-center justify-center">
                            <i
                              className="bi bi-calendar-event text-3xl text-indigo-300 dark:text-indigo-700"
                              aria-hidden="true"
                            />
                          </div>
                        )}
                        <div className="absolute top-3 right-3">
                          <Badge variant={isPaid ? "success" : "warning"} size="sm">
                            {isPaid ? "TERDAFTAR" : "MENUNGGU"}
                          </Badge>
                        </div>
                      </div>
                      <div className="p-4 flex-1 flex flex-col">
                        <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm truncate group-hover:text-indigo-600 transition-colors">
                          {row.judul}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5">
                          <i className="bi bi-calendar3 text-indigo-500" aria-hidden="true" />
                          {new Date(row.tanggal_waktu).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </p>
                        <div className="mt-auto pt-3">
                          {isPaid ? (
                            <div className="w-full inline-flex items-center justify-center gap-1.5 py-2 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                              <i className="bi bi-qr-code" aria-hidden="true" />
                              Buka E-Ticket
                            </div>
                          ) : (
                            <div className="w-full py-2 bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 text-xs font-bold text-center rounded-xl">
                              Selesaikan Pembayaran
                            </div>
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
                message="Yuk eksplor katalog dan ikut event seru pertamamu!"
                action={
                  <Link
                    href="/mahasiswa/katalog"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-xs"
                  >
                    <i className="bi bi-compass" aria-hidden="true" />
                    Jelajahi Katalog Event
                  </Link>
                }
              />
            )}
          </CardBody>
        </Card>

        {/* Event Seru Mendatang */}
        <Card>
          <CardHeader>
            <CardTitle icon="bi-calendar-event">Agenda Event Mendatang</CardTitle>
            <Link
              href="/mahasiswa/katalog"
              className="text-xs font-bold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 inline-flex items-center gap-1"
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
                  <div
                    key={agenda.id}
                    className="group bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col hover:shadow-md hover:-translate-y-0.5 transition-all"
                  >
                    <div className="h-40 relative overflow-hidden bg-slate-100 dark:bg-slate-800">
                      {agenda.poster ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={resolveUploadUrl(agenda.poster)}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          alt={agenda.judul}
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-indigo-50 to-amber-50 dark:from-indigo-950/50 dark:to-amber-950/30 flex items-center justify-center">
                          <i
                            className="bi bi-calendar-event text-4xl text-indigo-300 dark:text-indigo-700"
                            aria-hidden="true"
                          />
                        </div>
                      )}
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
                    </div>
                    <div className="p-4 flex-1 flex flex-col">
                      <h3 className="font-bold text-slate-900 dark:text-slate-100 leading-snug line-clamp-2 mb-2 text-sm">
                        {agenda.judul}
                      </h3>
                      <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mb-4">
                        <span className="flex items-center gap-1">
                          <i className="bi bi-clock text-indigo-500" aria-hidden="true" />
                          {new Date(agenda.tanggal_waktu).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                          })}
                        </span>
                        <span className="flex items-center gap-1 truncate max-w-[130px]">
                          <i className="bi bi-geo-alt text-amber-500" aria-hidden="true" />
                          {agenda.lokasi}
                        </span>
                      </div>
                      <div className="mt-auto">
                        <Link
                          href={`/mahasiswa/katalog/${agenda.id}`}
                          className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors"
                        >
                          Ikuti Event
                          <i className="bi bi-arrow-right" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon="bi-calendar-event"
                title="Belum ada agenda baru"
                message="Nantikan event seru terbaru dari BEM El Rahma!"
              />
            )}
          </CardBody>
        </Card>
      </div>
    </MahasiswaLayout>
  );
}
