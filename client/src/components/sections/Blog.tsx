// src/components/sections/Blog.tsx
// Homepage blog section — featured 2-col + recent 4-col grid

import { useRef, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useBlogs } from "../../hooks/useBlog";
import type { BlogPost } from "../../types";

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

function formatDate(iso: string | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// ─── Skeleton ──────────────────────────────────────────────────
function SkeletonFeatured() {
  return (
    <div
      className="blog-featured-card"
      style={{ borderColor: "var(--border-default)" }}
    >
      <div className="blog-featured-img sk-block" style={{ height: 220 }} />
      <div
        style={{
          padding: "20px 22px",
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        <div
          className="sk-block"
          style={{ width: "30%", height: 12, borderRadius: 6 }}
        />
        <div
          className="sk-block"
          style={{ width: "85%", height: 22, borderRadius: 6 }}
        />
        <div
          className="sk-block"
          style={{ width: "100%", height: 13, borderRadius: 4 }}
        />
        <div
          className="sk-block"
          style={{ width: "70%", height: 13, borderRadius: 4 }}
        />
      </div>
    </div>
  );
}

function SkeletonSmall() {
  return (
    <div className="blog-small-card">
      <div className="blog-small-img sk-block" />
      <div
        style={{
          padding: "14px 16px",
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        <div
          className="sk-block"
          style={{ width: "25%", height: 11, borderRadius: 5 }}
        />
        <div
          className="sk-block"
          style={{ width: "80%", height: 16, borderRadius: 5 }}
        />
        <div
          className="sk-block"
          style={{ width: "50%", height: 11, borderRadius: 4 }}
        />
      </div>
    </div>
  );
}

// ─── Featured card ─────────────────────────────────────────────
function FeaturedCard({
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
  const date = formatDate(post.publishedAt ?? post.createdAt);

  return (
    <Link
      to={`/blog/${post.slug}`}
      className="blog-featured-card"
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        opacity: animate ? 1 : 0,
        transform: animate ? "translateY(0)" : "translateY(28px)",
        transition: `opacity 0.55s ease ${delay}ms, transform 0.55s ease ${delay}ms`,
        borderColor: hov ? cc : "var(--border-default)",
        boxShadow: hov
          ? `0 20px 50px rgba(0,0,0,0.25), 0 0 0 1px ${cc}30`
          : "var(--shadow-sm)",
        textDecoration: "none",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Cover image / gradient placeholder */}
      <div
        className="blog-featured-img"
        style={{
          background: post.coverImage
            ? `url(${post.coverImage}) center/cover no-repeat`
            : `linear-gradient(135deg, #0f172a 0%, #1e293b 50%, ${cc}22 100%)`,
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />
        <span
          style={{
            position: "absolute",
            top: 14,
            left: 14,
            fontSize: 11,
            fontWeight: 700,
            padding: "4px 10px",
            borderRadius: 99,
            background: "rgba(99,102,241,0.9)",
            color: "#fff",
            letterSpacing: "0.03em",
            fontFamily: "var(--font-sans)",
          }}
        >
          Featured
        </span>
      </div>

      {/* Body */}
      <div className="blog-featured-body">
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
              color: cc,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
            }}
          >
            {post.category}
          </span>
          <span
            style={{
              fontSize: 12,
              color: "var(--text-faint)",
              display: "flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            <ClockIcon />
            {post.readTime}
          </span>
          {date && (
            <span style={{ fontSize: 12, color: "var(--text-faint)" }}>
              {date}
            </span>
          )}
        </div>
        <h3
          style={{
            fontSize: 19,
            fontWeight: 700,
            letterSpacing: "-0.02em",
            lineHeight: 1.3,
            color: hov ? cc : "var(--text-primary)",
            transition: "color 180ms",
          }}
        >
          {post.title}
        </h3>
        <p
          style={{
            fontSize: 13,
            color: "var(--text-muted)",
            lineHeight: 1.7,
            flex: 1,
          }}
        >
          {post.excerpt}
        </p>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: "auto",
            paddingTop: 12,
            borderTop: "1px solid var(--border-subtle)",
          }}
        >
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {post.tags.slice(0, 3).map((t) => (
              <span
                key={t}
                style={{
                  fontSize: 10,
                  padding: "2px 8px",
                  borderRadius: 99,
                  background: "var(--bg-elevated)",
                  border: "1px solid var(--border-default)",
                  color: "var(--text-muted)",
                }}
              >
                {t}
              </span>
            ))}
          </div>
          <span
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: cc,
              display: "flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            Read More <ArrowRightIcon />
          </span>
        </div>
      </div>
    </Link>
  );
}

// ─── Small card ────────────────────────────────────────────────
function SmallCard({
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
  const date = formatDate(post.publishedAt ?? post.createdAt);

  return (
    <Link
      to={`/blog/${post.slug}`}
      className="blog-small-card"
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        opacity: animate ? 1 : 0,
        transform: animate ? "translateY(0)" : "translateY(20px)",
        transition: `opacity 0.5s ease ${delay}ms, transform 0.5s ease ${delay}ms`,
        borderColor: hov ? cc : "var(--border-default)",
        boxShadow: hov
          ? `0 12px 32px rgba(0,0,0,0.2), 0 0 0 1px ${cc}25`
          : "var(--shadow-sm)",
        textDecoration: "none",
      }}
    >
      <div
        className="blog-small-img"
        style={{
          background: post.coverImage
            ? `url(${post.coverImage}) center/cover no-repeat`
            : `linear-gradient(135deg, #0f172a 0%, #1e293b 60%, ${cc}20 100%)`,
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        />
      </div>
      <div className="blog-small-body">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            flexWrap: "wrap",
          }}
        >
          <span
            style={{
              fontSize: 10,
              fontWeight: 700,
              padding: "2px 8px",
              borderRadius: 99,
              background: `${cc}15`,
              border: `1px solid ${cc}30`,
              color: cc,
            }}
          >
            {post.category}
          </span>
          <span
            style={{
              fontSize: 11,
              color: "var(--text-faint)",
              display: "flex",
              alignItems: "center",
              gap: 3,
            }}
          >
            <ClockIcon />
            {post.readTime}
          </span>
        </div>
        <h4
          style={{
            fontSize: 14,
            fontWeight: 700,
            letterSpacing: "-0.01em",
            lineHeight: 1.35,
            color: hov ? cc : "var(--text-primary)",
            transition: "color 180ms",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {post.title}
        </h4>
        {date && (
          <p
            style={{
              fontSize: 11,
              color: "var(--text-faint)",
              marginTop: "auto",
            }}
          >
            {date}
          </p>
        )}
      </div>
    </Link>
  );
}

// ─── Main export ───────────────────────────────────────────────
export default function BlogSection() {
  const { ref: headerRef, inView: headerInView } = useInView(0.1);
  const { ref: featRef, inView: featInView } = useInView(0.05);
  const { ref: smallRef, inView: smallInView } = useInView(0.03);

  const { data: allPosts = [], isLoading } = useBlogs();

  const featured = allPosts.filter((p) => p.featured).slice(0, 2);
  const recent = allPosts.filter((p) => !p.featured).slice(0, 4);

  // Fallback demo data when API returns nothing
  const DEMO_FEATURED: BlogPost[] = [
    {
      id: 1,
      slug: "building-scalable-saas-nextjs-15",
      title: "Building Scalable SaaS Applications with Next.js 15",
      excerpt:
        "Learn how to architect and build production-ready SaaS applications using the latest Next.js features, including server components and the app router.",
      content: "",
      coverImage: null,
      sectionImages: "[]",
      category: "Tutorial",
      tags: ["Next.js", "SaaS", "TypeScript"],
      readTime: "8 min read",
      authorName: null,
      authorTitle: null,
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
        "A comprehensive guide to implementing secure authentication in modern web applications, covering OAuth, JWT, sessions, and best practices.",
      content: "",
      coverImage: null,
      sectionImages: "[]",
      category: "Security",
      tags: ["Auth", "JWT", "OAuth"],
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
  ];
  const DEMO_RECENT: BlogPost[] = [
    {
      id: 3,
      slug: "react-performance-tips",
      title: "Optimizing React Performance: Tips and Tricks",
      excerpt: "",
      content: "",
      coverImage: null,
      sectionImages: "[]",
      category: "React",
      tags: [],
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
      excerpt: "",
      content: "",
      coverImage: null,
      sectionImages: "[]",
      category: "Design",
      tags: [],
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
      excerpt: "",
      content: "",
      coverImage: null,
      sectionImages: "[]",
      category: "AI",
      tags: [],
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
      excerpt: "",
      content: "",
      coverImage: null,
      sectionImages: "[]",
      category: "DevOps",
      tags: [],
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

  const showFeatured =
    !isLoading && featured.length === 0 && recent.length === 0
      ? DEMO_FEATURED
      : featured;
  const showRecent =
    !isLoading && featured.length === 0 && recent.length === 0
      ? DEMO_RECENT
      : recent;

  return (
    <>
      <style>{CSS}</style>
      <section id="blog" className="blog-section">
        <div className="blog-bg-grid" />
        <div className="blog-inner">
          {/* Header */}
          <div
            ref={headerRef}
            className="blog-header"
            style={{
              opacity: headerInView ? 1 : 0,
              transform: headerInView ? "translateY(0)" : "translateY(24px)",
              transition: "opacity 0.6s ease, transform 0.6s ease",
            }}
          >
            <span className="section-label">Blog</span>
            <h2 className="section-heading">
              Latest <span className="gradient-text">articles</span>
            </h2>
            <p className="blog-subtitle">
              Thoughts, tutorials, and insights on web development, design, and
              technology.
            </p>
          </div>

          {/* Featured 2-col */}
          <div ref={featRef} className="blog-featured-grid">
            {isLoading
              ? [0, 1].map((i) => <SkeletonFeatured key={i} />)
              : showFeatured.map((post, i) => (
                  <FeaturedCard
                    key={post.id}
                    post={post}
                    delay={i * 120}
                    animate={featInView}
                  />
                ))}
          </div>

          {/* Recent 4-col */}
          {(isLoading || showRecent.length > 0) && (
            <div ref={smallRef} className="blog-small-grid">
              {isLoading
                ? [0, 1, 2, 3].map((i) => <SkeletonSmall key={i} />)
                : showRecent.map((post, i) => (
                    <SmallCard
                      key={post.id}
                      post={post}
                      delay={i * 80}
                      animate={smallInView}
                    />
                  ))}
            </div>
          )}

          {/* View all */}
          {!isLoading && (
            <div style={{ textAlign: "center" }}>
              <Link
                to="/blog"
                className="btn btn-ghost"
                style={{ fontSize: 14 }}
              >
                View All Articles →
              </Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

// ─── CSS ───────────────────────────────────────────────────────
const CSS = `
.blog-section {
  padding: 100px 24px;
  background: var(--bg-page);
  position: relative;
  overflow: hidden;
}
.blog-bg-grid {
  position: absolute; inset: 0; pointer-events: none;
  background-image:
    linear-gradient(var(--grid-line) 1px, transparent 1px),
    linear-gradient(90deg, var(--grid-line) 1px, transparent 1px);
  background-size: 40px 40px;
}
.blog-inner {
  max-width: 1200px; margin: 0 auto;
  display: flex; flex-direction: column; gap: 48px;
  position: relative; z-index: 1;
}
.blog-header { display: flex; flex-direction: column; align-items: center; gap: 16px; text-align: center; }
.blog-subtitle { font-size: 15px; color: var(--text-muted); max-width: 520px; line-height: 1.7; }

/* Featured grid */
.blog-featured-grid {
  display: grid; grid-template-columns: 1fr 1fr; gap: 24px;
}
@media (max-width: 768px) { .blog-featured-grid { grid-template-columns: 1fr; } }

.blog-featured-card {
  background: var(--bg-card);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-xl);
  overflow: hidden;
  transition: border-color 220ms, box-shadow 220ms, transform 220ms;
  cursor: pointer;
}
.blog-featured-card:hover { transform: translateY(-4px); }
.blog-featured-img { height: 220px; flex-shrink: 0; overflow: hidden; }
@media (max-width: 640px) { .blog-featured-img { height: 160px; } }
.blog-featured-body {
  padding: 20px 22px;
  display: flex; flex-direction: column; gap: 12px;
  flex: 1;
}

/* Small grid */
.blog-small-grid {
  display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px;
}
@media (max-width: 1024px) { .blog-small-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 480px) { .blog-small-grid { grid-template-columns: 1fr; gap: 12px; } }

.blog-small-card {
  background: var(--bg-card);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  overflow: hidden;
  display: flex; flex-direction: column;
  transition: border-color 220ms, box-shadow 220ms, transform 220ms;
  cursor: pointer;
}
.blog-small-card:hover { transform: translateY(-3px); }
.blog-small-img { height: 130px; flex-shrink: 0; overflow: hidden; }
.blog-small-body {
  padding: 14px 16px;
  display: flex; flex-direction: column; gap: 8px;
  flex: 1;
}

/* Skeleton */
.sk-block {
  background: linear-gradient(90deg, var(--bg-elevated) 25%, var(--bg-surface) 50%, var(--bg-elevated) 75%);
  background-size: 200% 100%;
  animation: blog-shimmer 1.4s ease-in-out infinite;
}
@keyframes blog-shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
`;

// Icons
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
