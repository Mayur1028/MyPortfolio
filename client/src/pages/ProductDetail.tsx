// src/pages/ProductDetail.tsx
// Complete rewrite — clean code, all fields safe, beautiful design.

import { useParams, Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { useProduct } from "../hooks/useProducts";
import type { Product } from "../types/index";

// ─────────────────────────────────────────────────────────────────
// DEMO fallback — used only when the API cannot find the slug.
// Every field matches the Product interface exactly.
// ─────────────────────────────────────────────────────────────────
const DEMO: Product[] = [
  {
    id: 1,
    slug: "finxl-wms-pro",
    title: "FinXL WMS Pro",
    shortDescription:
      "Modern warehouse management system with real-time inventory tracking and advanced analytics.",
    longDescription: `FinXL WMS Pro is a full-stack warehouse management system built for scale.\n\nThe frontend uses React with TypeScript and React Query for optimal server-state management, caching, and background synchronization. The backend is powered by Node.js and Express following a modular API architecture.\n\nDatabase operations are handled via Prisma ORM with PostgreSQL, enabling efficient querying, relational data modeling, and type-safe interactions. Secure JWT authentication and centralized Axios interceptors round out the stack.`,
    category: "SaaS",
    price: 22,
    originalPrice: 25,
    badge: "New",
    features: [
      "RESTful API structure",
      "JWT authentication",
      "Prisma ORM setup",
      "Modular architecture",
    ],
    techStack: [
      "Node.js",
      "ReactJs",
      "Tailwind",
      "ExpressJs",
      "JWT",
      "GraphQL",
      "Nginx",
      "PM2",
    ],
    previewImages: [],
    demoUrl: "https://wms.datadirectorys.com/",
    docsUrl: "https://github.com/Mayur1028/finxl_wms/blob/main/README.md",
    version: "1.0.0",
    lastUpdated: "2026-05-05T00:00:00.000Z",
    requirements: ["NodeJs", "8 GB RAM", "4 Cores"],
    supportedPlatforms: ["Windows", "MacOs", "Android"],
    licenseType: "Commercial",
    rating: 5,
    reviews: 92,
    sales: 10,
    popular: true,
    createdAt: new Date().toISOString(),
  },
];

// ─────────────────────────────────────────────────────────────────
// Theme config
// ─────────────────────────────────────────────────────────────────
const CAT_COLOR: Record<string, string> = {
  SaaS: "#818cf8",
  Templates: "#38bdf8",
  "Source Code": "#34d399",
};

const CAT_GRADIENT: Record<string, string> = {
  SaaS: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 40%, #312e81 100%)",
  Templates: "linear-gradient(135deg, #0f172a 0%, #0c1a2e 40%, #0f4c75 100%)",
  "Source Code":
    "linear-gradient(135deg, #0f172a 0%, #0d2318 40%, #064e3b 100%)",
};

const BADGE_STYLE: Record<string, { bg: string; color: string }> = {
  "Best Seller": { bg: "#22c55e", color: "#fff" },
  New: { bg: "#6366f1", color: "#fff" },
  Premium: { bg: "#f59e0b", color: "#fff" },
};

// ─────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────
function formatDate(iso: string | null): string | null {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function safeNum(v: unknown): number {
  return Number(v) || 0;
}
function safeArr(v: unknown): string[] {
  return Array.isArray(v) ? v : [];
}

// ─────────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────────
function Stars({ rating, reviews }: { rating: number; reviews: number }) {
  const n = safeNum(rating);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div style={{ display: "flex", gap: 2 }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <svg
            key={i}
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill={i < Math.floor(n) ? "#f59e0b" : "none"}
            stroke="#f59e0b"
            strokeWidth="1.5"
          >
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        ))}
      </div>
      <span
        style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)" }}
      >
        {n.toFixed(1)}
      </span>
      <span style={{ fontSize: 13, color: "var(--text-muted)" }}>
        ({safeNum(reviews).toLocaleString()} reviews)
      </span>
    </div>
  );
}

function CatIcon({ category, size = 48 }: { category: string; size?: number }) {
  const cc = CAT_COLOR[category] ?? "#818cf8";
  if (category === "Templates")
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={cc}
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="2" y="3" width="20" height="14" rx="2" />
        <path d="M8 21h8M12 17v4M6 8h4M6 11h8" />
      </svg>
    );
  if (category === "Source Code")
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={cc}
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    );
  // SaaS default
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={cc}
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────────
// Loading screen
// ─────────────────────────────────────────────────────────────────
function LoadingScreen() {
  return (
    <div
      style={{
        minHeight: "60vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 16,
      }}
    >
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke="var(--accent-primary)"
        strokeWidth="2.5"
        strokeLinecap="round"
        style={{ animation: "pd-spin 0.7s linear infinite" }}
      >
        <style>{`@keyframes pd-spin{to{transform:rotate(360deg)}}`}</style>
        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
      </svg>
      <p style={{ fontSize: 14, color: "var(--text-muted)" }}>
        Loading product…
      </p>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// Not found screen
// ─────────────────────────────────────────────────────────────────
function NotFound({ slug }: { slug: string }) {
  return (
    <div
      style={{
        minHeight: "60vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 20,
        padding: "100px 24px",
      }}
    >
      <div style={{ fontSize: 64 }}>🛍️</div>
      <h1
        style={{ fontSize: 24, fontWeight: 700, color: "var(--text-primary)" }}
      >
        Product not found
      </h1>
      <p style={{ color: "var(--text-muted)" }}>
        "{slug}" doesn't exist or has been removed.
      </p>
      <Link to="/#store" className="btn btn-primary" style={{ fontSize: 14 }}>
        ← Back to Store
      </Link>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// MAIN PAGE
// ─────────────────────────────────────────────────────────────────
export default function ProductDetail() {
  const { id: slugParam } = useParams<{ id: string }>();
  const slug = slugParam ?? "";

  const [mounted, setMounted] = useState(false);
  const { data: liveProduct, isLoading, isError } = useProduct(slug);

  const featRef = useRef<HTMLDivElement>(null);
  const techRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const relRef = useRef<HTMLDivElement>(null);
  const featInView = true;
  const techInView = true;
  const statsInView = true;
  const relInView = true;

  useEffect(() => {
    setMounted(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [slug]);

  // Resolve: live data → DEMO fallback → null
  const product: Product | null =
    liveProduct ??
    (isError || (!isLoading && !liveProduct)
      ? (DEMO.find((p) => p.slug === slug) ?? null)
      : null);

  const loading = isLoading && !product;

  if (loading) return <LoadingScreen />;
  if (!product) return <NotFound slug={slug} />;

  // Safe field reads
  const cc = CAT_COLOR[product.category] ?? "#818cf8";
  const gradient = CAT_GRADIENT[product.category] ?? CAT_GRADIENT["SaaS"];
  const badgeStyle = product.badge ? BADGE_STYLE[product.badge] : null;
  const price = safeNum(product.price);
  const originalPrice = safeNum(product.originalPrice);
  const hasDiscount = originalPrice > price;
  const discountPct = hasDiscount
    ? Math.round((1 - price / originalPrice) * 100)
    : 0;
  const rating = safeNum(product.rating);
  const reviews = safeNum(product.reviews);
  const sales = safeNum(product.sales);
  const features = safeArr(product.features);
  const techStack = safeArr(product.techStack);
  const requirements = safeArr(product.requirements);
  const platforms = safeArr(product.supportedPlatforms);
  const longDesc = product.longDescription ?? "";
  const paragraphs = longDesc
    .split("\n\n")
    .map((s) => s.trim())
    .filter(Boolean);

  // Related from DEMO (same category, different slug)
  const related = DEMO.filter(
    (p) => p.slug !== slug && p.category === product.category,
  ).slice(0, 2);

  return (
    <>
      <style>{CSS}</style>

      {/* ══════════════════════════════════════════
          HERO BANNER
      ══════════════════════════════════════════ */}
      <div className="pd-hero" style={{ background: gradient }}>
        <div className="pd-hero-grid" />
        <div
          className="pd-hero-glow"
          style={{
            background: `radial-gradient(ellipse 70% 60% at 50% 110%, ${cc}28, transparent)`,
          }}
        />

        <div
          className="pd-hero-inner"
          style={{
            opacity: mounted ? 1 : 0,
            transform: mounted ? "translateY(0)" : "translateY(20px)",
            transition: "opacity 0.6s ease 80ms, transform 0.6s ease 80ms",
          }}
        >
          {/* Breadcrumb */}
          <nav className="pd-breadcrumb">
            <Link to="/#store" className="pd-back-btn">
              <ArrowLeftIcon /> Back to Store
            </Link>
            <span className="pd-sep">/</span>
            <span style={{ fontSize: 13, fontWeight: 500, color: cc }}>
              {product.category}
            </span>
          </nav>

          {/* Two-column hero layout */}
          <div className="pd-hero-cols">
            {/* ── Left: info ── */}
            <div className="pd-hero-left">
              {/* Badge row */}
              <div className="pd-badge-row">
                <span
                  className="pd-cat-pill"
                  style={{
                    color: cc,
                    border: `1px solid ${cc}40`,
                    background: `${cc}15`,
                  }}
                >
                  {product.category}
                </span>
                {badgeStyle && product.badge && (
                  <span
                    className="pd-badge"
                    style={{
                      background: badgeStyle.bg,
                      color: badgeStyle.color,
                    }}
                  >
                    {product.badge}
                  </span>
                )}
                {product.popular && (
                  <span
                    className="pd-badge"
                    style={{
                      background: "rgba(245,158,11,0.15)",
                      color: "#f59e0b",
                      border: "1px solid rgba(245,158,11,0.3)",
                    }}
                  >
                    ★ Popular
                  </span>
                )}
                {product.version && (
                  <span className="pd-version-pill">v{product.version}</span>
                )}
              </div>

              <h1 className="pd-title">{product.title}</h1>
              <p className="pd-tagline">{product.shortDescription}</p>

              <Stars rating={rating} reviews={reviews} />

              {/* Meta row */}
              <div className="pd-meta-row">
                <div className="pd-meta-item">
                  <DownloadIcon color="rgba(255,255,255,0.4)" />
                  <span>
                    <strong style={{ color: "#fff" }}>
                      {sales.toLocaleString()}
                    </strong>{" "}
                    sales
                  </span>
                </div>
                <div className="pd-meta-item">
                  <BoltIcon color="rgba(255,255,255,0.4)" />
                  <span>Instant download</span>
                </div>
                {product.lastUpdated && (
                  <div className="pd-meta-item">
                    <CalendarIcon color="rgba(255,255,255,0.4)" />
                    <span>Updated {formatDate(product.lastUpdated)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* ── Right: purchase card ── */}
            <div className="pd-purchase-card">
              {/* Icon */}
              <div
                className="pd-purchase-icon"
                style={{ background: `${cc}15`, borderColor: `${cc}30` }}
              >
                <CatIcon category={product.category} size={52} />
              </div>

              {/* Price */}
              <div className="pd-price-row">
                <span className="pd-price">${price}</span>
                {hasDiscount && (
                  <>
                    <span className="pd-original-price">${originalPrice}</span>
                    <span className="pd-discount-badge">-{discountPct}%</span>
                  </>
                )}
              </div>

              {/* CTA */}
              <button
                className="pd-buy-btn"
                style={{ background: cc, boxShadow: `0 8px 28px ${cc}55` }}
                onClick={() => alert("Purchase flow coming soon!")}
              >
                <CartIcon /> Buy Now — ${price}
              </button>

              {/* Demo / Docs links */}
              {(product.demoUrl || product.docsUrl) && (
                <div style={{ display: "flex", gap: 8 }}>
                  {product.demoUrl && (
                    <a
                      href={product.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pd-quick-link"
                    >
                      <ExternalIcon size={12} /> Live Demo
                    </a>
                  )}
                  {product.docsUrl && (
                    <a
                      href={product.docsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pd-quick-link"
                    >
                      <DocsIcon size={12} /> Docs
                    </a>
                  )}
                </div>
              )}

              {/* Trust signals */}
              <div className="pd-trust">
                {[
                  { icon: <ShieldIcon />, text: "30-day money-back guarantee" },
                  {
                    icon: <LockIcon />,
                    text: `${product.licenseType ?? "Commercial"} license`,
                  },
                  { icon: <InfIcon />, text: "Lifetime access & updates" },
                ].map(({ icon, text }) => (
                  <div key={text} className="pd-trust-item">
                    <span style={{ color: cc, flexShrink: 0 }}>{icon}</span>
                    <span>{text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          CONTENT AREA
      ══════════════════════════════════════════ */}
      <div className="pd-content">
        <div className="pd-content-inner">
          {/* ── Stats bar ── */}
          <div className="pd-stats-bar" ref={statsRef}>
            {[
              {
                label: "Rating",
                value: `${rating.toFixed(1)} / 5`,
                icon: <StarFillIcon color={cc} />,
              },
              {
                label: "Reviews",
                value: reviews.toLocaleString(),
                icon: <MessageIcon color={cc} />,
              },
              {
                label: "Sales",
                value: sales.toLocaleString(),
                icon: <DownloadIcon color={cc} />,
              },
              {
                label: "License",
                value: product.licenseType ?? "Commercial",
                icon: <ShieldIcon color={cc} />,
              },
            ].map(({ label, value, icon }, i) => (
              <div
                key={label}
                className="pd-stat-item"
                style={{
                  opacity: statsInView ? 1 : 0,
                  transform: statsInView ? "translateY(0)" : "translateY(14px)",
                  transition: `opacity 0.5s ease ${i * 70}ms, transform 0.5s ease ${i * 70}ms`,
                }}
              >
                <div className="pd-stat-label">
                  {icon}
                  <span>{label}</span>
                </div>
                <div className="pd-stat-value">{value}</div>
              </div>
            ))}
          </div>

          {/* ── What's included ── */}
          {features.length > 0 && (
            <section className="pd-section" ref={featRef}>
              <div className="pd-section-head">
                <h2 className="pd-section-title">What's included</h2>
                <p className="pd-section-sub">
                  Everything you need to get started immediately.
                </p>
              </div>
              <div className="pd-features-grid">
                {features.map((f, i) => (
                  <div
                    key={i}
                    className="pd-feature-item"
                    style={{
                      opacity: featInView ? 1 : 0,
                      transform: featInView
                        ? "translateY(0)"
                        : "translateY(16px)",
                      transition: `opacity 0.5s ease ${i * 55}ms, transform 0.5s ease ${i * 55}ms`,
                    }}
                  >
                    <div
                      className="pd-feature-check"
                      style={{ background: `${cc}15`, borderColor: `${cc}35` }}
                    >
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke={cc}
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </div>
                    <span
                      style={{
                        fontSize: 14,
                        color: "var(--text-secondary)",
                        fontWeight: 500,
                      }}
                    >
                      {f}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ── About this product ── */}
          {paragraphs.length > 0 && (
            <section className="pd-section">
              <div className="pd-section-head">
                <h2 className="pd-section-title">About this product</h2>
              </div>
              <div className="pd-prose">
                {paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </section>
          )}

          {/* ── Tech Stack ── */}
          {techStack.length > 0 && (
            <section className="pd-section" ref={techRef}>
              <div className="pd-section-head">
                <h2 className="pd-section-title">Tech Stack</h2>
                <p className="pd-section-sub">
                  Technologies powering this product.
                </p>
              </div>
              <div className="pd-tech-grid">
                {techStack.map((t, i) => (
                  <div
                    key={i}
                    className="pd-tech-item"
                    style={{
                      opacity: techInView ? 1 : 0,
                      transform: techInView
                        ? "translateY(0)"
                        : "translateY(14px)",
                      transition: `opacity 0.45s ease ${i * 55}ms, transform 0.45s ease ${i * 55}ms`,
                    }}
                  >
                    <span className="pd-tech-dot" style={{ background: cc }} />
                    <span>{t}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ── Requirements & Platforms ── */}
          {(requirements.length > 0 || platforms.length > 0) && (
            <section className="pd-section">
              <div className="pd-section-head">
                <h2 className="pd-section-title">
                  Requirements & Compatibility
                </h2>
              </div>
              <div className="pd-req-grid">
                {requirements.length > 0 && (
                  <div className="pd-req-card">
                    <div className="pd-req-header">
                      <ChecklistIcon color={cc} />
                      <h3 className="pd-req-title">Requirements</h3>
                    </div>
                    <ul className="pd-req-list">
                      {requirements.map((r, i) => (
                        <li key={i} className="pd-req-item">
                          <span
                            className="pd-req-dot"
                            style={{ background: cc }}
                          />
                          {r}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {platforms.length > 0 && (
                  <div className="pd-req-card">
                    <div className="pd-req-header">
                      <MonitorIcon color={cc} />
                      <h3 className="pd-req-title">Supported Platforms</h3>
                    </div>
                    <div className="pd-platforms">
                      {platforms.map((p, i) => (
                        <span
                          key={i}
                          className="pd-platform-pill"
                          style={{
                            background: `${cc}12`,
                            border: `1px solid ${cc}35`,
                            color: cc,
                          }}
                        >
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* ── Links ── */}
          {(product.demoUrl || product.docsUrl) && (
            <section className="pd-section">
              <div className="pd-section-head">
                <h2 className="pd-section-title">Links</h2>
              </div>
              <div className="pd-links">
                {product.demoUrl && (
                  <a
                    href={product.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pd-link-card"
                  >
                    <div
                      className="pd-link-icon"
                      style={{ background: `${cc}12`, borderColor: `${cc}30` }}
                    >
                      <ExternalIcon size={20} color={cc} />
                    </div>
                    <div>
                      <div className="pd-link-title">Live Demo</div>
                      <div className="pd-link-sub">
                        See the product in action
                      </div>
                    </div>
                    <ArrowRightIcon />
                  </a>
                )}
                {product.docsUrl && (
                  <a
                    href={product.docsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pd-link-card"
                  >
                    <div
                      className="pd-link-icon"
                      style={{ background: `${cc}12`, borderColor: `${cc}30` }}
                    >
                      <DocsIcon size={20} color={cc} />
                    </div>
                    <div>
                      <div className="pd-link-title">Documentation</div>
                      <div className="pd-link-sub">
                        Setup guides and API reference
                      </div>
                    </div>
                    <ArrowRightIcon />
                  </a>
                )}
              </div>
            </section>
          )}

          {/* ── Related products ── */}
          {related.length > 0 && (
            <section className="pd-section" ref={relRef}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <h2 className="pd-section-title" style={{ marginBottom: 0 }}>
                  More Products
                </h2>
                <Link
                  to="/#store"
                  style={{
                    fontSize: 13,
                    color: cc,
                    fontWeight: 500,
                    textDecoration: "none",
                  }}
                >
                  View all →
                </Link>
              </div>
              <div className="pd-related-grid">
                {related.map((p, i) => {
                  const rc = CAT_COLOR[p.category] ?? "#818cf8";
                  const rp = safeNum(p.price);
                  const rop = safeNum(p.originalPrice);
                  return (
                    <Link
                      key={p.slug}
                      to={`/store/${p.slug}`}
                      className="pd-related-card"
                      style={{
                        opacity: relInView ? 1 : 0,
                        transform: relInView
                          ? "translateY(0)"
                          : "translateY(20px)",
                        transition: `opacity 0.5s ease ${i * 100}ms, transform 0.5s ease ${i * 100}ms`,
                      }}
                    >
                      <div
                        className="pd-related-thumb"
                        style={{
                          background:
                            CAT_GRADIENT[p.category] ?? CAT_GRADIENT["SaaS"],
                        }}
                      >
                        <CatIcon category={p.category} size={36} />
                      </div>
                      <div className="pd-related-body">
                        <span className="pd-related-cat" style={{ color: rc }}>
                          {p.category}
                        </span>
                        <h4 className="pd-related-title">{p.title}</h4>
                        <p className="pd-related-desc">
                          {(p.shortDescription ?? "").slice(0, 72)}…
                        </p>
                        <div className="pd-related-footer">
                          <div
                            style={{
                              display: "flex",
                              alignItems: "baseline",
                              gap: 6,
                            }}
                          >
                            <span
                              style={{
                                fontSize: 17,
                                fontWeight: 800,
                                color: "var(--text-primary)",
                              }}
                            >
                              ${rp}
                            </span>
                            {rop > rp && (
                              <span
                                style={{
                                  fontSize: 12,
                                  color: "var(--text-faint)",
                                  textDecoration: "line-through",
                                }}
                              >
                                ${rop}
                              </span>
                            )}
                          </div>
                          {p.badge && BADGE_STYLE[p.badge] && (
                            <span
                              style={{
                                fontSize: 10,
                                fontWeight: 700,
                                padding: "2px 8px",
                                borderRadius: 99,
                                background: BADGE_STYLE[p.badge].bg,
                                color: BADGE_STYLE[p.badge].color,
                              }}
                            >
                              {p.badge}
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────
// CSS
// ─────────────────────────────────────────────────────────────────
const CSS = `
/* ── Hero ── */
.pd-hero {
  padding: calc(var(--nav-height, 72px)) 24px 72px;
  position: relative; overflow: hidden;
  min-height: 480px; display: flex; align-items: flex-end;
}
.pd-hero-grid {
  position: absolute; inset: 0; pointer-events: none;
  background-image:
    linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
  background-size: 40px 40px;
}
.pd-hero-glow { position: absolute; inset: 0; pointer-events: none; }
.pd-hero-inner {
  position: relative; z-index: 1;
  max-width: 1100px; margin: 0 auto; width: 100%;
  display: flex; flex-direction: column; gap: 28px;
}

/* Breadcrumb */
.pd-breadcrumb { display: flex; align-items: center; gap: 10px; }
.pd-back-btn {
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 13px; font-weight: 500; color: rgba(255,255,255,0.55);
  text-decoration: none; transition: color 180ms;
}
.pd-back-btn:hover { color: #fff; }
.pd-sep { color: rgba(255,255,255,0.25); font-size: 13px; }

/* Two-col hero */
.pd-hero-cols {
  display: grid; grid-template-columns: 1fr 360px;
  gap: 48px; align-items: start;
}
@media (max-width: 900px) { .pd-hero-cols { grid-template-columns: 1fr; } }
.pd-hero-left { display: flex; flex-direction: column; gap: 20px; }

/* Badges */
.pd-badge-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.pd-cat-pill { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.07em; border-radius: 99px; padding: 3px 12px; }
.pd-badge    { font-size: 11px; font-weight: 700; border-radius: 99px; padding: 4px 12px; letter-spacing: 0.03em; }
.pd-version-pill {
  font-size: 11px; font-weight: 500; padding: 3px 10px; border-radius: 99px;
  background: rgba(255,255,255,0.1); color: rgba(255,255,255,0.55);
  border: 1px solid rgba(255,255,255,0.15);
}

.pd-title {
  font-size: clamp(1.9rem, 4vw, 3rem);
  font-weight: 800; color: #fff;
  letter-spacing: -0.04em; line-height: 1.1;
}
.pd-tagline {
  font-size: 15px; color: rgba(255,255,255,0.7);
  max-width: 540px; line-height: 1.75;
}
@media (max-width: 640px) { .pd-tagline { font-size: 14px; } }

/* Meta row */
.pd-meta-row { display: flex; gap: 20px; flex-wrap: wrap; }
.pd-meta-item {
  display: flex; align-items: center; gap: 8px;
  font-size: 13px; color: rgba(255,255,255,0.6);
}

/* Purchase card */
.pd-purchase-card {
  background: var(--bg-card); border: 1px solid var(--border-default);
  border-radius: var(--radius-xl, 16px); padding: 24px 22px;
  display: flex; flex-direction: column; gap: 14px;
  box-shadow: 0 24px 60px rgba(0,0,0,0.4);
  backdrop-filter: blur(16px);
}
.pd-purchase-icon {
  width: 76px; height: 76px; border-radius: 18px;
  border: 1px solid; display: flex; align-items: center; justify-content: center;
}

/* Price */
.pd-price-row { display: flex; align-items: baseline; gap: 10px; margin-top: 4px; }
.pd-price { font-size: 40px; font-weight: 900; color: var(--text-primary); letter-spacing: -0.04em; }
.pd-original-price { font-size: 18px; color: var(--text-faint); text-decoration: line-through; }
.pd-discount-badge {
  font-size: 12px; font-weight: 700; padding: 3px 8px; border-radius: 99px;
  background: rgba(34,197,94,0.12); color: #22c55e;
  border: 1px solid rgba(34,197,94,0.25);
}

/* Buy button */
.pd-buy-btn {
  display: flex; align-items: center; justify-content: center; gap: 10px;
  padding: 14px 24px; border-radius: var(--radius-md, 10px);
  border: none; cursor: pointer; font-family: var(--font-sans);
  font-size: 15px; font-weight: 700; color: #fff;
  transition: filter 200ms, transform 200ms; width: 100%;
}
.pd-buy-btn:hover { filter: brightness(1.12); transform: translateY(-2px); }
.pd-buy-btn:active { transform: scale(0.98); }

/* Quick links */
.pd-quick-link {
  flex: 1; display: flex; align-items: center; justify-content: center; gap: 6px;
  padding: 9px 10px; border-radius: var(--radius-md, 10px);
  border: 1px solid var(--border-default); background: var(--bg-surface);
  color: var(--text-muted); font-size: 12px; font-weight: 500;
  text-decoration: none; transition: all 150ms;
}
.pd-quick-link:hover { border-color: var(--accent-primary); color: var(--accent-primary-h); }

/* Trust */
.pd-trust { display: flex; flex-direction: column; gap: 8px; margin-top: 4px; padding-top: 12px; border-top: 1px solid var(--border-subtle); }
.pd-trust-item { display: flex; align-items: center; gap: 10px; font-size: 13px; color: var(--text-muted); }

/* ── Content ── */
.pd-content { background: var(--bg-page); padding: 60px 24px 100px; }
.pd-content-inner { max-width: 1100px; margin: 0 auto; display: flex; flex-direction: column; gap: 56px; }

/* Section */
.pd-section { display: flex; flex-direction: column; gap: 20px; }
.pd-section-head { display: flex; flex-direction: column; gap: 6px; }
.pd-section-title { font-size: 20px; font-weight: 700; color: var(--text-primary); letter-spacing: -0.02em; margin: 0; }
.pd-section-sub { font-size: 14px; color: var(--text-muted); margin: 0; }

/* Stats bar */
.pd-stats-bar {
  display: grid; grid-template-columns: repeat(4, 1fr);
  gap: 1px; background: var(--border-default);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-xl, 16px); overflow: hidden;
}
@media (max-width: 640px) { .pd-stats-bar { grid-template-columns: repeat(2, 1fr); } }
.pd-stat-item { padding: 22px 20px; background: var(--bg-card); display: flex; flex-direction: column; gap: 6px; }
.pd-stat-label {
  display: flex; align-items: center; gap: 7px;
  font-size: 11px; font-weight: 600; color: var(--text-faint);
  text-transform: uppercase; letter-spacing: 0.07em;
}
.pd-stat-value { font-size: 20px; font-weight: 800; color: var(--text-primary); letter-spacing: -0.02em; }

/* Features */
.pd-features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 10px;
}
@media (max-width: 480px) { .pd-features-grid { grid-template-columns: 1fr; } }
.pd-feature-item {
  display: flex; align-items: center; gap: 12px;
  padding: 13px 15px;
  background: var(--bg-card); border: 1px solid var(--border-default);
  border-radius: var(--radius-md, 10px); transition: border-color 180ms;
}
.pd-feature-item:hover { border-color: var(--border-strong); }
.pd-feature-check {
  width: 26px; height: 26px; border-radius: 7px; border: 1px solid;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}

/* Prose */
.pd-prose { display: flex; flex-direction: column; gap: 16px; }
.pd-prose p { font-size: 15px; color: var(--text-secondary); line-height: 1.8; margin: 0; }
@media (max-width: 640px) { .pd-prose p { font-size: 14px; } }

/* Tech */
.pd-tech-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 10px; }
.pd-tech-item {
  display: flex; align-items: center; gap: 10px; padding: 11px 14px;
  background: var(--bg-card); border: 1px solid var(--border-default);
  border-radius: var(--radius-md, 10px);
  font-size: 13px; font-weight: 500; color: var(--text-secondary);
  transition: border-color 180ms, color 180ms;
}
.pd-tech-item:hover { border-color: var(--accent-primary); color: var(--text-primary); }
.pd-tech-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }

/* Requirements */
.pd-req-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; }
.pd-req-card {
  background: var(--bg-card); border: 1px solid var(--border-default);
  border-radius: var(--radius-xl, 16px); padding: 20px;
  display: flex; flex-direction: column; gap: 14px;
}
.pd-req-header { display: flex; align-items: center; gap: 10px; }
.pd-req-title { font-size: 14px; font-weight: 600; color: var(--text-primary); margin: 0; }
.pd-req-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px; }
.pd-req-item { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--text-secondary); }
.pd-req-dot { width: 5px; height: 5px; border-radius: 50%; flex-shrink: 0; }
.pd-platforms { display: flex; flex-wrap: wrap; gap: 7px; }
.pd-platform-pill { font-size: 12px; font-weight: 500; padding: 4px 12px; border-radius: 99px; }

/* Links */
.pd-links { display: flex; flex-direction: column; gap: 12px; }
.pd-link-card {
  display: flex; align-items: center; gap: 16px;
  padding: 16px 18px; border-radius: var(--radius-xl, 16px);
  background: var(--bg-card); border: 1px solid var(--border-default);
  text-decoration: none; transition: border-color 180ms, box-shadow 180ms;
}
.pd-link-card:hover { border-color: var(--accent-primary); box-shadow: var(--shadow-md); }
.pd-link-icon {
  width: 42px; height: 42px; border-radius: var(--radius-lg);
  border: 1px solid; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.pd-link-card > svg:last-child { margin-left: auto; color: var(--text-faint); flex-shrink: 0; }
.pd-link-title { font-size: 14px; font-weight: 600; color: var(--text-primary); }
.pd-link-sub { font-size: 12px; color: var(--text-muted); margin-top: 2px; }

/* Related */
.pd-related-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
@media (max-width: 600px) { .pd-related-grid { grid-template-columns: 1fr; } }
.pd-related-card {
  background: var(--bg-card); border: 1px solid var(--border-default);
  border-radius: var(--radius-xl, 16px); overflow: hidden;
  text-decoration: none; display: flex; flex-direction: column;
  transition: border-color 200ms, box-shadow 200ms, transform 200ms;
}
.pd-related-card:hover { border-color: var(--border-strong); box-shadow: var(--shadow-md); transform: translateY(-3px); }
.pd-related-thumb { height: 110px; display: flex; align-items: center; justify-content: center; }
.pd-related-body { padding: 14px 16px; display: flex; flex-direction: column; gap: 4px; }
.pd-related-cat  { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.07em; }
.pd-related-title { font-size: 14px; font-weight: 600; color: var(--text-primary); letter-spacing: -0.01em; line-height: 1.3; }
.pd-related-desc  { font-size: 12px; color: var(--text-muted); line-height: 1.55; }
.pd-related-footer { display: flex; align-items: center; justify-content: space-between; margin-top: 8px; }
`;

// ─────────────────────────────────────────────────────────────────
// Icons — all inline SVG, no external dependency
// ─────────────────────────────────────────────────────────────────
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
function CartIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </svg>
  );
}
function ExternalIcon({
  size = 14,
  color = "currentColor",
}: {
  size?: number;
  color?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}
function DocsIcon({
  size = 14,
  color = "currentColor",
}: {
  size?: number;
  color?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  );
}
function ShieldIcon({ color = "currentColor" }: { color?: string }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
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
function InfIcon() {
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
      <path d="M12 12c-2-2.5-4-4-6-4a4 4 0 0 0 0 8c2 0 4-1.5 6-4z" />
      <path d="M12 12c2 2.5 4 4 6 4a4 4 0 0 0 0-8c-2 0-4 1.5-6 4z" />
    </svg>
  );
}
function DownloadIcon({ color = "currentColor" }: { color?: string }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}
function BoltIcon({ color = "currentColor" }: { color?: string }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
    </svg>
  );
}
function CalendarIcon({ color = "currentColor" }: { color?: string }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}
function StarFillIcon({ color = "currentColor" }: { color?: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill={color} stroke="none">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}
function MessageIcon({ color = "currentColor" }: { color?: string }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}
function ChecklistIcon({ color = "currentColor" }: { color?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 11l3 3L22 4" />
      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
    </svg>
  );
}
function MonitorIcon({ color = "currentColor" }: { color?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <path d="M8 21h8M12 17v4" />
    </svg>
  );
}
