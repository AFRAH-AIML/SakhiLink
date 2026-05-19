// ============================================================
// SakhiLink Shared Utilities
// ============================================================

/**
 * Format Indian Rupee currency
 */
export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
  }).format(amount);
}

/**
 * Calculate wage breakdown for an order
 */
export function calculateWageBreakdown(totalAmount: number) {
  const materials = Math.round(totalAmount * 0.2);
  const transport = Math.round(totalAmount * 0.0667);
  const leaderFee = Math.round(totalAmount * 0.0667);
  const platformFee = Math.round(totalAmount * 0.0667);
  const artisanEarnings = totalAmount - materials - transport - leaderFee - platformFee;

  return {
    customerPaid: totalAmount,
    materials,
    transport,
    leaderFee,
    platformFee,
    totalArtisanEarnings: artisanEarnings,
    artisanPercent: Math.round((artisanEarnings / totalAmount) * 100),
  };
}

/**
 * Generate a human-readable order number
 */
export function generateOrderNumber(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `SL-${timestamp}-${random}`;
}

/**
 * Sanitize and slugify a string
 */
export function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

/**
 * Format relative time (e.g., "2 days ago")
 */
export function timeAgo(date: Date | string): string {
  const now = new Date();
  const past = new Date(date);
  const diffMs = now.getTime() - past.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return past.toLocaleDateString("en-IN");
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + "...";
}

/**
 * Calculate trust score from multiple ratings
 */
export function calculateTrustScore(
  qualityRating: number,
  deliveryRating: number,
  completionRate: number
): number {
  const weightedScore =
    qualityRating * 0.4 + deliveryRating * 0.3 + (completionRate / 100) * 5 * 0.3;
  return Math.round(weightedScore * 10) / 10;
}

/**
 * Simulated voice notification message (for IVR placeholder)
 */
export function buildVoiceMessage(
  language: string,
  template: "payment_released" | "order_assigned" | "task_completed",
  params: Record<string, string | number>
): string {
  const templates: Record<string, Record<string, string>> = {
    en: {
      payment_released: `Order ${params.orderId} completed. Payment of Rupees ${params.amount} has been released to your account.`,
      order_assigned: `New order ${params.orderId} has been assigned to you. Please check with your village leader for details.`,
      task_completed: `Your task for order ${params.orderId} has been verified and marked complete.`,
    },
    hi: {
      payment_released: `ऑर्डर ${params.orderId} पूरा हुआ। ₹${params.amount} का भुगतान आपके खाते में जारी किया गया है।`,
      order_assigned: `नया ऑर्डर ${params.orderId} आपको सौंपा गया है। विवरण के लिए अपनी ग्राम नेता से संपर्क करें।`,
      task_completed: `ऑर्डर ${params.orderId} के लिए आपका काम सत्यापित हो गया है।`,
    },
  };

  const lang = templates[language] ?? templates.en;
  return lang[template] ?? "";
}

/**
 * Check if running in offline mode
 */
export function isOffline(): boolean {
  if (typeof navigator === "undefined") return false;
  return !navigator.onLine;
}

/**
 * Deep clone an object safely
 */
export function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * Paginate an array (for in-memory use)
 */
export function paginate<T>(items: T[], page: number, pageSize: number) {
  const start = (page - 1) * pageSize;
  return {
    data: items.slice(start, start + pageSize),
    total: items.length,
    page,
    pageSize,
    totalPages: Math.ceil(items.length / pageSize),
  };
}
