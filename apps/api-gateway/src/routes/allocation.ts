import { Router } from "express";
import { authenticate, authorize } from "@sakhilink/auth";
import { allocateOrder, manualAllocate } from "../services/allocationEngine";
import { AppError } from "../middleware/errorHandler";
import { prisma } from "@sakhilink/database";

export const allocationRouter = Router();

// ---- POST /api/allocation/auto ----
allocationRouter.post("/auto", authenticate, authorize("NGO_ADMIN", "SUPER_ADMIN"), async (req, res, next) => {
  try {
    const { orderId, craftTypes } = req.body;
    if (!orderId || !craftTypes) throw new AppError("orderId and craftTypes required", 400);

    const result = await allocateOrder({
      orderId,
      productCraftTypes: craftTypes,
    });

    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

// ---- POST /api/allocation/manual ----
allocationRouter.post("/manual", authenticate, authorize("LEADER", "NGO_ADMIN", "SUPER_ADMIN"), async (req: any, res, next) => {
  try {
    const { orderId, artisanIds } = req.body;
    if (!orderId || !artisanIds?.length) throw new AppError("orderId and artisanIds required", 400);

    await manualAllocate(orderId, artisanIds, req.user.sub);
    res.json({ success: true, message: "Order manually allocated" });
  } catch (err) {
    next(err);
  }
});

// ---- GET /api/allocation/suggest/:orderId ----
allocationRouter.get("/suggest/:orderId", authenticate, authorize("LEADER", "NGO_ADMIN", "SUPER_ADMIN"), async (req, res, next) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.orderId },
      include: { items: { include: { product: { select: { craftType: true } } } } },
    });
    if (!order) throw new AppError("Order not found", 404);

    const craftTypes = [...new Set(order.items.map((i) => i.product.craftType))];

    const candidates = await prisma.artisan.findMany({
      where: {
        isAvailable: true,
        primaryCraft: { in: craftTypes as "EMBROIDERY"[] },
      },
      include: {
        user: { select: { name: true } },
        cluster: { select: { name: true, district: true, state: true } },
      },
      take: 10,
    });

    res.json({
      success: true,
      data: {
        craftTypes,
        candidates: candidates.map((a) => ({
          artisanId: a.id,
          name: a.user.name,
          craft: a.primaryCraft,
          cluster: a.cluster.name,
          skillLevel: a.skillLevel,
          qualityRating: a.qualityRating,
          workload: `${a.currentWorkload}/${a.maxWorkload}`,
          available: a.currentWorkload < a.maxWorkload,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
});
