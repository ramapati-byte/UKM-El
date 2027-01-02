"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import MahasiswaLayout from "../../../components/MahasiswaLayout";
import api from "../../../lib/api";
import { memberService } from "../../../services/member.service";
import { getStoredUser, subscribeSessionChange, type SessionUser } from "../../../lib/session";
import {
  buildProfileRedirect,
  evaluateProfile,
  formatMissingFields,
  type ProfileCompleteness,
} from "../../../lib/profile";
import Callout from "../../../components/ui/Callout";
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
  const [user, setUser] = useState<SessionUser | null>(() =>
    typeof window === "undefined" ? null : getStoredUser()
  );
  const [data, setData] = useState<MahasiswaDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [membershipStatus, setMembershipStatus] = useState<"loading" | "aktif" | "nonaktif" | "alumni" | "pending" | "none">("loading");
  const [profileStatus, setProfileStatus] = useState<ProfileCompleteness | null>(null);

  useEffect(() => subscribeSessionChange(() => setUser(getStoredUser())), []);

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
    const fetchMembership = async () => {
      try {
        const res = await memberService.getMyMembership();
        setMembershipStatus(res.membership?.status || "none");
      } catch {
        setMembershipStatus("none");
      }
    };
    const fetchProfileStatus = async () => {
      try {
        const res = await api.get("/mahasiswa/profil");
        const row = res.data;
        setProfileStatus(
          typeof row.profil_lengkap === "boolean"
            ? { profil_lengkap: row.profil_lengkap, missing_fields: row.missing_fields || [] }
            : evaluateProfile(row)
        );
      } catch {
        setProfileStatus(null);
      }
    };
    fetchDashboard();
    fetchMembership();
    fetchProfileStatus();
  }, []);

  const stats = data?.stats || { event_diikuti: 0, tiket_aktif: 0, sertifikat: 0 };
  const tiketSaya = data?.tiket_saya || [];
  const agendas = data?.agendas || [];

  return (
    <MahasiswaLayout>
      <div className="space-y-6 pb-10">
        {profileStatus && !profileStatus.profil_lengkap && (
          <Callout variant="warning" title="Lengkapi profil untuk bisa mendaftar event">
            <p>
              Akun Google Anda masih memakai data bawaan. Sebelum mendaftar event, lengkapi:{" "}
              <strong>{formatMissingFields(profileStatus.missing_fields)}</strong>.
            </p>
            <div className="pt-1">
              <Link
                href={buildProfileRedirect("/mahasiswa/dashboard")}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-colors"
              >
                <i className="bi bi-person-check" aria-hidden="true" />
                Lengkapi Profil Sekarang
              </Link>
            </div>
          </Callout>
        )}

        <section className="relative overflow-hidden rounded-3xl bg-welcome-hero text-surface px-6 py-7 sm:px-8 sm:py-8 border border-brand/30">
          <span className="pointer-events-none absolute -right-8 -top-10 w-40 h-40 rounded-full bg-pastel-butter/25" aria-hidden="true" />
          <span className="pointer-events-none absolute right-24 -bottom-14 w-32 h-32 rounded-full bg-pastel-coral/25" aria-hidden="true" />
          <span className="pointer-events-none absolute right-1/3 top-4 w-5 h-5 rounded-full bg-pastel-mint/50" aria-hidden="true" />
          <span className="pointer-events-none absolute left-1/2 bottom-5 w-3 h-3 rounded-full bg-pastel-peach/60" aria-hidden="true" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div className="space-y-3 min-w-0">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface/15 border border-surface/20 text-surface text-[11px] font-bold tracking-wide">
                <i className="bi bi-stars text-pastel-butter" aria-hidden="true" />
                Portal Mahasiswa BEM El Rahma
              </span>
              <h2 className="text-3xl sm:text-[2rem] font-extrabold tracking-tight leading-tight">
                Hai, <span className="text-pastel-butter">{user?.name || "Mahasiswa"}</span>! <span className="inline-block" aria-hidden="true">👋</span>
              </h2>
              <p className="text-sm sm:text-[15px] text-surface/90 max-w-xl leading-relaxed">
                Yuk, temukan kegiatan seru, simpan tiketmu, dan rayakan setiap langkah di kampus bareng BEM El Rahma.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/mahasiswa/katalog"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-pastel-butter hover:bg-surface text-ink text-sm font-bold transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface"
              >
                <i className="bi bi-compass-fill text-ink-lavender" aria-hidden="true" />
                <span>Jelajahi Event</span>
              </Link>
              <Link
                href="/mahasiswa/kartu-anggota"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-2xl border border-surface/30 bg-surface/10 text-surface hover:bg-surface/20 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface"
              >
                <i className="bi bi-credit-card-2-front" aria-hidden="true" />
                <span>KTA Digital</span>
              </Link>
            </div>
          </div>
        </section>

        <Card>
          <CardBody className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                membershipStatus === "aktif" ? "bg-emerald-100 text-emerald-700" :
                membershipStatus === "none" || membershipStatus === "loading" ? "bg-slate-100 text-slate-600" :
                "bg-amber-100 text-amber-700"
              }`}>
                <i className="bi bi-person-badge text-xl" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Status Keanggotaan BEM</p>
                <p className="text-base font-bold text-slate-800">
                  {membershipStatus === "loading" && "Memuat status keanggotaan..."}
                  {membershipStatus === "aktif" && "Anda anggota aktif BEM El Rahma"}
                  {membershipStatus === "pending" && "Keanggotaan Anda sedang diproses/pending"}
                  {membershipStatus === "nonaktif" && "Keanggotaan Anda saat ini nonaktif"}
                  {membershipStatus === "alumni" && "Anda tercatat sebagai alumni anggota"}
                  {membershipStatus === "none" && "Anda belum terdaftar sebagai anggota"}
                </p>
                <p className="text-sm text-slate-500 mt-0.5">
                  {membershipStatus === "aktif"
                    ? "Kartu anggota digital dan QR verifikasi Anda tersedia."
                    : membershipStatus === "none"
                    ? "Daftar saat open recruitment dibuka, atau cek kembali jika sudah ditambahkan pengurus."
                    : "Lihat detail status, riwayat, dan kartu keanggotaan Anda."}
                </p>
              </div>
            </div>
            <Link
              href="/mahasiswa/kartu-anggota"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand-soft text-brand-deep hover:bg-brand hover:text-white text-sm font-bold transition-colors"
            >
              <i className={`bi ${membershipStatus === "aktif" ? "bi-qr-code" : "bi-person-vcard"}`} aria-hidden="true" />
              {membershipStatus === "aktif" ? "Buka Kartu Anggota" : "Lihat Keanggotaan"}
            </Link>
          </CardBody>
        </Card>

        {loading ? (
          <LoadingSkeleton variant="card" count={3} />
        ) : (
          <section aria-label="Ringkasan aktivitas" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Link href="/mahasiswa/tiket" className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
              <StatCard
                title="Event Diikuti"
                value={stats.event_diikuti}
                icon="bi-calendar-heart"
                variant="primary"
                subtitle="Petualangan kamu sejauh ini"
              />
            </Link>
            <Link href="/mahasiswa/tiket" className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
              <StatCard
                title="Tiket Aktif"
                value={stats.tiket_aktif}
                icon="bi-ticket-perforated"
                variant="success"
                subtitle="Siap untuk check-in"
              />
            </Link>
            <Link href="/mahasiswa/sertifikat" className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
              <StatCard
                title="E-Sertifikat"
                value={stats.sertifikat}
                icon="bi-award"
                variant="sunrise"
                subtitle="Pencapaian yang bisa kamu banggakan"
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
                      className="group bg-surface border border-line rounded-2xl overflow-hidden flex flex-col hover:border-brand/60 transition-all duration-200 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-brand"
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
                        <p className="text-xs text-ink-2 mt-2 flex items-center gap-1.5">
                          <span className="w-6 h-6 rounded-full bg-pastel-lavender text-ink-lavender inline-flex items-center justify-center shrink-0">
                            <i className="bi bi-calendar3 text-[11px]" aria-hidden="true" />
                          </span>
                          {new Date(row.tanggal_waktu).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </p>
                        <div className="mt-auto pt-4">
                          {isPaid ? (
                            <span className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-brand-soft text-brand-deep text-xs font-bold group-hover:bg-brand group-hover:text-surface transition-colors">
                              <i className="bi bi-qr-code" aria-hidden="true" />
                              Buka E-Ticket
                            </span>
                          ) : (
                            <span className="w-full inline-flex items-center justify-center py-2.5 rounded-xl bg-pastel-peach text-ink-peach border border-ink-peach/20 text-xs font-bold">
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
                    className="group bg-surface border border-line rounded-2xl overflow-hidden flex flex-col hover:border-brand/60 transition-all duration-200 hover:-translate-y-1"
                  >
                    <EventThumbnail poster={agenda.poster} alt={agenda.judul} className="h-44">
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
                      <p className="text-[11px] font-semibold text-brand-deep mb-1.5">Agenda BEM</p>
                      <h3 className="font-bold text-ink leading-snug line-clamp-2 mb-3 text-sm group-hover:text-brand-deep transition-colors">
                        {agenda.judul}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-ink-2 mb-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-pastel-lavender/70 text-ink-2">
                          <i className="bi bi-calendar3 text-ink-lavender" aria-hidden="true" />
                          {new Date(agenda.tanggal_waktu).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                          })}
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-pastel-peach/70 text-ink-2 max-w-full">
                          <i className="bi bi-geo-alt text-ink-peach" aria-hidden="true" />
                          <span className="truncate max-w-[140px]">{agenda.lokasi}</span>
                        </span>
                      </div>
                      <div className="mt-auto">
                        <Link
                          href={`/mahasiswa/katalog/${agenda.id}`}
                          className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-brand-soft hover:bg-brand text-brand-deep hover:text-surface text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                        >
                          Lihat Detail
                          <i className="bi bi-arrow-right transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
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
