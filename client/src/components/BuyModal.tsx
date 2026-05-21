// src/components/BuyModal.tsx
// Purchase modal: buyer info form → Razorpay Checkout → confirmation screen.
// Razorpay Checkout opens as a native popup over this modal (no iframe to embed).

import { useState, useEffect, useRef } from "react";
import { paymentsApi } from "../services/api";
import type { Product } from "../types";

// ─────────────────────────────────────────────────────────────────
// Razorpay types (loaded from window.Razorpay via CDN script)
// ─────────────────────────────────────────────────────────────────
declare global {
  interface Window {
    Razorpay?: new (opts: RazorpayOptions) => RazorpayInstance;
  }
}
interface RazorpayOptions {
  key: string;
  order_id: string;
  amount: number; // paise
  currency: string;
  name: string; // merchant name shown in popup
  description?: string;
  prefill?: { name?: string; email?: string; contact?: string };
  theme?: { color?: string };
  handler: (response: RazorpaySuccessResponse) => void;
  modal?: { ondismiss?: () => void };
}
interface RazorpaySuccessResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}
interface RazorpayInstance {
  open: () => void;
}

// ─────────────────────────────────────────────────────────────────
// Props / shared types
// ─────────────────────────────────────────────────────────────────
interface BuyModalProps {
  product: Product;
  onClose: () => void;
}

interface BuyerInfo {
  name: string;
  email: string;
  github: string;
}

// ─────────────────────────────────────────────────────────────────
// Load Razorpay Checkout script (idempotent)
// ─────────────────────────────────────────────────────────────────
function loadRazorpayScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) {
      resolve();
      return;
    }
    if (document.getElementById("razorpay-js")) {
      document
        .getElementById("razorpay-js")!
        .addEventListener("load", () => resolve());
      return;
    }
    const s = document.createElement("script");
    s.id = "razorpay-js";
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () =>
      reject(new Error("Failed to load Razorpay Checkout script"));
    document.head.appendChild(s);
  });
}

// ─────────────────────────────────────────────────────────────────
// Step 1 — Buyer info form  (unchanged from Stripe version)
// ─────────────────────────────────────────────────────────────────
function BuyerForm({
  product,
  onNext,
}: {
  product: Product;
  onNext: (info: BuyerInfo) => void;
}) {
  const [form, setForm] = useState<BuyerInfo>({
    name: "",
    email: "",
    github: "",
  });
  const [errors, setErrors] = useState<Partial<BuyerInfo>>({});

  const validate = (): boolean => {
    const e: Partial<BuyerInfo> = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      e.email = "Enter a valid email";
    if (!form.github.trim()) e.github = "GitHub username is required";
    else if (/\s/.test(form.github.trim()))
      e.github = "GitHub username cannot contain spaces";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (validate()) onNext(form);
  };

  const field = (
    key: keyof BuyerInfo,
    label: string,
    placeholder: string,
    hint?: string,
    type = "text",
  ) => (
    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      <label style={{ fontSize: 13, fontWeight: 500, color: "#94a3b8" }}>
        {label}
        {hint && (
          <span style={{ fontWeight: 400, color: "#475569", marginLeft: 6 }}>
            {hint}
          </span>
        )}
      </label>
      <input
        type={type}
        value={form[key]}
        placeholder={placeholder}
        onChange={(e) => {
          setForm((f) => ({ ...f, [key]: e.target.value }));
          if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
        }}
        onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
        style={{
          padding: "10px 13px",
          borderRadius: 10,
          border: `1px solid ${errors[key] ? "#ef4444" : "#1e293b"}`,
          background: "#0f172a",
          color: "#e2e8f0",
          fontSize: 14,
          outline: "none",
          transition: "border-color 150ms",
          fontFamily: "inherit",
        }}
        onFocus={(e) =>
          (e.currentTarget.style.borderColor = errors[key]
            ? "#ef4444"
            : "#818cf8")
        }
        onBlur={(e) =>
          (e.currentTarget.style.borderColor = errors[key]
            ? "#ef4444"
            : "#1e293b")
        }
      />
      {errors[key] && (
        <span style={{ fontSize: 12, color: "#ef4444" }}>{errors[key]}</span>
      )}
    </div>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {/* Product summary */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          padding: "14px 16px",
          background: "rgba(129,140,248,0.07)",
          border: "1px solid rgba(129,140,248,0.18)",
          borderRadius: 12,
        }}
      >
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: 10,
            background: "rgba(129,140,248,0.12)",
            border: "1px solid rgba(129,140,248,0.2)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            overflow: "hidden",
          }}
        >
          {product.previewImages?.[0] ? (
            <img
              src={product.previewImages[0]}
              alt=""
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            <PackageIcon />
          )}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p
            style={{
              fontSize: 14,
              fontWeight: 600,
              color: "#e2e8f0",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {product.title}
          </p>
          <p style={{ fontSize: 12, color: "#64748b", marginTop: 1 }}>
            {product.category}
          </p>
        </div>
        <div style={{ textAlign: "right", flexShrink: 0 }}>
          <p style={{ fontSize: 20, fontWeight: 800, color: "#e2e8f0" }}>
            ₹{product.price}
          </p>
          {product.originalPrice > product.price && (
            <p
              style={{
                fontSize: 12,
                color: "#475569",
                textDecoration: "line-through",
              }}
            >
              ₹{product.originalPrice}
            </p>
          )}
        </div>
      </div>

      {field("name", "Full Name", "John Doe")}
      {field("email", "Email Address", "john@example.com", undefined, "email")}
      {field(
        "github",
        "GitHub Username",
        "johndoe",
        "— repo access will be sent here",
      )}

      {/* GitHub hint */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          gap: 8,
          padding: "10px 13px",
          background: "rgba(6,182,212,0.06)",
          border: "1px solid rgba(6,182,212,0.15)",
          borderRadius: 8,
        }}
      >
        <InfoIcon />
        <p style={{ fontSize: 12, color: "#64748b", lineHeight: 1.6 }}>
          After payment, you'll receive a GitHub collaborator invite at the
          username above. Accept it within 7 days to access your private repo.
        </p>
      </div>

      <button
        onClick={handleSubmit}
        style={{
          padding: "13px",
          borderRadius: 10,
          background: "linear-gradient(135deg, #6366f1, #06b6d4)",
          border: "none",
          color: "#fff",
          fontSize: 15,
          fontWeight: 700,
          cursor: "pointer",
          fontFamily: "inherit",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          transition: "filter 200ms",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.filter = "brightness(1.1)")}
        onMouseLeave={(e) => (e.currentTarget.style.filter = "brightness(1)")}
      >
        Continue to Payment <ArrowRightIcon />
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// Step 2 — Razorpay payment launcher
// Creates the order on backend, then opens the Razorpay Checkout popup.
// This screen stays visible behind the Razorpay popup as a backdrop.
// ─────────────────────────────────────────────────────────────────
function PaymentForm({
  product,
  buyerInfo,
  onBack,
  onSuccess,
}: {
  product: Product;
  buyerInfo: BuyerInfo;
  onBack: () => void;
  onSuccess: () => void;
}) {
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  // Track if Razorpay popup was dismissed by user (not a payment failure)
  const dismissedRef = useRef(false);

  // Auto-launch on mount — no manual "pay" button click needed after entering info
  useEffect(() => {
    openRazorpay();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const openRazorpay = async () => {
    setStatus("loading");
    setErrorMsg("");
    dismissedRef.current = false;

    try {
      // 1. Load Razorpay script
      await loadRazorpayScript();

      if (!window.Razorpay) throw new Error("Razorpay script failed to load");

      // 2. Create order on backend → get orderId, amount, currency, keyId
      const res = await paymentsApi.createOrder({
        productSlug: product.slug,
        buyerName: buyerInfo.name.trim(),
        buyerEmail: buyerInfo.email.trim().toLowerCase(),
        buyerGithub: buyerInfo.github.trim().replace(/^@/, ""),
      });

      const { orderId, amount, currency, keyId } = res.data.data!;

      setStatus("idle"); // show the "Pay" button while popup is open

      // 3. Open Razorpay Checkout popup
      const rzp = new window.Razorpay({
        key: keyId,
        order_id: orderId,
        amount,
        currency,
        name: "Dev Portfolio", // shown in Razorpay popup header
        description: product.title,
        prefill: {
          name: buyerInfo.name,
          email: buyerInfo.email,
        },
        theme: { color: "#818cf8" }, // matches portfolio accent colour

        // Called by Razorpay after a SUCCESSFUL payment
        // Note: payment.captured webhook also fires — that's what marks the DB paid.
        // This handler just advances the UI to the success screen.
        handler: (_response: RazorpaySuccessResponse) => {
          // Razorpay can sometimes call the handler more than once.
          // Guard against double-advancing the UI.
          if (dismissedRef.current) return;
          onSuccess();
        },

        modal: {
          ondismiss: () => {
            // User closed the popup without paying
            dismissedRef.current = true;
            setStatus("idle");
          },
        },
      });

      rzp.open();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to start checkout";
      setErrorMsg(msg);
      setStatus("error");
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Order summary */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "12px 14px",
          background: "rgba(129,140,248,0.07)",
          border: "1px solid rgba(129,140,248,0.18)",
          borderRadius: 10,
        }}
      >
        <div>
          <p style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0" }}>
            {product.title}
          </p>
          <p style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
            {buyerInfo.email}
          </p>
        </div>
        <p style={{ fontSize: 18, fontWeight: 800, color: "#e2e8f0" }}>
          ₹{product.price}
        </p>
      </div>

      {/* Status area */}
      {status === "loading" && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
            color: "#475569",
            minHeight: 120,
            justifyContent: "center",
          }}
        >
          <SpinnerIcon size={22} />
          <span style={{ fontSize: 13 }}>Preparing secure checkout…</span>
        </div>
      )}

      {status === "idle" && !errorMsg && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
            minHeight: 120,
            justifyContent: "center",
            color: "#475569",
            fontSize: 13,
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 28 }}>💳</div>
          <p>
            {dismissedRef.current
              ? "You closed the payment window. Click below to try again."
              : "A secure Razorpay window has opened. Complete your payment there."}
          </p>
        </div>
      )}

      {/* Error */}
      {errorMsg && (
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: 8,
            padding: "10px 13px",
            background: "rgba(239,68,68,0.08)",
            border: "1px solid rgba(239,68,68,0.22)",
            borderRadius: 8,
          }}
        >
          <AlertIcon />
          <p style={{ fontSize: 13, color: "#ef4444", lineHeight: 1.5 }}>
            {errorMsg}
          </p>
        </div>
      )}

      {/* Buttons */}
      <div style={{ display: "flex", gap: 10 }}>
        <button
          onClick={onBack}
          disabled={status === "loading"}
          style={{
            flex: "0 0 auto",
            padding: "12px 16px",
            borderRadius: 10,
            border: "1px solid #1e293b",
            background: "transparent",
            color: "#94a3b8",
            fontSize: 14,
            fontWeight: 500,
            cursor: status === "loading" ? "not-allowed" : "pointer",
            fontFamily: "inherit",
            display: "flex",
            alignItems: "center",
            gap: 6,
            transition: "border-color 150ms",
          }}
          onMouseEnter={(e) => {
            if (status !== "loading")
              e.currentTarget.style.borderColor = "#334155";
          }}
          onMouseLeave={(e) => (e.currentTarget.style.borderColor = "#1e293b")}
        >
          <ArrowLeftIcon /> Back
        </button>

        <button
          onClick={openRazorpay}
          disabled={status === "loading"}
          style={{
            flex: 1,
            padding: "13px",
            borderRadius: 10,
            background:
              status === "loading"
                ? "rgba(129,140,248,0.25)"
                : "linear-gradient(135deg, #6366f1, #06b6d4)",
            border: "none",
            color: status === "loading" ? "rgba(255,255,255,0.4)" : "#fff",
            fontSize: 15,
            fontWeight: 700,
            cursor: status === "loading" ? "not-allowed" : "pointer",
            fontFamily: "inherit",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            transition: "filter 200ms, background 200ms",
          }}
          onMouseEnter={(e) => {
            if (status !== "loading")
              e.currentTarget.style.filter = "brightness(1.1)";
          }}
          onMouseLeave={(e) => (e.currentTarget.style.filter = "brightness(1)")}
        >
          {status === "loading" ? (
            <>
              <SpinnerIcon size={16} /> Preparing…
            </>
          ) : (
            <>
              <LockIcon />{" "}
              {dismissedRef.current ? "Try Again" : `Pay ₹${product.price}`}
            </>
          )}
        </button>
      </div>

      {/* Trust badges */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 20,
          flexWrap: "wrap",
        }}
      >
        {[
          { icon: <ShieldIcon />, text: "Secured by Razorpay" },
          { icon: <LockIcon />, text: "256-bit SSL" },
          { icon: <RefundIcon />, text: "30-day refund" },
        ].map(({ icon, text }) => (
          <div
            key={text}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              fontSize: 11,
              color: "#475569",
            }}
          >
            <span style={{ color: "#64748b" }}>{icon}</span>
            {text}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// Step 3 — Success screen  (unchanged from Stripe version)
// ─────────────────────────────────────────────────────────────────
function SuccessScreen({
  product,
  buyerInfo,
  onClose,
}: {
  product: Product;
  buyerInfo: BuyerInfo;
  onClose: () => void;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 20,
        textAlign: "center",
        padding: "8px 0",
      }}
    >
      {/* Animated checkmark */}
      <div
        style={{
          width: 72,
          height: 72,
          borderRadius: "50%",
          background: "rgba(34,197,94,0.1)",
          border: "2px solid rgba(34,197,94,0.3)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          animation: "bm-pop 0.4s cubic-bezier(0.34,1.56,0.64,1) both",
        }}
      >
        <svg
          width="34"
          height="34"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#22c55e"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </div>

      <div>
        <h3
          style={{
            fontSize: 20,
            fontWeight: 700,
            color: "#e2e8f0",
            letterSpacing: "-0.02em",
          }}
        >
          Payment Successful!
        </h3>
        <p style={{ fontSize: 14, color: "#64748b", marginTop: 6 }}>
          Thank you, {buyerInfo.name.split(" ")[0]}! You'll receive two emails
          shortly.
        </p>
      </div>

      {/* What happens next */}
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        {[
          {
            step: "1",
            title: "Receipt email",
            desc: `Sent to ${buyerInfo.email}`,
            color: "#818cf8",
          },
          {
            step: "2",
            title: "GitHub collaborator invite",
            desc: `Sent to @${buyerInfo.github} — accept within 7 days`,
            color: "#06b6d4",
          },
          {
            step: "3",
            title: "Access your private repo",
            desc: `Clone or download ${product.title}`,
            color: "#22c55e",
          },
        ].map(({ step, title, desc, color }) => (
          <div
            key={step}
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 12,
              padding: "12px 14px",
              background: "rgba(255,255,255,0.02)",
              border: "1px solid #1e293b",
              borderRadius: 10,
              textAlign: "left",
            }}
          >
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: "50%",
                background: `${color}18`,
                border: `1px solid ${color}35`,
                color,
                fontSize: 12,
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              {step}
            </div>
            <div>
              <p style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0" }}>
                {title}
              </p>
              <p style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
                {desc}
              </p>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={onClose}
        style={{
          width: "100%",
          padding: "12px",
          borderRadius: 10,
          border: "1px solid #1e293b",
          background: "transparent",
          color: "#94a3b8",
          fontSize: 14,
          fontWeight: 500,
          cursor: "pointer",
          fontFamily: "inherit",
          transition: "border-color 150ms, color 150ms",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = "#334155";
          e.currentTarget.style.color = "#e2e8f0";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = "#1e293b";
          e.currentTarget.style.color = "#94a3b8";
        }}
      >
        Close
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// BuyModal — orchestrates all three steps
// ─────────────────────────────────────────────────────────────────
export default function BuyModal({ product, onClose }: BuyModalProps) {
  const [step, setStep] = useState<"info" | "payment" | "success">("info");

  const [buyerInfo, setBuyerInfo] = useState<BuyerInfo>({
    name: "",
    email: "",
    github: "",
  });

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  const STEP_TITLES = {
    info: "Complete Your Purchase",
    payment: "Payment Details",
    success: "You're all set! 🎉",
  };

  return (
    <>
      <style>{BM_CSS}</style>

      <div
        className="bm-backdrop"
        onClick={handleBackdropClick}
        role="dialog"
        aria-modal="true"
        aria-label="Purchase modal"
      >
        <div className="bm-modal">
          {/* Header */}
          <div className="bm-header">
            <div>
              <h2 className="bm-title">{STEP_TITLES[step]}</h2>
              {step !== "success" && (
                <div className="bm-steps">
                  {(["info", "payment"] as const).map((s, i) => (
                    <div
                      key={s}
                      style={{ display: "flex", alignItems: "center", gap: 6 }}
                    >
                      <div
                        className={`bm-step-dot ${
                          s === step
                            ? "bm-step-dot--active"
                            : step === "payment" && s === "info"
                              ? "bm-step-dot--done"
                              : ""
                        }`}
                      >
                        {step === "payment" && s === "info" ? (
                          <svg
                            width="10"
                            height="10"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                            strokeLinecap="round"
                          >
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        ) : (
                          i + 1
                        )}
                      </div>
                      <span
                        className={`bm-step-label ${s === step ? "bm-step-label--active" : ""}`}
                      >
                        {s === "info" ? "Your Info" : "Payment"}
                      </span>
                      {i === 0 && <div className="bm-step-line" />}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <button onClick={onClose} className="bm-close" aria-label="Close">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* Body */}
          <div className="bm-body">
            {step === "info" && (
              <BuyerForm
                product={product}
                onNext={(info) => {
                  setBuyerInfo(info);
                  setStep("payment");
                }}
              />
            )}
            {step === "payment" && (
              <PaymentForm
                product={product}
                buyerInfo={buyerInfo}
                onBack={() => setStep("info")}
                onSuccess={() => setStep("success")}
              />
            )}
            {step === "success" && (
              <SuccessScreen
                product={product}
                buyerInfo={buyerInfo}
                onClose={onClose}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────
// CSS
// ─────────────────────────────────────────────────────────────────
const BM_CSS = `
@keyframes bm-pop {
  from { transform: scale(0.6); opacity: 0; }
  to   { transform: scale(1);   opacity: 1; }
}
@keyframes bm-in {
  from { transform: translateY(24px) scale(0.97); opacity: 0; }
  to   { transform: translateY(0)    scale(1);    opacity: 1; }
}
.bm-backdrop {
  position: fixed; inset: 0; z-index: 900;
  background: rgba(0,0,0,0.75);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  display: flex; align-items: center; justify-content: center;
  padding: 20px;
}
.bm-modal {
  width: min(480px, 100%);
  background: #0d1117;
  border: 1px solid #1e293b;
  border-radius: 18px;
  box-shadow: 0 32px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.04);
  animation: bm-in 0.3s cubic-bezier(0.34,1.3,0.64,1) both;
  overflow: hidden;
  max-height: calc(100vh - 40px);
  display: flex; flex-direction: column;
}
.bm-header {
  display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;
  padding: 22px 24px 18px;
  border-bottom: 1px solid #1a2332;
  flex-shrink: 0;
}
.bm-title { font-size: 17px; font-weight: 700; color: #e2e8f0; letter-spacing: -0.02em; margin: 0 0 10px; }
.bm-steps { display: flex; align-items: center; gap: 8px; }
.bm-step-dot {
  width: 22px; height: 22px; border-radius: 50%;
  border: 1.5px solid #1e293b; background: transparent; color: #475569;
  font-size: 11px; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
  transition: all 200ms; flex-shrink: 0;
}
.bm-step-dot--active { border-color: #818cf8; background: rgba(129,140,248,0.12); color: #818cf8; }
.bm-step-dot--done   { border-color: #22c55e; background: rgba(34,197,94,0.1);    color: #22c55e; }
.bm-step-label       { font-size: 12px; font-weight: 500; color: #475569; transition: color 200ms; }
.bm-step-label--active { color: #94a3b8; }
.bm-step-line        { width: 24px; height: 1px; background: #1e293b; margin: 0 2px; }
.bm-close {
  width: 32px; height: 32px; border-radius: 8px;
  border: 1px solid #1e293b; background: transparent;
  color: #475569; display: flex; align-items: center; justify-content: center;
  cursor: pointer; transition: all 150ms; flex-shrink: 0;
}
.bm-close:hover { color: #e2e8f0; border-color: #334155; background: rgba(255,255,255,0.04); }
.bm-body { padding: 22px 24px 24px; overflow-y: auto; flex: 1; }
`;

// ─────────────────────────────────────────────────────────────────
// Icons
// ─────────────────────────────────────────────────────────────────
function SpinnerIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      style={{ animation: "bm-spin 0.7s linear infinite", display: "block" }}
    >
      <style>{`@keyframes bm-spin{to{transform:rotate(360deg)}}`}</style>
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}
function ArrowRightIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}
function ArrowLeftIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  );
}
function LockIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}
function ShieldIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}
function RefundIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="1 4 1 10 7 10" />
      <path d="M3.51 15a9 9 0 1 0 .49-4.95" />
    </svg>
  );
}
function PackageIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#818cf8"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="16.5" y1="9.4" x2="7.5" y2="4.21" />
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  );
}
function InfoIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#06b6d4"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0, marginTop: 1 }}
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  );
}
function AlertIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#ef4444"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0, marginTop: 1 }}
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}
