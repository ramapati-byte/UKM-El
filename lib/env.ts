// lib/env.ts — Konfigurasi environment & feature flag (BEM El Rahma Singular)

/** URL dasar API backend (untuk request axios) */
export function getApiBaseUrl(): string {
  if (typeof window !== "undefined") {
    const h = window.location.hostname;
    if (h === "localhost" || h === "127.0.0.1") {
      return "http://localhost:5000/api";
    }
  }
  return process.env.NEXT_PUBLIC_API_URL || "https://backend-ukm.vercel.app/api";
}

/** URL dasar backend (untuk aset statis seperti /uploads) */
export function getBackendBaseUrl(): string {
  return getApiBaseUrl();
}

// ─── Feature flag ────────────────────────────────────────

/** Apakah memakai mock adapter (default: false agar memakai backend asli) */
export function isMockEnabled(): boolean {
  if (typeof process !== "undefined" && process.env.NEXT_PUBLIC_USE_MOCKS) {
    return process.env.NEXT_PUBLIC_USE_MOCKS === "true";
  }
  return false;
}

/** Apakah modul event aktif */
export function isEventModuleEnabled(): boolean {
  if (
    typeof process !== "undefined" &&
    process.env.NEXT_PUBLIC_ENABLE_EVENT_MODULE
  ) {
    return process.env.NEXT_PUBLIC_ENABLE_EVENT_MODULE === "true";
  }
  return true;
}

/** Mode organisasi singular (BEM El Rahma) — multi-tenant dinonaktifkan */
export function isMultiTenantEnabled(): boolean {
  return false;
}

/** Mode legacy read-only dinonaktifkan pada sistem BEM singular */
export function isLegacyModeEnabled(): boolean {
  return false;
}
