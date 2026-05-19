/**
 * Admin Dashboard API client
 * Handles auth token storage + auto-refresh + typed endpoints
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

// ── Token helpers ──────────────────────────────────────────────────────────
function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("admin_access_token");
}
function getRefresh() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("admin_refresh_token");
}
export function saveTokens(access: string, refresh: string) {
  localStorage.setItem("admin_access_token", access);
  localStorage.setItem("admin_refresh_token", refresh);
}
export function clearTokens() {
  localStorage.removeItem("admin_access_token");
  localStorage.removeItem("admin_refresh_token");
}
export function hasToken() {
  return !!getToken();
}

async function refreshAccessToken(): Promise<string | null> {
  const refresh = getRefresh();
  if (!refresh) return null;
  try {
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: refresh }),
    });
    const json = await res.json();
    if (json.success && json.data?.accessToken) {
      saveTokens(json.data.accessToken, json.data.refreshToken ?? refresh);
      return json.data.accessToken;
    }
  } catch {}
  clearTokens();
  return null;
}

// ── Core fetch wrapper ─────────────────────────────────────────────────────
export async function adminFetch<T>(
  path: string,
  options: RequestInit & { auth?: boolean; retry?: boolean } = {}
): Promise<T> {
  const { auth = true, retry = true, ...init } = options;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init.headers as Record<string, string> || {}),
  };
  if (auth) {
    const token = getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE}${path}`, { ...init, headers });
  if (res.status === 401 && retry) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      headers["Authorization"] = `Bearer ${newToken}`;
      const retry2 = await fetch(`${API_BASE}${path}`, { ...init, headers });
      if (!retry2.ok) {
        const err = await retry2.json().catch(() => ({}));
        throw new Error(err.error || `HTTP ${retry2.status}`);
      }
      return retry2.json();
    }
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

// ── Auth ───────────────────────────────────────────────────────────────────
export const adminAuthApi = {
  devLogin: (email?: string) =>
    adminFetch<{ success: boolean; data: { user: any; tokens: { accessToken: string; refreshToken: string } } }>(
      "/admin/dev-login", { method: "POST", body: JSON.stringify({ email }), auth: false }
    ),
  login: (identifier: string, password: string) =>
    adminFetch<{ success: boolean; data: { user: any; tokens: any } }>(
      "/auth/login", { method: "POST", body: JSON.stringify({ identifier, password }), auth: false }
    ),
};

// ── Admin endpoints ────────────────────────────────────────────────────────
export const adminApi = {
  overview: () => adminFetch<any>("/admin/overview"),
  orders: (params?: { page?: number; status?: string; search?: string; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.page) q.set("page", String(params.page));
    if (params?.limit) q.set("limit", String(params.limit));
    if (params?.status && params.status !== "All") q.set("status", params.status);
    if (params?.search) q.set("search", params.search);
    return adminFetch<any>(`/orders?${q}`);
  },
  updateOrderStatus: (orderId: string, status: string, notes?: string) =>
    adminFetch<any>(`/orders/${orderId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status, notes }),
    }),
  artisans: (params?: { clusterId?: string; available?: boolean }) => {
    const q = new URLSearchParams();
    if (params?.clusterId) q.set("clusterId", params.clusterId);
    if (params?.available !== undefined) q.set("available", String(params.available));
    return adminFetch<any>(`/artisans?${q}`);
  },
  clusters: () => adminFetch<any>("/clusters"),
  wages: {
    pending: () => adminFetch<any>("/wages/pending"),
    release: (wageSplitId: string) =>
      adminFetch<any>(`/wages/${wageSplitId}/release`, { method: "POST" }),
  },
  auditLogs: (params?: { page?: number; entity?: string }) => {
    const q = new URLSearchParams();
    if (params?.page) q.set("page", String(params.page));
    if (params?.entity) q.set("entity", params.entity);
    return adminFetch<any>(`/admin/audit-logs?${q}`);
  },
  allocationStats: () => adminFetch<any>("/allocation/stats"),
  notifications: {
    send: (userId: string, title: string, body: string) =>
      adminFetch<any>("/notifications/send", {
        method: "POST",
        body: JSON.stringify({ userId, title, body, channel: "IN_APP" }),
      }),
  },
};
