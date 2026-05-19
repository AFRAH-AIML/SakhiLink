// ============================================================
// NGO Admin Dashboard API — Module 7
// ============================================================

import { Router } from "express";
import { prisma } from "@sakhilink/database";
import { authenticate, authorize, generateTokenPair } from "@sakhilink/auth";
import { AppError } from "../middleware/errorHandler";

export const adminRouter = Router();

// ---- POST /api/admin/dev-login ----
// Dev-only quick auth for NGO_ADMIN/SUPER_ADMIN users (no password required)
adminRouter.post("/dev-login", async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await prisma.user.findFirst({
      where: email
        ? { email, role: { in: ["NGO_ADMIN", "SUPER_ADMIN"] } }
        : { role: { in: ["NGO_ADMIN", "SUPER_ADMIN"] } },
    });

    if (!user) throw new AppError("No admin user found. Run the database seed first.", 404);

    const tokens = generateTokenPair(
      user.id,
      user.role as "NGO_ADMIN",
      user.email ?? undefined,
      user.phone ?? undefined
    );

    await prisma.refreshToken.create({
      data: {
        token: tokens.refreshToken,
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    res.json({
      success: true,
      data: {
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
        tokens,
      },
    });
  } catch (err) {
    next(err);
  }
});

// ---- GET /api/admin/overview ----
adminRouter.get("/overview", authenticate, authorize("NGO_ADMIN", "SUPER_ADMIN"), async (req, res, next) => {
  try {
    const [
      totalOrders,
      totalArtisans,
      activeArtisans,
      totalClusters,
      pendingPayments,
      recentOrders,
      ordersByStatus,
    ] = await Promise.all([
      prisma.order.count(),
      prisma.artisan.count(),
      prisma.artisan.count({ where: { isAvailable: true } }),
      prisma.villageCluster.count({ where: { isActive: true } }),
      prisma.wageSplit.aggregate({
        where: { paymentStatus: "PENDING" },
        _sum: { finalAmount: true },
        _count: true,
      }),
      prisma.order.findMany({
        take: 10,
        orderBy: { createdAt: "desc" },
        include: {
          customer: { select: { name: true } },
          cluster: { select: { name: true } },
          items: { select: { totalPrice: true } },
        },
      }),
      prisma.order.groupBy({
        by: ["status"],
        _count: { status: true },
      }),
    ]);

    const totalRevenue = await prisma.order.aggregate({
      where: { paymentStatus: "COMPLETED" },
      _sum: { totalAmount: true },
    });

    const totalArtisanEarnings = await prisma.wageSplit.aggregate({
      where: { paymentStatus: "COMPLETED" },
      _sum: { finalAmount: true },
    });

    res.json({
      success: true,
      data: {
        stats: {
          totalOrders,
          totalArtisans,
          activeArtisans,
          totalClusters,
          totalRevenue: totalRevenue._sum.totalAmount ?? 0,
          totalArtisanEarnings: totalArtisanEarnings._sum.finalAmount ?? 0,
          pendingPaymentsAmount: pendingPayments._sum.finalAmount ?? 0,
          pendingPaymentsCount: pendingPayments._count,
        },
        ordersByStatus,
        recentOrders,
      },
    });
  } catch (err) {
    next(err);
  }
});

// ---- GET /api/admin/clusters ----
adminRouter.get("/clusters", authenticate, authorize("NGO_ADMIN", "SUPER_ADMIN"), async (req, res, next) => {
  try {
    const clusters = await prisma.villageCluster.findMany({
      include: {
        _count: { select: { artisans: true, orders: true, products: true } },
        leaders: { include: { user: { select: { name: true } } } },
      },
    });

    const clusterStats = await Promise.all(
      clusters.map(async (cluster) => {
        const earnings = await prisma.wageSplit.aggregate({
          where: {
            artisan: { clusterId: cluster.id },
            paymentStatus: "COMPLETED",
          },
          _sum: { finalAmount: true },
        });

        return {
          ...cluster,
          totalEarnings: earnings._sum.finalAmount ?? 0,
        };
      })
    );

    res.json({ success: true, data: clusterStats });
  } catch (err) {
    next(err);
  }
});

// ---- GET /api/admin/wage-report ----
adminRouter.get("/wage-report", authenticate, authorize("NGO_ADMIN", "SUPER_ADMIN"), async (req, res, next) => {
  try {
    const { startDate, endDate, clusterId } = req.query;

    const where: Record<string, unknown> = {};
    if (startDate && endDate) {
      where.createdAt = {
        gte: new Date(startDate as string),
        lte: new Date(endDate as string),
      };
    }
    if (clusterId) {
      where.artisan = { clusterId };
    }

    const wageSplits = await prisma.wageSplit.findMany({
      where,
      include: {
        artisan: {
          include: {
            user: { select: { name: true } },
            cluster: { select: { name: true, district: true } },
          },
        },
        order: { select: { orderNumber: true, createdAt: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    const summary = {
      total: wageSplits.reduce((s, w) => s + w.finalAmount, 0),
      paid: wageSplits.filter((w) => w.paymentStatus === "COMPLETED").reduce((s, w) => s + w.finalAmount, 0),
      pending: wageSplits.filter((w) => w.paymentStatus === "PENDING").reduce((s, w) => s + w.finalAmount, 0),
      count: wageSplits.length,
    };

    res.json({ success: true, data: { summary, splits: wageSplits } });
  } catch (err) {
    next(err);
  }
});

// ---- GET /api/admin/artisan-participation ----
adminRouter.get("/artisan-participation", authenticate, authorize("NGO_ADMIN", "SUPER_ADMIN"), async (req, res, next) => {
  try {
    const artisans = await prisma.artisan.findMany({
      include: {
        user: { select: { name: true } },
        cluster: { select: { name: true, district: true } },
        tasks: { where: { status: "COMPLETED" }, select: { id: true } },
        wageSplits: {
          where: { paymentStatus: "COMPLETED" },
          select: { finalAmount: true },
        },
      },
    });

    const report = artisans.map((a) => ({
      artisanId: a.id,
      name: a.user.name,
      cluster: a.cluster.name,
      district: a.cluster.district,
      craft: a.primaryCraft,
      tasksCompleted: a.tasks.length,
      totalEarned: a.wageSplits.reduce((s, w) => s + w.finalAmount, 0),
      qualityRating: a.qualityRating,
      hasSmartphone: a.hasSmartphone,
    }));

    res.json({ success: true, data: report });
  } catch (err) {
    next(err);
  }
});

// ---- GET /api/admin/audit-logs ----
adminRouter.get("/audit-logs", authenticate, authorize("NGO_ADMIN", "SUPER_ADMIN"), async (req, res, next) => {
  try {
    const { page = "1", pageSize = "50" } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(pageSize as string);

    const logs = await prisma.auditLog.findMany({
      skip,
      take: parseInt(pageSize as string),
      orderBy: { timestamp: "desc" },
      include: {
        user: { select: { name: true, role: true } },
      },
    });

    res.json({ success: true, data: logs });
  } catch (err) {
    next(err);
  }
});
