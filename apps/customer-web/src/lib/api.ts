/**
 * SakhiLink API Client
 * Handles all communication with the API Gateway at localhost:4000
 * - Auto-attaches Bearer token from auth store
 * - Auto-refreshes on 401 and retries once
 * - Typed responses
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta?: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
}

export interface ApiError {
  success: false;
  message: string;
  errors?: { msg: string; path: string }[];
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  story?: string;
  price: number;
  comparePrice?: number;
  craftType: string;
  category: string;
  tags: string[];
  isFeatured: boolean;
  isHandmade: boolean;
  isWomenLed: boolean;
  isFairTrade: boolean;
  stockQuantity: number;
  estimatedHours?: number;
  materials: string[];
  clusterId: string;
  cluster?: {
    id: string;
    name: string;
    district: string;
    state: string;
    craftType?: string;
    trustScore?: number;
    leaderName?: string;
  };
  images?: { url: string; altText?: string; isPrimary: boolean }[];
  artisanName?: string;
  artisanBio?: string;
  artisanSkill?: number;
  artisanYears?: number;
  artisanOrdersCompleted?: number;
  wageBreakdown?: {
    totalAmount: number;
    materials: number;
    transport: number;
    leaderFee: number;
    platformFee: number;
    artisanEarnings: number;
    artisanSplits: { name: string; craft: string; amount: number }[];
  };
  productionTimeline?: {
    stage: string;
    label: string;
    completed: boolean;
    current?: boolean;
    timestamp?: string;
    notes?: string;
  }[];
}

export interface VillageCluster {
  id: string;
  name: string;
  district: string;
  state: string;
  craftType: string;
  description?: string;
  trustScore?: number;
  isActive: boolean;
  _count?: { artisans: number; orders: number; products: number };
  leaders?: { user: { name: string } }[];
  artisans?: PublicArtisan[];
  products?: Product[];
}

export interface PublicArtisan {
  id: string;
  primaryCraft: string;
  bio?: string;
  yearsExperience: number;
  skillLevel: number;
  qualityScore: number;
  completedOrders: number;
  isAvailable: boolean;
  user: { name: string; avatarUrl?: string };
  cluster?: { name: string; district: string };
}

export interface Order {
  id: string;
  orderNumber: string;
  status: string;
  subtotal: number;
  deliveryFee: number;
  platformFee: number;
  totalAmount: number;
  shippingName: string;
  shippingAddress: string;
  shippingCity: string;
  shippingState: string;
  shippingPincode: string;
  createdAt: string;
  estimatedDelivery?: string;
  cluster?: { name: string };
  leader?: { user: { name: string } };
  items: {
    id: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    product: { name: string; craftType: string; slug?: string };
  }[];
  wageSplits?: {
    amount: number;
    paymentStatus: string;
    artisan: { user: { name: string } };
  }[];
  productionUpdates?: {
    id: string;
    stage: string;
    label: string;
    notes?: string;
    photoUrl?: string;
    timestamp: string;
  }[];
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  role: string;
  avatarUrl?: string;
}

// ─── Token storage helpers ────────────────────────────────────────────────────

function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("sakhilink-auth");
    if (!raw) return null;
    const state = JSON.parse(raw);
    return state?.state?.accessToken ?? null;
  } catch {
    return null;
  }
}

function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("sakhilink-auth");
    if (!raw) return null;
    const state = JSON.parse(raw);
    return state?.state?.refreshToken ?? null;
  } catch {
    return null;
  }
}

function saveTokens(accessToken: string, refreshToken: string) {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem("sakhilink-auth");
    const current = raw ? JSON.parse(raw) : { state: {} };
    current.state.accessToken = accessToken;
    current.state.refreshToken = refreshToken;
    localStorage.setItem("sakhilink-auth", JSON.stringify(current));
  } catch {}
}

// ─── Core fetch wrapper ───────────────────────────────────────────────────────

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;
  try {
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) return null;
    const json = await res.json();
    const { accessToken, refreshToken: newRefresh } = json.data.tokens;
    saveTokens(accessToken, newRefresh);
    return accessToken;
  } catch {
    return null;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { auth?: boolean; retry?: boolean } = {}
): Promise<T> {
  const { auth = false, retry = true, ...fetchOpts } = options;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(fetchOpts.headers as Record<string, string>),
  };

  if (auth) {
    const token = getAccessToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, { ...fetchOpts, headers });

  if (res.status === 401 && retry) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      headers["Authorization"] = `Bearer ${newToken}`;
      const retried = await fetch(`${API_BASE}${path}`, { ...fetchOpts, headers });
      if (!retried.ok) {
        const err = await retried.json().catch(() => ({ message: "Request failed" }));
        throw new Error(err.message ?? "Request failed");
      }
      return retried.json();
    }
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: `HTTP ${res.status}` }));
    throw new Error(err.message ?? `HTTP ${res.status}`);
  }

  return res.json();
}

// ─── Products ─────────────────────────────────────────────────────────────────

export interface ProductQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  category?: string;
  craftType?: string;
  clusterId?: string;
  minPrice?: number;
  maxPrice?: number;
  isFeatured?: boolean;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export function buildProductQuery(q: ProductQuery): string {
  const params = new URLSearchParams();
  if (q.page) params.set("page", String(q.page));
  if (q.pageSize) params.set("pageSize", String(q.pageSize));
  if (q.search) params.set("search", q.search);
  if (q.category) params.set("category", q.category);
  if (q.craftType) params.set("craftType", q.craftType);
  if (q.clusterId) params.set("clusterId", q.clusterId);
  if (q.minPrice) params.set("minPrice", String(q.minPrice));
  if (q.maxPrice) params.set("maxPrice", String(q.maxPrice));
  if (q.isFeatured) params.set("isFeatured", "true");
  if (q.sortBy) params.set("sortBy", q.sortBy);
  if (q.sortOrder) params.set("sortOrder", q.sortOrder);
  const str = params.toString();
  return str ? `?${str}` : "";
}

export const productsApi = {
  list: (q: ProductQuery = {}) =>
    apiFetch<ApiResponse<Product[]>>(`/products${buildProductQuery(q)}`),

  get: (slug: string) =>
    apiFetch<ApiResponse<Product>>(`/products/${slug}`),
};

// ─── Clusters ─────────────────────────────────────────────────────────────────

export const clustersApi = {
  list: () => apiFetch<ApiResponse<VillageCluster[]>>("/clusters"),
  get: (id: string) => apiFetch<ApiResponse<VillageCluster>>(`/clusters/${id}`),
};

// ─── Artisans ─────────────────────────────────────────────────────────────────

export const artisansApi = {
  listPublic: () => apiFetch<ApiResponse<PublicArtisan[]>>("/artisans/public"),
};

// ─── Orders ───────────────────────────────────────────────────────────────────

export interface CreateOrderPayload {
  items: { productId: string; quantity: number }[];
  shippingName: string;
  shippingPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingState: string;
  shippingPincode: string;
  notes?: string;
}

export const ordersApi = {
  create: (payload: CreateOrderPayload) =>
    apiFetch<ApiResponse<Order>>("/orders", {
      method: "POST",
      auth: true,
      body: JSON.stringify(payload),
    }),

  myOrders: () =>
    apiFetch<ApiResponse<Order[]>>("/orders/my", { auth: true }),

  get: (id: string) =>
    apiFetch<ApiResponse<Order>>(`/orders/${id}`, { auth: true }),

  getByNumber: (orderNumber: string) =>
    apiFetch<ApiResponse<Order>>(`/orders/track/${orderNumber}`),
};

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const authApi = {
  login: (identifier: string, password: string) =>
    apiFetch<ApiResponse<{ user: AuthUser; tokens: AuthTokens }>>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ identifier, password }),
    }),

  register: (name: string, email: string, password: string) =>
    apiFetch<ApiResponse<{ user: AuthUser; tokens: AuthTokens }>>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }),

  logout: (refreshToken: string) =>
    apiFetch("/auth/logout", {
      method: "POST",
      auth: true,
      body: JSON.stringify({ refreshToken }),
    }),

  me: () => apiFetch<ApiResponse<AuthUser>>("/auth/me", { auth: true }),
};
