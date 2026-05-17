// portfolio-backend/src/lib/razorpay.ts
// Razorpay client + webhook signature verifier
//
// Required .env vars:
//   RAZORPAY_KEY_ID       — rzp_test_xxx  (or rzp_live_xxx in prod)
//   RAZORPAY_KEY_SECRET   — your key secret
//   RAZORPAY_WEBHOOK_SECRET — secret set when creating the webhook in dashboard

import Razorpay from "razorpay";
import crypto from "crypto";

// ─────────────────────────────────────────────────────────────────
// Client — singleton, reused across all requests
// ─────────────────────────────────────────────────────────────────

if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
  throw new Error(
    "RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET must be set in .env",
  );
}

export const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// ─────────────────────────────────────────────────────────────────
// createRazorpayOrder
// Creates a Razorpay order — the frontend needs the returned order_id
// to open the Checkout modal.
//
// amount   — in paise (₹1 = 100 paise)
// currency — "INR" (default)
// receipt  — your internal reference, e.g. "order_42" (max 40 chars)
// ─────────────────────────────────────────────────────────────────

export async function createRazorpayOrder(
  amount: number,
  receipt: string,
  currency = "INR",
) {
  return razorpay.orders.create({
    amount, // paise
    currency,
    receipt, // internal ref, not shown to buyer
    payment_capture: true, // auto-capture — no manual capture needed
  });
}

// ─────────────────────────────────────────────────────────────────
// verifyWebhookSignature
// Razorpay signs every webhook POST with HMAC-SHA256.
// We must verify this before trusting any event.
//
// rawBody   — the raw request body Buffer (NOT parsed JSON)
// signature — value of the "x-razorpay-signature" header
//
// Returns true if the signature is valid, false otherwise.
// ─────────────────────────────────────────────────────────────────

export function verifyWebhookSignature(
  rawBody: Buffer,
  signature: string,
): boolean {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) {
    throw new Error("RAZORPAY_WEBHOOK_SECRET must be set in .env");
  }

  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");

  // Use timingSafeEqual to prevent timing attacks
  return crypto.timingSafeEqual(
    Buffer.from(expected, "hex"),
    Buffer.from(signature, "hex"),
  );
}
