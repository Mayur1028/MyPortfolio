// src/pages/StoreList.tsx
// Public store listing page — /store
// Mirrors BlogList.tsx structure exactly, adapted for Products.

import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useProducts } from "../hooks/useProducts";
import { setSeo } from "../utils/seo";

import type { Product } from "../types";

// ─── Category config ────────────────────────────────────────────
const CATEGORIES = ["All", "Templates", "Source Code", "SaaS"];

const CATEGORY_COLORS: Record<string, string> = {
  Templates: "#38bdf8",
  "Source Code": "#34d399",
  SaaS: "#818cf8",
};

const CAT_GRADIENTS: Record<string, string> = {
  Templates: "135deg, #0a0f1e 0%, #0d1b2a 40%, #38bdf818 100%",
  "Source Code": "135deg, #0a0f1e 0%, #0d1b2a 40%, #34d39918 100%",
  SaaS: "135deg, #0a0f1e 0%, #0d1b2a 40%, #818cf818 100%",
};

function getCatColor(cat: string) {
  return CATEGORY_COLORS[cat] ?? "#94a3b8";
}

function getCatGradient(cat: string) {
  return CAT_GRADIENTS[cat] ?? "135deg, #0a0f1e 0%, #0d1b2a 100%";
}

function useInView(threshold = 0.08) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight) {
      setInView(true);
      return;
    }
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

// ─── DEMO fallback ──────────────────────────────────────────────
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
    previewImages: [],
    videoUrl: null,
    features: [
      "Next.js 15 + TypeScript",
      "Stripe Integration",
      "User Authentication",
      "Team Management",
    ],
    techStack: ["Next.js", "TypeScript", "Stripe", "PostgreSQL"],
    demoUrl: null,
    docsUrl: null,
    githubRepo: null,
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
    ],
    techStack: ["React", "Tailwind CSS", "Recharts"],
    previewImages: [],
    videoUrl: null,
    demoUrl: null,
    docsUrl: null,
    githubRepo: null,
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
    ],
    techStack: ["React", "Node.js", "OpenAI", "Socket.io"],
    previewImages: [],
    videoUrl: null,
    demoUrl: null,
    docsUrl: null,
    githubRepo: null,
    version: "1.0.0",
    lastUpdated: null,
    requirements: [],
    supportedPlatforms: [],
    licenseType: "MIT",
    rating: 4.7,
    reviews: 42,
    sales: 128,
    popular: false,
    createdAt: "",
  },
  {
    id: 4,
    slug: "nextjs-landing-template",
    title: "Next.js Landing Page Template",
    shortDescription:
      "High-converting landing page template with animations and modern design.",
    longDescription: "",
    category: "Templates",
    price: 49,
    originalPrice: 79,
    badge: null,
    features: [
      "Framer Motion Animations",
      "SEO Optimized",
      "Dark Mode",
      "Blog Ready",
    ],
    techStack: ["Next.js", "Tailwind CSS", "Framer Motion"],
    previewImages: [],
    videoUrl: null,
    demoUrl: null,
    docsUrl: null,
    githubRepo: null,
    version: null,
    lastUpdated: null,
    requirements: [],
    supportedPlatforms: [],
    licenseType: "Commercial",
    rating: 4.6,
    reviews: 93,
    sales: 312,
    popular: false,
    createdAt: "",
  },
  {
    id: 5,
    slug: "ecommerce-starter",
    title: "E-Commerce Starter Kit",
    shortDescription:
      "Full-featured online store with cart, checkout, and inventory management.",
    longDescription: "",
    category: "SaaS",
    price: 189,
    originalPrice: 349,
    badge: "Premium",
    features: [
      "Product Management",
      "Stripe Checkout",
      "Order Tracking",
      "Admin Dashboard",
    ],
    techStack: ["Next.js", "Prisma", "Stripe", "PostgreSQL"],
    previewImages: [],
    videoUrl: null,
    demoUrl: null,
    docsUrl: null,
    githubRepo: null,
    version: "1.5.0",
    lastUpdated: null,
    requirements: [],
    supportedPlatforms: [],
    licenseType: "Commercial",
    rating: 4.8,
    reviews: 61,
    sales: 178,
    popular: true,
    createdAt: "",
  },
  {
    id: 6,
    slug: "react-component-library",
    title: "React Component Library",
    shortDescription:
      "60+ production-ready React components with TypeScript and Storybook docs.",
    longDescription: "",
    category: "Source Code",
    price: 59,
    originalPrice: 99,
    badge: null,
    features: ["60+ Components", "TypeScript", "Storybook Docs", "Accessible"],
    techStack: ["React", "TypeScript", "Storybook", "Rollup"],
    previewImages: [],
    videoUrl: null,
    demoUrl: null,
    docsUrl: null,
    githubRepo: null,
    version: "3.2.0",
    lastUpdated: null,
    requirements: [],
    supportedPlatforms: [],
    licenseType: "MIT",
    rating: 4.9,
    reviews: 204,
    sales: 589,
    popular: false,
    createdAt: "",
  },
];

// ─── Badge styles ───────────────────────────────────────────────
const BADGE_STYLE: Record<string, { bg: string; color: string }> = {
  "Best Seller": { bg: "rgba(245,158,11,0.85)", color: "#fff" },
  New: { bg: "rgba(52,211,153,0.85)", color: "#fff" },
  Premium: { bg: "rgba(129,140,248,0.85)", color: "#fff" },
};

// ─── Hero featured product ──────────────────────────────────────
function HeroProduct({ product }: { product: Product }) {
  const [hov, setHov] = useState(false);
  const cc = getCatColor(product.category);
  const hasDiscount =
    product.originalPrice > 0 && product.originalPrice > product.price;
  const discountPct = hasDiscount
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0;
  const badgeStyle = product.badge ? BADGE_STYLE[product.badge] : null;

  return (
    <Link
      to={`/store/${product.slug}`}
      className="sl-hero-card"
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        borderColor: hov ? cc : "var(--border-default)",
        boxShadow: hov
          ? `0 24px 60px rgba(0,0,0,0.3), 0 0 0 1px ${cc}30`
          : "var(--shadow-md)",
        textDecoration: "none",
      }}
    >
      {/* Cover */}
      <div
        className="sl-hero-cover"
        style={{
          background: product.previewImages?.[0]
            ? `url(${product.previewImages[0]}) center/cover no-repeat`
            : `linear-gradient(${getCatGradient(product.category)})`,
        }}
      >
        <div className="sl-hero-cover-grid" />
        <div className="sl-hero-cover-grad" />
        <div className="sl-hero-cover-content">
          {badgeStyle && (
            <span
              className="sl-badge"
              style={{ background: badgeStyle.bg, color: badgeStyle.color }}
            >
              {product.badge}
            </span>
          )}
          {product.popular && !badgeStyle && (
            <span
              className="sl-badge"
              style={{ background: "rgba(99,102,241,0.85)", color: "#fff" }}
            >
              ⭐ Popular
            </span>
          )}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {product.techStack.slice(0, 4).map((t) => (
              <span key={t} className="sl-tag">
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="sl-hero-body">
        <div className="sl-meta-row">
          <span
            className="sl-cat-pill"
            style={{
              background: `${cc}18`,
              border: `1px solid ${cc}30`,
              color: cc,
            }}
          >
            {product.category}
          </span>
          <span className="sl-meta-item">
            <StarIcon /> {product.rating.toFixed(1)}
          </span>
          <span className="sl-meta-item">
            <DownloadIcon /> {product.sales.toLocaleString()} sales
          </span>
        </div>

        <h2
          className="sl-hero-title"
          style={{ color: hov ? cc : "var(--text-primary)" }}
        >
          {product.title}
        </h2>
        <p className="sl-hero-excerpt">{product.shortDescription}</p>

        {/* Features preview */}
        {product.features.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {product.features.slice(0, 3).map((f) => (
              <div
                key={f}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 13,
                  color: "var(--text-muted)",
                }}
              >
                <span style={{ color: cc, fontSize: 10 }}>✦</span>
                {f}
              </div>
            ))}
          </div>
        )}

        <div className="sl-hero-footer">
          <div className="sl-price-row">
            <span className="sl-price" style={{ color: cc }}>
              ${product.price}
            </span>
            {hasDiscount && (
              <>
                <span className="sl-price-original">
                  ${product.originalPrice}
                </span>
                <span
                  className="sl-discount-badge"
                  style={{ background: `${cc}20`, color: cc }}
                >
                  -{discountPct}%
                </span>
              </>
            )}
          </div>
          <span className="sl-read-link" style={{ color: cc }}>
            View Product <ArrowRightIcon />
          </span>
        </div>
      </div>
    </Link>
  );
}

// ─── Grid card ──────────────────────────────────────────────────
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
  const cc = getCatColor(product.category);
  const hasDiscount =
    product.originalPrice > 0 && product.originalPrice > product.price;
  const discountPct = hasDiscount
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0;
  const badgeStyle = product.badge ? BADGE_STYLE[product.badge] : null;

  return (
    <Link
      to={`/store/${product.slug}`}
      className="sl-card"
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        opacity: animate ? 1 : 0,
        transform: animate ? "translateY(0)" : "translateY(24px)",
        transition: `opacity 0.5s ease ${delay}ms, transform 0.5s ease ${delay}ms, border-color 200ms, box-shadow 200ms`,
        borderColor: hov ? cc : "var(--border-default)",
        boxShadow: hov
          ? `0 16px 40px rgba(0,0,0,0.25), 0 0 0 1px ${cc}25`
          : "var(--shadow-sm)",
        textDecoration: "none",
      }}
    >
      {/* Cover image */}
      <div
        className="sl-card-img"
        style={{
          background: product.previewImages?.[0]
            ? `url(${product.previewImages[0]}) center/cover no-repeat`
            : `linear-gradient(${getCatGradient(product.category)})`,
        }}
      >
        <div className="sl-card-img-grid" />
        {badgeStyle && (
          <span
            className="sl-badge-sm"
            style={{ background: badgeStyle.bg, color: badgeStyle.color }}
          >
            {product.badge}
          </span>
        )}
      </div>

      <div className="sl-card-body">
        <div className="sl-meta-row" style={{ marginBottom: 8 }}>
          <span
            className="sl-cat-pill"
            style={{
              background: `${cc}15`,
              border: `1px solid ${cc}28`,
              color: cc,
              fontSize: 10,
            }}
          >
            {product.category}
          </span>
          <span className="sl-meta-item" style={{ fontSize: 11 }}>
            <StarIcon /> {product.rating.toFixed(1)}
          </span>
        </div>

        <h3
          className="sl-card-title"
          style={{ color: hov ? cc : "var(--text-primary)" }}
        >
          {product.title}
        </h3>

        {product.shortDescription && (
          <p className="sl-card-excerpt">{product.shortDescription}</p>
        )}

        <div className="sl-card-footer">
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 16, fontWeight: 800, color: cc }}>
              ${product.price}
            </span>
            {hasDiscount && (
              <span
                style={{
                  fontSize: 11,
                  color: "var(--text-faint)",
                  textDecoration: "line-through",
                }}
              >
                ${product.originalPrice}
              </span>
            )}
            {hasDiscount && (
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  padding: "1px 6px",
                  borderRadius: 99,
                  background: `${cc}20`,
                  color: cc,
                }}
              >
                -{discountPct}%
              </span>
            )}
          </div>
          <span style={{ fontSize: 11, color: "var(--text-faint)" }}>
            {product.sales.toLocaleString()} sales
          </span>
        </div>
      </div>
    </Link>
  );
}

// ─── Skeleton ───────────────────────────────────────────────────
function CardSkeleton() {
  return (
    <div className="sl-card" style={{ cursor: "default" }}>
      <div className="sl-card-img sk-block" />
      <div className="sl-card-body" style={{ gap: 10 }}>
        <div
          className="sk-block"
          style={{ width: "30%", height: 11, borderRadius: 99 }}
        />
        <div
          className="sk-block"
          style={{ width: "85%", height: 18, borderRadius: 6 }}
        />
        <div
          className="sk-block"
          style={{ width: "100%", height: 13, borderRadius: 4 }}
        />
        <div
          className="sk-block"
          style={{ width: "60%", height: 13, borderRadius: 4 }}
        />
      </div>
    </div>
  );
}

// ─── Main export ────────────────────────────────────────────────
export default function StoreList() {
  useEffect(() => {
    setSeo({
      title: "Store | MayursDev",
      description:
        "Templates, source code, and SaaS starter kits — curated for fast development.",
      type: "website",
      url: window.location.href,
      image: "https://mayursdev.online/social-preview.jpg",
    });
  }, []);

  const [activeCategory, setActiveCategory] = useState("All");

  const [search, setSearch] = useState("");
  const { ref: gridRef, inView: gridInView } = useInView(0.02);
  const navigate = useNavigate();

  const { data: allProducts = [], isLoading, isError } = useProducts();

  const filtered = allProducts.filter((p) => {
    const matchesCat =
      activeCategory === "All" || p.category === activeCategory;
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.shortDescription.toLowerCase().includes(q) ||
      p.techStack.some((t) => t.toLowerCase().includes(q)) ||
      p.features.some((f) => f.toLowerCase().includes(q));
    return matchesCat && matchesSearch;
  });

  // Hero = most popular, or first
  const heroProduct = filtered.find((p) => p.popular) ?? filtered[0];
  const gridProducts = filtered.filter((p) => p !== heroProduct);

  const useDemo = !isLoading && (isError || allProducts.length === 0);
  const displayFiltered = useDemo ? DEMO : filtered;
  const displayHero = useDemo
    ? (DEMO.find((p) => p.popular) ?? DEMO[0])
    : heroProduct;
  const displayGrid = useDemo
    ? DEMO.filter((p) => p !== displayHero)
    : gridProducts;

  const totalSales = (useDemo ? DEMO : allProducts).reduce(
    (a, p) => a + p.sales,
    0,
  );

  return (
    <>
      <style>{CSS}</style>
      <div className="sl-page">
        <div className="sl-bg-grid" />

        {/* ── Header ── */}
        <div className="sl-header">
          <div className="sl-header-inner">
            <button
              className="sl-back"
              onClick={() => {
                navigate("/");
                setTimeout(() => {
                  document
                    .getElementById("store")
                    ?.scrollIntoView({ behavior: "smooth" });
                }, 100);
              }}
            >
              <ArrowLeftIcon /> Back
            </button>
            <div className="sl-header-content">
              <span className="section-label">Digital Store</span>
              <h1 className="section-heading">
                All <span className="gradient-text">products</span>
              </h1>
              <p
                style={{
                  fontSize: 15,
                  color: "var(--text-muted)",
                  maxWidth: 480,
                  textAlign: "center",
                  lineHeight: 1.7,
                }}
              >
                High-quality templates, source code, and SaaS starters to
                accelerate your development.
              </p>
            </div>

            {/* Stats row */}
            <div className="sl-stats-row">
              {[
                {
                  label: "Products",
                  value: (useDemo ? DEMO : allProducts).length,
                },
                {
                  label: "Categories",
                  value: new Set(
                    (useDemo ? DEMO : allProducts).map((p) => p.category),
                  ).size,
                },
                {
                  label: "Total Sales",
                  value: totalSales.toLocaleString(),
                },
              ].map((s) => (
                <div key={s.label} className="sl-stat">
                  <span className="sl-stat-num">{s.value}</span>
                  <span className="sl-stat-label">{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="sl-content">
          {/* ── Filters ── */}
          <div className="sl-filters-row">
            {/* Search */}
            <div className="sl-search-wrap">
              <SearchIcon />
              <input
                className="sl-search input"
                placeholder="Search products…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  className="sl-search-clear"
                  onClick={() => setSearch("")}
                >
                  ✕
                </button>
              )}
            </div>
            {/* Category pills */}
            <div className="sl-cats">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  className={`sl-cat-btn${activeCategory === cat ? " active" : ""}`}
                  onClick={() => setActiveCategory(cat)}
                  style={
                    activeCategory === cat && cat !== "All"
                      ? {
                          background: `${getCatColor(cat)}20`,
                          color: getCatColor(cat),
                          borderColor: `${getCatColor(cat)}40`,
                        }
                      : {}
                  }
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Result count */}
          {!isLoading && (
            <p
              style={{
                fontSize: 13,
                color: "var(--text-faint)",
                marginBottom: 4,
              }}
            >
              {displayFiltered.length} product
              {displayFiltered.length !== 1 ? "s" : ""}
              {activeCategory !== "All" && ` in ${activeCategory}`}
              {search && ` matching "${search}"`}
            </p>
          )}

          {/* ── Hero product ── */}
          {!isLoading && displayHero && (
            <div style={{ marginBottom: 40 }}>
              <HeroProduct product={displayHero} />
            </div>
          )}

          {/* ── Grid ── */}
          <div ref={gridRef} className="sl-grid">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)
            ) : displayGrid.length > 0 ? (
              displayGrid.map((product, i) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  delay={i * 60}
                  animate={gridInView}
                />
              ))
            ) : (
              <div className="sl-empty">
                <span style={{ fontSize: 40 }}>🛍️</span>
                <p>No products found.</p>
                <button
                  className="btn btn-ghost"
                  onClick={() => {
                    setSearch("");
                    setActiveCategory("All");
                  }}
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

// ─── CSS ────────────────────────────────────────────────────────
const CSS = `
.sl-page {
  min-height: 100vh;
  background: var(--bg-page);
  position: relative;
  overflow-x: hidden;
}
.sl-bg-grid {
  position: fixed; inset: 0; pointer-events: none; z-index: 0;
  background-image:
    linear-gradient(var(--grid-line) 1px, transparent 1px),
    linear-gradient(90deg, var(--grid-line) 1px, transparent 1px);
  background-size: 40px 40px;
}
.sl-header {
  position: relative; z-index: 1;
  border-bottom: 1px solid var(--border-subtle);
  background: var(--bg-card);
  padding: 48px 24px 48px;
}
.sl-header-inner { max-width: 1200px; margin: 0 auto; display: flex; flex-direction: column; gap: 24px; }
.sl-header-content { display: flex; flex-direction: column; align-items: center; gap: 14px; text-align: center; }
.sl-back {
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 13px; color: var(--text-muted); font-weight: 500;
  transition: color 150ms; text-decoration: none;
  background: none; border: none; cursor: pointer; padding: 0;
  font-family: var(--font-sans);
}
.sl-back:hover { color: var(--accent-primary-h); }

.sl-stats-row {
  display: flex; gap: 32px; justify-content: center; flex-wrap: wrap;
  padding-top: 4px;
}
.sl-stat { display: flex; flex-direction: column; align-items: center; gap: 2px; }
.sl-stat-num { font-size: 22px; font-weight: 700; color: var(--text-primary); font-family: var(--font-mono); }
.sl-stat-label { font-size: 11px; color: var(--text-faint); text-transform: uppercase; letter-spacing: 0.05em; }

.sl-content { max-width: 1200px; margin: 0 auto; padding: 40px 24px 80px; position: relative; z-index: 1; }

/* Filters */
.sl-filters-row { display: flex; flex-direction: column; gap: 14px; margin-bottom: 28px; }
.sl-search-wrap { position: relative; display: flex; align-items: center; }
.sl-search-wrap svg { position: absolute; left: 13px; color: var(--text-faint); pointer-events: none; }
.sl-search { padding-left: 40px !important; max-width: 380px; }
.sl-search-clear {
  position: absolute; right: 12px; background: none; border: none;
  cursor: pointer; color: var(--text-faint); font-size: 12px; padding: 2px 4px;
  border-radius: 4px; transition: color 150ms;
}
.sl-search-clear:hover { color: var(--text-primary); }
.sl-cats { display: flex; gap: 8px; flex-wrap: wrap; }
.sl-cat-btn {
  padding: 6px 14px; border-radius: 99px; font-size: 12px; font-weight: 500;
  border: 1px solid var(--border-default); background: var(--bg-surface);
  color: var(--text-muted); cursor: pointer; font-family: var(--font-sans);
  transition: all 150ms; white-space: nowrap;
}
.sl-cat-btn:hover { background: var(--bg-elevated); color: var(--text-primary); border-color: var(--border-strong); }
.sl-cat-btn.active { background: var(--accent-primary-15); color: var(--accent-primary-h); border-color: var(--accent-primary-20); }

/* Hero card */
.sl-hero-card {
  display: grid; grid-template-columns: 1fr 1fr;
  background: var(--bg-card);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-2xl);
  overflow: hidden;
  transition: border-color 220ms, box-shadow 220ms, transform 220ms;
  min-height: 340px;
}
.sl-hero-card:hover { transform: translateY(-3px); }
@media (max-width: 768px) { .sl-hero-card { grid-template-columns: 1fr; } }
.sl-hero-cover { position: relative; min-height: 280px; }
.sl-hero-cover-grid {
  position: absolute; inset: 0;
  background-image: linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
  background-size: 28px 28px; pointer-events: none;
}
.sl-hero-cover-grad {
  position: absolute; bottom: 0; left: 0; right: 0; height: 60%;
  background: linear-gradient(to top, rgba(0,0,0,0.5), transparent);
}
.sl-hero-cover-content {
  position: absolute; bottom: 20px; left: 20px; right: 20px;
  display: flex; flex-direction: column; gap: 8px;
}
.sl-hero-body { padding: 28px 30px; display: flex; flex-direction: column; gap: 14px; justify-content: center; }
.sl-hero-title { font-size: clamp(18px, 2.5vw, 26px); font-weight: 700; letter-spacing: -0.02em; line-height: 1.3; transition: color 180ms; }
.sl-hero-excerpt { font-size: 14px; color: var(--text-muted); line-height: 1.75; flex: 1; }
.sl-hero-footer { display: flex; align-items: center; justify-content: space-between; padding-top: 14px; border-top: 1px solid var(--border-subtle); gap: 12px; flex-wrap: wrap; }

/* Price */
.sl-price-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.sl-price { font-size: 24px; font-weight: 800; font-family: var(--font-mono); }
.sl-price-original { font-size: 14px; color: var(--text-faint); text-decoration: line-through; }
.sl-discount-badge { font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 99px; }
.sl-read-link { font-size: 13px; font-weight: 600; display: flex; align-items: center; gap: 4px; transition: gap 150ms; }
.sl-read-link:hover { gap: 6px; }

/* Grid */
.sl-grid {
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px;
}
@media (max-width: 1024px) { .sl-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 600px) { .sl-grid { grid-template-columns: 1fr; gap: 14px; } }

.sl-card {
  background: var(--bg-card);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-xl);
  overflow: hidden;
  display: flex; flex-direction: column;
  cursor: pointer;
}
.sl-card:hover { transform: translateY(-3px); }
.sl-card-img {
  height: 170px; flex-shrink: 0; position: relative; overflow: hidden;
}
.sl-card-img-grid {
  position: absolute; inset: 0;
  background-image: linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px);
  background-size: 22px 22px;
}
.sl-card-body { padding: 16px 18px; display: flex; flex-direction: column; gap: 8px; flex: 1; }
.sl-card-title {
  font-size: 15px; font-weight: 700; letter-spacing: -0.01em; line-height: 1.4;
  transition: color 180ms;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.sl-card-excerpt {
  font-size: 12px; color: var(--text-muted); line-height: 1.7;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
  flex: 1;
}
.sl-card-footer { display: flex; align-items: center; justify-content: space-between; margin-top: auto; padding-top: 10px; border-top: 1px solid var(--border-subtle); gap: 8px; flex-wrap: wrap; }

/* Pills / tags */
.sl-cat-pill { padding: 3px 10px; border-radius: 99px; font-size: 11px; font-weight: 700; }
.sl-meta-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.sl-meta-item { font-size: 12px; color: var(--text-faint); display: flex; align-items: center; gap: 4px; }
.sl-tag { font-size: 10px; padding: 2px 8px; border-radius: 99px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.12); color: rgba(255,255,255,0.7); }
.sl-badge { font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 99px; align-self: flex-start; }
.sl-badge-sm { position: absolute; top: 10px; left: 10px; font-size: 10px; font-weight: 700; padding: 3px 8px; border-radius: 99px; }

/* Empty */
.sl-empty {
  grid-column: 1 / -1; display: flex; flex-direction: column; align-items: center;
  gap: 14px; padding: 60px 24px; color: var(--text-muted); font-size: 15px;
}

/* Skeleton */
.sk-block {
  background: linear-gradient(90deg, var(--bg-elevated) 25%, var(--bg-surface) 50%, var(--bg-elevated) 75%);
  background-size: 200% 100%;
  animation: sl-shimmer 1.4s ease-in-out infinite;
  border-radius: 4px;
}
@keyframes sl-shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
`;

// ─── Icons ───────────────────────────────────────────────────────
function ArrowLeftIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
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
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}
function StarIcon() {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="1"
    >
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}
function DownloadIcon() {
  return (
    <svg
      width="11"
      height="11"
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
  );
}
function SearchIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}
