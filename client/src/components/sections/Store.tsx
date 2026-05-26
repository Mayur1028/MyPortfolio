// src/components/sections/Store.tsx

import { useRef, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useProducts } from "../../hooks/useProducts";
import type { Product } from "../../types";

// ─────────────────────────────────────────────────────────────────
// DEMO fallback — shown only when API returns 0 products or errors.
// All fields match the Product interface exactly.
// ─────────────────────────────────────────────────────────────────
const DEMO: Product[] = [
  {
    id: 1,
    slug: "saas-starter-kit-pro",
    title: "SaaS Starter Kit Pro",
    shortDescription:
      "Production-ready SaaS boilerplate with auth, payments, teams, and admin panel.",
    longDescription: "",
    category: "SaaS",
    price: 149,
    originalPrice: 299,
    badge: "Best Seller",
    previewImages: [
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80",
    ],
    videoUrl: null,
    githubRepo: null,
    features: [
      "Next.js 15 + TypeScript",
      "Stripe Integration",
      "User Authentication",
      "Team Management",
      "Admin Dashboard",
      "API Routes",
    ],
    techStack: ["Next.js", "TypeScript", "Stripe", "PostgreSQL"],
    demoUrl: null,
    docsUrl: null,
    version: "2.0.0",
    lastUpdated: null,
    requirements: [],
    supportedPlatforms: [],
    licenseType: "Commercial",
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
    shortDescription:
      "Beautiful, responsive admin dashboard with 50+ components and dark/light mode.",
    longDescription: "",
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
    techStack: ["React", "Tailwind CSS", "Recharts"],
    previewImages: [
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80",
    ],
    videoUrl: null,
    githubRepo: null,
    demoUrl: null,
    docsUrl: null,
    version: null,
    lastUpdated: null,
    requirements: [],
    supportedPlatforms: [],
    licenseType: "Commercial",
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
    shortDescription:
      "Full-stack AI chatbot with streaming responses, chat history and multiple models.",
    longDescription: "",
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
    techStack: ["React", "Node.js", "OpenAI", "PostgreSQL"],
    previewImages: [
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80",
    ],
    videoUrl: null,
    githubRepo: null,
    demoUrl: null,
    docsUrl: null,
    version: null,
    lastUpdated: null,
    requirements: [],
    supportedPlatforms: [],
    licenseType: "Commercial",
    rating: 4.9,
    reviews: 73,
    sales: 189,
    popular: false,
    createdAt: "",
  },
];

// ─────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────
const FILTER_TABS = ["All", "Templates", "Source Code", "SaaS"];

const CAT_COLOR: Record<string, string> = {
  SaaS: "#818cf8",
  Templates: "#38bdf8",
  "Source Code": "#34d399",
};

const BADGE_STYLE: Record<string, { bg: string; color: string }> = {
  "Best Seller": { bg: "#22c55e", color: "#fff" },
  New: { bg: "#6366f1", color: "#fff" },
  Premium: { bg: "#f59e0b", color: "#fff" },
};

// ─────────────────────────────────────────────────────────────────
// useInView — fires on mount if element is already visible,
// otherwise observes. Prevents stuck opacity:0 on initial render.
// ─────────────────────────────────────────────────────────────────
function useInView(threshold = 0.06) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Already in viewport on mount → fire immediately
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight) {
      setInView(true);
      return;
    }

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setInView(true);
      },
      { threshold },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);

  return { ref, inView };
}

// ─────────────────────────────────────────────────────────────────
// CategoryIcon
// ─────────────────────────────────────────────────────────────────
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
        <path d="M8 21h8M12 17v4M6 8h4M6 11h8" />
      </svg>
    );
  }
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

// ─────────────────────────────────────────────────────────────────
// Stars
// ─────────────────────────────────────────────────────────────────
function Stars({ rating }: { rating: number }) {
  const safe = Number(rating) || 0;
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
        {safe.toFixed(1)}
      </span>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// SkeletonCard
// ─────────────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div
      className="store-card"
      style={{ borderColor: "var(--border-default)" }}
    >
      <div className="store-thumb sk-block" />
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
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="sk-block"
            style={{ width: "60%", height: 12, borderRadius: 4 }}
          />
        ))}
        <div
          className="sk-block"
          style={{ width: "30%", height: 28, borderRadius: 6, marginTop: 8 }}
        />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// ProductCard
// ─────────────────────────────────────────────────────────────────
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

  // Safe field reads — normalizeProduct in the hook covers this,
  // but we guard here too in case DEMO data is used directly.
  const cc = CAT_COLOR[product.category] ?? "#818cf8";
  const badgeStyle = product.badge ? BADGE_STYLE[product.badge] : null;
  const price = Number(product.price) || 0;
  const originalPrice = Number(product.originalPrice) || 0;
  const hasDiscount = originalPrice > price;
  const sales = Number(product.sales) || 0;
  const reviews = Number(product.reviews) || 0;
  const features = Array.isArray(product.features) ? product.features : [];
  const visible = features.slice(0, 3);
  const extra = Math.max(0, features.length - 3);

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
      {/* Thumbnail */}
      <div
        className="store-thumb"
        style={{
          background: `linear-gradient(135deg, #0f172a 0%, #1e293b 50%, ${cc}22 100%)`,
          position: "relative",
        }}
      >
        {/* Cover image — first previewImage dimmed over gradient */}
        {product.previewImages?.[0] && (
          <img
            src={product.previewImages[0]}
            alt={product.title}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 0.4,
              pointerEvents: "none",
            }}
          />
        )}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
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

      {/* Body */}
      <div className="store-body">
        {/* Category + Rating row */}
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
              ({reviews})
            </span>
          </div>
        </div>

        {/* Title */}
        <h3
          style={{
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: "-0.02em",
            lineHeight: 1.25,
            color: hov ? cc : "var(--text-primary)",
            transition: "color 180ms",
          }}
        >
          {product.title}
        </h3>

        {/* Short description */}
        <p
          style={{ fontSize: 13, color: "var(--text-muted)", lineHeight: 1.65 }}
        >
          {product.shortDescription}
        </p>

        {/* Features checklist */}
        {visible.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {visible.map((f, i) => (
              <div
                key={i}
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
            {extra > 0 && (
              <span
                style={{
                  fontSize: 12,
                  color: "var(--text-faint)",
                  marginLeft: 22,
                }}
              >
                +{extra} more features
              </span>
            )}
          </div>
        )}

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
              ₹{price}
            </span>
            {hasDiscount && (
              <span
                style={{
                  fontSize: 14,
                  color: "var(--text-faint)",
                  textDecoration: "line-through",
                }}
              >
                ₹{originalPrice}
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
            {sales.toLocaleString()} sales
          </span>
          <span style={{ fontSize: 12, color: "var(--text-faint)" }}>
            Instant Download
          </span>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// StoreSection — main export
// ─────────────────────────────────────────────────────────────────
export default function StoreSection() {
  const { ref: sectionRef, inView } = useInView(0.05);
  const { ref: gridRef, inView: gridInView } = useInView(0.03);
  const { data: apiProducts = [], isLoading, isError } = useProducts();

  const [activeCategory, setActiveCategory] = useState("All");

  // Use live data when available, fall back to DEMO only when:
  // - loading is done AND
  // - either there was an error OR the API returned 0 results
  const products =
    !isLoading && (isError || apiProducts.length === 0) ? DEMO : apiProducts;

  const filtered =
    activeCategory === "All"
      ? products
      : products.filter((p) => p.category === activeCategory);

  return (
    <>
      <style>{CSS}</style>

      <section id="store" className="store-section">
        <div className="store-bg-grid" />
        <div className="store-bg-glow" />

        <div className="store-inner" ref={sectionRef}>
          {/* Header */}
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

          {/* Filter tabs */}
          <div
            className="store-filters"
            style={{
              opacity: inView ? 1 : 0,
              transition: "opacity 0.6s ease 150ms",
            }}
          >
            {FILTER_TABS.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`store-filter-btn${activeCategory === cat ? " store-filter-btn--active" : ""}`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Grid */}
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

          {/* Empty state */}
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

          {/* View all */}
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

// ─────────────────────────────────────────────────────────────────
// CSS
// ─────────────────────────────────────────────────────────────────
const CSS = `
.store-section {
  padding: 100px 24px;
  background: var(--bg-card);
  position: relative;
  overflow: hidden;
}
.store-bg-grid {
  position: absolute; inset: 0; pointer-events: none;
  background-image:
    linear-gradient(var(--grid-line) 1px, transparent 1px),
    linear-gradient(90deg, var(--grid-line) 1px, transparent 1px);
  background-size: 40px 40px;
}
.store-bg-glow {
  position: absolute; top: -100px; right: -100px;
  width: 600px; height: 600px; border-radius: 50%; pointer-events: none;
  background: radial-gradient(ellipse, rgba(99,102,241,0.06) 0%, transparent 65%);
}
.store-inner {
  max-width: 1200px; margin: 0 auto;
  display: flex; flex-direction: column; gap: 48px;
  position: relative; z-index: 1;
}
.store-header { display: flex; flex-direction: column; align-items: center; gap: 16px; text-align: center; }
.store-heading { font-size: clamp(2rem, 5vw, 3.2rem); }
.store-subtitle { font-size: 15px; color: var(--text-muted); max-width: 520px; line-height: 1.7; }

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

.store-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}
@media (max-width: 1024px) { .store-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 640px)  { .store-grid { grid-template-columns: 1fr; gap: 16px; } }

.store-card {
  background: var(--bg-page);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-xl);
  overflow: hidden;
  display: flex; flex-direction: column;
  transition: border-color 220ms, box-shadow 220ms, transform 220ms;
}
.store-card:hover { transform: translateY(-5px); }

.store-thumb {
  height: 200px;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0; overflow: hidden;
}
@media (max-width: 640px) { .store-thumb { height: 160px; } }

.store-body {
  padding: 20px 22px;
  display: flex; flex-direction: column; gap: 12px;
  flex: 1;
}

.store-buy-btn {
  display: inline-flex; align-items: center; justify-content: center;
  padding: 10px 20px; border-radius: var(--radius-md);
  font-size: 13px; font-weight: 700; color: #fff;
  text-decoration: none; white-space: nowrap;
  transition: filter 180ms, transform 180ms;
  font-family: var(--font-sans); letter-spacing: 0.01em;
}
.store-buy-btn:hover { filter: brightness(1.15); transform: translateY(-1px); }

.sk-block {
  background: linear-gradient(90deg, var(--bg-elevated) 25%, var(--bg-surface) 50%, var(--bg-elevated) 75%);
  background-size: 200% 100%;
  animation: sk-shimmer 1.4s ease-in-out infinite;
}
@keyframes sk-shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
`;
