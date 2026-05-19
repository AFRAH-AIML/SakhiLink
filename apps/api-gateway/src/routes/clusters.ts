import { Router } from "express";
import { prisma } from "@sakhilink/database";
import { AppError } from "../middleware/errorHandler";

export const clustersRouter = Router();

// GET /api/clusters
clustersRouter.get("/", async (req, res, next) => {
  try {
    const clusters = await prisma.villageCluster.findMany({
      where: { isActive: true },
      include: {
        _count: { select: { artisans: true, orders: true, products: true } },
      },
    });
    res.json({ success: true, data: clusters });
  } catch (err) {
    next(err);
  }
});

// GET /api/clusters/:id
clustersRouter.get("/:id", async (req, res, next) => {
  try {
    const cluster = await prisma.villageCluster.findUnique({
      where: { id: req.params.id },
      include: {
        artisans: {
          include: { user: { select: { name: true, avatarUrl: true } } },
          where: { yearsExperience: { gt: 0 } },
          take: 8,
        },
        products: { where: { isActive: true }, take: 6 },
        leaders: { include: { user: { select: { name: true } } } },
        _count: { select: { artisans: true, orders: true } },
      },
    });

    if (!cluster) throw new AppError("Cluster not found", 404);
    res.json({ success: true, data: cluster });
  } catch (err) {
    next(err);
  }
});
