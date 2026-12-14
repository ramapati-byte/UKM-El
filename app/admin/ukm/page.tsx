"use client";

import { useEffect, useState, useCallback } from "react";
import AppShell from "@/components/shell/AppShell";
import PageHeader from "@/components/ui/PageHeader";
import Card, { CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import Input from "@/components/ui/Input";
import Badge from "@/components/ui/Badge";
import AntigravitySpark from "@/components/ui/AntigravitySpark";
import { ukmService } from "@/services/ukm.service";
import { BEM_ORGANIZATION } from "@/lib/tenant";
import type { UkmEntity } from "@/types/ukm";

export default function AdminBemProfilePage() {
  const [bem, setBem] = useState<UkmEntity | null>(null);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    nama: BEM_ORGANIZATION.fullName as string,
    singkatan: BEM_ORGANIZATION.shortName as string,
    email: BEM_ORGANIZATION.email as string,
    visi: BEM_ORGANIZATION.description as string,
    instagram: "@bem_elrahma",
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await ukmService.list({ limit: 10 });
      const found =
        res.data.find((u) => u.kategori === "bem" || u.ukmSlug?.includes("bem")) ||
        res.data[0] ||
        null;
      setBem(found);
      if (found) {
        setForm({
          nama: found.nama || BEM_ORGANIZATION.fullName,
          singkatan: found.singkatan || BEM_ORGANIZATION.shortName,
          email: found.email || BEM_ORGANIZATION.email,
          visi: found.visi || BEM_ORGANIZATION.description,
          instagram: found.mediaSosial?.instagram || "@bem_elrahma",
        });
      }
      setError(null);
    } catch {
      setError(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (bem) {
        await ukmService.update(bem.id, {
          nama: form.nama,
          singkatan: form.singkatan,
          email: form.email,
          visi: form.visi,
          mediaSosial: form.instagram ? { instagram: form.instagram } : undefined,
        });
      } else {
        await ukmService.create({
          nama: form.nama,
          singkatan: form.singkatan,
          ukmSlug: BEM_ORGANIZATION.slug,
          kategori: "bem",
          email: form.email,
          visi: form.visi,
          mediaSosial: form.instagram ? { instagram: form.instagram } : undefined,
        });
      }
      setEditOpen(false);
      await load();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal menyimpan profil BEM";
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell
      title="Profil & Kabinet BEM"
      subtitle="Pengaturan identitas resmi Badan Eksekutif Mahasiswa El Rahma"
      role="superadmin"
      breadcrumbs={[
        { label: "Dashboard", href: "/admin/dashboard" },
        { label: "Profil & Kabinet BEM" },
      ]}
    >
      <div className="space-y-6">
        <PageHeader
          title="Identitas Organisasi BEM El Rahma"
          badge="Organisasi Tunggal"
          actions={
            <Button variant="gemini" icon="bi-pencil-square" onClick={() => setEditOpen(true)}>
              Edit Profil BEM
            </Button>
          }
        />

        {error && (
          <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card outline outlineColor="gemini" className="lg:col-span-2">
            <CardHeader>
              <CardTitle icon="bi-building">Informasi Utama Organisasi</CardTitle>
              <Badge variant="success" dot>
                Terverifikasi
              </Badge>
            </CardHeader>
            <CardBody className="space-y-5">
              {loading ? (
                <div className="py-8 text-center text-sm text-[#475569]">Memuat profil BEM...</div>
              ) : (
                <>
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200/70 dark:border-blue-800/50 flex items-center justify-center p-2 shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={bem?.logoUrl || "/logo-bem.png"}
                        alt="Logo BEM El Rahma"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div>
                      <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                        {form.nama}
                      </h3>
                      <p className="text-xs text-[#475569] dark:text-slate-400">
                        Singkatan: {form.singkatan} &bull; Mode: Organisasi Singular BEM
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-300 dark:border-white/[0.06] text-sm">
                    <div>
                      <span className="text-xs font-semibold text-[#475569] block mb-0.5">
                        Email Resmi
                      </span>
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {form.email}
                      </span>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-[#475569] block mb-0.5">
                        Instagram
                      </span>
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {form.instagram}
                      </span>
                    </div>
                    <div className="sm:col-span-2">
                      <span className="text-xs font-semibold text-[#475569] block mb-0.5">
                        Deskripsi &amp; Visi
                      </span>
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                        {form.visi}
                      </p>
                    </div>
                    <div className="sm:col-span-2">
                      <span className="text-xs font-semibold text-[#475569] block mb-0.5">
                        Sekretariat
                      </span>
                      <p className="text-slate-600 dark:text-slate-300">
                        {BEM_ORGANIZATION.address}
                      </p>
                    </div>
                  </div>
                </>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle icon="bi-diagram-3">Struktur Kabinet</CardTitle>
            </CardHeader>
            <CardBody className="space-y-3 text-xs">
              {[
                "Pengurus Inti (BPH)",
                "PSDM & Kaderisasi",
                "Riset & Akademik",
                "Kominfo & Media",
                "Sosial Masyarakat",
                "Ekonomi Kreatif",
              ].map((div) => (
                <div
                  key={div}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-white/[0.06]"
                >
                  <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                    <AntigravitySpark size={11} />
                    {div}
                  </span>
                  <Badge variant="primary" size="sm">
                    Aktif
                  </Badge>
                </div>
              ))}
            </CardBody>
          </Card>
        </div>
      </div>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Profil BEM El Rahma">
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Nama Organisasi"
            required
            value={form.nama}
            onChange={(e) => setForm({ ...form, nama: e.target.value })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Singkatan"
              value={form.singkatan}
              onChange={(e) => setForm({ ...form, singkatan: e.target.value })}
            />
            <Input
              label="Instagram"
              value={form.instagram}
              onChange={(e) => setForm({ ...form, instagram: e.target.value })}
            />
          </div>
          <Input
            label="Email Resmi"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
              Visi / Deskripsi Organisasi
            </label>
            <textarea
              rows={3}
              value={form.visi}
              onChange={(e) => setForm({ ...form, visi: e.target.value })}
              className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-400 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-300 dark:border-white/[0.06]">
            <Button type="button" variant="outline" onClick={() => setEditOpen(false)}>
              Batal
            </Button>
            <Button type="submit" variant="gemini" loading={saving}>
              Simpan Perubahan
            </Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
