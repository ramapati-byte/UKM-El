import axios from "axios";
import { isMockEnabled } from "./env";
import { mockApiAdapter } from "./mock-api";
import { clearSession, getLoginPathByPath, getStoredToken, isProtectedPath } from "./session";

// Helper untuk mendapatkan URL API (untuk axios request)
export const getDynamicApiUrl = () => {
  if (typeof window !== "undefined") {
    if (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") {
      return "http://localhost:5000/api";
    }
  }
  return process.env.NEXT_PUBLIC_API_URL || "https://backend-ukm.vercel.app/api";
};

// Helper untuk mendapatkan URL dasar Backend (misal untuk tag <img> /uploads)
export const getBackendBaseUrl = () => {
  return getDynamicApiUrl();
};

// Helper untuk resolve URL gambar: mendukung Data URL (base64 dari DB), URL penuh, atau path /uploads
export const resolveUploadUrl = (value?: string | null): string => {
  if (!value) return "";
  if (value.startsWith("data:") || value.startsWith("http://") || value.startsWith("https://")) {
    return value;
  }
  const clean = value.replace(/^\/?uploads\//, "");
  return `${getDynamicApiUrl()}/uploads/${clean}`;
};

const api = axios.create({
  baseURL: getDynamicApiUrl(),
  adapter: isMockEnabled() ? mockApiAdapter : undefined,
});

api.interceptors.request.use((config) => {
  config.baseURL = getDynamicApiUrl();

  if (typeof window !== "undefined") {
    const token = getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

let isRedirectingOn401 = false;

// Interceptor respons untuk menangani sesi kadaluarsa / 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const requestUrl = String(error?.config?.url || "");

    const isAuthEndpoint =
      requestUrl.includes("/auth/login") ||
      requestUrl.includes("/auth/google") ||
      requestUrl.includes("/auth/register");

    if (typeof window !== "undefined" && status === 401 && !isAuthEndpoint) {
      const hadToken = Boolean(getStoredToken() || error?.config?.headers?.Authorization);
      clearSession();
      const currentPath = window.location.pathname;
      if (isProtectedPath(currentPath) && !isRedirectingOn401) {
        isRedirectingOn401 = true;
        const baseLogin = getLoginPathByPath(currentPath);
        const loginUrl = hadToken ? `${baseLogin}?reason=session_expired` : baseLogin;
        window.location.replace(loginUrl);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
