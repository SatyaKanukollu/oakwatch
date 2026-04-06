import axios from "axios";

// ── Base URL from env ─────────────────────────────────────────────────────────
const BASE_URL = import.meta.env.VITE_API_URL || "/api";

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 15_000,
});

// ── Request: attach JWT ───────────────────────────────────────────────────────
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("oakwatch_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Response: handle 401 (redirect to login) ─────────────────────────────────
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("oakwatch_token");
      localStorage.removeItem("oakwatch_user");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (username, password) =>
    api.post("/auth/login", { username, password }).then((r) => r.data),
  me: () => api.get("/auth/me").then((r) => r.data),
};

// ── Watches ───────────────────────────────────────────────────────────────────
export const watchesApi = {
  getAll: () => api.get("/watches").then((r) => r.data),
  create: (data) => api.post("/watches", data).then((r) => r.data),
  update: (id, data) => api.put(`/watches/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/watches/${id}`).then((r) => r.data),
  refresh: () => api.post("/watches/refresh").then((r) => r.data),
};

// ── Summary stats ─────────────────────────────────────────────────────────────
export const statsApi = {
  getSummary: () => api.get("/stats/summary").then((r) => r.data),
};
