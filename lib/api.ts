import api from "./axios";

// Re-export instance axios tunggal agar seluruh interceptor (token, UKM header, 401 session handler) seragam
export default api;