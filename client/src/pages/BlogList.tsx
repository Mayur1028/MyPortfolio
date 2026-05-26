// src/pages/BlogList.tsx
// Public blog listing page — /blog

import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useBlogs } from "../hooks/useBlog";
import type { BlogPost } from "../types";
import { setSeo } from "../utils/seo";

// ─── Category config ────────────────────────────────────────────
const CATEGORIES = [
  "All",
  "Tutorial",
  "Web Dev",
  "DevOps",
  "Career",
  "AI",
  "Design",
  "Security",
  "Open Source",
  "General",
];

const CATEGORY_COLORS: Record<string, string> = {
  Tutorial: "#818cf8",
  "Web Dev": "#38bdf8",
  DevOps: "#34d399",
  Career: "#f59e0b",
  AI: "#a78bfa",
  Design: "#f472b6",
  Security: "#fb923c",
  "Open Source": "#4ade80",
  General: "#94a3b8",
};

function getCatColor(cat: string) {
  return CATEGORY_COLORS[cat] ?? "#94a3b8";
}

function formatDate(iso: string | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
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

// ─── Hero featured post ─────────────────────────────────────────
function HeroPost({ post }: { post: BlogPost }) {
  const [hov, setHov] = useState(false);
  const cc = getCatColor(post.category);
  return (
    <Link
      to={`/blog/${post.slug}`}
      className="bl-hero-card"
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
        className="bl-hero-cover"
        style={{
          background: post.coverImage
            ? `url(${post.coverImage}) center/cover no-repeat`
            : `linear-gradient(135deg, #0a0f1e 0%, #0d1b2a 40%, ${cc}18 100%)`,
          position: "relative",
        }}
      >
        <div className="bl-hero-cover-grid" />
        <div className="bl-hero-cover-grad" />
        <div className="bl-hero-cover-content">
          <span className="bl-featured-badge">⭐ Featured</span>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {post.tags.slice(0, 4).map((t) => (
              <span key={t} className="bl-tag">
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>
      {/* Body */}
      <div className="bl-hero-body">
        <div className="bl-meta-row">
          <span
            className="bl-cat-pill"
            style={{
              background: `${cc}18`,
              border: `1px solid ${cc}30`,
              color: cc,
            }}
          >
            {post.category}
          </span>
          <span className="bl-meta-item">
            <ClockIcon /> {post.readTime}
          </span>
          {post.publishedAt && (
            <span className="bl-meta-item">{formatDate(post.publishedAt)}</span>
          )}
          <span className="bl-meta-item">
            <EyeIcon /> {post.views.toLocaleString()}
          </span>
        </div>
        <h2
          className="bl-hero-title"
          style={{ color: hov ? cc : "var(--text-primary)" }}
        >
          {post.title}
        </h2>
        <p className="bl-hero-excerpt">{post.excerpt}</p>
        <div className="bl-hero-footer">
          <div className="bl-author-row">
            <div className="bl-avatar">
              {(post.authorName ?? "A").charAt(0)}
            </div>
            <div>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: "var(--text-primary)",
                }}
              >
                {post.authorName ?? "Author"}
              </div>
              <div style={{ fontSize: 11, color: "var(--text-faint)" }}>
                {post.authorTitle ?? "Writer"}
              </div>
            </div>
          </div>
          <span className="bl-read-link" style={{ color: cc }}>
            Read Article <ArrowRightIcon />
          </span>
        </div>
      </div>
    </Link>
  );
}

// ─── Grid card ──────────────────────────────────────────────────
function BlogCard({
  post,
  delay,
  animate,
}: {
  post: BlogPost;
  delay: number;
  animate: boolean;
}) {
  const [hov, setHov] = useState(false);
  const cc = getCatColor(post.category);
  return (
    <Link
      to={`/blog/${post.slug}`}
      className="bl-card"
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
      <div
        className="bl-card-img"
        style={{
          background: post.coverImage
            ? `url(${post.coverImage}) center/cover no-repeat`
            : `linear-gradient(135deg, #0a0f1e 0%, #0d1b2a 60%, ${cc}18 100%)`,
        }}
      >
        <div className="bl-card-img-grid" />
        {post.featured && <span className="bl-featured-dot">✦ Featured</span>}
      </div>
      <div className="bl-card-body">
        <div className="bl-meta-row" style={{ marginBottom: 8 }}>
          <span
            className="bl-cat-pill"
            style={{
              background: `${cc}15`,
              border: `1px solid ${cc}28`,
              color: cc,
              fontSize: 10,
            }}
          >
            {post.category}
          </span>
          <span className="bl-meta-item" style={{ fontSize: 11 }}>
            <ClockIcon /> {post.readTime}
          </span>
        </div>
        <h3
          className="bl-card-title"
          style={{ color: hov ? cc : "var(--text-primary)" }}
        >
          {post.title}
        </h3>
        {post.excerpt && <p className="bl-card-excerpt">{post.excerpt}</p>}
        <div className="bl-card-footer">
          <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
            {post.tags.slice(0, 2).map((t) => (
              <span key={t} className="bl-tag-sm">
                {t}
              </span>
            ))}
          </div>
          <span style={{ fontSize: 11, color: "var(--text-faint)" }}>
            {formatDate(post.publishedAt ?? post.createdAt)}
          </span>
        </div>
      </div>
    </Link>
  );
}

// ─── Skeleton ───────────────────────────────────────────────────
function CardSkeleton() {
  return (
    <div className="bl-card" style={{ cursor: "default" }}>
      <div className="bl-card-img sk-block" />
      <div className="bl-card-body" style={{ gap: 10 }}>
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
export default function BlogList() {
  const { data: allPosts = [], isLoading, isError } = useBlogs();

  useEffect(() => {
    const description =
      "Read the latest tutorials and insights on software development.";
    setSeo({
      title: "Blog | MayursDev",
      description,
      url: window.location.href,
      type: "website",
    });
  }, []);

  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const { ref: gridRef, inView: gridInView } = useInView(0.02);
  const navigate = useNavigate();

  const filtered = allPosts.filter((p) => {
    const matchesCat =
      activeCategory === "All" || p.category === activeCategory;
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.excerpt.toLowerCase().includes(q) ||
      p.tags.some((t) => t.toLowerCase().includes(q));
    return matchesCat && matchesSearch;
  });

  const heroPost = filtered.find((p) => p.featured) ?? filtered[0];
  const gridPosts = filtered.filter((p) => p !== heroPost);

  // Demo fallback
  const DEMO: BlogPost[] = [
    {
      id: 1,
      slug: "building-scalable-saas-nextjs-15",
      title: "Building Scalable SaaS Applications with Next.js 15",
      excerpt:
        "Learn how to architect and build production-ready SaaS applications using the latest Next.js features.",
      content: "",
      coverImage: null,
      sectionImages: "[]",
      category: "Tutorial",
      tags: ["Next.js", "SaaS", "TypeScript"],
      readTime: "8 min read",
      authorName: "Alex Chen",
      authorTitle: "Full-Stack Developer",
      authorAvatar: null,
      metaTitle: null,
      metaDescription: null,
      featured: true,
      published: true,
      publishedAt: "2024-03-15T00:00:00.000Z",
      views: 1240,
      likes: 89,
      createdAt: "",
      updatedAt: "",
    },
    {
      id: 2,
      slug: "complete-guide-authentication-2024",
      title: "The Complete Guide to Authentication in 2024",
      excerpt:
        "A comprehensive guide to implementing secure authentication in modern web applications.",
      content: "",
      coverImage: null,
      sectionImages: "[]",
      category: "Security",
      tags: ["Auth", "JWT"],
      readTime: "12 min read",
      authorName: null,
      authorTitle: null,
      authorAvatar: null,
      metaTitle: null,
      metaDescription: null,
      featured: true,
      published: true,
      publishedAt: "2024-03-10T00:00:00.000Z",
      views: 2100,
      likes: 156,
      createdAt: "",
      updatedAt: "",
    },
    {
      id: 3,
      slug: "react-performance-tips",
      title: "Optimizing React Performance: Tips and Tricks",
      excerpt: "Deep dive into React performance optimization techniques.",
      content: "",
      coverImage: null,
      sectionImages: "[]",
      category: "Web Dev",
      tags: ["React", "Performance"],
      readTime: "6 min read",
      authorName: null,
      authorTitle: null,
      authorAvatar: null,
      metaTitle: null,
      metaDescription: null,
      featured: false,
      published: true,
      publishedAt: "2024-03-05T00:00:00.000Z",
      views: 890,
      likes: 67,
      createdAt: "",
      updatedAt: "",
    },
    {
      id: 4,
      slug: "beautiful-uis-tailwind",
      title: "Designing Beautiful UIs with Tailwind CSS",
      excerpt: "Master the art of building stunning user interfaces.",
      content: "",
      coverImage: null,
      sectionImages: "[]",
      category: "Design",
      tags: ["Tailwind", "CSS"],
      readTime: "10 min read",
      authorName: null,
      authorTitle: null,
      authorAvatar: null,
      metaTitle: null,
      metaDescription: null,
      featured: false,
      published: true,
      publishedAt: "2024-02-28T00:00:00.000Z",
      views: 760,
      likes: 54,
      createdAt: "",
      updatedAt: "",
    },
    {
      id: 5,
      slug: "ai-powered-applications",
      title: "Introduction to AI-Powered Applications",
      excerpt: "Explore how to integrate AI into your web applications.",
      content: "",
      coverImage: null,
      sectionImages: "[]",
      category: "AI",
      tags: ["AI", "GPT"],
      readTime: "7 min read",
      authorName: null,
      authorTitle: null,
      authorAvatar: null,
      metaTitle: null,
      metaDescription: null,
      featured: false,
      published: true,
      publishedAt: "2024-02-20T00:00:00.000Z",
      views: 1340,
      likes: 102,
      createdAt: "",
      updatedAt: "",
    },
    {
      id: 6,
      slug: "deploying-production-checklist",
      title: "Deploying to Production: A Checklist",
      excerpt: "Everything you need before pushing to production.",
      content: "",
      coverImage: null,
      sectionImages: "[]",
      category: "DevOps",
      tags: ["DevOps", "Docker"],
      readTime: "5 min read",
      authorName: null,
      authorTitle: null,
      authorAvatar: null,
      metaTitle: null,
      metaDescription: null,
      featured: false,
      published: true,
      publishedAt: "2024-02-15T00:00:00.000Z",
      views: 980,
      likes: 78,
      createdAt: "",
      updatedAt: "",
    },
  ];

  const useDemo = !isLoading && (isError || allPosts.length === 0);
  const displayFiltered = useDemo ? DEMO : filtered;
  const displayHero = useDemo ? DEMO[0] : heroPost;
  const displayGrid = useDemo ? DEMO.slice(1) : gridPosts;

  return (
    <>
      <style>{CSS}</style>
      <div className="bl-page">
        <div className="bl-bg-grid" />

        {/* ── Header ── */}
        <div className="bl-header">
          <div className="bl-header-inner">
            <button
              className="sl-back"
              onClick={() => {
                navigate("/");
                setTimeout(() => {
                  document
                    .getElementById("blog")
                    ?.scrollIntoView({ behavior: "smooth" });
                }, 100);
              }}
            >
              <ArrowLeftIcon /> Back
            </button>
            <div className="bl-header-content">
              <span className="section-label">Blog</span>
              <h1 className="section-heading">
                All <span className="gradient-text">articles</span>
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
                Thoughts on web development, design, career growth, and the
                tools I use every day.
              </p>
            </div>

            {/* Stats row */}
            <div className="bl-stats-row">
              {[
                {
                  label: "Articles",
                  value: (useDemo ? DEMO : allPosts).length,
                },
                {
                  label: "Categories",
                  value: new Set(
                    (useDemo ? DEMO : allPosts).map((p) => p.category),
                  ).size,
                },
                {
                  label: "Total Reads",
                  value: (useDemo ? DEMO : allPosts)
                    .reduce((a, p) => a + p.views, 0)
                    .toLocaleString(),
                },
              ].map((s) => (
                <div key={s.label} className="bl-stat">
                  <span className="bl-stat-num">{s.value}</span>
                  <span className="bl-stat-label">{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bl-content">
          {/* ── Filters ── */}
          <div className="bl-filters-row">
            {/* Search */}
            <div className="bl-search-wrap">
              <SearchIcon />
              <input
                className="bl-search input"
                placeholder="Search articles…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  className="bl-search-clear"
                  onClick={() => setSearch("")}
                >
                  ✕
                </button>
              )}
            </div>
            {/* Category pills */}
            <div className="bl-cats">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  className={`bl-cat-btn${activeCategory === cat ? " active" : ""}`}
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
              {displayFiltered.length} article
              {displayFiltered.length !== 1 ? "s" : ""}
              {activeCategory !== "All" && ` in ${activeCategory}`}
              {search && ` matching "${search}"`}
            </p>
          )}

          {/* ── Hero post ── */}
          {!isLoading && displayHero && (
            <div style={{ marginBottom: 40 }}>
              <HeroPost post={displayHero} />
            </div>
          )}

          {/* ── Grid ── */}
          <div ref={gridRef} className="bl-grid">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)
            ) : displayGrid.length > 0 ? (
              displayGrid.map((post, i) => (
                <BlogCard
                  key={post.id}
                  post={post}
                  delay={i * 60}
                  animate={gridInView}
                />
              ))
            ) : (
              <div className="bl-empty">
                <span style={{ fontSize: 40 }}>📭</span>
                <p>No articles found.</p>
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
.bl-page {
  min-height: 100vh;
  background: var(--bg-page);
  position: relative;
  overflow-x: hidden;

}
.bl-bg-grid {
  position: fixed; inset: 0; pointer-events: none; z-index: 0;
  background-image:
    linear-gradient(var(--grid-line) 1px, transparent 1px),
    linear-gradient(90deg, var(--grid-line) 1px, transparent 1px);
  background-size: 40px 40px;
}
.bl-header {
  position: relative; z-index: 1;
  border-bottom: 1px solid var(--border-subtle);
  background: var(--bg-card);
  padding: 48px 24px 48px;
}
.bl-header-inner { max-width: 1200px; margin: 0 auto; display: flex; flex-direction: column; gap: 24px; }
.bl-header-content { display: flex; flex-direction: column; align-items: center; gap: 14px; text-align: center; }
.bl-back, .sl-back {
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 13px; color: var(--text-muted); font-weight: 500;
  transition: color 150ms; text-decoration: none;
  background: none; border: none; cursor: pointer; padding: 0;
  font-family: var(--font-sans);
}
.bl-back:hover, .sl-back:hover { color: var(--accent-primary-h); }

.bl-stats-row {
  display: flex; gap: 32px; justify-content: center; flex-wrap: wrap;
  padding-top: 4px;
}
.bl-stat { display: flex; flex-direction: column; align-items: center; gap: 2px; }
.bl-stat-num { font-size: 22px; font-weight: 700; color: var(--text-primary); font-family: var(--font-mono); }
.bl-stat-label { font-size: 11px; color: var(--text-faint); text-transform: uppercase; letter-spacing: 0.05em; }

.bl-content { max-width: 1200px; margin: 0 auto; padding: 40px 24px 80px; position: relative; z-index: 1; }

/* Filters */
.bl-filters-row { display: flex; flex-direction: column; gap: 14px; margin-bottom: 28px; }
.bl-search-wrap { position: relative; display: flex; align-items: center; }
.bl-search-wrap svg { position: absolute; left: 13px; color: var(--text-faint); pointer-events: none; }
.bl-search { padding-left: 40px !important; max-width: 380px; }
.bl-search-clear {
  position: absolute; right: 12px; background: none; border: none;
  cursor: pointer; color: var(--text-faint); font-size: 12px; padding: 2px 4px;
  border-radius: 4px; transition: color 150ms;
}
.bl-search-clear:hover { color: var(--text-primary); }
.bl-cats { display: flex; gap: 8px; flex-wrap: wrap; }
.bl-cat-btn {
  padding: 6px 14px; border-radius: 99px; font-size: 12px; font-weight: 500;
  border: 1px solid var(--border-default); background: var(--bg-surface);
  color: var(--text-muted); cursor: pointer; font-family: var(--font-sans);
  transition: all 150ms; white-space: nowrap;
}
.bl-cat-btn:hover { background: var(--bg-elevated); color: var(--text-primary); border-color: var(--border-strong); }
.bl-cat-btn.active { background: var(--accent-primary-15); color: var(--accent-primary-h); border-color: var(--accent-primary-20); }

/* Hero card */
.bl-hero-card {
  display: grid; grid-template-columns: 1fr 1fr;
  background: var(--bg-card);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-2xl);
  overflow: hidden;
  transition: border-color 220ms, box-shadow 220ms, transform 220ms;
  min-height: 340px;
}
.bl-hero-card:hover { transform: translateY(-3px); }
@media (max-width: 768px) { .bl-hero-card { grid-template-columns: 1fr; } }
.bl-hero-cover { position: relative; min-height: 280px; }
.bl-hero-cover-grid {
  position: absolute; inset: 0;
  background-image: linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
  background-size: 28px 28px; pointer-events: none;
}
.bl-hero-cover-grad {
  position: absolute; bottom: 0; left: 0; right: 0; height: 60%;
  background: linear-gradient(to top, rgba(0,0,0,0.5), transparent);
}
.bl-hero-cover-content {
  position: absolute; bottom: 20px; left: 20px; right: 20px;
  display: flex; flex-direction: column; gap: 8px;
}
.bl-hero-body { padding: 28px 30px; display: flex; flex-direction: column; gap: 14px; justify-content: center; }
.bl-hero-title { font-size: clamp(18px, 2.5vw, 26px); font-weight: 700; letter-spacing: -0.02em; line-height: 1.3; transition: color 180ms; }
.bl-hero-excerpt { font-size: 14px; color: var(--text-muted); line-height: 1.75; flex: 1; }
.bl-hero-footer { display: flex; align-items: center; justify-content: space-between; padding-top: 14px; border-top: 1px solid var(--border-subtle); gap: 12px; flex-wrap: wrap; }

/* Author */
.bl-author-row { display: flex; align-items: center; gap: 10px; }
.bl-avatar {
  width: 36px; height: 36px; border-radius: 50%;
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-cyan));
  display: flex; align-items: center; justify-content: center;
  font-size: 14px; font-weight: 700; color: #fff; flex-shrink: 0;
}
.bl-read-link { font-size: 13px; font-weight: 600; display: flex; align-items: center; gap: 4px; transition: gap 150ms; }
.bl-read-link:hover { gap: 6px; }

/* Grid */
.bl-grid {
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px;
}
@media (max-width: 1024px) { .bl-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 600px) { .bl-grid { grid-template-columns: 1fr; gap: 14px; } }

.bl-card {
  background: var(--bg-card);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-xl);
  overflow: hidden;
  display: flex; flex-direction: column;
  cursor: pointer;
}
.bl-card:hover { transform: translateY(-3px); }
.bl-card-img {
  height: 170px; flex-shrink: 0; position: relative; overflow: hidden;
}
.bl-card-img-grid {
  position: absolute; inset: 0;
  background-image: linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px);
  background-size: 22px 22px;
}
.bl-card-body { padding: 16px 18px; display: flex; flex-direction: column; gap: 8px; flex: 1; }
.bl-card-title {
  font-size: 15px; font-weight: 700; letter-spacing: -0.01em; line-height: 1.4;
  transition: color 180ms;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.bl-card-excerpt {
  font-size: 12px; color: var(--text-muted); line-height: 1.7;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
  flex: 1;
}
.bl-card-footer { display: flex; align-items: center; justify-content: space-between; margin-top: auto; padding-top: 10px; border-top: 1px solid var(--border-subtle); gap: 8px; flex-wrap: wrap; }

/* Pills / tags */
.bl-cat-pill { padding: 3px 10px; border-radius: 99px; font-size: 11px; font-weight: 700; }
.bl-meta-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.bl-meta-item { font-size: 12px; color: var(--text-faint); display: flex; align-items: center; gap: 4px; }
.bl-tag { font-size: 10px; padding: 2px 8px; border-radius: 99px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.12); color: rgba(255,255,255,0.7); }
.bl-tag-sm { font-size: 10px; padding: 2px 7px; border-radius: 99px; background: var(--bg-elevated); border: 1px solid var(--border-default); color: var(--text-muted); }
.bl-featured-badge { font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 99px; background: rgba(99,102,241,0.85); color: #fff; align-self: flex-start; }
.bl-featured-dot { position: absolute; top: 10px; left: 10px; font-size: 10px; font-weight: 700; padding: 3px 8px; border-radius: 99px; background: rgba(99,102,241,0.85); color: #fff; }

/* Empty */
.bl-empty {
  grid-column: 1 / -1; display: flex; flex-direction: column; align-items: center;
  gap: 14px; padding: 60px 24px; color: var(--text-muted); font-size: 15px;
}

/* Skeleton */
.sk-block {
  background: linear-gradient(90deg, var(--bg-elevated) 25%, var(--bg-surface) 50%, var(--bg-elevated) 75%);
  background-size: 200% 100%;
  animation: bl-shimmer 1.4s ease-in-out infinite;
  border-radius: 4px;
}
@keyframes bl-shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
`;

// Icons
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
function ClockIcon() {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}
function EyeIcon() {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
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
