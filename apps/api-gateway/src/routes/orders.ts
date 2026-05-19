import { Router } from "express";
import { prisma } from "@sakhilink/database";
import { authenticate, authorize, type AuthRequest } from "@sakhilink/auth";
import { generateOrderNumber, calculateWageBreakdown } from "@sakhilink/shared";
import { AppError } from "../middleware/errorHandler";
import { emitEvent, emitToRoom } from "../socket";
import { allocateOrder } from "../services/allocationEngine";

export const ordersRouter = Router();

// ---- POST /api/orders (Customer creates order) ----
ordersRouter.post("/", authenticate, authorize("CUSTOMER", "NGO_ADMIN", "SUPER_ADMIN"), async (req: AuthRequest, res, next) => {
  try {
    const {
      items,
      shippingName, shippingPhone, shippingAddress,
      shippingCity, shippingState, shippingPincode,
      notes,
    } = req.body;

    if (!items?.length) throw new AppError("Order must have at least one item", 400);

    // Fetch products & calculate total
    const productIds = items.map((i: { productId: string }) => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, isActive: true },
    });

    if (products.length !== productIds.length) {
      throw new AppError("One or more products are unavailable", 400);
    }

    let subtotal = 0;
    const orderItems = items.map((item: { productId: string; quantity: number }) => {
      const product = products.find((p) => p.id === item.productId)!;
      const total = product.price * item.quantity;
      subtotal += total;
      return {
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: product.price,
        totalPrice: total,
      };
    });

    const deliveryFee = 0;
    const platformFee = Math.round(subtotal * 0.0667);
    const totalAmount = subtotal + deliveryFee + platformFee;

    const orderNumber = generateOrderNumber();

    const order = await prisma.order.create({
      data: {
        orderNumber,
        customerId: req.user!.sub,
        subtotal,
        deliveryFee,
        platformFee,
        totalAmount,
        shippingName, shippingPhone, shippingAddress,
        shippingCity, shippingState, shippingPincode,
        notes,
        items: { create: orderItems },
      },
      include: { items: true },
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: req.user!.sub,
        action: "CREATE",
        entity: "Order",
        entityId: order.id,
        newData: { orderNumber, totalAmount },
      },
    });

    // ── Auto-allocate cluster + artisans immediately ──────────────────────
    // Run async so the order is confirmed even if allocation needs a retry
    const craftTypes = [...new Set(products.map((p) => p.craftType as string))];
    const productClusterIds = [...new Set(products.map((p) => p.clusterId))];

    allocateOrder({
      orderId: order.id,
      productCraftTypes: craftTypes,
      productClusterIds,          // strong signal: product's own cluster
    }).then((result) => {
      emitEvent("order:allocated", {
        orderId: order.id,
        orderNumber,
        clusterId: result.clusterId,
        clusterName: result.clusterName,
        score: result.totalScore,
      });
    }).catch((err) => {
      // Allocation failure is non-blocking — order is still placed
      console.error(`[Allocation] Failed for order ${orderNumber}:`, err.message);
      emitEvent("order:new", { orderId: order.id, orderNumber });
    });

    // Return the order immediately (allocation runs in background)
    const orderWithCluster = { ...order, allocationPending: true };
    res.status(201).json({ success: true, data: orderWithCluster });
  } catch (err) {
    next(err);
  }
});

// ---- POST /api/orders/reallocate-unassigned (Admin: fix existing unallocated orders) ----
ordersRouter.post("/reallocate-unassigned", authenticate, authorize("NGO_ADMIN", "SUPER_ADMIN"), async (req: AuthRequest, res, next) => {
  try {
    const unassigned = await prisma.order.findMany({
      where: { clusterId: null, status: { in: ["PENDING", "CONFIRMED"] } },
      include: { items: { include: { product: true } } },
      take: 50,
    });

    const results: any[] = [];
    for (const order of unassigned) {
      try {
        const craftTypes = [...new Set(order.items.map((i) => i.product.craftType as string))];
        const clusterIds  = [...new Set(order.items.map((i) => i.product.clusterId))];
        const result = await allocateOrder({ orderId: order.id, productCraftTypes: craftTypes, productClusterIds: clusterIds });
        results.push({ orderId: order.id, orderNumber: order.orderNumber, clusterId: result.clusterId, clusterName: result.clusterName, score: result.totalScore });
      } catch (e: any) {
        results.push({ orderId: order.id, orderNumber: order.orderNumber, error: e.message });
      }
    }

    res.json({ success: true, data: { processed: results.length, results } });
  } catch (err) {
    next(err);
  }
});

// ---- GET /api/orders (Admin: list all orders with pagination + filters) ----
ordersRouter.get("/", authenticate, authorize("NGO_ADMIN", "SUPER_ADMIN", "LEADER"), async (req: AuthRequest, res, next) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Math.min(Number(req.query.limit) || 20, 100);
    const skip = (page - 1) * limit;
    const { status, search } = req.query as Record<string, string>;

    const where: any = {};
    if (status && status !== "All") where.status = status;
    if (search) {
      where.OR = [
        { orderNumber: { contains: search, mode: "insensitive" } },
        { customer: { name: { contains: search, mode: "insensitive" } } },
      ];
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          customer: { select: { name: true, email: true, phone: true } },
          cluster: { select: { name: true } },
          items: { include: { product: { select: { name: true, craftType: true } } } },
        },
      }),
      prisma.order.count({ where }),
    ]);

    res.json({
      success: true,
      data: orders,
      meta: { total, page, pageSize: limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
});

// ---- GET /api/orders/track/:orderNumber (public order tracking) ----
ordersRouter.get("/track/:orderNumber", async (req, res, next) => {
  try {
    const order = await prisma.order.findUnique({
      where: { orderNumber: req.params.orderNumber },
      include: {
        items: { include: { product: { select: { name: true, craftType: true, slug: true } } } },
        cluster: { select: { name: true } },
        leader: { include: { user: { select: { name: true } } } },
        productionUpdates: { orderBy: { timestamp: "asc" } },
      },
    });
    if (!order) throw new AppError("Order not found. Please check your order number.", 404);

    // Return only non-sensitive fields for public tracking
    res.json({
      success: true,
      data: {
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        subtotal: order.subtotal,
        totalAmount: order.totalAmount,
        shippingCity: order.shippingCity,
        shippingState: order.shippingState,
        createdAt: order.createdAt,
        cluster: order.cluster,
        leader: order.leader,
        items: order.items,
        productionUpdates: order.productionUpdates,
      },
    });
  } catch (err) {
    next(err);
  }
});

// ---- GET /api/orders/my (Customer's orders) ----
ordersRouter.get("/my", authenticate, async (req: AuthRequest, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      where: { customerId: req.user!.sub },
      orderBy: { createdAt: "desc" },
      include: {
        items: { include: { product: { select: { name: true, craftType: true } } } },
        cluster: { select: { name: true } },
        productionUpdates: { orderBy: { timestamp: "desc" }, take: 1 },
      },
    });
    res.json({ success: true, data: orders });
  } catch (err) {
    next(err);
  }
});

// ---- GET /api/orders/:id ----
ordersRouter.get("/:id", authenticate, async (req: AuthRequest, res, next) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: {
        items: { include: { product: true } },
        cluster: true,
        leader: { include: { user: { select: { name: true } } } },
        tasks: { include: { artisan: { include: { user: { select: { name: true } } } } } },
        wageSplits: { include: { artisan: { include: { user: { select: { name: true } } } } } },
        productionUpdates: { orderBy: { timestamp: "asc" } },
        paymentLogs: true,
      },
    });

    if (!order) throw new AppError("Order not found", 404);

    // Only customer can view their own order, or leaders/admins
    if (
      req.user!.role === "CUSTOMER" &&
      order.customerId !== req.user!.sub
    ) {
      throw new AppError("Access denied", 403);
    }

    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
});

// ---- PATCH /api/orders/:id/status ----
ordersRouter.patch(
  "/:id/status",
  authenticate,
  authorize("LEADER", "NGO_ADMIN", "SUPER_ADMIN"),
  async (req: AuthRequest, res, next) => {
    try {
      const { status, notes } = req.body;

      const order = await prisma.order.update({
        where: { id: req.params.id },
        data: { status, leaderNotes: notes },
      });

      // Emit realtime update
      emitToRoom(`order:${order.id}`, "order:statusUpdate", {
        orderId: order.id,
        status: order.status,
      });

      // Create audit log
      await prisma.auditLog.create({
        data: {
          userId: req.user!.sub,
          action: "UPDATE",
          entity: "Order",
          entityId: order.id,
          newData: { status },
        },
      });

      res.json({ success: true, data: order });
    } catch (err) {
      next(err);
    }
  }
);

// ---- GET /api/orders/wage-breakdown/:id ----
ordersRouter.get("/wage-breakdown/:id", authenticate, async (req, res, next) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: {
        wageSplits: {
          include: { artisan: { include: { user: { select: { name: true } } } } },
        },
      },
    });
    if (!order) throw new AppError("Order not found", 404);

    const breakdown = calculateWageBreakdown(order.totalAmount);
    res.json({ success: true, data: { ...breakdown, wageSplits: order.wageSplits } });
  } catch (err) {
    next(err);
  }
});
