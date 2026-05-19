// ============================================================
// Shared TypeScript Types for SakhiLink
// ============================================================

export type Role = "CUSTOMER" | "ARTISAN" | "LEADER" | "NGO_ADMIN" | "SUPER_ADMIN";

export type CraftType =
  | "EMBROIDERY"
  | "WEAVING"
  | "POTTERY"
  | "JEWELRY"
  | "BLOCK_PRINTING"
  | "KNITTING"
  | "BASKETRY"
  | "LEATHERWORK"
  | "WOOD_CARVING"
  | "TEXTILE"
  | "MIXED";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "ALLOCATED"
  | "IN_PRODUCTION"
  | "QUALITY_CHECK"
  | "PACKED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "REFUNDED";

export type PaymentStatus = "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED" | "REFUNDED" | "HELD";

export type TaskStatus = "UNASSIGNED" | "ASSIGNED" | "IN_PROGRESS" | "COMPLETED" | "REJECTED" | "CANCELLED";

export type ProductionStage =
  | "ASSIGNED"
  | "IN_PRODUCTION"
  | "EMBROIDERY_COMPLETED"
  | "STITCHING_COMPLETED"
  | "FINISHING_COMPLETED"
  | "QUALITY_VERIFIED"
  | "PACKED"
  | "SHIPPED";

// -------- API Response Wrappers --------

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

// -------- Auth --------

export interface JwtPayload {
  sub: string;       // userId
  role: Role;
  email?: string;
  phone?: string;
  iat?: number;
  exp?: number;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface LoginDto {
  identifier: string; // email or phone
  password: string;
}

export interface RegisterDto {
  name: string;
  email?: string;
  phone?: string;
  password: string;
  role?: Role;
  preferredLanguage?: string;
}

// -------- Products --------

export interface ProductFilters {
  category?: string;
  craftType?: CraftType;
  clusterId?: string;
  minPrice?: number;
  maxPrice?: number;
  isHandmade?: boolean;
  isWomenLed?: boolean;
  isFairTrade?: boolean;
  isFeatured?: boolean;
  tags?: string[];
  search?: string;
}

// -------- Orders --------

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface CreateOrderDto {
  items: CartItem[];
  shippingName: string;
  shippingPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingState: string;
  shippingPincode: string;
  notes?: string;
}

// -------- Wage Breakdown --------

export interface WageBreakdown {
  customerPaid: number;
  materials: number;
  transport: number;
  leaderFee: number;
  platformFee: number;
  totalArtisanEarnings: number;
  artisanSplits: ArtisanWageSplit[];
}

export interface ArtisanWageSplit {
  artisanId: string;
  artisanName: string;
  craftType: CraftType;
  description: string;
  amount: number;
}

// -------- Allocation --------

export interface AllocationCandidate {
  artisanId: string;
  artisanName: string;
  clusterId: string;
  score: number;
  reasons: string[];
  craftType: CraftType;
  currentWorkload: number;
  maxWorkload: number;
}

export interface AllocationResult {
  orderId: string;
  clusterId: string;
  clusterName: string;
  allocations: AllocationCandidate[];
  explanation: string;
  totalScore: number;
}

// -------- Village & Cluster --------

export interface ClusterSummary {
  id: string;
  name: string;
  district: string;
  state: string;
  primaryCraft: CraftType;
  totalArtisans: number;
  activeArtisans: number;
  trustScore: number;
  avgMonthlyOrders: number;
}

// -------- Voice / SMS Simulation --------

export interface VoiceNotificationPayload {
  recipientPhone: string;
  language: string;
  message: string;
  orderId?: string;
  amount?: number;
}
