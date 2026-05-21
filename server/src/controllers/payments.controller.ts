// portfolio-backend/src/controllers/payments.controller.ts
//
// Endpoints:
//   POST /api/payments/create-order  — creates Razorpay order, saves pending Order in DB
//   POST /api/payments/webhook       — handles payment.captured / payment.failed / refund.processed
//   GET  /api/payments/orders        — admin: list all orders
//   GET  /api/payments/orders/:id    — admin: single order detail

import { Request, Response } from "express";
import prisma from "../lib/prisma";
import { createRazorpayOrder, verifyWebhookSignature } from "../lib/razorpay";
import { sendMail, receiptHtml, githubDeliveryHtml } from "../lib/mailer";
import { sendGithubInvite } from "../lib/github";

// ─────────────────────────────────────────────────────────────────
// POST /api/payments/create-order   (public)
//
// Body: { productSlug, buyerName, buyerEmail, buyerGithub }
//
// Flow:
//   1. Validate body
//   2. Look up product → get price
//   3. Create Razorpay order (amount in paise)
//   4. Persist Order row in DB with status "pending"
//   5. Return { orderId, amount, currency, keyId } to frontend
// ─────────────────────────────────────────────────────────────────

export async function createOrder(req: Request, res: Response) {
  try {
    const { productSlug, buyerName, buyerEmail, buyerGithub } = req.body as {
      productSlug?: string;
      buyerName?: string;
      buyerEmail?: string;
      buyerGithub?: string;
    };

    // ── Validate ────────────────────────────────────────────────
    if (!productSlug || !buyerName || !buyerEmail || !buyerGithub) {
      res.status(400).json({
        success: false,
        error:
          "productSlug, buyerName, buyerEmail and buyerGithub are required",
      });
      return;
    }

    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(buyerEmail)) {
      res.status(400).json({ success: false, error: "Invalid email address" });
      return;
    }

    // ── Look up product ──────────────────────────────────────────
    const product = await prisma.product.findUnique({
      where: { slug: productSlug.trim() },
    });

    if (!product) {
      res.status(404).json({ success: false, error: "Product not found" });
      return;
    }

    // ── Convert price to paise (₹1 = 100 paise) ─────────────────
    // product.price is stored as a Float (e.g. 29.99)
    const amountInPaise = Math.round(product.price * 100);

    // ── Create Razorpay order ────────────────────────────────────
    // receipt is an internal label (max 40 chars) — not shown to buyer
    const receipt = `rcpt_${Date.now()}`.slice(0, 40);

    const rzpOrder = await createRazorpayOrder(amountInPaise, receipt);

    // ── Persist pending order in DB ──────────────────────────────
    const order = await prisma.order.create({
      data: {
        productId: product.id,
        productTitle: product.title,
        productSlug: product.slug,
        buyerName: buyerName.trim(),
        buyerEmail: buyerEmail.trim().toLowerCase(),
        buyerGithub: buyerGithub.trim().replace(/^@/, ""),
        provider: "razorpay",
        amount: amountInPaise,
        currency: "inr",
        providerOrderId: rzpOrder.id, // order_xxxxxxxxxxxxxxxx
        status: "pending",
      },
    });

    // Avoid leaking sensitive payment identifiers in production logs.
    if (process.env.NODE_ENV !== "production") {
      console.log(
        `[payments] order created — DB #${order.id} / Razorpay ${rzpOrder.id}`,
      );
    }

    // ── Respond to frontend ──────────────────────────────────────
    // Frontend uses these to open the Razorpay Checkout modal
    res.status(201).json({
      success: true,
      data: {
        orderId: rzpOrder.id, // order_xxx
        amount: amountInPaise, // paise
        currency: "INR",
        keyId: process.env.RAZORPAY_KEY_ID ?? "", // publishable — safe to send
      },
    });
  } catch (err) {
    console.error("[payments/createOrder]", err);
    res.status(500).json({ success: false, error: "Failed to create order" });
  }
}

// ─────────────────────────────────────────────────────────────────
// POST /api/payments/webhook   (called by Razorpay, NOT by frontend)
//
// IMPORTANT: This route must receive the RAW body (Buffer), not
// parsed JSON, so the HMAC signature can be verified correctly.
// In app.ts mount this route BEFORE express.json() middleware,
// using express.raw({ type: "application/json" }).
//
// Handled events:
//   payment.captured  → mark paid, send receipt + GitHub invite
//   payment.failed    → mark failed
//   refund.processed  → mark refunded
// ─────────────────────────────────────────────────────────────────

export async function handleWebhook(req: Request, res: Response) {
  // ── 1. Verify signature ──────────────────────────────────────
  const signature = req.headers["x-razorpay-signature"] as string | undefined;

  if (!signature) {
    console.warn("[webhook] missing x-razorpay-signature header");
    res.status(400).json({ error: "Missing signature" });
    return;
  }

  let isValid: boolean;
  try {
    isValid = verifyWebhookSignature(req.body as Buffer, signature);
  } catch (err) {
    console.error("[webhook] signature verification threw:", err);
    res.status(500).json({ error: "Signature check failed" });
    return;
  }

  if (!isValid) {
    console.warn("[webhook] invalid signature — ignoring");
    res.status(400).json({ error: "Invalid signature" });
    return;
  }

  // ── 2. Parse event ───────────────────────────────────────────
  let event: RazorpayWebhookEvent;
  try {
    event = JSON.parse((req.body as Buffer).toString("utf8"));
  } catch {
    res.status(400).json({ error: "Invalid JSON body" });
    return;
  }

  if (process.env.NODE_ENV !== "production") {
    console.log(`[webhook] received event: ${event.event}`);
  }

  // ── 3. Always respond 200 quickly — Razorpay retries on non-2xx ─
  res.status(200).json({ received: true });

  // ── 4. Process event asynchronously (after responding) ───────
  processWebhookEvent(event).catch((err) =>
    console.error(
      `[webhook] processWebhookEvent failed for ${event.event}:`,
      err,
    ),
  );
}

// ─────────────────────────────────────────────────────────────────
// processWebhookEvent — the actual business logic
// Runs after we've already responded 200 to Razorpay
// ─────────────────────────────────────────────────────────────────

async function processWebhookEvent(event: RazorpayWebhookEvent) {
  switch (event.event) {
    // ── payment.captured ────────────────────────────────────────
    // Money is in your account. Mark order paid, send emails, GitHub invite.
    case "payment.captured": {
      const payment = event.payload.payment?.entity;
      if (!payment) {
        console.warn("[webhook] payment.captured — no payment entity");
        return;
      }

      const razorpayOrderId = payment.order_id; // order_xxx

      // Find our pending order
      const order = await prisma.order.findUnique({
        where: { providerOrderId: razorpayOrderId },
      });

      if (!order) {
        console.warn(
          `[webhook] payment.captured — no order found for ${razorpayOrderId}`,
        );
        return;
      }

      // Idempotency guard — skip if already processed
      if (order.status === "paid") {
        if (process.env.NODE_ENV !== "production") {
          console.log(`[webhook] order #${order.id} already paid — skipping`);
        }

        return;
      }

      // Mark order as paid
      const updatedOrder = await prisma.order.update({
        where: { id: order.id },
        data: {
          status: "paid",
          providerPaymentId: payment.id, // pay_xxx
          providerSignature: payment.id, // use payment id as audit ref
        },
      });

      if (process.env.NODE_ENV !== "production") {
        console.log(`[webhook] order #${order.id} marked PAID (${payment.id})`);
      }

      // ── Send receipt email ───────────────────────────────────
      try {
        await sendMail(
          order.buyerEmail,
          `Your receipt for ${order.productTitle}`,
          receiptHtml({
            id: updatedOrder.id,
            buyerName: updatedOrder.buyerName,
            productTitle: updatedOrder.productTitle,
            amount: updatedOrder.amount, // paise — receiptHtml divides by 100
            providerPaymentId: updatedOrder.providerPaymentId ?? null,
            createdAt: updatedOrder.createdAt,
          }),
        );

        await prisma.order.update({
          where: { id: order.id },
          data: { receiptSent: true },
        });

        if (process.env.NODE_ENV !== "production") {
          console.log(`[webhook] receipt sent to ${order.buyerEmail}`);
        }
      } catch (err) {
        console.error(
          `[webhook] receipt email failed for order #${order.id}:`,
          err,
        );
      }

      // ── Send GitHub collaborator invite ──────────────────────
      try {
        const product = await prisma.product.findUnique({
          where: { id: order.productId },
          select: { githubRepo: true, title: true },
        });

        if (product?.githubRepo) {
          await sendGithubInvite(product.githubRepo, order.buyerGithub);

          // Send GitHub delivery email
          const repoUrl = `https://github.com/${process.env.GITHUB_OWNER}/${product.githubRepo}`;
          await sendMail(
            order.buyerEmail,
            `Access your purchase: ${order.productTitle}`,
            githubDeliveryHtml({
              buyerName: order.buyerName,
              productTitle: order.productTitle,
              buyerGithub: order.buyerGithub,
              repoUrl,
            }),
          );

          await prisma.order.update({
            where: { id: order.id },
            data: { githubInviteSent: true },
          });

          if (process.env.NODE_ENV !== "production") {
            console.log(
              `[webhook] GitHub invite sent to @${order.buyerGithub} for ${product.githubRepo}`,
            );
          }
        } else {
          if (process.env.NODE_ENV !== "production") {
            console.log(
              `[webhook] product #${order.productId} has no githubRepo — skipping invite`,
            );
          }
        }
      } catch (err) {
        console.error(
          `[webhook] GitHub invite failed for order #${order.id}:`,
          err,
        );
      }

      // ── Increment product sales counter ──────────────────────
      try {
        await prisma.product.update({
          where: { id: order.productId },
          data: { sales: { increment: 1 } },
        });
      } catch (err) {
        console.error(
          `[webhook] sales increment failed for product #${order.productId}:`,
          err,
        );
      }

      break;
    }

    // ── payment.failed ───────────────────────────────────────────
    case "payment.failed": {
      const payment = event.payload.payment?.entity;
      if (!payment?.order_id) return;

      await prisma.order.updateMany({
        where: { providerOrderId: payment.order_id, status: "pending" },
        data: { status: "failed" },
      });

      if (process.env.NODE_ENV !== "production") {
        console.log(`[webhook] order marked FAILED (${payment.order_id})`);
      }

      break;
    }

    // ── refund.processed ────────────────────────────────────────
    case "refund.processed": {
      const refund = event.payload.refund?.entity;
      if (!refund?.payment_id) return;

      // Find by providerPaymentId (pay_xxx) since refund gives us payment_id
      await prisma.order.updateMany({
        where: { providerPaymentId: refund.payment_id },
        data: { status: "refunded" },
      });

      if (process.env.NODE_ENV !== "production") {
        console.log(
          `[webhook] order marked REFUNDED (payment: ${refund.payment_id})`,
        );
      }

      break;
    }

    default:
      if (process.env.NODE_ENV !== "production") {
        console.log(`[webhook] unhandled event type: ${event.event} — ignored`);
      }
  }
}

// ─────────────────────────────────────────────────────────────────
// GET /api/payments/orders   (admin only)
// ─────────────────────────────────────────────────────────────────

export async function getOrders(_req: Request, res: Response) {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json({ success: true, data: orders, count: orders.length });
  } catch (err) {
    console.error("[payments/getOrders]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ─────────────────────────────────────────────────────────────────
// GET /api/payments/orders/:id   (admin only)
// ─────────────────────────────────────────────────────────────────

export async function getOrder(req: Request, res: Response) {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) {
      res.status(400).json({ success: false, error: "Invalid id" });
      return;
    }

    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) {
      res.status(404).json({ success: false, error: "Order not found" });
      return;
    }

    res.json({ success: true, data: order });
  } catch (err) {
    console.error("[payments/getOrder]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ─────────────────────────────────────────────────────────────────
// Razorpay webhook event types (minimal — only what we use)
// ─────────────────────────────────────────────────────────────────

interface RazorpayWebhookEvent {
  event: string;
  payload: {
    payment?: {
      entity: {
        id: string; // pay_xxx
        order_id: string; // order_xxx
        amount: number; // paise
        currency: string;
        status: string;
      };
    };
    refund?: {
      entity: {
        id: string; // rfnd_xxx
        payment_id: string; // pay_xxx
        amount: number;
      };
    };
  };
}
