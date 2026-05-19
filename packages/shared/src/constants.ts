// ============================================================
// SakhiLink Platform Constants
// ============================================================

export const PLATFORM_NAME = "SakhiLink";
export const NGO_NAME = "PANS Foundation";
export const NGO_FULL_NAME = "People's Awareness Network Society";

// Fee structure (percentages of order value)
export const PLATFORM_FEE_PERCENT = 6.67;   // ~₹100 on ₹1500 order
export const LEADER_FEE_PERCENT = 6.67;
export const MATERIALS_PERCENT = 20;
export const TRANSPORT_PERCENT = 6.67;

// Pagination defaults
export const DEFAULT_PAGE_SIZE = 12;
export const MAX_PAGE_SIZE = 100;

// Artisan workload
export const MAX_ARTISAN_WORKLOAD = 3;

// Quality score thresholds
export const QUALITY_SCORE_EXCELLENT = 4.5;
export const QUALITY_SCORE_GOOD = 3.5;
export const QUALITY_SCORE_MINIMUM = 2.5;

// Production stages in order
export const PRODUCTION_STAGES = [
  "ASSIGNED",
  "IN_PRODUCTION",
  "EMBROIDERY_COMPLETED",
  "STITCHING_COMPLETED",
  "FINISHING_COMPLETED",
  "QUALITY_VERIFIED",
  "PACKED",
  "SHIPPED",
] as const;

export const PRODUCTION_STAGE_LABELS: Record<string, string> = {
  ASSIGNED: "Order Assigned",
  IN_PRODUCTION: "In Production",
  EMBROIDERY_COMPLETED: "Embroidery Completed",
  STITCHING_COMPLETED: "Stitching Completed",
  FINISHING_COMPLETED: "Finishing Completed",
  QUALITY_VERIFIED: "Quality Verified",
  PACKED: "Packed & Ready",
  SHIPPED: "Shipped",
};

export const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  ALLOCATED: "Allocated to Cluster",
  IN_PRODUCTION: "In Production",
  QUALITY_CHECK: "Quality Check",
  PACKED: "Packed",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REFUNDED: "Refunded",
};

export const CRAFT_TYPE_LABELS: Record<string, string> = {
  EMBROIDERY: "Embroidery",
  WEAVING: "Weaving",
  POTTERY: "Pottery",
  JEWELRY: "Jewelry & Metalwork",
  BLOCK_PRINTING: "Block Printing",
  KNITTING: "Knitting",
  BASKETRY: "Basketry",
  LEATHERWORK: "Leatherwork",
  WOOD_CARVING: "Wood Carving",
  TEXTILE: "Textile",
  MIXED: "Mixed Crafts",
};

export const SUPPORTED_LANGUAGES = [
  { code: "en", name: "English", nativeName: "English" },
  { code: "hi", name: "Hindi", nativeName: "हिंदी" },
  { code: "ta", name: "Tamil", nativeName: "தமிழ்" },
  { code: "mr", name: "Marathi", nativeName: "मराठी" },
] as const;

// Warm earthy design tokens (also used in CSS custom props)
export const DESIGN_TOKENS = {
  colors: {
    beige: "#F5F0E8",
    beigeLight: "#FAF7F2",
    terracotta: "#C17A5B",
    terracottaLight: "#D4956E",
    terracottaDark: "#A05B3E",
    maroon: "#6B2D2D",
    maroonLight: "#8B4040",
    maroonDark: "#4A1A1A",
    cream: "#FFF8F0",
    gold: "#D4A853",
    goldLight: "#E8C478",
    goldDark: "#B8852D",
    charcoal: "#3D2B1F",
    warmGray: "#8B7355",
    leafGreen: "#4A6741",
    sky: "#5B7FA6",
  },
} as const;
