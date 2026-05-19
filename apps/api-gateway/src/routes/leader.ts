// ============================================================
// Village Leader App API — Module 3
// ============================================================

import { Router } from "express";
import { prisma } from "@sakhilink/database";
import { authenticate, authorize, type AuthRequest } from "@sakhilink/auth";
import { generateTokenPair } from "@sakhilink/auth";
import { AppError } from "../middleware/errorHandler";
import { emitEvent, emitToRoom } from "../socket";

export const leaderRouter = Router();

// ---- POST /api/leader/dev-login ----
// Quick auth for dev/testing (bypasses normal login flow for mobile app)
leaderRouter.post("/dev-login", async (req, res, next) => {
  try {
    const { phone } = req.body;
    const user = await prisma.user.findFirst({
      where: phone ? { phone, role: "LEADER" } : { role: "LEADER" },
    });

    if (!user) throw new AppError("No leader user found", 404);

    const tokens = generateTokenPair(
      user.id,
      user.role as "LEADER",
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
        user: { id: user.id, name: user.name, phone: user.phone, role: user.role },
        tokens,
      },
    });
  } catch (err) {
    next(err);
  }
});

// ---- GET /api/leader/overview ----
// Mobile-friendly overview endpoint (what the leader-app fetches)
leaderRouter.get("/overview", authenticate, authorize("LEADER", "NGO_ADMIN", "SUPER_ADMIN"), async (req: AuthRequest, res, next) => {
  try {
    const leader = await prisma.leader.findUnique({
      where: { userId: req.user!.sub },
      include: {
        user: { select: { id: true, name: true, phone: true } },
        cluster: {
          include: {
            artisans: {
              include: {
                user: { select: { name: true, phone: true } },
              },
            },
          },
        },
      },
    });

    if (!leader && req.user!.role !== "NGO_ADMIN" && req.user!.role !== "SUPER_ADMIN") {
      throw new AppError("Leader profile not found", 404);
    }

    const clusterId = leader?.clusterId;

    const orders = await prisma.order.findMany({
      where: {
        ...(clusterId ? { clusterId } : {}),
        status: { in: ["PENDING", "CONFIRMED", "ALLOCATED", "IN_PRODUCTION", "QUALITY_CHECK"] },
      },
      include: {
        items: { include: { product: { select: { name: true, craftType: true } } } },
        tasks: {
          include: {
            artisan: { include: { user: { select: { name: true } } } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const notifications = await prisma.notification.findMany({
      where: { userId: req.user!.sub },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    const inventory = clusterId
      ? await prisma.inventory.findMany({
          where: { clusterId },
          include: { product: { select: { name: true } } },
        })
      : [];

    res.json({
      success: true,
      data: {
        leader,
        cluster: leader?.cluster,
        orders,
        notifications,
        inventory,
      },
    });
  } catch (err) {
    next(err);
  }
});

// ---- GET /api/leader/notifications ----
leaderRouter.get("/notifications", authenticate, authorize("LEADER", "NGO_ADMIN", "SUPER_ADMIN"), async (req: AuthRequest, res, next) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user!.sub },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    const unreadCount = await prisma.notification.count({
      where: { userId: req.user!.sub, readAt: null },
    });

    res.json({ success: true, data: { notifications, unreadCount } });
  } catch (err) {
    next(err);
  }
});

// ---- PATCH /api/leader/notifications/:id/read ----
leaderRouter.patch("/notifications/:id/read", authenticate, async (req: AuthRequest, res, next) => {
  try {
    await prisma.notification.updateMany({
      where: { id: req.params.id, userId: req.user!.sub },
      data: { readAt: new Date(), status: "READ" },
    });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// ---- PATCH /api/leader/notifications/read-all ----
leaderRouter.patch("/notifications/read-all", authenticate, async (req: AuthRequest, res, next) => {
  try {
    await prisma.notification.updateMany({
      where: { userId: req.user!.sub, readAt: null },
      data: { readAt: new Date(), status: "READ" },
    });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// ---- PATCH /api/leader/orders/:orderId/mark-complete ----
leaderRouter.patch("/orders/:orderId/mark-complete", authenticate, authorize("LEADER", "NGO_ADMIN", "SUPER_ADMIN"), async (req: AuthRequest, res, next) => {
  try {
    const { orderId } = req.params;

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { tasks: true, items: { include: { product: true } } },
    });

    if (!order) throw new AppError("Order not found", 404);

    // Progress to next status stage
    const nextStatus = order.status === "QUALITY_CHECK" ? "PACKED" : "QUALITY_CHECK";

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: { status: nextStatus as "QUALITY_CHECK" },
    });

    // Complete all pending tasks
    await prisma.task.updateMany({
      where: { orderId, status: { in: ["ASSIGNED", "IN_PROGRESS"] } },
      data: { status: "COMPLETED", completedAt: new Date() },
    });

    // Create production update
    await prisma.productionUpdate.create({
      data: {
        orderId,
        stage: nextStatus === "QUALITY_CHECK" ? "QUALITY_VERIFIED" : "PACKED",
        notes: `Marked as ${nextStatus.replace("_", " ").toLowerCase()} by leader`,
        updatedBy: req.user!.sub,
      },
    });

    // Create notification
    await prisma.notification.create({
      data: {
        userId: req.user!.sub,
        title: "Order Updated",
        body: `Order ${order.orderNumber} moved to ${nextStatus.replace("_", " ")}`,
        type: "order_update",
        channel: "IN_APP",
        status: "DELIVERED",
      },
    });

    emitToRoom(`order:${orderId}`, "order:statusUpdate", { orderId, status: nextStatus });

    await prisma.auditLog.create({
      data: {
        userId: req.user!.sub,
        action: "UPDATE",
        entity: "Order",
        entityId: orderId,
        newData: { status: nextStatus, previousStatus: order.status },
      },
    });

    res.json({ success: true, data: updatedOrder });
  } catch (err) {
    next(err);
  }
});

// ---- POST /api/leader/orders/:orderId/upload-photo ----
leaderRouter.post("/orders/:orderId/upload-photo", authenticate, authorize("LEADER", "NGO_ADMIN", "SUPER_ADMIN"), async (req: AuthRequest, res, next) => {
  try {
    const { orderId } = req.params;
    const { notes } = req.body;

    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new AppError("Order not found", 404);

    // Create a production update (photo URL placeholder — real uploads require S3)
    const update = await prisma.productionUpdate.create({
      data: {
        orderId,
        stage: "IN_PRODUCTION",
        notes: notes || "Photo uploaded by leader",
        photoUrls: [`/uploads/orders/${orderId}/${Date.now()}.jpg`],
        updatedBy: req.user!.sub,
      },
    });

    await prisma.notification.create({
      data: {
        userId: req.user!.sub,
        title: "Photo Uploaded",
        body: `Progress photo added for order ${order.orderNumber}`,
        type: "order_update",
        channel: "IN_APP",
        status: "DELIVERED",
      },
    });

    emitToRoom(`order:${orderId}`, "production:update", { orderId, stage: "IN_PRODUCTION", photoAdded: true });

    res.json({ success: true, data: update });
  } catch (err) {
    next(err);
  }
});

// ---- GET /api/leader/dashboard ----
leaderRouter.get("/dashboard", authenticate, authorize("LEADER", "NGO_ADMIN", "SUPER_ADMIN"), async (req: AuthRequest, res, next) => {
  try {
    const leader = await prisma.leader.findUnique({
      where: { userId: req.user!.sub },
      include: { cluster: true },
    });

    if (!leader && req.user!.role !== "NGO_ADMIN" && req.user!.role !== "SUPER_ADMIN") {
      throw new AppError("Leader profile not found", 404);
    }

    const clusterId = leader?.clusterId;

    const [activeOrders, pendingTasks, artisans, inventory] = await Promise.all([
      prisma.order.findMany({
        where: {
          ...(clusterId ? { clusterId } : {}),
          status: { in: ["ALLOCATED", "IN_PRODUCTION", "QUALITY_CHECK"] },
        },
        include: {
          items: { include: { product: { select: { name: true, craftType: true } } } },
          tasks: {
            include: {
              artisan: { include: { user: { select: { name: true, phone: true } } } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.task.findMany({
        where: {
          status: { in: ["UNASSIGNED", "ASSIGNED"] },
          ...(clusterId
            ? {
                artisan: { clusterId },
              }
            : {}),
        },
        include: {
          artisan: { include: { user: { select: { name: true } } } },
          order: { select: { orderNumber: true } },
        },
      }),
      clusterId
        ? prisma.artisan.findMany({
            where: { clusterId },
            include: { user: { select: { name: true, phone: true } } },
          })
        : Promise.resolve([]),
      clusterId
        ? prisma.inventory.findMany({
            where: { clusterId },
            include: { product: { select: { name: true } } },
          })
        : Promise.resolve([]),
    ]);

    const clusterStats = clusterId
      ? {
          totalArtisans: artisans.length,
          availableArtisans: artisans.filter((a) => a.isAvailable).length,
          busyArtisans: artisans.filter((a) => a.currentWorkload > 0).length,
        }
      : null;

    res.json({
      success: true,
      data: {
        leader: leader ? { ...leader, clusterName: leader.cluster.name } : null,
        activeOrders,
        pendingTasks,
        clusterStats,
        inventory,
      },
    });
  } catch (err) {
    next(err);
  }
});

// ---- PATCH /api/leader/tasks/:taskId ----
leaderRouter.patch("/tasks/:taskId", authenticate, authorize("LEADER", "NGO_ADMIN"), async (req: AuthRequest, res, next) => {
  try {
    const { status, artisanId, notes } = req.body;

    const task = await prisma.task.update({
      where: { id: req.params.taskId },
      data: {
        ...(status && { status }),
        ...(artisanId && { artisanId }),
        ...(notes && { notes }),
        leaderId: req.user!.sub,
      },
      include: {
        artisan: { include: { user: { select: { name: true, phone: true } } } },
        order: { select: { orderNumber: true } },
      },
    });

    emitToRoom(`cluster:${task.artisan.clusterId}`, "task:updated", { taskId: task.id, status });

    res.json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
});

// ---- POST /api/leader/production-update ----
leaderRouter.post("/production-update", authenticate, authorize("LEADER", "NGO_ADMIN", "SUPER_ADMIN"), async (req: AuthRequest, res, next) => {
  try {
    const { orderId, stage, notes, photoUrls } = req.body;

    const update = await prisma.productionUpdate.create({
      data: {
        orderId,
        stage,
        notes,
        photoUrls: photoUrls ?? [],
        updatedBy: req.user!.sub,
      },
    });

    const stageToStatus: Record<string, string> = {
      ASSIGNED: "ALLOCATED",
      IN_PRODUCTION: "IN_PRODUCTION",
      QUALITY_VERIFIED: "QUALITY_CHECK",
      PACKED: "PACKED",
      SHIPPED: "SHIPPED",
    };

    if (stageToStatus[stage]) {
      await prisma.order.update({
        where: { id: orderId },
        data: { status: stageToStatus[stage] as "ALLOCATED" },
      });
    }

    emitToRoom(`order:${orderId}`, "production:update", { orderId, stage, timestamp: update.timestamp });

    res.json({ success: true, data: update });
  } catch (err) {
    next(err);
  }
});

// ---- GET /api/leader/cluster/workload ----
leaderRouter.get("/cluster/workload", authenticate, authorize("LEADER", "NGO_ADMIN", "SUPER_ADMIN"), async (req: AuthRequest, res, next) => {
  try {
    const leader = await prisma.leader.findUnique({
      where: { userId: req.user!.sub },
    });

    if (!leader) throw new AppError("Leader not found", 404);

    const artisans = await prisma.artisan.findMany({
      where: { clusterId: leader.clusterId },
      include: {
        user: { select: { name: true } },
        tasks: {
          where: { status: { in: ["ASSIGNED", "IN_PROGRESS"] } },
          include: { order: { select: { orderNumber: true } } },
        },
      },
    });

    const workload = artisans.map((a) => ({
      artisanId: a.id,
      name: a.user.name,
      craft: a.primaryCraft,
      currentTasks: a.currentWorkload,
      maxTasks: a.maxWorkload,
      utilization: Math.round((a.currentWorkload / a.maxWorkload) * 100),
      activeTasks: a.tasks,
    }));

    res.json({ success: true, data: workload });
  } catch (err) {
    next(err);
  }
});

// ---- GET /api/leader/inventory ----
leaderRouter.get("/inventory", authenticate, authorize("LEADER", "NGO_ADMIN", "SUPER_ADMIN"), async (req: AuthRequest, res, next) => {
  try {
    const leader = await prisma.leader.findUnique({
      where: { userId: req.user!.sub },
    });

    if (!leader) throw new AppError("Leader not found", 404);

    const inventory = await prisma.inventory.findMany({
      where: { clusterId: leader.clusterId },
      include: { product: { select: { name: true, craftType: true } } },
    });

    res.json({ success: true, data: inventory });
  } catch (err) {
    next(err);
  }
});
