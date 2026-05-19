import { Router } from "express";
import { prisma } from "@sakhilink/database";
import { authenticate, authorize, type AuthRequest } from "@sakhilink/auth";
import { AppError } from "../middleware/errorHandler";

export const artisansRouter = Router();

// GET /api/artisans/public — no auth required, customer-facing profiles
artisansRouter.get("/public", async (req, res, next) => {
  try {
    const { clusterId, craft } = req.query;
    const where: Record<string, unknown> = {};
    if (clusterId) where.clusterId = clusterId as string;
    if (craft) where.primaryCraft = craft as string;

    const artisans = await prisma.artisan.findMany({
      where,
      include: {
        user: { select: { name: true, avatarUrl: true } },
        cluster: { select: { name: true, district: true } },
      },
      orderBy: { completedOrders: "desc" },
    });
    res.json({ success: true, data: artisans });
  } catch (err) {
    next(err);
  }
});

// GET /api/artisans
artisansRouter.get("/", authenticate, authorize("LEADER", "NGO_ADMIN", "SUPER_ADMIN"), async (req, res, next) => {
  try {
    const { clusterId, craft, available } = req.query;
    const where: Record<string, unknown> = {};

    if (clusterId) where.clusterId = clusterId as string;
    if (craft) where.primaryCraft = craft as string;
    if (available === "true") where.isAvailable = true;

    const artisans = await prisma.artisan.findMany({
      where,
      include: {
        user: { select: { name: true, phone: true, preferredLanguage: true } },
        cluster: { select: { name: true, district: true } },
        tasks: { where: { status: { in: ["ASSIGNED", "IN_PROGRESS"] } }, select: { id: true } },
      },
    });

    res.json({ success: true, data: artisans });
  } catch (err) {
    next(err);
  }
});

// GET /api/artisans/me
artisansRouter.get("/me", authenticate, authorize("ARTISAN"), async (req: AuthRequest, res, next) => {
  try {
    const artisan = await prisma.artisan.findUnique({
      where: { userId: req.user!.sub },
      include: {
        cluster: true,
        tasks: {
          where: { status: { in: ["ASSIGNED", "IN_PROGRESS"] } },
          include: { order: { select: { orderNumber: true, status: true } } },
        },
        wageSplits: {
          where: { paymentStatus: "PENDING" },
          include: { order: { select: { orderNumber: true } } },
        },
      },
    });

    if (!artisan) throw new AppError("Artisan profile not found", 404);
    res.json({ success: true, data: artisan });
  } catch (err) {
    next(err);
  }
});

// GET /api/artisans/:id/tasks
artisansRouter.get("/:id/tasks", authenticate, async (req: AuthRequest, res, next) => {
  try {
    const tasks = await prisma.task.findMany({
      where: { artisanId: req.params.id },
      include: {
        order: { select: { orderNumber: true, status: true, shippingCity: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json({ success: true, data: tasks });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/artisans/tasks/:taskId/complete
artisansRouter.patch("/tasks/:taskId/complete", authenticate, authorize("ARTISAN", "LEADER"), async (req: AuthRequest, res, next) => {
  try {
    const { completionNotes, photoUrls, actualHours } = req.body;
    const task = await prisma.task.update({
      where: { id: req.params.taskId },
      data: {
        status: "COMPLETED",
        completedAt: new Date(),
        completionNotes,
        photoUrls: photoUrls ?? [],
        actualHours,
      },
    });

    // Decrement artisan workload
    await prisma.artisan.update({
      where: { id: task.artisanId },
      data: { currentWorkload: { decrement: 1 } },
    });

    res.json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
});
