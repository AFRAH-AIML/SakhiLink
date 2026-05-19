// ============================================================
// SakhiLink Order Allocation Engine — v2
// Intelligent artisan + cluster matching with fairness scoring
// ============================================================

import { prisma } from "@sakhilink/database";
import type { AllocationCandidate, AllocationResult } from "@sakhilink/shared";

interface AllocationInput {
  orderId: string;
  productCraftTypes: string[];
  /** The product-assigned cluster IDs (from product.clusterId) */
  productClusterIds?: string[];
  preferredState?: string;
  preferredDistrict?: string;
  urgency?: "low" | "normal" | "high";
}

interface ScoredArtisan {
  artisanId: string;
  artisanName: string;
  clusterId: string;
  clusterName: string;
  score: number;
  reasons: string[];
  craftType: string;
  currentWorkload: number;
  maxWorkload: number;
}

/**
 * Weighted scoring factors:
 * - Skill level         (25%)
 * - Quality rating      (25%)
 * - Delivery rating     (15%)
 * - Available capacity  (20%)
 * - Completion rate     (10%)
 * - Location proximity   (5%)
 */
const WEIGHTS = {
  skill: 0.25, quality: 0.25, delivery: 0.15,
  capacity: 0.20, completion: 0.10, proximity: 0.05,
};

export async function allocateOrder(input: AllocationInput): Promise<AllocationResult> {
  const { orderId, productCraftTypes, productClusterIds = [], preferredState, preferredDistrict } = input;

  // 1. Fetch all artisans for the required craft types (filter capacity in JS to avoid Prisma column comparison limitation)
  const artisans = await prisma.artisan.findMany({
    where: {
      primaryCraft: { in: productCraftTypes as "EMBROIDERY"[] },
      ...(productClusterIds.length > 0 ? { clusterId: { in: productClusterIds } } : {}),
    },
    include: {
      user:    { select: { name: true } },
      cluster: { select: { name: true, district: true, state: true, trustScore: true } },
    },
  });

  // Filter: prefer artisans with capacity; fall back to any matching craft
  const withCapacity = artisans.filter((a) => a.currentWorkload < a.maxWorkload);
  const pool = withCapacity.length > 0 ? withCapacity : artisans;

  // Fallback: if still empty, fetch any available artisan regardless of cluster
  let candidates = pool;
  if (candidates.length === 0) {
    const fallbackArtisans = await prisma.artisan.findMany({
      where: { isAvailable: true },
      include: {
        user:    { select: { name: true } },
        cluster: { select: { name: true, district: true, state: true, trustScore: true } },
      },
    });
    candidates = fallbackArtisans.filter((a) => a.currentWorkload < a.maxWorkload);
    if (candidates.length === 0) candidates = fallbackArtisans; // absolute fallback
  }

  if (candidates.length === 0) {
    throw new Error("No artisans available. Please check cluster availability.");
  }

  // 2. Score each artisan
  const scored: ScoredArtisan[] = candidates.map((artisan) => {
    const reasons: string[] = [];
    let score = 0;

    // Skill (1–5 → 0–1)
    const skillScore = artisan.skillLevel / 5;
    score += skillScore * WEIGHTS.skill;
    if (artisan.skillLevel >= 4) reasons.push(`Skill ${artisan.skillLevel}/5`);

    // Quality rating
    const qualityScore = artisan.qualityRating / 5;
    score += qualityScore * WEIGHTS.quality;
    if (artisan.qualityRating >= 4.5) reasons.push(`Quality ${artisan.qualityRating.toFixed(1)}★`);

    // Delivery rating
    score += (artisan.deliveryRating / 5) * WEIGHTS.delivery;

    // Available capacity (inverse workload ratio)
    const capacityScore = 1 - artisan.currentWorkload / Math.max(artisan.maxWorkload, 1);
    score += capacityScore * WEIGHTS.capacity;
    if (artisan.currentWorkload === 0) reasons.push("Fully available");

    // Completion rate
    const completionScore = artisan.completionRate / 100;
    score += completionScore * WEIGHTS.completion;
    if (artisan.completionRate >= 95) reasons.push(`${artisan.completionRate.toFixed(0)}% on-time`);

    // Proximity bonus
    if (preferredState && artisan.cluster.state === preferredState) {
      score += WEIGHTS.proximity;
      reasons.push("Same state");
    }
    if (preferredDistrict && artisan.cluster.district === preferredDistrict) {
      score += WEIGHTS.proximity * 2;
    }

    // Fairness boost for newer artisans
    if (artisan.totalOrdersCompleted < 20) {
      score += 0.03;
      reasons.push("Fairness boost");
    }

    // Product-cluster match bonus: strongly prefer artisans from the product's own cluster
    if (productClusterIds.includes(artisan.clusterId)) {
      score += 0.25;
      reasons.push("Matched product cluster");
    }

    return {
      artisanId: artisan.id,
      artisanName: artisan.user.name,
      clusterId: artisan.clusterId,
      clusterName: artisan.cluster.name,
      score: Math.round(score * 100) / 100,
      reasons,
      craftType: artisan.primaryCraft,
      currentWorkload: artisan.currentWorkload,
      maxWorkload: artisan.maxWorkload,
    };
  });

  // 3. Sort descending by score
  scored.sort((a, b) => b.score - a.score);

  // 4. Pick best artisan per required craft type (multi-task splitting)
  const allocations: ScoredArtisan[] = [];
  const usedArtisanIds = new Set<string>();

  for (const craftType of productCraftTypes) {
    const match = scored.find((a) => a.craftType === craftType && !usedArtisanIds.has(a.artisanId));
    if (match) {
      allocations.push(match);
      usedArtisanIds.add(match.artisanId);
    } else {
      // Fallback: use top scored artisan for any craft
      const fallback = scored.find((a) => !usedArtisanIds.has(a.artisanId));
      if (fallback) {
        allocations.push({ ...fallback, craftType });
        usedArtisanIds.add(fallback.artisanId);
      }
    }
  }

  if (allocations.length === 0) throw new Error("Allocation failed — no suitable artisans.");

  // 5. Determine primary cluster (most-represented among allocations, with product-cluster priority)
  const clusterCounts: Record<string, number> = {};
  for (const a of allocations) {
    // Give extra weight to product-assigned clusters
    const bonus = productClusterIds.includes(a.clusterId) ? 5 : 0;
    clusterCounts[a.clusterId] = (clusterCounts[a.clusterId] ?? 0) + 1 + bonus;
  }
  const primaryClusterId = Object.entries(clusterCounts).sort((a, b) => b[1] - a[1])[0][0];
  const primaryCluster = await prisma.villageCluster.findUnique({ where: { id: primaryClusterId } });

  // 6. Build explanation
  const explanation = `Allocated to ${primaryCluster?.name ?? primaryClusterId}. ` +
    allocations.map((a) => `${a.craftType.replace(/_/g, " ")} → ${a.artisanName} (score: ${a.score})`).join("; ");

  const avgScore = allocations.reduce((s, a) => s + a.score, 0) / allocations.length;

  // 7. Persist allocation
  await prisma.order.update({
    where: { id: orderId },
    data: {
      clusterId: primaryClusterId,
      status: "ALLOCATED",
      allocationExplanation: explanation,
      allocationScore: Math.round(avgScore * 100) / 100,
    },
  });

  // 8. Create tasks + update artisan workloads
  for (const allocation of allocations) {
    await prisma.task.create({
      data: {
        orderId,
        artisanId: allocation.artisanId,
        craftType: allocation.craftType as "EMBROIDERY",
        description: `Handle ${allocation.craftType.replace(/_/g, " ").toLowerCase()} work for order`,
        estimatedHours: 8,
        status: "ASSIGNED",
      },
    });
    await prisma.artisan.update({
      where: { id: allocation.artisanId },
      data: { currentWorkload: { increment: 1 } },
    });
  }

  // 9. Notify the cluster leader
  const leader = await prisma.leader.findFirst({ where: { clusterId: primaryClusterId } });
  if (leader) {
    await prisma.notification.create({
      data: {
        userId: leader.userId,
        title: "New Order Assigned",
        body: `Order allocated to ${primaryCluster?.name}. ${allocations.length} task(s) created.`,
        type: "order_assigned",
        channel: "IN_APP",
        status: "DELIVERED",
      },
    });
  }

  // 10. Audit log
  await prisma.auditLog.create({
    data: {
      action: "ORDER_ALLOCATED",
      entity: "Order",
      entityId: orderId,
      newData: {
        clusterId: primaryClusterId,
        score: avgScore,
        allocations: allocations.map((a) => ({ artisanId: a.artisanId, score: a.score, reasons: a.reasons })),
      },
    },
  });

  return {
    orderId,
    clusterId: primaryClusterId,
    clusterName: primaryCluster?.name ?? "",
    allocations: allocations.map((a) => ({
      artisanId: a.artisanId,
      artisanName: a.artisanName,
      clusterId: a.clusterId,
      score: a.score,
      reasons: a.reasons,
      craftType: a.craftType as "EMBROIDERY",
      currentWorkload: a.currentWorkload,
      maxWorkload: a.maxWorkload,
    })),
    explanation,
    totalScore: avgScore,
  };
}

/**
 * Manual override by village leader
 */
export async function manualAllocate(orderId: string, artisanIds: string[], leaderId: string): Promise<void> {
  await prisma.task.deleteMany({ where: { orderId } });

  for (const artisanId of artisanIds) {
    const artisan = await prisma.artisan.findUnique({ where: { id: artisanId } });
    if (!artisan) continue;
    await prisma.task.create({
      data: {
        orderId, artisanId, leaderId,
        craftType: artisan.primaryCraft,
        description: "Manually assigned by village leader",
        estimatedHours: 8,
        status: "ASSIGNED",
      },
    });
  }

  await prisma.auditLog.create({
    data: {
      userId: leaderId,
      action: "ORDER_ALLOCATED",
      entity: "Order",
      entityId: orderId,
      newData: { manualAllocation: true, artisanIds },
    },
  });
}
