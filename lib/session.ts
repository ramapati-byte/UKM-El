// lib/session.ts — Manajemen Sesi Terpusat (Token, User, Role Guard, Sync)

export interface SessionUser {
  id: number;
  user_id?: number;
  name: string;
  nama_lengkap?: string;
  email: string;
  role: "superadmin" | "penyelenggara" | "mahasiswa" | string;
  nim?: string;
  prodi?: string;
  no_hp_mahasiswa?: string;
  no_whatsapp?: string;
  jenis_kelamin?: string;
  ukm?: string;
  ukm_id?: number | null;
  foto_profil?: string;
  foto_mahasiswa?: string;
}

export const SESSION_TOKEN_KEY = "token";
export const SESSION_USER_KEY = "user";
export const SESSION_CHANGED_EVENT = "auth:session-changed";

let inFlightVerify: Promise<SessionUser | null> | null = null;
let lastVerifiedAt = 0;
const VERIFY_CACHE_MS = 5000;

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function sessionStore(): Storage {
  return window.sessionStorage;
}

function clearLegacyLocalSession(): void {
  try {
    localStorage.removeItem(SESSION_TOKEN_KEY);
    localStorage.removeItem(SESSION_USER_KEY);
  } catch {}
}

function emitSessionChanged(): void {
  if (!isBrowser()) return;
  window.dispatchEvent(new CustomEvent(SESSION_CHANGED_EVENT));
}

export function getStoredToken(): string | null {
  if (!isBrowser()) return null;
  const token = sessionStore().getItem(SESSION_TOKEN_KEY);
  if (!token || token === "undefined" || token === "null") return null;
  return token;
}

function normalizeSessionUser(raw: Record<string, unknown>): SessionUser {
  return {
    ...(raw as Partial<SessionUser>),
    id: Number(raw.id ?? raw.user_id ?? 0),
    name: String(raw.name || raw.nama_lengkap || "Pengguna"),
    email: String(raw.email || ""),
    role: String(raw.role || "").toLowerCase(),
    nim: raw.nim ? String(raw.nim) : undefined,
    prodi: raw.prodi ? String(raw.prodi) : undefined,
    no_hp_mahasiswa: raw.no_hp_mahasiswa ? String(raw.no_hp_mahasiswa) : undefined,
    no_whatsapp: raw.no_whatsapp ? String(raw.no_whatsapp) : undefined,
    jenis_kelamin: raw.jenis_kelamin ? String(raw.jenis_kelamin) : undefined,
    ukm: raw.ukm ? String(raw.ukm) : undefined,
    foto_profil: raw.foto_profil ? String(raw.foto_profil) : undefined,
    foto_mahasiswa: raw.foto_mahasiswa ? String(raw.foto_mahasiswa) : undefined,
  };
}

export function getStoredUser(): SessionUser | null {
  if (!isBrowser()) return null;
  const raw = sessionStore().getItem(SESSION_USER_KEY);
  if (!raw || raw === "undefined" || raw === "null") return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !parsed.role) return null;
    return normalizeSessionUser(parsed as Record<string, unknown>);
  } catch {
    return null;
  }
}

export function setSession(token: string, user: SessionUser): void {
  if (!isBrowser()) return;
  const normalized = normalizeSessionUser(user as unknown as Record<string, unknown>);
  const store = sessionStore();
  store.setItem(SESSION_TOKEN_KEY, token);
  store.setItem(SESSION_USER_KEY, JSON.stringify(normalized));
  clearLegacyLocalSession();
  lastVerifiedAt = Date.now();
  emitSessionChanged();
}

export function updateStoredUser(partial: Partial<SessionUser>): SessionUser | null {
  if (!isBrowser()) return null;
  const current = getStoredUser();
  if (!current) return null;
  const updated: SessionUser = {
    ...current,
    ...partial,
    name: partial.name || partial.nama_lengkap || current.name,
  };
  sessionStore().setItem(SESSION_USER_KEY, JSON.stringify(updated));
  emitSessionChanged();
  return updated;
}

export function clearSession(): void {
  if (!isBrowser()) return;
  const store = sessionStore();
  store.removeItem(SESSION_TOKEN_KEY);
  store.removeItem(SESSION_USER_KEY);
  store.removeItem("active_ukm_id");
  store.removeItem("active_ukm_slug");
  clearLegacyLocalSession();
  localStorage.removeItem("active_ukm_id");
  localStorage.removeItem("active_ukm_slug");
  lastVerifiedAt = 0;
  inFlightVerify = null;
  emitSessionChanged();
}

export function getDashboardPathByRole(role?: string | null): string {
  switch (String(role || "").toLowerCase()) {
    case "superadmin":
      return "/admin/dashboard";
    case "penyelenggara":
      return "/organizer/dashboard";
    case "mahasiswa":
      return "/mahasiswa/dashboard";
    default:
      return "/login";
  }
}

export function getLoginPathByRole(role?: string | null): string {
  const normalized = String(role || "").toLowerCase();
  if (normalized === "superadmin" || normalized === "penyelenggara") {
    return "/login/admin";
  }
  return "/login";
}

export function getLoginPathByPath(pathname: string): string {
  if (pathname.startsWith("/admin") || pathname.startsWith("/organizer")) {
    return "/login/admin";
  }
  return "/login";
}

export function isProtectedPath(pathname: string): boolean {
  return (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/organizer") ||
    pathname.startsWith("/mahasiswa")
  );
}

export function isRoleAllowedForPath(role: string | undefined | null, pathname: string): boolean {
  const r = String(role || "").toLowerCase();
  if (pathname.startsWith("/admin")) {
    return r === "superadmin";
  }
  if (pathname.startsWith("/organizer")) {
    return r === "penyelenggara" || r === "superadmin";
  }
  if (pathname.startsWith("/mahasiswa")) {
    return r === "mahasiswa";
  }
  return true;
}

export function subscribeSessionChange(callback: () => void): () => void {
  if (!isBrowser()) return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === SESSION_TOKEN_KEY || e.key === SESSION_USER_KEY) {
      callback();
    }
  };
  const onCustom = () => callback();
  window.addEventListener("storage", onStorage);
  window.addEventListener(SESSION_CHANGED_EVENT, onCustom);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(SESSION_CHANGED_EVENT, onCustom);
  };
}

/**
 * Verifikasi token ke backend (/api/auth/me) dan sinkronkan data user.
 * Mengembalikan null bila token tidak ada, tidak valid, kadaluarsa, atau akun dinonaktifkan.
 */
export async function verifySession(force = false): Promise<SessionUser | null> {
  if (!isBrowser()) return null;

  const token = getStoredToken();
  if (!token) {
    if (getStoredUser()) clearSession();
    return null;
  }

  const cachedUser = getStoredUser();
  if (!force && cachedUser && Date.now() - lastVerifiedAt < VERIFY_CACHE_MS) {
    return cachedUser;
  }

  if (inFlightVerify) {
    return inFlightVerify;
  }

  inFlightVerify = (async () => {
    try {
      const { default: api } = await import("./axios");
      const res = await api.get<{ user?: SessionUser }>("/auth/me");
      const serverUser = res.data?.user;
      if (!serverUser || !serverUser.id || !serverUser.role) {
        clearSession();
        return null;
      }
      const normalized = normalizeSessionUser(serverUser as unknown as Record<string, unknown>);
      sessionStore().setItem(SESSION_USER_KEY, JSON.stringify(normalized));
      lastVerifiedAt = Date.now();
      emitSessionChanged();
      return normalized;
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 401 || status === 403) {
        clearSession();
        return null;
      }
      // Jika network error sementara, pertahankan cachedUser agar tidak logout saat server restart/offline sebentar
      return cachedUser;
    } finally {
      inFlightVerify = null;
    }
  })();

  return inFlightVerify;
}
