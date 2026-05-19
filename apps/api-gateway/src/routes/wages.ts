// ============================================================
// Transparent Wage System API — Module 5
// ============================================================

import { Router } from "express";
import { prisma } from "@sakhilink/database";
import { authenticate, authorize, type AuthRequest } from "@sakhilink/auth";
import { calculateWageBreakdown } from "@sakhilink/shared";
import { AppError } from "../middleware/errorHandler";
import { emitEvent, emitToRoom } from "../socket";

export const wagesRouter = Router();

// ---- GET /api/wages/order/:orderId ----
// Public breakdown for any authenticated user
wagesRouter.get("/order/:orderId", authenticate, async (req: AuthRequest, res, next) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.orderId },
      include: {
        wageSplits: {
          include: {
            artisan: {
              include: { user: { select: { name: true } } },
            },
          },
        },
        items: {
          include: { product: { select: { craftType: true, name: true } } },
        },
      },
    });
    if (!order) throw new AppError("Order not found", 404);

    const breakdown = calculateWageBreakdown(order.totalAmount);

    res.json({
      success: true,
      data: {
        orderId: order.id,
        orderNumber: order.orderNumber,
        ...breakdown,
        wageSplits: order.wageSplits.map((ws) => ({
          artisanId: ws.artisanId,
          artisanName: ws.artisan.user.name,
          craftType: ws.craftType,
          description: ws.description,
          amount: ws.finalAmount,
          status: ws.paymentStatus,
          paidAt: ws.paidAt,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
});

// ---- GET /api/wages/artisan/my ----
// Artisan sees their own earnings
wagesRouter.get("/artisan/my", authenticate, authorize("ARTISAN"), async (req: AuthRequest, res, next) => {
  try {
    const artisan = await prisma.artisan.findUnique({
      where: { userId: req.user!.sub },
    });
    if (!artisan) throw new AppError("Artisan profile not found", 404);

    const splits = await prisma.wageSplit.findMany({
      where: { artisanId: artisan.id },
      orderBy: { createdAt: "desc" },
      include: {
        order: { select: { orderNumber: true, createdAt: true, status: true } },
      },
    });

    const totalEarned = splits
      .filter((s) => s.paymentStatus === "COMPLETED")
      .reduce((sum, s) => sum + s.finalAmount, 0);

    const pendingAmount = splits
      .filter((s) => s.paymentStatus === "PENDING" || s.paymentStatus === "HELD")
      .reduce((sum, s) => sum + s.finalAmount, 0);

    res.json({
      success: true,
      data: {
        artisanId: artisan.id,
        totalEarned,
        pendingAmount,
        splits,
      },
    });
  } catch (err) {
    next(err);
  }
});

// ---- POST /api/wages/create ----
// Create wage splits for an allocated order
wagesRouter.post("/create", authenticate, authorize("NGO_ADMIN", "SUPER_ADMIN", "LEADER"), async (req: AuthRequest, res, next) => {
  try {
    const { orderId, splits } = req.body;
    // splits: [{ artisanId, craftType, description, baseAmount }]

    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new AppError("Order not found", 404);

    const wageSplits = await Promise.all(
      splits.map((s: { artisanId: string; craftType: string; description: string; baseAmount: number; bonus?: number }) =>
        prisma.wageSplit.create({
          data: {
            orderId,
            artisanId: s.artisanId,
            craftType: s.craftType as "EMBROIDERY",
            description: s.description,
            baseAmount: s.baseAmount,
            bonusAmount: s.bonus ?? 0,
            finalAmount: s.baseAmount + (s.bonus ?? 0),
          },
        })
      )
    );

    await prisma.auditLog.create({
      data: {
        userId: req.user!.sub,
        action: "WAGE_UPDATED",
        entity: "Order",
        entityId: orderId,
        newData: { splits: splits.map((s: { artisanId: string; baseAmount: number }) => ({ artisanId: s.artisanId, amount: s.baseAmount })) },
      },
    });

    res.status(201).json({ success: true, data: wageSplits });
  } catch (err) {
    next(err);
  }
});

// ---- POST /api/wages/release/:wageId ----
// Release payment to artisan
wagesRouter.post("/release/:wageId", authenticate, authorize("NGO_ADMIN", "SUPER_ADMIN"), async (req: AuthRequest, res, next) => {
  try {
    const { transactionRef, method } = req.body;

    const wageSplit = await prisma.wageSplit.update({
      where: { id: req.params.wageId },
      data: {
        paymentStatus: "COMPLETED",
        paidAt: new Date(),
        transactionRef,
      },
      include: {
        artisan: { include: { user: { select: { name: true, phone: true } } } },
        order: { select: { orderNumber: true } },
      },
    });

    // Create payment log
    await prisma.paymentLog.create({
      data: {
        orderId: wageSplit.orderId,
        artisanId: wageSplit.artisanId,
        amount: wageSplit.finalAmount,
        type: "artisan_payout",
        status: "COMPLETED",
        method,
        reference: transactionRef,
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user!.sub,
        action: "PAYMENT_RELEASED",
        entity: "WageSplit",
        entityId: wageSplit.id,
        newData: { amount: wageSplit.finalAmount, artisanId: wageSplit.artisanId },
      },
    });

    // Create notification for artisan
    await prisma.notification.create({
      data: {
        userId: wageSplit.artisan.userId,
        title: "Payment Released",
        body: `Order ${wageSplit.order.orderNumber} completed. ₹${wageSplit.finalAmount} has been released to your account.`,
        type: "payment",
        channel: "IN_APP",
      },
    });

    // Emit realtime event
    emitEvent(`payment:released:${wageSplit.artisan.userId}`, {
      orderId: wageSplit.orderId,
      amount: wageSplit.finalAmount,
    });

    res.json({ success: true, data: wageSplit });
  } catch (err) {
    next(err);
  }
});

// ---- GET /api/wages/audit/:orderId ----
// Full audit log for an order's payments
wagesRouter.get("/audit/:orderId", authenticate, authorize("NGO_ADMIN", "SUPER_ADMIN"), async (req, res, next) => {
  try {
    const [wageSplits, paymentLogs, auditLogs] = await Promise.all([
      prisma.wageSplit.findMany({
        where: { orderId: req.params.orderId },
        include: { artisan: { include: { user: { select: { name: true } } } } },
      }),
      prisma.paymentLog.findMany({ where: { orderId: req.params.orderId } }),
      prisma.auditLog.findMany({
        where: { entity: "Order", entityId: req.params.orderId },
        orderBy: { timestamp: "desc" },
      }),
    ]);

    res.json({ success: true, data: { wageSplits, paymentLogs, auditLogs } });
  } catch (err) {
    next(err);
  }
});
