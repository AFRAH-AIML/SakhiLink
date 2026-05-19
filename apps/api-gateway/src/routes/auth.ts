import { Router } from "express";
import { body, validationResult } from "express-validator";
import { prisma } from "@sakhilink/database";
import {
  hashPassword,
  verifyPassword,
  generateTokenPair,
  verifyRefreshToken,
  authenticate,
} from "@sakhilink/auth";
import { authLimiter } from "../middleware/rateLimiter";
import { AppError } from "../middleware/errorHandler";
import type { AuthRequest } from "@sakhilink/auth";

export const authRouter = Router();

// ---- POST /api/auth/register ----
authRouter.post(
  "/register",
  authLimiter,
  [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("password").isLength({ min: 8 }).withMessage("Password must be at least 8 characters"),
    body("email").optional().isEmail().withMessage("Valid email required"),
    body("phone").optional().matches(/^\+91[6-9]\d{9}$/).withMessage("Valid Indian phone required"),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ success: false, errors: errors.array() });
        return;
      }

      const { name, email, phone, password, role = "CUSTOMER", preferredLanguage = "en" } = req.body;

      if (!email && !phone) {
        throw new AppError("Either email or phone is required", 400);
      }

      // Check for existing user
      const existing = await prisma.user.findFirst({
        where: { OR: [email ? { email } : {}, phone ? { phone } : {}].filter((c) => Object.keys(c).length > 0) },
      });
      if (existing) throw new AppError("User already exists with this email or phone", 409);

      const passwordHash = await hashPassword(password);
      const user = await prisma.user.create({
        data: { name, email, phone, passwordHash, role, preferredLanguage },
      });

      const tokens = generateTokenPair(user.id, user.role as "CUSTOMER", user.email ?? undefined, user.phone ?? undefined);

      await prisma.refreshToken.create({
        data: {
          token: tokens.refreshToken,
          userId: user.id,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      });

      res.status(201).json({
        success: true,
        data: {
          user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role },
          tokens,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

// ---- POST /api/auth/login ----
authRouter.post(
  "/login",
  authLimiter,
  [
    body("identifier").notEmpty().withMessage("Email or phone is required"),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  async (req, res, next) => {
    try {
      const { identifier, password } = req.body;

      const user = await prisma.user.findFirst({
        where: {
          OR: [{ email: identifier }, { phone: identifier }],
        },
      });

      if (!user?.passwordHash) throw new AppError("Invalid credentials", 401);
      const valid = await verifyPassword(password, user.passwordHash);
      if (!valid) throw new AppError("Invalid credentials", 401);
      if (!user.isActive) throw new AppError("Account is deactivated. Contact PANS Foundation.", 403);

      const tokens = generateTokenPair(
        user.id,
        user.role as "CUSTOMER",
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

      await prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      });

      await prisma.auditLog.create({
        data: { userId: user.id, action: "LOGIN", entity: "User", entityId: user.id },
      });

      res.json({
        success: true,
        data: {
          user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role },
          tokens,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

// ---- POST /api/auth/refresh ----
authRouter.post("/refresh", async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) throw new AppError("Refresh token required", 400);

    const payload = verifyRefreshToken(refreshToken);
    const stored = await prisma.refreshToken.findUnique({ where: { token: refreshToken } });
    if (!stored || stored.expiresAt < new Date()) throw new AppError("Invalid refresh token", 401);

    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user) throw new AppError("User not found", 401);

    // Rotate token
    await prisma.refreshToken.delete({ where: { token: refreshToken } });

    const tokens = generateTokenPair(
      user.id,
      user.role as "CUSTOMER",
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

    res.json({ success: true, data: { tokens } });
  } catch (err) {
    next(err);
  }
});

// ---- POST /api/auth/logout ----
authRouter.post("/logout", authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) {
      await prisma.refreshToken.deleteMany({ where: { token: refreshToken } });
    }
    if (req.user) {
      await prisma.auditLog.create({
        data: { userId: req.user.sub, action: "LOGOUT", entity: "User", entityId: req.user.sub },
      });
    }
    res.json({ success: true, message: "Logged out successfully" });
  } catch (err) {
    next(err);
  }
});

// ---- GET /api/auth/me ----
authRouter.get("/me", authenticate, async (req: AuthRequest, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.sub },
      select: {
        id: true, name: true, email: true, phone: true, role: true,
        avatarUrl: true, preferredLanguage: true, isVerified: true,
      },
    });
    if (!user) throw new AppError("User not found", 404);
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
});
