// portfolio-backend/src/routes/subscribers.ts
import { Router } from "express";
import prisma from "../lib/prisma";
import { requireAuth } from "../middleware/auth";
import { sendMail, welcomeHtml } from "../lib/mailer";

const router = Router();

// POST /api/subscribers — public
router.post("/", async (req, res) => {
  const { email } = req.body as { email?: string };
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    res.status(400).json({ success: false, error: "Valid email required" });
    return;
  }
  try {
    const normalized = email.trim().toLowerCase();
    const subscriber = await prisma.subscriber.upsert({
      where: { email: normalized },
      update: { active: true },
      create: { email: normalized },
    });

    // Send welcome email — fire-and-forget, don't block the response
    sendMail(
      normalized,
      `Welcome to ${process.env.SITE_NAME ?? "Dev Portfolio"}!`,
      welcomeHtml(normalized),
    ).catch(console.error);

    res.json({ success: true, data: subscriber });
  } catch {
    res.status(500).json({ success: false, error: "Could not subscribe" });
  }
});

// DELETE /api/subscribers/unsubscribe?email=... — public
router.delete("/unsubscribe", async (req, res) => {
  const { email } = req.query as { email?: string };
  if (!email) {
    res.status(400).json({ success: false, error: "Email required" });
    return;
  }
  await prisma.subscriber.updateMany({
    where: { email: decodeURIComponent(email) },
    data: { active: false },
  });
  res.json({ success: true, message: "Unsubscribed" });
});

// GET /api/subscribers — admin only
router.get("/", requireAuth, async (_req, res) => {
  const subscribers = await prisma.subscriber.findMany({
    where: { active: true },
    orderBy: { createdAt: "desc" },
  });
  res.json({ success: true, data: subscribers, count: subscribers.length });
});

export default router;
