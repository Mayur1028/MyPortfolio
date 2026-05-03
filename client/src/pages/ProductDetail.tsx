// src/pages/ProductDetail.tsx
// Updated to consume all new schema fields:
//   shortDescription, longDescription, techStack, previewImages,
//   demoUrl, docsUrl, version, lastUpdated, requirements,
//   supportedPlatforms, licenseType
// Uses useProduct hook for live data + DEMO fallback.

import { useParams, Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { useProduct } from "../hooks/useProducts";
import type { Product } from "../types/index";

// ── DEMO fallback ─────────────────────────────────────────────────────────────
const DEMO: Product[] = [
  {
    id: 1,
    slug: "finxl-wms-pro",
    title: "FinXL WMS Pro",

    shortDescription:
      "Modern warehouse management system with real-time inventory tracking and analytics.",

    longDescription: `FinXL WMS Pro is a full-featured warehouse management system designed to streamline inventory operations and logistics workflows.

It provides real-time inventory tracking, automated stock updates, and role-based access control for teams. Built with modern technologies, the system ensures scalability, performance, and ease of use.

With intuitive dashboards and analytics, businesses can monitor stock levels, optimize supply chains, and reduce operational errors effectively.`,

    category: "SaaS",
    price: 49.99,
    originalPrice: 79.99,
    badge: "Best Seller",

    features: [
      "Real-time inventory tracking",
      "Automated stock alerts",
      "Role-based access control",
      "Analytics dashboard",
      "Multi-warehouse support",
    ],

    techStack: [
      "React",
      "TypeScript",
      "Node.js",
      "Express",
      "Prisma",
      "PostgreSQL",
    ],

    previewImages: [],
    demoUrl: "https://demo.example.com",
    docsUrl: "https://docs.example.com",

    version: "1.0.0",
    lastUpdated: "2025-05-01T00:00:00.000Z",

    requirements: ["Node.js 18+", "PostgreSQL 14+"],
    supportedPlatforms: ["Web", "Cloud"],

    licenseType: "Commercial",

    rating: 4.8,
    reviews: 124,
    sales: 980,
    popular: true,
    createdAt: new Date().toISOString(),
  },

  {
    id: 2,
    slug: "inventory-dashboard-template",
    title: "Inventory Dashboard Template",

    shortDescription:
      "Clean and responsive admin dashboard template for inventory systems.",

    longDescription: `A modern dashboard template built for inventory and warehouse applications.

It includes reusable UI components, responsive layouts, and pre-built charts for analytics. Designed for developers who want to quickly build internal tools or SaaS dashboards.`,

    category: "Templates",
    price: 19.99,
    originalPrice: 29.99,
    badge: "New",

    features: [
      "Responsive UI",
      "Dark & light mode",
      "Charts & analytics",
      "Reusable components",
    ],

    techStack: ["React", "Tailwind CSS", "Recharts"],

    previewImages: [],
    demoUrl: null,
    docsUrl: null,

    version: "1.2.0",
    lastUpdated: "2025-04-10T00:00:00.000Z",

    requirements: ["Node.js 16+"],
    supportedPlatforms: ["Web"],

    licenseType: "Personal",

    rating: 4.6,
    reviews: 58,
    sales: 340,
    popular: false,
    createdAt: new Date().toISOString(),
  },

  {
    id: 3,
    slug: "warehouse-api-starter",
    title: "Warehouse API Starter Kit",

    shortDescription:
      "Production-ready backend starter for warehouse and inventory systems.",

    longDescription: `A complete backend starter kit for warehouse and logistics systems.

Includes REST APIs, authentication, and scalable architecture using Node.js and Prisma. Ideal for developers building inventory or supply chain platforms.`,

    category: "Source Code",
    price: 29.99,
    originalPrice: 49.99,
    badge: "Premium",

    features: [
      "RESTful API structure",
      "JWT authentication",
      "Prisma ORM setup",
      "Modular architecture",
    ],

    techStack: ["Node.js", "Express", "Prisma", "PostgreSQL"],

    previewImages: [],
    demoUrl: null,
    docsUrl: "https://docs.example.com",

    version: "1.0.0",
    lastUpdated: "2025-03-20T00:00:00.000Z",

    requirements: ["Node.js 18+"],
    supportedPlatforms: ["Backend"],

    licenseType: "MIT",

    rating: 4.9,
    reviews: 76,
    sales: 510,
    popular: true,
    createdAt: new Date().toISOString(),
  },
];

// ── Config ────────────────────────────────────────────────────────────────────
const CAT_COLORS: Record<string, string> = {
  SaaS: "#818cf8",
  Templates: "#38bdf8",
  "Source Code": "#34d399",
};
const CAT_GRADIENTS: Record<string, string> = {
  SaaS: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 40%, #312e81 100%)",
  Templates: "linear-gradient(135deg, #0f172a 0%, #0c1a2e 40%, #0f4c75 100%)",
  "Source Code":
    "linear-gradient(135deg, #0f172a 0%, #0d2318 40%, #064e3b 100%)",
};
const BADGE_STYLES: Record<string, { bg: string; color: string }> = {
  "Best Seller": { bg: "#22c55e", color: "#fff" },
  New: { bg: "#6366f1", color: "#fff" },
  Premium: { bg: "#f59e0b", color: "#fff" },
};

// ── Helpers ───────────────────────────────────────────────────────────────────
function useInView(threshold = 0.1) {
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

function formatDate(iso: string | null) {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

// ── Star rating ───────────────────────────────────────────────────────────────
function StarRating({ rating, reviews }: { rating: number; reviews: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div style={{ display: "flex", gap: 2 }}>
        {Array.from({ length: 5 }).map((_, i) => (
          <svg
            key={i}
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill={i < Math.floor(rating) ? "#f59e0b" : "none"}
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
        {rating.toFixed(1)}
      </span>
      <span style={{ fontSize: 13, color: "var(--text-muted)" }}>
        ({reviews} reviews)
      </span>
    </div>
  );
}

// ── Category icon ─────────────────────────────────────────────────────────────
function CategoryIcon({
  category,
  size = 48,
}: {
  category: string;
  size?: number;
}) {
  const cc = CAT_COLORS[category] ?? "#818cf8";
  if (category === "SaaS")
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
        <path d="M8 21h8M12 17v4" />
        <path d="M6 8h4M6 11h8" />
      </svg>
    );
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
}

// ── MAIN ──────────────────────────────────────────────────────────────────────
export default function ProductDetail() {
  const { id: slugParam } = useParams<{ id: string }>();
  const slug = slugParam ?? "";

  const [mounted, setMounted] = useState(false);
  const { data: liveProduct, isLoading, isError } = useProduct(slug);
  const { ref: featRef, inView: featInView } = useInView(0);
  const { ref: techRef, inView: techInView } = useInView(0);
  const { ref: relRef, inView: relInView } = useInView(0);

  useEffect(() => {
    setMounted(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [slug]);

  // Resolve product: live → demo fallback → null
  const product: Product | null =
    liveProduct ??
    (isError || (!isLoading && !liveProduct)
      ? (DEMO.find((p) => p.slug === slug) ?? null)
      : null);

  const loading = isLoading && !product;

  // ── Loading ────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div
        style={{
          minHeight: "60vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
          }}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--accent-primary)"
            strokeWidth="2.5"
            strokeLinecap="round"
            style={{ animation: "spin 0.7s linear infinite" }}
          >
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
          </svg>
          <p style={{ fontSize: 14, color: "var(--text-muted)" }}>
            Loading product…
          </p>
        </div>
      </div>
    );
  }

  // ── Not found ──────────────────────────────────────────────────────────────
  if (!product) {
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
          style={{
            fontSize: 24,
            fontWeight: 700,
            color: "var(--text-primary)",
          }}
        >
          Product not found
        </h1>
        <p style={{ color: "var(--text-muted)" }}>
          The product "{slug}" doesn't exist or has been removed.
        </p>
        <Link to="/#store" className="btn btn-primary" style={{ fontSize: 14 }}>
          ← Back to Store
        </Link>
      </div>
    );
  }

  const cc = CAT_COLORS[product.category] ?? "#818cf8";
  const gradient = CAT_GRADIENTS[product.category] ?? CAT_GRADIENTS["SaaS"];
  const badgeStyle = product.badge ? BADGE_STYLES[product.badge] : null;
  const hasDiscount = product.originalPrice > product.price;
  const discountPct = hasDiscount
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0;
  const techStack = product.techStack ?? [];
  const requirements = product.requirements ?? [];
  const platforms = product.supportedPlatforms ?? [];
  const longDesc = product.longDescription ?? "";
  const paragraphs = longDesc
    .split("\n\n")
    .map((s) => s.trim())
    .filter(Boolean);
  const relatedProducts = DEMO.filter(
    (p) => p.slug !== slug && p.category === product.category,
  ).slice(0, 2);

  return (
    <>
      <style>{DETAIL_CSS}</style>

      {/* ── HERO ── */}
      <div className="pd-hero" style={{ background: gradient }}>
        <div className="pd-hero-grid" />
        <div
          className="pd-hero-glow"
          style={{
            background: `radial-gradient(ellipse 60% 60% at 50% 100%, ${cc}20, transparent)`,
          }}
        />

        <div
          className="pd-hero-inner"
          style={{
            opacity: mounted ? 1 : 0,
            transform: mounted ? "translateY(0)" : "translateY(24px)",
            transition: "opacity 0.6s ease 80ms, transform 0.6s ease 80ms",
          }}
        >
          {/* Breadcrumb */}
          <div className="pd-breadcrumb">
            <Link to="/#store" className="pd-back-btn">
              <ArrowLeftIcon /> Back to Store
            </Link>
            <span className="pd-sep">/</span>
            <span style={{ color: cc, fontSize: 13, fontWeight: 500 }}>
              {product.category}
            </span>
          </div>

          {/* Two-column layout */}
          <div className="pd-hero-cols">
            {/* Left */}
            <div className="pd-hero-left">
              {/* Badges row */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  flexWrap: "wrap",
                }}
              >
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    color: cc,
                    border: `1px solid ${cc}40`,
                    background: `${cc}15`,
                    borderRadius: 99,
                    padding: "3px 12px",
                  }}
                >
                  {product.category}
                </span>
                {badgeStyle && product.badge && (
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      padding: "4px 12px",
                      borderRadius: 99,
                      background: badgeStyle.bg,
                      color: badgeStyle.color,
                      letterSpacing: "0.03em",
                    }}
                  >
                    {product.badge}
                  </span>
                )}
                {product.popular && (
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      padding: "4px 10px",
                      borderRadius: 99,
                      background: "rgba(245,158,11,0.15)",
                      color: "#f59e0b",
                      border: "1px solid rgba(245,158,11,0.3)",
                    }}
                  >
                    ★ Popular
                  </span>
                )}
                {product.version && (
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 500,
                      padding: "3px 10px",
                      borderRadius: 99,
                      background: "rgba(255,255,255,0.1)",
                      color: "rgba(255,255,255,0.6)",
                      border: "1px solid rgba(255,255,255,0.15)",
                    }}
                  >
                    v{product.version}
                  </span>
                )}
              </div>

              <h1 className="pd-title">{product.title}</h1>
              <p className="pd-tagline">{product.shortDescription}</p>

              <StarRating rating={product.rating} reviews={product.reviews} />

              {/* Stats */}
              <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <DownloadIcon color="rgba(255,255,255,0.4)" />
                  <span
                    style={{ fontSize: 13, color: "rgba(255,255,255,0.6)" }}
                  >
                    <strong style={{ color: "#fff" }}>
                      {product.sales.toLocaleString()}
                    </strong>{" "}
                    sales
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <InstantIcon color="rgba(255,255,255,0.4)" />
                  <span
                    style={{ fontSize: 13, color: "rgba(255,255,255,0.6)" }}
                  >
                    Instant download
                  </span>
                </div>
                {product.lastUpdated && (
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 8 }}
                  >
                    <CalendarIcon color="rgba(255,255,255,0.4)" />
                    <span
                      style={{ fontSize: 13, color: "rgba(255,255,255,0.6)" }}
                    >
                      Updated {formatDate(product.lastUpdated)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Right: purchase card */}
            <div className="pd-purchase-card">
              <div
                className="pd-purchase-icon"
                style={{ background: `${cc}15`, borderColor: `${cc}30` }}
              >
                <CategoryIcon category={product.category} size={52} />
              </div>

              {/* Price */}
              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  gap: 10,
                  marginTop: 4,
                }}
              >
                <span
                  style={{
                    fontSize: 40,
                    fontWeight: 900,
                    color: "var(--text-primary)",
                    letterSpacing: "-0.04em",
                  }}
                >
                  ${product.price}
                </span>
                {hasDiscount && (
                  <>
                    <span
                      style={{
                        fontSize: 18,
                        color: "var(--text-faint)",
                        textDecoration: "line-through",
                      }}
                    >
                      ${product.originalPrice}
                    </span>
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        padding: "3px 8px",
                        borderRadius: 99,
                        background: "rgba(34,197,94,0.12)",
                        color: "#22c55e",
                        border: "1px solid rgba(34,197,94,0.25)",
                      }}
                    >
                      -{discountPct}%
                    </span>
                  </>
                )}
              </div>

              {/* Buy button */}
              <button
                className="pd-buy-btn"
                style={{ background: cc, boxShadow: `0 8px 24px ${cc}50` }}
                onClick={() => alert("Purchase flow coming soon!")}
              >
                <CartIcon /> Buy Now — ${product.price}
              </button>

              {/* Demo/docs quick links */}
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
                      <DocsIcon /> Docs
                    </a>
                  )}
                </div>
              )}

              {/* Trust */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                  marginTop: 4,
                  paddingTop: 12,
                  borderTop: "1px solid var(--border-subtle)",
                }}
              >
                {[
                  { icon: <ShieldIcon />, text: "30-day money-back guarantee" },
                  {
                    icon: <LockIcon />,
                    text: `${product.licenseType} license`,
                  },
                  { icon: <InfinityIcon />, text: "Lifetime access & updates" },
                ].map(({ icon, text }) => (
                  <div
                    key={text}
                    style={{ display: "flex", alignItems: "center", gap: 10 }}
                  >
                    <span style={{ color: cc, flexShrink: 0 }}>{icon}</span>
                    <span style={{ fontSize: 13, color: "var(--text-muted)" }}>
                      {text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── CONTENT ── */}
      <div className="pd-content">
        <div className="pd-content-inner">
          {/* ── Stats bar ── */}
          <div className="pd-stats-bar">
            {[
              {
                label: "Rating",
                value: `${product.rating}/5.0`,
                icon: <StarSmIcon color={cc} />,
              },
              {
                label: "Reviews",
                value: product.reviews.toLocaleString(),
                icon: <MessageIcon color={cc} />,
              },
              {
                label: "Sales",
                value: product.sales.toLocaleString(),
                icon: <DownloadIcon color={cc} />,
              },
              {
                label: "License",
                value: product.licenseType ?? "Commercial",
                icon: <ShieldIcon color={cc} />,
              },
            ].map(({ label, value, icon }) => (
              <div key={label} className="pd-stat-item">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    marginBottom: 6,
                  }}
                >
                  {icon}
                  <span
                    style={{
                      fontSize: 11,
                      color: "var(--text-faint)",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                    }}
                  >
                    {label}
                  </span>
                </div>
                <span
                  style={{
                    fontSize: 20,
                    fontWeight: 800,
                    color: "var(--text-primary)",
                    letterSpacing: "-0.02em",
                  }}
                >
                  {value}
                </span>
              </div>
            ))}
          </div>

          {/* ── Features ── */}
          {product.features.length > 0 && (
            <section className="pd-section" ref={featRef}>
              <h2 className="pd-section-title">What's included</h2>
              <p className="pd-section-sub">
                Everything you need to get started immediately.
              </p>
              <div className="pd-features-grid">
                {product.features.map((f, i) => (
                  <div
                    key={f}
                    className="pd-feature-item"
                    style={{
                      opacity: featInView ? 1 : 0,
                      transform: featInView
                        ? "translateY(0)"
                        : "translateY(16px)",
                      transition: `opacity 0.5s ease ${i * 50}ms, transform 0.5s ease ${i * 50}ms`,
                    }}
                  >
                    <div
                      className="pd-feature-check"
                      style={{ background: `${cc}15`, borderColor: `${cc}30` }}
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

          {/* ── Description ── */}
          {longDesc && (
            <section className="pd-section">
              <h2 className="pd-section-title">About this product</h2>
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
              <h2 className="pd-section-title">Tech Stack</h2>
              <p className="pd-section-sub">
                Technologies used to build this product.
              </p>
              <div className="pd-tech-grid">
                {techStack.map((t, i) => (
                  <div
                    key={t}
                    className="pd-tech-item"
                    style={{
                      opacity: techInView ? 1 : 0,
                      transform: techInView
                        ? "translateY(0)"
                        : "translateY(14px)",
                      transition: `opacity 0.45s ease ${i * 55}ms, transform 0.45s ease ${i * 55}ms`,
                    }}
                  >
                    <div
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        background: cc,
                        flexShrink: 0,
                      }}
                    />
                    <span>{t}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ── Requirements & Platforms ── */}
          {(requirements.length > 0 || platforms.length > 0) && (
            <section className="pd-section">
              <h2 className="pd-section-title">Requirements & Compatibility</h2>
              <div className="pd-req-grid">
                {requirements.length > 0 && (
                  <div className="pd-req-card">
                    <div className="pd-req-header">
                      <RequirementsIcon color={cc} />
                      <h3
                        style={{
                          fontSize: 14,
                          fontWeight: 600,
                          color: "var(--text-primary)",
                        }}
                      >
                        Requirements
                      </h3>
                    </div>
                    <ul className="pd-req-list">
                      {requirements.map((r) => (
                        <li
                          key={r}
                          style={{
                            fontSize: 13,
                            color: "var(--text-secondary)",
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                          }}
                        >
                          <span
                            style={{
                              width: 5,
                              height: 5,
                              borderRadius: "50%",
                              background: cc,
                              flexShrink: 0,
                            }}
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
                      <PlatformIcon color={cc} />
                      <h3
                        style={{
                          fontSize: 14,
                          fontWeight: 600,
                          color: "var(--text-primary)",
                        }}
                      >
                        Supported Platforms
                      </h3>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: 7,
                        marginTop: 4,
                      }}
                    >
                      {platforms.map((p) => (
                        <span
                          key={p}
                          style={{
                            fontSize: 12,
                            fontWeight: 500,
                            padding: "4px 12px",
                            borderRadius: 99,
                            background: `${cc}10`,
                            border: `1px solid ${cc}30`,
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
              <h2 className="pd-section-title">Links</h2>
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
                      style={{ background: `${cc}10`, borderColor: `${cc}25` }}
                    >
                      <ExternalIcon size={20} color={cc} />
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: 14,
                          fontWeight: 600,
                          color: "var(--text-primary)",
                        }}
                      >
                        Live Demo
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: "var(--text-muted)",
                          marginTop: 2,
                        }}
                      >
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
                      style={{ background: `${cc}10`, borderColor: `${cc}25` }}
                    >
                      <DocsIcon size={20} color={cc} />
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: 14,
                          fontWeight: 600,
                          color: "var(--text-primary)",
                        }}
                      >
                        Documentation
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: "var(--text-muted)",
                          marginTop: 2,
                        }}
                      >
                        Setup guides and API reference
                      </div>
                    </div>
                    <ArrowRightIcon />
                  </a>
                )}
              </div>
            </section>
          )}

          {/* ── Related ── */}
          {relatedProducts.length > 0 && (
            <section className="pd-section" ref={relRef}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 0,
                }}
              >
                <h2 className="pd-section-title" style={{ marginBottom: 0 }}>
                  More Products
                </h2>
                <Link
                  to="/#store"
                  style={{
                    fontSize: 13,
                    color: "var(--accent-primary-h)",
                    fontWeight: 500,
                    textDecoration: "none",
                  }}
                >
                  View all →
                </Link>
              </div>
              <div className="pd-related-grid">
                {relatedProducts.map((p, i) => {
                  const rc = CAT_COLORS[p.category] ?? "#818cf8";
                  const hasDisc = p.originalPrice > p.price;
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
                            CAT_GRADIENTS[p.category] ?? CAT_GRADIENTS["SaaS"],
                        }}
                      >
                        <CategoryIcon category={p.category} size={36} />
                      </div>
                      <div className="pd-related-body">
                        <span className="pd-related-cat" style={{ color: rc }}>
                          {p.category}
                        </span>
                        <h4 className="pd-related-title">{p.title}</h4>
                        <p className="pd-related-desc">
                          {p.shortDescription.slice(0, 72)}…
                        </p>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            marginTop: 8,
                          }}
                        >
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
                              ${p.price}
                            </span>
                            {hasDisc && (
                              <span
                                style={{
                                  fontSize: 12,
                                  color: "var(--text-faint)",
                                  textDecoration: "line-through",
                                }}
                              >
                                ${p.originalPrice}
                              </span>
                            )}
                          </div>
                          {p.badge && (
                            <span
                              style={{
                                fontSize: 10,
                                fontWeight: 700,
                                padding: "2px 8px",
                                borderRadius: 99,
                                background: BADGE_STYLES[p.badge]?.bg,
                                color: BADGE_STYLES[p.badge]?.color,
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

// ── CSS ───────────────────────────────────────────────────────────────────────
const DETAIL_CSS = `
/* ── Hero ── */
.pd-hero {
  padding: calc(var(--nav-height) + 64px) 24px 72px;
  position: relative; overflow: hidden;
  min-height: 480px; display: flex; align-items: flex-end;
}
.pd-hero-grid {
  position: absolute; inset: 0;
  background-image: linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
  background-size: 40px 40px;
}
.pd-hero-glow { position: absolute; inset: 0; pointer-events: none; }
.pd-hero-inner {
  position: relative; z-index: 1;
  max-width: 1100px; margin: 0 auto; width: 100%;
  display: flex; flex-direction: column; gap: 28px;
}
.pd-breadcrumb { display: flex; align-items: center; gap: 10px; }
.pd-back-btn {
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 13px; font-weight: 500; color: rgba(255,255,255,0.6);
  text-decoration: none; transition: color 180ms;
}
.pd-back-btn:hover { color: #fff; }
.pd-sep { color: rgba(255,255,255,0.3); font-size: 13px; }

/* Two-column hero */
.pd-hero-cols { display: grid; grid-template-columns: 1fr 360px; gap: 48px; align-items: start; }
@media (max-width: 900px) { .pd-hero-cols { grid-template-columns: 1fr; } }
.pd-hero-left { display: flex; flex-direction: column; gap: 20px; }
.pd-title { font-size: clamp(1.8rem, 4vw, 3rem); font-weight: 800; color: #fff; letter-spacing: -0.04em; line-height: 1.1; }
.pd-tagline { font-size: 15px; color: rgba(255,255,255,0.7); max-width: 520px; line-height: 1.7; }
@media (max-width: 640px) { .pd-tagline { font-size: 14px; } }

/* Purchase card */
.pd-purchase-card {
  background: var(--bg-card); border: 1px solid var(--border-default);
  border-radius: var(--radius-xl); padding: 24px 22px;
  display: flex; flex-direction: column; gap: 14px;
  box-shadow: var(--shadow-lg); backdrop-filter: blur(12px);
}
.pd-purchase-icon {
  width: 76px; height: 76px; border-radius: 18px;
  border: 1px solid; display: flex; align-items: center; justify-content: center;
}
.pd-buy-btn {
  display: flex; align-items: center; justify-content: center; gap: 10px;
  padding: 14px 24px; border-radius: var(--radius-md);
  border: none; cursor: pointer; font-family: var(--font-sans);
  font-size: 15px; font-weight: 700; color: #fff;
  transition: filter 200ms, transform 200ms;
}
.pd-buy-btn:hover { filter: brightness(1.1); transform: translateY(-2px); }
.pd-buy-btn:active { transform: scale(0.98); }

.pd-quick-link {
  flex: 1; display: flex; align-items: center; justify-content: center; gap: 6px;
  padding: 8px 10px; border-radius: var(--radius-md);
  border: 1px solid var(--border-default); background: var(--bg-surface);
  color: var(--text-muted); font-size: 12px; font-weight: 500;
  text-decoration: none; transition: all 150ms;
}
.pd-quick-link:hover { border-color: var(--accent-primary); color: var(--accent-primary-h); background: var(--accent-primary-10); }

/* ── Content ── */
.pd-content { background: var(--bg-page); padding: 60px 24px 100px; }
.pd-content-inner { max-width: 1100px; margin: 0 auto; display: flex; flex-direction: column; gap: 56px; }

.pd-section { display: flex; flex-direction: column; gap: 20px; }
.pd-section-title { font-size: 20px; font-weight: 700; color: var(--text-primary); letter-spacing: -0.02em; }
.pd-section-sub { font-size: 14px; color: var(--text-muted); margin-top: -10px; }

/* Stats bar */
.pd-stats-bar {
  display: grid; grid-template-columns: repeat(4, 1fr);
  gap: 1px; background: var(--border-default);
  border: 1px solid var(--border-default); border-radius: var(--radius-xl); overflow: hidden;
}
@media (max-width: 640px) { .pd-stats-bar { grid-template-columns: repeat(2, 1fr); } }
.pd-stat-item { padding: 22px 20px; background: var(--bg-card); display: flex; flex-direction: column; }

/* Features grid */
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
  border-radius: var(--radius-md); transition: border-color 180ms;
}
.pd-feature-item:hover { border-color: var(--border-strong); }
.pd-feature-check {
  width: 26px; height: 26px; border-radius: 7px;
  border: 1px solid; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}

/* Prose */
.pd-prose { display: flex; flex-direction: column; gap: 16px; }
.pd-prose p { font-size: 15px; color: var(--text-secondary); line-height: 1.8; }
@media (max-width: 640px) { .pd-prose p { font-size: 14px; } }

/* Tech grid */
.pd-tech-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 10px;
}
.pd-tech-item {
  display: flex; align-items: center; gap: 10px;
  padding: 11px 14px; border-radius: var(--radius-md);
  background: var(--bg-card); border: 1px solid var(--border-default);
  font-size: 13px; font-weight: 500; color: var(--text-secondary);
  transition: border-color 180ms, color 180ms;
}
.pd-tech-item:hover { border-color: var(--accent-primary); color: var(--text-primary); }

/* Requirements grid */
.pd-req-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; }
.pd-req-card {
  background: var(--bg-card); border: 1px solid var(--border-default);
  border-radius: var(--radius-xl); padding: 20px;
  display: flex; flex-direction: column; gap: 14px;
}
.pd-req-header { display: flex; align-items: center; gap: 10px; }
.pd-req-list { display: flex; flex-direction: column; gap: 8px; list-style: none; padding: 0; margin: 0; }

/* Links */
.pd-links { display: flex; flex-direction: column; gap: 12px; }
.pd-link-card {
  display: flex; align-items: center; gap: 16px;
  padding: 16px 18px; border-radius: var(--radius-xl);
  background: var(--bg-card); border: 1px solid var(--border-default);
  text-decoration: none; transition: border-color 180ms, box-shadow 180ms;
}
.pd-link-card:hover { border-color: var(--accent-primary); box-shadow: var(--shadow-md); }
.pd-link-icon {
  width: 42px; height: 42px; border-radius: var(--radius-lg);
  border: 1px solid; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.pd-link-card > svg:last-child { margin-left: auto; color: var(--text-faint); flex-shrink: 0; }

/* Related */
.pd-related-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
@media (max-width: 600px) { .pd-related-grid { grid-template-columns: 1fr; } }
.pd-related-card {
  background: var(--bg-card); border: 1px solid var(--border-default);
  border-radius: var(--radius-xl); overflow: hidden; text-decoration: none;
  display: flex; flex-direction: column;
  transition: border-color 200ms, box-shadow 200ms, transform 200ms;
}
.pd-related-card:hover { border-color: var(--border-strong); box-shadow: var(--shadow-md); transform: translateY(-3px); }
.pd-related-thumb { height: 110px; display: flex; align-items: center; justify-content: center; }
.pd-related-body { padding: 14px 16px; display: flex; flex-direction: column; gap: 4px; }
.pd-related-cat { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; }
.pd-related-title { font-size: 14px; font-weight: 600; color: var(--text-primary); letter-spacing: -0.01em; line-height: 1.3; }
.pd-related-desc { font-size: 12px; color: var(--text-muted); line-height: 1.55; }
`;

/* ── Icons ── */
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
function InfinityIcon() {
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
function InstantIcon({ color = "currentColor" }: { color?: string }) {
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
function StarSmIcon({ color = "currentColor" }: { color?: string }) {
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
function RequirementsIcon({ color = "currentColor" }: { color?: string }) {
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
function PlatformIcon({ color = "currentColor" }: { color?: string }) {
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
