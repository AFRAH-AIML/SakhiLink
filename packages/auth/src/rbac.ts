// ============================================================
// Role-Based Access Control (RBAC)
// ============================================================

import type { Role } from "@sakhilink/shared";

// Permission definitions
export const PERMISSIONS = {
  // Orders
  "order:read_own": ["CUSTOMER", "ARTISAN", "LEADER", "NGO_ADMIN", "SUPER_ADMIN"],
  "order:read_all": ["LEADER", "NGO_ADMIN", "SUPER_ADMIN"],
  "order:create": ["CUSTOMER", "NGO_ADMIN", "SUPER_ADMIN"],
  "order:allocate": ["LEADER", "NGO_ADMIN", "SUPER_ADMIN"],
  "order:update_status": ["LEADER", "NGO_ADMIN", "SUPER_ADMIN"],
  "order:cancel": ["CUSTOMER", "NGO_ADMIN", "SUPER_ADMIN"],

  // Products
  "product:read": ["CUSTOMER", "ARTISAN", "LEADER", "NGO_ADMIN", "SUPER_ADMIN"],
  "product:create": ["NGO_ADMIN", "SUPER_ADMIN"],
  "product:update": ["NGO_ADMIN", "SUPER_ADMIN"],
  "product:delete": ["SUPER_ADMIN"],

  // Artisans
  "artisan:read": ["LEADER", "NGO_ADMIN", "SUPER_ADMIN"],
  "artisan:update_own": ["ARTISAN"],
  "artisan:manage": ["NGO_ADMIN", "SUPER_ADMIN"],

  // Tasks
  "task:read_own": ["ARTISAN"],
  "task:read_cluster": ["LEADER", "NGO_ADMIN", "SUPER_ADMIN"],
  "task:assign": ["LEADER", "NGO_ADMIN", "SUPER_ADMIN"],
  "task:update": ["ARTISAN", "LEADER", "NGO_ADMIN", "SUPER_ADMIN"],

  // Wages & Payments
  "wage:read_own": ["ARTISAN"],
  "wage:read_all": ["LEADER", "NGO_ADMIN", "SUPER_ADMIN"],
  "wage:release": ["NGO_ADMIN", "SUPER_ADMIN"],
  "wage:audit": ["NGO_ADMIN", "SUPER_ADMIN"],

  // Dashboard & Analytics
  "dashboard:ngo": ["NGO_ADMIN", "SUPER_ADMIN"],
  "dashboard:leader": ["LEADER", "NGO_ADMIN", "SUPER_ADMIN"],
  "analytics:view": ["NGO_ADMIN", "SUPER_ADMIN"],

  // Users & Clusters
  "user:manage": ["NGO_ADMIN", "SUPER_ADMIN"],
  "cluster:manage": ["NGO_ADMIN", "SUPER_ADMIN"],

  // Audit logs
  "audit:read": ["NGO_ADMIN", "SUPER_ADMIN"],
} as const;

export type Permission = keyof typeof PERMISSIONS;

export function hasPermission(role: Role, permission: Permission): boolean {
  const allowed = PERMISSIONS[permission] as readonly string[];
  return allowed.includes(role);
}

export function requireRole(userRole: Role, ...allowedRoles: Role[]): boolean {
  return allowedRoles.includes(userRole);
}

// Role hierarchy (higher index = more access)
const ROLE_HIERARCHY: Role[] = ["CUSTOMER", "ARTISAN", "LEADER", "NGO_ADMIN", "SUPER_ADMIN"];

export function isRoleAtLeast(userRole: Role, minimumRole: Role): boolean {
  return ROLE_HIERARCHY.indexOf(userRole) >= ROLE_HIERARCHY.indexOf(minimumRole);
}
