// lib/session.ts — Manajemen Sesi Terpusat (In-Memory Ephemeral Session, Role Guard, Sync)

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
  profil_lengkap?: boolean;
  missing_fields?: { key: string; label: string }[];
}

export const SESSION_TOKEN_KEY = "token";
export const SESSION_USER_KEY = "user";
export const SESSION_HANDOFF_KEY = "__bem_session_reload_handoff";
export const SESSION_CHANGED_EVENT = "auth:session-changed";

const RELOAD_HANDOFF_TTL_MS = 5000;
const SAME_ORIGIN_NAV_TTL_MS = 15000;

let memoryToken: string | null = null;
let memoryUser: SessionUser | null = null;
let clientInitialized = false;
let inFlightVerify: Promise<SessionUser | null> | null = null;
let lastVerifiedAt = 0;
const VERIFY_CACHE_MS = 5000;

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function clearAllPersistedSessionStorage(): void {
  if (!isBrowser()) return;
  try {
    localStorage.removeItem(SESSION_TOKEN_KEY);
    localStorage.removeItem(SESSION_USER_KEY);
    localStorage.removeItem("active_ukm_id");
    localStorage.removeItem("active_ukm_slug");
  } catch {}
  try {
    sessionStorage.removeItem(SESSION_TOKEN_KEY);
    sessionStorage.removeItem(SESSION_USER_KEY);
    sessionStorage.removeItem("active_ukm_id");
    sessionStorage.removeItem("active_ukm_slug");
    sessionStorage.removeItem(SESSION_HANDOFF_KEY);
  } catch {}
}

function getNavigationType(): string | undefined {
  if (!isBrowser() || typeof performance === "undefined" || !performance.getEntriesByType) {
    return undefined;
  }
  const entries = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  return entries[0]?.type;
}

function isSameOriginReferrer(): boolean {
  if (!isBrowser() || typeof document === "undefined") return false;
  return Boolean(document.referrer && document.referrer.startsWith(window.location.origin));
}

function consumeReloadHandoff(): void {
  if (!isBrowser()) return;
  let rawHandoff: string | null = null;
  try {
    rawHandoff = window.sessionStorage.getItem(SESSION_HANDOFF_KEY);
  } catch {}

  // Hapus seluruh jejak storage segera agar sesi tidak pernah tertanam di disk/session restore browser
  clearAllPersistedSessionStorage();

  if (!rawHandoff) return;

  try {
    const parsed = JSON.parse(rawHandoff) as {
      token?: unknown;
      user?: unknown;
      ts?: unknown;
      origin?: unknown;
    };

    if (
      !parsed ||
      typeof parsed.token !== "string" ||
      !parsed.token ||
      parsed.token === "undefined" ||
      parsed.token === "null" ||
      !parsed.user ||
      typeof parsed.user !== "object" ||
      typeof parsed.ts !== "number" ||
      parsed.origin !== window.location.origin
    ) {
      return;
    }

    const userObj = parsed.user as Record<string, unknown>;
    if (!userObj.role) return;

    const age = Date.now() - parsed.ts;
    if (age < 0) return;

    const navType = getNavigationType();
    const isValidReload = navType === "reload" && age <= RELOAD_HANDOFF_TTL_MS;
    const isValidSameOriginNav =
      navType === "navigate" && isSameOriginReferrer() && age <= SAME_ORIGIN_NAV_TTL_MS;

    if (!isValidReload && !isValidSameOriginNav) {
      return;
    }

    memoryToken = parsed.token;
    memoryUser = normalizeSessionUser(userObj);
  } catch {
    // Abaikan handoff yang rusak
  }
}

function ensureClientInitialized(): void {
  if (!isBrowser() || clientInitialized) return;
  clientInitialized = true;

  consumeReloadHandoff();

  window.addEventListener("pagehide", () => {
    const activeToken = memoryToken;
    const activeUser = memoryUser;

    // Bersihkan memori agar tidak tersisa di BFCache ketika user keluar dari web
    memoryToken = null;
    memoryUser = null;
    lastVerifiedAt = 0;
    inFlightVerify = null;

    if (activeToken && activeUser) {
      try {
        window.sessionStorage.setItem(
          SESSION_HANDOFF_KEY,
          JSON.stringify({
            token: activeToken,
            user: activeUser,
            ts: Date.now(),
            origin: window.location.origin,
          })
        );
      } catch {}
    } else {
      clearAllPersistedSessionStorage();
    }
  });

  window.addEventListener("pageshow", (event) => {
    // Jika halaman dipulihkan dari BFCache (misalnya tombol Back setelah keluar web), pastikan sesi tetap kosong
    if (event.persisted) {
      clearSession();
      if (isProtectedPath(window.location.pathname)) {
        window.location.replace(getLoginPathByPath(window.location.pathname));
      }
    }
  });
}

function emitSessionChanged(): void {
  if (!isBrowser()) return;
  window.dispatchEvent(new CustomEvent(SESSION_CHANGED_EVENT));
}

export function getStoredToken(): string | null {
  if (!isBrowser()) return null;
  ensureClientInitialized();
  if (!memoryToken || memoryToken === "undefined" || memoryToken === "null") return null;
  return memoryToken;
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
    profil_lengkap:
      typeof raw.profil_lengkap === "boolean" ? raw.profil_lengkap : undefined,
    missing_fields: Array.isArray(raw.missing_fields)
      ? (raw.missing_fields as SessionUser["missing_fields"])
      : undefined,
  };
}

export function getStoredUser(): SessionUser | null {
  if (!isBrowser()) return null;
  ensureClientInitialized();
  if (!memoryUser || !memoryUser.role) return null;
  return memoryUser;
}

export function setSession(token: string, user: SessionUser): void {
  if (!isBrowser()) return;
  ensureClientInitialized();
  const normalized = normalizeSessionUser(user as unknown as Record<string, unknown>);
  memoryToken = token;
  memoryUser = normalized;
  clearAllPersistedSessionStorage();
  lastVerifiedAt = Date.now();
  emitSessionChanged();
}

export function updateStoredUser(partial: Partial<SessionUser>): SessionUser | null {
  if (!isBrowser()) return null;
  ensureClientInitialized();
  const current = getStoredUser();
  if (!current) return null;
  const updated: SessionUser = {
    ...current,
    ...partial,
    name: partial.name || partial.nama_lengkap || current.name,
  };
  memoryUser = updated;
  emitSessionChanged();
  return updated;
}

export function clearSession(): void {
  if (!isBrowser()) return;
  ensureClientInitialized();
  memoryToken = null;
  memoryUser = null;
  clearAllPersistedSessionStorage();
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
  ensureClientInitialized();
  const onCustom = () => callback();
  window.addEventListener(SESSION_CHANGED_EVENT, onCustom);
  return () => {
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
      if (!memoryToken) return null;
      const serverUser = res.data?.user;
      if (!serverUser || !serverUser.id || !serverUser.role) {
        clearSession();
        return null;
      }
      const normalized = normalizeSessionUser(serverUser as unknown as Record<string, unknown>);
      memoryUser = normalized;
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

if (isBrowser()) {
  ensureClientInitialized();
}
