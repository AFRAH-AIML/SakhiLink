import { Router } from "express";
import { prisma } from "@sakhilink/database";
import { authenticate, authorize } from "@sakhilink/auth";
import { DEFAULT_PAGE_SIZE } from "@sakhilink/shared";
import { AppError } from "../middleware/errorHandler";

export const productsRouter = Router();

// ---- GET /api/products ----
productsRouter.get("/", async (req, res, next) => {
  try {
    const {
      page = "1",
      pageSize = String(DEFAULT_PAGE_SIZE),
      category,
      craftType,
      clusterId,
      minPrice,
      maxPrice,
      search,
      isFeatured,
      sortBy = "createdAt",
      sortOrder = "desc",
    } = req.query as Record<string, string>;

    const skip = (parseInt(page) - 1) * parseInt(pageSize);
    const take = parseInt(pageSize);

    const where: Record<string, unknown> = { isActive: true };

    if (category) where.category = category;
    if (craftType) where.craftType = craftType;
    if (clusterId) where.clusterId = clusterId;
    if (isFeatured === "true") where.isFeatured = true;

    if (minPrice || maxPrice) {
      where.price = {
        ...(minPrice ? { gte: parseFloat(minPrice) } : {}),
        ...(maxPrice ? { lte: parseFloat(maxPrice) } : {}),
      };
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        { tags: { has: search } },
      ];
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take,
        orderBy: { [sortBy]: sortOrder },
        include: {
          cluster: { select: { name: true, district: true, state: true } },
          images: { where: { isPrimary: true }, take: 1 },
        },
      }),
      prisma.product.count({ where }),
    ]);

    res.json({
      success: true,
      data: products,
      meta: {
        total,
        page: parseInt(page),
        pageSize: parseInt(pageSize),
        totalPages: Math.ceil(total / parseInt(pageSize)),
      },
    });
  } catch (err) {
    next(err);
  }
});

// ---- GET /api/products/:slug ----
productsRouter.get("/:slug", async (req, res, next) => {
  try {
    const product = await prisma.product.findUnique({
      where: { slug: req.params.slug },
      include: {
        cluster: true,
        images: true,
        inventory: true,
      },
    });

    if (!product) throw new AppError("Product not found", 404);
    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
});

// ---- POST /api/products ----
productsRouter.post("/", authenticate, authorize("NGO_ADMIN", "SUPER_ADMIN"), async (req, res, next) => {
  try {
    const product = await prisma.product.create({
      data: req.body,
    });
    res.status(201).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
});

// ---- PATCH /api/products/:id ----
productsRouter.patch("/:id", authenticate, authorize("NGO_ADMIN", "SUPER_ADMIN"), async (req, res, next) => {
  try {
    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: req.body,
    });
    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
});
