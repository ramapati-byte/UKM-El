// lib/tenant.ts — Identitas Organisasi Singular: BEM El Rahma

export const BEM_ORGANIZATION = {
  id: "bem-el-rahma",
  slug: "bem-el-rahma",
  name: "BEM El Rahma",
  shortName: "BEM",
  fullName: "Badan Eksekutif Mahasiswa STIKOM El Rahma",
  color: "indigo",
  description:
    "Badan Eksekutif Mahasiswa STIKOM El Rahma Yogyakarta — Wadah kreativitas, kepemimpinan, dan pengabdian mahasiswa.",
  email: "bemstikomelrahma25@gmail.com",
  address: "Jl. DR. Sumeru No. 21G, Kebon Kalapa, Bogor Tengah, Kota Bogor 16125",
} as const;

export const DEFAULT_UKMS = [BEM_ORGANIZATION] as const;

/** Dapatkan daftar organisasi (singular BEM El Rahma) */
export function getDefaultUkms(): typeof DEFAULT_UKMS {
  return DEFAULT_UKMS;
}

/** Dapatkan organisasi berdasarkan ID (selalu mengembalikan BEM El Rahma) */
export function getUkById(id?: string): (typeof DEFAULT_UKMS)[number] | undefined {
  void id;
  return BEM_ORGANIZATION;
}

/** Dapatkan organisasi berdasarkan slug (selalu mengembalikan BEM El Rahma) */
export function getUkBySlug(slug?: string): (typeof DEFAULT_UKMS)[number] | undefined {
  void slug;
  return BEM_ORGANIZATION;
}

/** Dapatkan nama organisasi */
export function getUkName(id?: string): string {
  void id;
  return BEM_ORGANIZATION.name;
}

/** Dapatkan warna organisasi */
export function getUkColor(id?: string): string {
  void id;
  return BEM_ORGANIZATION.color;
}

/** Ambil ID organisasi aktif */
export function getActiveUkId(): string | null {
  return BEM_ORGANIZATION.id;
}

/** Simpan ID organisasi aktif (no-op pada mode singular) */
export function setActiveUkId(ukmId: string): void {
  void ukmId;
}

/** Ambil slug organisasi aktif */
export function getActiveUkSlug(): string | null {
  return BEM_ORGANIZATION.slug;
}

/** Simpan slug organisasi aktif (no-op pada mode singular) */
export function setActiveUkSlug(slug: string): void {
  void slug;
}

/** Reset konteks organisasi (no-op pada mode singular) */
export function clearActiveUk(): void {}

/** Multi-tenant dinonaktifkan — aplikasi berjalan dalam mode UKM singular BEM */
export function isMultiTenantEnabled(): boolean {
  return false;
}

/** Cek apakah organisasi aktif */
export function isUkActive(ukmId: string): boolean {
  return ukmId === BEM_ORGANIZATION.id;
}

/** Dapatkan organisasi utama BEM El Rahma */
export function getActiveUkOrDefault(): (typeof DEFAULT_UKMS)[number] {
  return BEM_ORGANIZATION;
}
