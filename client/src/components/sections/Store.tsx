// src/components/sections/Store.tsx
// Premium products store section — matches reference design:
//   • "Premium products" heading, filter tabs (All/Templates/Source Code/SaaS)
//   • Cards with: badge pill, gradient icon thumbnail, category+rating row,
//     title, description, feature checklist (first 3 + "N more"), price, Buy Now
//   • popular ring highlight, sales + "Instant Download" footer
//   • Falls back to DEMO data when API is unavailable

import { useRef, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useProducts } from "../../hooks/useProducts";
import type { Product } from "../../types";

// ── DEMO data ─────────────────────────────────────────────────────────────────
const DEMO: Product[] = [
  {
    id: 1,
    slug: "saas-starter-kit-pro",
    title: "SaaS Starter Kit Pro",
    description:
      "Production-ready SaaS boilerplate with authentication, payments, teams, and admin...",
    category: "SaaS",
    price: 149,
    originalPrice: 299,
    badge: "Best Seller",
    features: [
      "Next.js 15 + TypeScript",
      "Stripe Integration",
      "User Authentication",
      "Team Management",
      "Admin Dashboard",
      "API Routes",
      "Database Setup",
      "Email Templates",
    ],
    rating: 4.9,
    reviews: 89,
    sales: 234,
    popular: true,
    createdAt: "",
  },
  {
    id: 2,
    slug: "modern-dashboard-template",
    title: "Modern Dashboard Template",
    description:
      "Beautiful, responsive admin dashboard template with 50+ components, dark mode, and real-time...",
    category: "Templates",
    price: 79,
    originalPrice: 129,
    badge: null,
    features: [
      "50+ Components",
      "Dark & Light Mode",
      "Responsive Design",
      "Chart Library",
      "Data Tables",
      "Form Components",
    ],
    rating: 4.8,
    reviews: 167,
    sales: 456,
    popular: false,
    createdAt: "",
  },
  {
    id: 3,
    slug: "ai-chat-application",
    title: "AI Chat Application",
    description:
      "Full-stack AI chatbot application with streaming responses, chat history, and multiple AI models...",
    category: "Source Code",
    price: 99,
    originalPrice: 199,
    badge: "New",
    features: [
      "OpenAI Integration",
      "Streaming Responses",
      "Chat History",
      "Multiple Models",
      "Markdown Support",
      "Code Highlighting",
    ],
    rating: 4.9,
    reviews: 73,
    sales: 189,
    popular: false,
    createdAt: "",
  },
];

// ── Category config ───────────────────────────────────────────────────────────
const CATEGORIES = ["All", "Templates", "Source Code", "SaaS"];

const CAT_COLORS: Record<string, string> = {
  SaaS: "#818cf8",
  Templates: "#38bdf8",
  "Source Code": "#34d399",
};

// ── Thumbnail icon per category ───────────────────────────────────────────────
function CategoryIcon({ category }: { category: string }) {
  if (category === "SaaS") {
    return (
      <svg
        width="32"
        height="32"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
      </svg>
    );
  }
  if (category === "Templates") {
    return (
      <svg
        width="32"
        height="32"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="2" y="3" width="20" height="14" rx="2" />
        <path d="M8 21h8M12 17v4" />
        <path d="M6 8h4M6 11h8" />
      </svg>
    );
  }
  // Source Code
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  );
}

// ── Badge pill ────────────────────────────────────────────────────────────────
const BADGE_STYLES: Record<string, { bg: string; color: string }> = {
  "Best Seller": { bg: "#22c55e", color: "#fff" },
  New: { bg: "#6366f1", color: "#fff" },
  Premium: { bg: "#f59e0b", color: "#fff" },
};

// ── useInView ─────────────────────────────────────────────────────────────────
function useInView(threshold = 0.06) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setInView(true);
      },
      { threshold },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, inView };
}

// ── Star rating ───────────────────────────────────────────────────────────────
function Stars({ rating }: { rating: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
      <svg
        width="13"
        height="13"
        viewBox="0 0 24 24"
        fill="#f59e0b"
        stroke="none"
      >
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
      <span
        style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}
      >
        {rating.toFixed(1)}
      </span>
    </div>
  );
}

// ── Skeleton card ─────────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div
      className="store-card"
      style={{ borderColor: "var(--border-default)" }}
    >
      <div className="store-thumb sk-block" style={{ height: 200 }} />
      <div
        style={{
          padding: "20px",
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        <div
          className="sk-block"
          style={{ width: "40%", height: 14, borderRadius: 6 }}
        />
        <div
          className="sk-block"
          style={{ width: "70%", height: 20, borderRadius: 6 }}
        />
        <div
          className="sk-block"
          style={{ width: "100%", height: 13, borderRadius: 4 }}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="sk-block"
              style={{ width: "60%", height: 12, borderRadius: 4 }}
            />
          ))}
        </div>
        <div
          className="sk-block"
          style={{ width: "30%", height: 28, borderRadius: 6, marginTop: 8 }}
        />
      </div>
    </div>
  );
}

// ── Product Card ──────────────────────────────────────────────────────────────
function ProductCard({
  product,
  delay,
  animate,
}: {
  product: Product;
  delay: number;
  animate: boolean;
}) {
  const [hov, setHov] = useState(false);
  const cc = CAT_COLORS[product.category] ?? "#818cf8";
  const badgeStyle = product.badge ? BADGE_STYLES[product.badge] : null;
  const hasDiscount = product.originalPrice > product.price;
  const visibleFeatures = product.features.slice(0, 3);
  const extraFeatures = product.features.length - 3;

  return (
    <div
      className="store-card"
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        opacity: animate ? 1 : 0,
        transform: animate
          ? "translateY(0) scale(1)"
          : "translateY(28px) scale(0.97)",
        transition: `opacity 0.55s ease ${delay}ms, transform 0.55s ease ${delay}ms`,
        borderColor: product.popular
          ? hov
            ? cc
            : `${cc}60`
          : hov
            ? "var(--border-strong)"
            : "var(--border-default)",
        boxShadow: product.popular
          ? `0 0 0 1px ${cc}30, ${hov ? "0 20px 60px rgba(0,0,0,0.25)" : "var(--shadow-sm)"}`
          : hov
            ? "0 20px 60px rgba(0,0,0,0.2)"
            : "var(--shadow-sm)",
      }}
    >
      {/* ── Thumbnail ── */}
      <div
        className="store-thumb"
        style={{
          background: `linear-gradient(135deg, #0f172a 0%, #1e293b 50%, ${cc}22 100%)`,
          position: "relative",
        }}
      >
        {/* Grid overlay */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />

        {/* Badge */}
        {badgeStyle && product.badge && (
          <span
            style={{
              position: "absolute",
              top: 14,
              left: 14,
              background: badgeStyle.bg,
              color: badgeStyle.color,
              fontSize: 11,
              fontWeight: 700,
              padding: "4px 10px",
              borderRadius: 99,
              letterSpacing: "0.03em",
              fontFamily: "var(--font-sans)",
            }}
          >
            {product.badge}
          </span>
        )}

        {/* Icon box */}
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: 18,
            background: `linear-gradient(135deg, ${cc}25 0%, ${cc}12 100%)`,
            border: `1px solid ${cc}30`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: cc,
            transform: hov ? "scale(1.08)" : "scale(1)",
            transition: "transform 300ms ease",
            position: "relative",
            zIndex: 1,
          }}
        >
          <CategoryIcon category={product.category} />
        </div>
      </div>

      {/* ── Card body ── */}
      <div className="store-body">
        {/* Category + Rating */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: cc,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
            }}
          >
            {product.category}
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <Stars rating={product.rating} />
            <span style={{ fontSize: 12, color: "var(--text-faint)" }}>
              ({product.reviews})
            </span>
          </div>
        </div>

        {/* Title */}
        <h3
          style={{
            fontSize: 18,
            fontWeight: 700,
            color: "var(--text-primary)",
            letterSpacing: "-0.02em",
            lineHeight: 1.25,
            transition: "color 180ms",
            ...(hov ? { color: cc } : {}),
          }}
        >
          {product.title}
        </h3>

        {/* Description */}
        <p
          style={{
            fontSize: 13,
            color: "var(--text-muted)",
            lineHeight: 1.65,
            display: "-webkit-box",
            WebkitLineClamp: "unset",
            overflow: "visible",
            WebkitBoxOrient: "vertical",
          }}
        >
          {product.shortDescription || product.description}
        </p>

        {/* Features */}
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {visibleFeatures.map((f) => (
            <div
              key={f}
              style={{ display: "flex", alignItems: "center", gap: 8 }}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke={cc}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span
                style={{
                  fontSize: 13,
                  color: "var(--text-secondary)",
                  fontWeight: 500,
                }}
              >
                {f}
              </span>
            </div>
          ))}
          {extraFeatures > 0 && (
            <span
              style={{
                fontSize: 12,
                color: "var(--text-faint)",
                marginLeft: 22,
              }}
            >
              +{extraFeatures} more features
            </span>
          )}
        </div>

        {/* Price row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: "auto",
            paddingTop: 4,
          }}
        >
          <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
            <span
              style={{
                fontSize: 26,
                fontWeight: 800,
                color: "var(--text-primary)",
                letterSpacing: "-0.04em",
              }}
            >
              ${product.price}
            </span>
            {hasDiscount && (
              <span
                style={{
                  fontSize: 14,
                  color: "var(--text-faint)",
                  textDecoration: "line-through",
                }}
              >
                ${product.originalPrice}
              </span>
            )}
          </div>
          <Link
            to={`/store/${product.slug}`}
            className="store-buy-btn"
            style={{ background: cc }}
          >
            Buy Now
          </Link>
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: 12,
            borderTop: "1px solid var(--border-subtle)",
          }}
        >
          <span
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontSize: 12,
              color: "var(--text-faint)",
            }}
          >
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
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            {product.sales.toLocaleString()} sales
          </span>
          <span style={{ fontSize: 12, color: "var(--text-faint)" }}>
            Instant Download
          </span>
        </div>
      </div>
    </div>
  );
}

// ── MAIN ──────────────────────────────────────────────────────────────────────
export default function StoreSection() {
  const { ref: sectionRef, inView } = useInView(0.05);
  const { ref: gridRef, inView: gridInView } = useInView(0.03);
  const { data: products = [], isLoading, isError } = useProducts();

  const [activeCategory, setActiveCategory] = useState("All");

  const finalProducts =
    !isLoading && (products.length === 0 || isError) ? DEMO : products;
  const filtered =
    activeCategory === "All"
      ? finalProducts
      : finalProducts.filter((p) => p.category === activeCategory);

  return (
    <>
      <style>{STORE_CSS}</style>

      <section id="store" className="store-section">
        {/* Background grid */}
        <div className="store-bg-grid" />
        <div className="store-bg-glow" />

        <div className="store-inner" ref={sectionRef}>
          {/* ── Header ── */}
          <div
            className="store-header"
            style={{
              opacity: inView ? 1 : 0,
              transform: inView ? "translateY(0)" : "translateY(24px)",
              transition: "opacity 0.6s ease, transform 0.6s ease",
            }}
          >
            <span className="section-label">Digital Store</span>
            <h2 className="section-heading store-heading">
              Premium <span className="gradient-text">products</span>
            </h2>
            <p className="store-subtitle">
              High-quality templates, source code, and SaaS starters to
              accelerate your development.
            </p>
          </div>

          {/* ── Filter tabs ── */}
          <div
            className="store-filters"
            style={{
              opacity: inView ? 1 : 0,
              transition: "opacity 0.6s ease 150ms",
            }}
          >
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`store-filter-btn ${activeCategory === cat ? "store-filter-btn--active" : ""}`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* ── Grid ── */}
          <div ref={gridRef} className="store-grid">
            {isLoading
              ? [0, 1, 2].map((i) => <SkeletonCard key={i} />)
              : filtered.map((prod, i) => (
                  <ProductCard
                    key={prod.id}
                    product={prod}
                    delay={i * 100}
                    animate={gridInView}
                  />
                ))}
          </div>

          {!isLoading && filtered.length === 0 && (
            <div
              style={{
                textAlign: "center",
                padding: "60px 0",
                color: "var(--text-faint)",
                fontSize: 14,
              }}
            >
              No products in this category yet.
            </div>
          )}

          {/* ── View all link ── */}
          {!isLoading && filtered.length > 0 && (
            <div style={{ textAlign: "center", marginTop: 8 }}>
              <Link
                to="/store"
                className="btn btn-ghost"
                style={{ fontSize: 14 }}
              >
                View All Products →
              </Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

// ── CSS ───────────────────────────────────────────────────────────────────────
const STORE_CSS = `
.store-section {
  padding: 100px 24px;
  background: var(--bg-card);
  position: relative;
  overflow: hidden;
}
.store-bg-grid {
  position: absolute; inset: 0;
  background-image:
    linear-gradient(var(--grid-line) 1px, transparent 1px),
    linear-gradient(90deg, var(--grid-line) 1px, transparent 1px);
  background-size: 40px 40px;
  pointer-events: none;
}
.store-bg-glow {
  position: absolute; top: -100px; right: -100px;
  width: 600px; height: 600px; border-radius: 50%;
  background: radial-gradient(ellipse, rgba(99,102,241,0.06) 0%, transparent 65%);
  pointer-events: none;
}
.store-inner {
  max-width: 1200px; margin: 0 auto;
  display: flex; flex-direction: column; gap: 48px;
  position: relative; z-index: 1;
}

/* Header */
.store-header { display: flex; flex-direction: column; align-items: center; gap: 16px; text-align: center; }
.store-heading { font-size: clamp(2rem, 5vw, 3.2rem); }
.store-subtitle { font-size: 15px; color: var(--text-muted); max-width: 520px; line-height: 1.7; }

/* Filters */
.store-filters { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
.store-filter-btn {
  padding: 8px 22px; border-radius: 99px;
  border: 1px solid var(--border-default);
  background: var(--bg-surface); color: var(--text-muted);
  font-size: 13px; font-weight: 500; font-family: var(--font-sans);
  cursor: pointer; transition: all 200ms; white-space: nowrap;
}
.store-filter-btn:hover { border-color: var(--border-strong); color: var(--text-primary); background: var(--bg-elevated); }
.store-filter-btn--active {
  background: var(--accent-primary) !important;
  border-color: var(--accent-primary) !important;
  color: #fff !important;
  box-shadow: 0 4px 14px rgba(99,102,241,0.35);
}

/* Grid */
.store-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}
@media (max-width: 1024px) { .store-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 640px)  { .store-grid { grid-template-columns: 1fr; gap: 16px; } }

/* Card */
.store-card {
  background: var(--bg-page);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-xl);
  overflow: hidden;
  display: flex; flex-direction: column;
  transition: border-color 220ms, box-shadow 220ms, transform 220ms;
}
.store-card:hover { transform: translateY(-5px); }

/* Thumbnail */
.store-thumb {
  height: 200px;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
  overflow: hidden;
}
@media (max-width: 640px) { .store-thumb { height: 160px; } }

/* Body */
.store-body {
  padding: 20px 22px 20px;
  display: flex; flex-direction: column; gap: 12px;
  flex: 1;
}

/* Buy button */
.store-buy-btn {
  display: inline-flex; align-items: center; justify-content: center;
  padding: 10px 20px; border-radius: var(--radius-md);
  font-size: 13px; font-weight: 700; color: #fff;
  text-decoration: none; white-space: nowrap;
  transition: filter 180ms, transform 180ms;
  font-family: var(--font-sans);
  letter-spacing: 0.01em;
}
.store-buy-btn:hover { filter: brightness(1.15); transform: translateY(-1px); }

/* Skeleton */
.sk-block {
  background: linear-gradient(90deg, var(--bg-elevated) 25%, var(--bg-surface) 50%, var(--bg-elevated) 75%);
  background-size: 200% 100%;
  animation: sk-shimmer 1.4s ease-in-out infinite;
}
@keyframes sk-shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
`;
