// lib/profile.ts — Status kelengkapan profil mahasiswa (sinkron dengan backend-event/utils/profile.js)

export interface MissingProfileField {
  key: string;
  label: string;
}

export interface ProfileCompleteness {
  profil_lengkap: boolean;
  missing_fields: MissingProfileField[];
}

export const REQUIRED_PROFILE_FIELDS: MissingProfileField[] = [
  { key: "nama_lengkap", label: "Nama Lengkap" },
  { key: "nim", label: "NIM" },
  { key: "prodi", label: "Program Studi" },
  { key: "jenis_kelamin", label: "Jenis Kelamin" },
  { key: "no_hp_mahasiswa", label: "No. HP / WhatsApp" },
];

const PLACEHOLDER_VALUES = new Set(["-", "--", "null", "undefined", "none", "n/a", "tbd", "0"]);

export function evaluateProfile(
  row: Record<string, unknown> | null | undefined
): ProfileCompleteness {
  const missing_fields = REQUIRED_PROFILE_FIELDS.filter(({ key }) => {
    const raw = row?.[key];
    if (raw === null || raw === undefined) return true;
    const value = String(raw).trim();
    return value.length === 0 || PLACEHOLDER_VALUES.has(value.toLowerCase());
  });
  return { profil_lengkap: missing_fields.length === 0, missing_fields };
}

/** URL menuju halaman pelengkapan profil dengan redirect kembali ke halaman asal */
export function buildProfileRedirect(returnTo: string): string {
  return `/mahasiswa/profil?redirect=${encodeURIComponent(returnTo)}`;
}

/** Hanya izinkan redirect internal di area mahasiswa */
export function isSafeProfileRedirect(value: string | null): value is string {
  return (
    !!value &&
    value.startsWith("/mahasiswa/") &&
    !value.startsWith("//") &&
    !value.includes("\\")
  );
}

export function formatMissingFields(fields: MissingProfileField[]): string {
  return fields.map((f) => f.label).join(", ");
}
