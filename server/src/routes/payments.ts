// portfolio-backend/src/routes/payments.ts

import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import {
  createOrder,
  handleWebhook,
  getOrders,
  getOrder,
} from "../controllers/payments.controller";

const router = Router();

// ── Public ────────────────────────────────────────────────────────
// Called by BuyModal before opening Razorpay Checkout
router.post("/create-order", createOrder);

// Webhook — Razorpay POSTs here after payment events
// Raw body middleware is applied in app.ts, NOT here
router.post("/webhook", handleWebhook);

// ── Admin ─────────────────────────────────────────────────────────
router.get("/orders", requireAuth, getOrders);
router.get("/orders/:id", requireAuth, getOrder);

export default router;
