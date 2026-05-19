// ============================================================
// Notifications — Module 4 (SMS/Voice simulation)
// ============================================================

import { Router } from "express";
import { prisma } from "@sakhilink/database";
import { authenticate, type AuthRequest } from "@sakhilink/auth";
import { buildVoiceMessage } from "@sakhilink/shared";

export const notificationsRouter = Router();

// GET /api/notifications
notificationsRouter.get("/", authenticate, async (req: AuthRequest, res, next) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user!.sub },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    res.json({ success: true, data: notifications });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/notifications/:id/read
notificationsRouter.patch("/:id/read", authenticate, async (req: AuthRequest, res, next) => {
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

// POST /api/notifications/voice/simulate
// Simulates an IVR voice notification for artisans without smartphones
notificationsRouter.post("/voice/simulate", authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { artisanId, template, params } = req.body;

    const artisan = await prisma.artisan.findUnique({
      where: { id: artisanId },
      include: { user: { select: { name: true, phone: true, preferredLanguage: true } } },
    });

    if (!artisan) {
      res.status(404).json({ success: false, error: "Artisan not found" });
      return;
    }

    const language = artisan.user.preferredLanguage ?? "hi";
    const message = buildVoiceMessage(language, template, params);

    // In production: integrate with Twilio or local IVR provider
    // For now: simulate the call
    const simulation = {
      to: artisan.user.phone,
      language,
      message,
      status: "simulated",
      timestamp: new Date().toISOString(),
      note: "In production, this triggers an actual IVR call via Twilio",
    };

    // Create in-app notification as backup
    await prisma.notification.create({
      data: {
        userId: artisan.userId,
        title: "New Voice Notification",
        body: message,
        type: "payment",
        channel: "VOICE",
        metadata: simulation,
      },
    });

    res.json({ success: true, data: simulation });
  } catch (err) {
    next(err);
  }
});

// POST /api/notifications/sms/simulate
notificationsRouter.post("/sms/simulate", authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { phone, message, userId } = req.body;

    // Placeholder for Twilio SMS integration
    const simulation = {
      to: phone,
      message,
      status: "simulated",
      provider: "Twilio (placeholder)",
      timestamp: new Date().toISOString(),
    };

    if (userId) {
      await prisma.notification.create({
        data: {
          userId,
          title: "SMS Sent",
          body: message,
          type: "system",
          channel: "SMS",
          metadata: simulation,
          status: "SENT",
        },
      });
    }

    res.json({ success: true, data: simulation });
  } catch (err) {
    next(err);
  }
});
