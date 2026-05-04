// src/pages/BlogPost.tsx
// Blog post detail page — /blog/:slug

import { useState, useEffect, useRef } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useBlogPost, useLikeBlogPost } from "../hooks/useBlog";
import type { SectionImage } from "../types";
import { useSubscribe } from "../hooks/useSubscribe";

// ─── Subscribe CTA (self-contained, reuses useSubscribe hook) ───
function SubscribeCTA() {
  const { subscribe, status, errorMsg, reset } = useSubscribe();
  const [email, setEmail] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    await subscribe(email.trim());
    if (status !== "error") setEmail("");
  };

  const isLoading = status === "loading";
  const isSuccess = status === "success";
  const isError = status === "error";

  return (
    <div className="bp-subscribe">
      <h3
        style={{
          fontSize: 20,
          fontWeight: 700,
          color: "var(--text-primary)",
          marginBottom: 6,
        }}
      >
        Enjoyed this article?
      </h3>
      <p style={{ fontSize: 14, color: "var(--text-muted)", marginBottom: 20 }}>
        Subscribe to get notified when I publish new content.
      </p>

      {isSuccess ? (
        <div className="bp-subscribe-success">
          <span className="bp-subscribe-check">✓</span>
          <div>
            <p
              style={{
                fontSize: 14,
                fontWeight: 600,
                color: "#22c55e",
                margin: "0 0 2px",
              }}
            >
              You're subscribed!
            </p>
            <p style={{ fontSize: 13, color: "var(--text-muted)", margin: 0 }}>
              Check your inbox for updates.
            </p>
          </div>
        </div>
      ) : (
        <form className="bp-subscribe-form" onSubmit={handleSubmit}>
          <input
            className={`input${isError ? " bp-subscribe-input--error" : ""}`}
            placeholder="Enter your email"
            type="email"
            required
            value={email}
            disabled={isLoading}
            onChange={(e) => {
              setEmail(e.target.value);
              if (isError) reset();
            }}
            style={{ flex: 1 }}
          />
          <button
            className="btn btn-primary"
            type="submit"
            disabled={isLoading}
          >
            {isLoading ? (
              <span className="bp-subscribe-spinner" />
            ) : (
              "Subscribe"
            )}
          </button>
        </form>
      )}

      {isError && errorMsg && (
        <p style={{ fontSize: 12, color: "#ef4444", marginTop: 8 }}>
          {errorMsg}
        </p>
      )}
    </div>
  );
}

// ─── Markdown → HTML renderer (minimal, no deps) ───────────────
function renderMarkdown(md: string): string {
  if (!md) return "";
  let html = md
    // Headings
    .replace(/^###### (.+)$/gm, "<h6>$1</h6>")
    .replace(/^##### (.+)$/gm, "<h5>$1</h5>")
    .replace(/^#### (.+)$/gm, "<h4>$1</h4>")
    .replace(/^### (.+)$/gm, "<h3>$1</h3>")
    .replace(/^## (.+)$/gm, '<h2 id="$1">$1</h2>')
    .replace(/^# (.+)$/gm, "<h1>$1</h1>")
    // Bold / italic
    .replace(/\*\*\*(.+?)\*\*\*/g, "<strong><em>$1</em></strong>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    // Code blocks
    .replace(
      /```(\w+)?\n([\s\S]*?)```/g,
      (_m, _lang, code) =>
        `<pre><code>${code.trim().replace(/</g, "&lt;").replace(/>/g, "&gt;")}</code></pre>`,
    )
    // Inline code
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    // Blockquote
    .replace(/^> (.+)$/gm, "<blockquote>$1</blockquote>")
    // Ordered list
    .replace(/^\d+\. (.+)$/gm, "<li>$1</li>")
    // Unordered list
    .replace(/^[-*] (.+)$/gm, "<li>$1</li>")
    // Horizontal rule
    .replace(/^---$/gm, "<hr/>")
    // Links
    .replace(
      /\[(.+?)\]\((.+?)\)/g,
      '<a href="$2" target="_blank" rel="noopener">$1</a>',
    )
    // Images
    .replace(/!\[(.+?)\]\((.+?)\)/g, '<img src="$2" alt="$1" />')
    // Paragraphs
    .replace(/\n\n+/g, "\n\n")
    .split("\n\n")
    .map((block) => {
      if (
        block.startsWith("<h") ||
        block.startsWith("<pre") ||
        block.startsWith("<blockquote") ||
        block.startsWith("<hr") ||
        block.startsWith("<li")
      )
        return block;
      if (block.trim()) return `<p>${block.replace(/\n/g, "<br/>")}</p>`;
      return "";
    })
    .join("\n");
  // Wrap consecutive <li> in <ul>
  html = html.replace(/(<li>[\s\S]+?<\/li>\n?)+/g, (m) => `<ul>${m}</ul>`);
  return html;
}

// Extract h2 headings for TOC
function extractTOC(md: string): string[] {
  return (md.match(/^## .+$/gm) ?? []).map((h) => h.replace(/^## /, ""));
}

// Parse sectionImages JSON safely
function parseSectionImages(raw: string): SectionImage[] {
  try {
    return JSON.parse(raw) ?? [];
  } catch {
    return [];
  }
}

// Inject section images after matching h2 headings in HTML
function injectSectionImages(html: string, sections: SectionImage[]): string {
  if (!sections.length) return html;
  let result = html;
  sections.forEach(({ heading, imageUrl, caption }) => {
    if (!imageUrl) return;
    const escapedHeading = heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const imgBlock = `
      <div class="bp-section-img-wrap">
        <img src="${imageUrl}" alt="${heading}" class="bp-section-img" loading="lazy" />
        ${caption ? `<p class="bp-section-img-caption">${caption}</p>` : ""}
      </div>`;
    result = result.replace(
      new RegExp(`(<h2 id="${escapedHeading}">${escapedHeading}<\\/h2>)`),
      `$1${imgBlock}`,
    );
  });
  return result;
}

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
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

// Share helpers
function shareUrl(
  platform: "twitter" | "linkedin" | "copy",
  url: string,
  title: string,
) {
  if (platform === "twitter")
    window.open(
      `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
      "_blank",
    );
  else if (platform === "linkedin")
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
      "_blank",
    );
  else navigator.clipboard.writeText(url);
}

// Demo post for when API is empty
const DEMO_POST = {
  id: 1,
  slug: "building-scalable-saas-nextjs-15",
  title: "Building Scalable SaaS Applications with Next.js 15",
  excerpt:
    "Learn how to architect and build production-ready SaaS applications using the latest Next.js features, including server components and the app router.",
  content: `## Introduction
Building a SaaS application requires careful planning and the right technology choices. In this comprehensive guide, we'll explore how to leverage Next.js 15's powerful features to create a scalable, production-ready SaaS platform.

## Why Next.js 15 for SaaS?
Next.js 15 brings several features that make it ideal for SaaS applications:

- **Server Components**: Reduce client-side JavaScript and improve performance
- **App Router**: Better organization and nested layouts
- **Server Actions**: Simplified form handling and mutations
- **Streaming**: Improved loading states and user experience

## Architecture Overview
A typical SaaS architecture with Next.js includes:

1. **Authentication Layer**: Using NextAuth.js or a similar solution
2. **Database Layer**: PostgreSQL with Prisma ORM
3. **Payment Integration**: Stripe for subscriptions
4. **Multi-tenancy**: Team and organization support

## Setting Up the Project
Let's start by creating a new Next.js project with the necessary dependencies...

## Authentication Implementation
For authentication, we'll use NextAuth.js with support for email/password and social logins...

## Database Schema Design
The database schema for a multi-tenant SaaS typically includes...

## Stripe Integration
Setting up Stripe for subscription management involves...

## Deployment Considerations
When deploying your SaaS application, consider...

## Conclusion
Building a SaaS with Next.js 15 provides a solid foundation for scalability and performance. The combination of server components, the app router, and the ecosystem of tools makes it an excellent choice for modern SaaS development.`,
  coverImage: null,
  sectionImages: "[]",
  category: "Tutorial",
  tags: ["Next.js", "SaaS", "TypeScript", "Architecture"],
  readTime: "8 min read",
  authorName: "John Developer",
  authorTitle: "Full-Stack Developer",
  authorAvatar: null,
  metaTitle: null,
  metaDescription: null,
  featured: true,
  published: true,
  publishedAt: "2024-03-15T00:00:00.000Z",
  views: 1240,
  likes: 89,
  createdAt: "2024-03-15T00:00:00.000Z",
  updatedAt: "2024-03-15T00:00:00.000Z",
};

// ─── Main export ────────────────────────────────────────────────
export default function BlogPost() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { data: post, isLoading, isError } = useBlogPost(slug ?? "");
  const likeMutation = useLikeBlogPost();

  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [copied, setCopied] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [readProgress, setReadProgress] = useState(0);
  const contentRef = useRef<HTMLDivElement>(null);

  const displayPost =
    isError || (!isLoading && !post) ? DEMO_POST : (post ?? DEMO_POST);
  const cc = getCatColor(displayPost.category);
  const toc = extractTOC(displayPost.content);
  const sectionImages = parseSectionImages(displayPost.sectionImages);
  const rawHtml = renderMarkdown(displayPost.content);
  const html = injectSectionImages(rawHtml, sectionImages);

  useEffect(() => {
    if (displayPost) setLikeCount(displayPost.likes);
  }, [displayPost?.id]);

  // Read progress
  useEffect(() => {
    const onScroll = () => {
      const el = contentRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = el.offsetHeight;
      const scrolled = Math.max(0, -rect.top);
      setReadProgress(Math.min(100, Math.round((scrolled / total) * 100)));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Active TOC section
  useEffect(() => {
    const onScroll = () => {
      for (const h of [...toc].reverse()) {
        const el = document.getElementById(h);
        if (el && el.getBoundingClientRect().top <= 120) {
          setActiveSection(h);
          return;
        }
      }
      setActiveSection("");
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [toc]);

  const handleLike = () => {
    if (liked) return;
    setLiked(true);
    setLikeCount((n) => n + 1);
    likeMutation.mutate(displayPost.id);
  };

  const handleCopy = () => {
    shareUrl("copy", window.location.href, displayPost.title);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const scrollToSection = (heading: string) => {
    const el = document.getElementById(heading);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (isLoading) {
    return (
      <>
        <style>{CSS}</style>
        <div className="bp-page">
          <div className="bp-bg-grid" />
          <div className="bp-layout">
            <div className="bp-main">
              <div
                className="sk-block"
                style={{
                  height: 44,
                  width: "80%",
                  borderRadius: 8,
                  marginBottom: 20,
                }}
              />
              <div
                className="sk-block"
                style={{
                  height: 22,
                  width: "60%",
                  borderRadius: 6,
                  marginBottom: 10,
                }}
              />
              <div
                className="sk-block"
                style={{ height: 320, borderRadius: 16, marginBottom: 24 }}
              />
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  className="sk-block"
                  style={{
                    height: 16,
                    width: `${70 + Math.random() * 30}%`,
                    borderRadius: 4,
                    marginBottom: 10,
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{CSS}</style>
      <div className="bp-page">
        <div className="bp-bg-grid" />

        {/* Read progress bar */}
        <div
          className="bp-progress-bar"
          style={{
            width: `${readProgress}%`,
            background: `linear-gradient(90deg, var(--accent-primary), ${cc})`,
          }}
        />

        {/* ── Hero header ── */}
        <div
          className="bp-hero"
          style={{ borderBottom: `1px solid var(--border-subtle)` }}
        >
          <div className="bp-hero-inner">
            <button className="bp-back" onClick={() => navigate("/blog")}>
              <ArrowLeftIcon /> Back to Blog
            </button>

            <div className="bp-hero-meta">
              <span
                className="bl-cat-pill"
                style={{
                  background: `${cc}20`,
                  border: `1px solid ${cc}35`,
                  color: cc,
                  padding: "4px 12px",
                  borderRadius: 99,
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                {displayPost.category}
              </span>
              <span className="bp-meta-item">
                <CalIcon /> {formatDate(displayPost.publishedAt)}
              </span>
              <span className="bp-meta-item">
                <ClockIcon /> {displayPost.readTime}
              </span>
            </div>

            <h1 className="bp-title">{displayPost.title}</h1>
            <p className="bp-excerpt">{displayPost.excerpt}</p>

            {/* Author + share row */}
            <div className="bp-author-share">
              <div className="bp-author">
                <div className="bp-avatar">
                  {displayPost.authorAvatar ? (
                    <img
                      src={displayPost.authorAvatar}
                      alt={displayPost.authorName ?? ""}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        borderRadius: "50%",
                      }}
                    />
                  ) : (
                    (displayPost.authorName ?? "A").charAt(0)
                  )}
                </div>
                <div>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: "var(--text-primary)",
                    }}
                  >
                    {displayPost.authorName ?? "Author"}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--text-faint)" }}>
                    {displayPost.authorTitle ?? "Writer"}
                  </div>
                </div>
              </div>
              <div className="bp-share-row">
                <span style={{ fontSize: 12, color: "var(--text-faint)" }}>
                  Share:
                </span>
                <button
                  className="bp-share-btn"
                  title="Share on Twitter"
                  onClick={() =>
                    shareUrl("twitter", window.location.href, displayPost.title)
                  }
                >
                  <TwitterIcon />
                </button>
                <button
                  className="bp-share-btn"
                  title="Share on LinkedIn"
                  onClick={() =>
                    shareUrl(
                      "linkedin",
                      window.location.href,
                      displayPost.title,
                    )
                  }
                >
                  <LinkedInIcon />
                </button>
                <button
                  className="bp-share-btn"
                  title={copied ? "Copied!" : "Copy link"}
                  onClick={handleCopy}
                  style={copied ? { color: "var(--accent-green)" } : {}}
                >
                  {copied ? <CheckIcon /> : <CopyIcon />}
                </button>
              </div>
            </div>
            <div className="bp-divider" />
          </div>
        </div>

        {/* ── Cover image ── */}
        {displayPost.coverImage && (
          <div className="bp-cover-wrap">
            <div className="bp-cover-inner">
              <img
                src={displayPost.coverImage}
                alt={displayPost.title}
                className="bp-cover-img"
              />
            </div>
          </div>
        )}
        {!displayPost.coverImage && (
          <div className="bp-cover-placeholder-wrap">
            <div className="bp-cover-inner">
              <div
                className="bp-cover-placeholder"
                style={{
                  background: `linear-gradient(135deg, #060b12 0%, #0d1a28 50%, ${cc}15 100%)`,
                }}
              >
                <div className="bp-cover-placeholder-grid" />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <ImagePlaceholderIcon color={cc} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Layout: TOC + Content ── */}
        <div className="bp-layout">
          {/* TOC sidebar */}
          {toc.length > 0 && (
            <aside className="bp-toc">
              <div className="bp-toc-inner">
                <p className="bp-toc-title">On this page</p>
                <nav className="bp-toc-nav">
                  {toc.map((heading) => (
                    <button
                      key={heading}
                      className={`bp-toc-item${activeSection === heading ? " active" : ""}`}
                      onClick={() => scrollToSection(heading)}
                      style={activeSection === heading ? { color: cc } : {}}
                    >
                      {heading}
                    </button>
                  ))}
                </nav>
              </div>
            </aside>
          )}

          {/* Article content */}
          <article className="bp-article" ref={contentRef}>
            <div
              className="bp-prose"
              dangerouslySetInnerHTML={{ __html: html }}
            />

            {/* Tags */}
            {displayPost.tags.length > 0 && (
              <div className="bp-tags-row">
                <span
                  style={{
                    fontSize: 13,
                    color: "var(--text-faint)",
                    fontWeight: 500,
                  }}
                >
                  Tags:
                </span>
                {displayPost.tags.map((t) => (
                  <span key={t} className="bp-tag">
                    {t}
                  </span>
                ))}
              </div>
            )}

            {/* Like + stats bar */}
            <div className="bp-reactions">
              <button
                className={`bp-like-btn${liked ? " liked" : ""}`}
                onClick={handleLike}
                disabled={liked}
              >
                <HeartIcon filled={liked} />
                <span>{likeCount}</span>
              </button>
              <div className="bp-view-count">
                <EyeIcon /> {displayPost.views.toLocaleString()} reads
              </div>
              <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
                <button
                  className="bp-share-btn"
                  onClick={() =>
                    shareUrl("twitter", window.location.href, displayPost.title)
                  }
                >
                  <TwitterIcon />
                </button>
                <button
                  className="bp-share-btn"
                  onClick={() =>
                    shareUrl(
                      "linkedin",
                      window.location.href,
                      displayPost.title,
                    )
                  }
                >
                  <LinkedInIcon />
                </button>
                <button className="bp-share-btn" onClick={handleCopy}>
                  {copied ? <CheckIcon /> : <CopyIcon />}
                </button>
              </div>
            </div>

            {/* Subscribe CTA */}
            <SubscribeCTA />
          </article>
        </div>
      </div>
    </>
  );
}

// ─── CSS ────────────────────────────────────────────────────────
const CSS = `
.bp-page {
  min-height: 100vh;
  background: var(--bg-page);
  position: relative;
  padding-top: calc(var(--nav-height)-20px);
}
.bp-bg-grid {
  position: fixed; inset: 0; pointer-events: none; z-index: 0;
  background-image: linear-gradient(var(--grid-line) 1px, transparent 1px), linear-gradient(90deg, var(--grid-line) 1px, transparent 1px);
  background-size: 40px 40px;
}
.bp-progress-bar {
  position: fixed; top: var(--nav-height); left: 0; height: 3px;
  background: linear-gradient(90deg, var(--accent-primary), var(--accent-cyan));
  z-index: 100; transition: width 100ms linear; border-radius: 0 2px 2px 0;
}

/* Hero */
.bp-hero { background: var(--bg-card); position: relative; z-index: 1; }
.bp-hero-inner { max-width: 860px; margin: 0 auto; padding: 36px 24px 36px; display: flex; flex-direction: column; gap: 14px; }
.bp-back {
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 13px; color: var(--text-muted); font-weight: 500;
  transition: color 150ms; background: none; border: none; cursor: pointer;
  padding: 0; font-family: var(--font-sans);
}
.bp-back:hover { color: var(--accent-primary-h); }
.bp-hero-meta { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.bp-meta-item { font-size: 13px; color: var(--text-faint); display: flex; align-items: center; gap: 5px; }
.bp-title {
  font-size: clamp(24px, 4vw, 42px); font-weight: 800;
  letter-spacing: -0.03em; line-height: 1.2;
  color: var(--text-primary);
}
.bp-excerpt { font-size: 16px; color: var(--text-muted); line-height: 1.8; max-width: 680px; }
.bp-author-share { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.bp-author { display: flex; align-items: center; gap: 12px; }
.bp-avatar {
  width: 42px; height: 42px; border-radius: 50%;
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-cyan));
  display: flex; align-items: center; justify-content: center;
  font-size: 16px; font-weight: 700; color: #fff; flex-shrink: 0; overflow: hidden;
}
.bp-share-row { display: flex; align-items: center; gap: 8px; }
.bp-share-btn {
  width: 34px; height: 34px; border-radius: var(--radius-md);
  background: var(--bg-surface); border: 1px solid var(--border-default);
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; color: var(--text-muted); transition: all 150ms;
  flex-shrink: 0;
}
.bp-share-btn:hover { background: var(--bg-elevated); color: var(--text-primary); border-color: var(--border-strong); }
.bp-divider { height: 1px; background: var(--border-subtle); margin-top: 8px; }

/* Cover */
.bp-cover-wrap, .bp-cover-placeholder-wrap {
  max-width: 900px; margin: 0 auto; padding: 24px 24px 0;
  position: relative; z-index: 1;
}
.bp-cover-inner { border-radius: var(--radius-2xl); overflow: hidden; }
.bp-cover-img { width: 100%; height: auto; max-height: 460px; object-fit: cover; display: block; }
.bp-cover-placeholder { height: 340px; position: relative; }
.bp-cover-placeholder-grid {
  position: absolute; inset: 0;
  background-image: linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
  background-size: 30px 30px;
}

/* Layout */
.bp-layout {
  max-width: 1200px; margin: 0 auto; padding: 36px 24px 80px;
  display: grid; grid-template-columns: 220px 1fr; gap: 40px;
  position: relative; z-index: 1;
}
@media (max-width: 900px) { .bp-layout { grid-template-columns: 1fr; } }

/* TOC */
.bp-toc { position: sticky; top: calc(var(--nav-height) + 24px); height: fit-content; align-self: start; }
.bp-toc-inner { background: var(--bg-card); border: 1px solid var(--border-default); border-radius: var(--radius-lg); padding: 18px; }
.bp-toc-title { font-size: 11px; font-weight: 700; color: var(--text-faint); text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 12px; }
.bp-toc-nav { display: flex; flex-direction: column; gap: 2px; }
.bp-toc-item {
  text-align: left; padding: 6px 10px; border-radius: 6px;
  font-size: 13px; color: var(--text-muted); cursor: pointer;
  background: none; border: none; font-family: var(--font-sans);
  transition: all 150ms; line-height: 1.4;
}
.bp-toc-item:hover { background: var(--bg-elevated); color: var(--text-primary); }
.bp-toc-item.active { background: var(--accent-primary-10); font-weight: 500; }
@media (max-width: 900px) { .bp-toc { display: none; } }

/* Article */
.bp-article { min-width: 0; display: flex; flex-direction: column; gap: 32px; }

/* Prose styles */
.bp-prose { color: var(--text-secondary); font-size: 15.5px; line-height: 1.85; }
.bp-prose h1, .bp-prose h2, .bp-prose h3, .bp-prose h4 {
  color: var(--text-primary); font-weight: 700; margin: 32px 0 14px;
  letter-spacing: -0.02em; line-height: 1.3;
}
.bp-prose h1 { font-size: 30px; }
.bp-prose h2 { font-size: 22px; padding-top: 16px; border-top: 1px solid var(--border-subtle); }
.bp-prose h3 { font-size: 18px; }
.bp-prose h4 { font-size: 16px; }
.bp-prose p { margin: 0 0 18px; }
.bp-prose ul, .bp-prose ol { margin: 0 0 18px; padding-left: 24px; }
.bp-prose li { margin: 6px 0; }
.bp-prose a { color: var(--accent-primary-h); text-decoration: underline; text-underline-offset: 3px; }
.bp-prose a:hover { color: var(--accent-cyan-h); }
.bp-prose strong { color: var(--text-primary); font-weight: 700; }
.bp-prose em { color: var(--text-secondary); font-style: italic; }
.bp-prose code {
  font-family: var(--font-mono); font-size: 13.5px;
  background: var(--bg-elevated); border: 1px solid var(--border-default);
  padding: 2px 6px; border-radius: 4px; color: var(--accent-cyan-h);
}
.bp-prose pre {
  background: #0a0f1a; border: 1px solid var(--border-default);
  border-radius: var(--radius-lg); padding: 20px 22px; overflow-x: auto;
  margin: 0 0 20px;
}
.bp-prose pre code {
  background: none; border: none; padding: 0; color: #e2e8f0;
  font-size: 13.5px; line-height: 1.7;
}
.bp-prose blockquote {
  border-left: 3px solid var(--accent-primary); margin: 0 0 20px;
  padding: 12px 20px; background: var(--accent-primary-10);
  border-radius: 0 var(--radius-md) var(--radius-md) 0;
  color: var(--text-muted); font-style: italic;
}
.bp-prose hr { border: none; border-top: 1px solid var(--border-default); margin: 28px 0; }
.bp-prose img { max-width: 100%; border-radius: var(--radius-lg); margin: 8px 0; }

/* Section images injected after h2 */
.bp-section-img-wrap {
  margin: 16px 0 24px; border-radius: var(--radius-lg); overflow: hidden;
  border: 1px solid var(--border-default);
}
.bp-section-img { width: 100%; height: auto; display: block; max-height: 420px; object-fit: cover; }
.bp-section-img-caption {
  font-size: 12px; color: var(--text-faint); padding: 8px 14px;
  background: var(--bg-surface); text-align: center; margin: 0;
}

/* Tags */
.bp-tags-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding: 20px 0; border-top: 1px solid var(--border-subtle); }
.bp-tag {
  padding: 4px 12px; border-radius: 99px; font-size: 12px; font-weight: 500;
  background: var(--bg-elevated); border: 1px solid var(--border-default);
  color: var(--text-muted);
}

/* Reactions */
.bp-reactions {
  display: flex; align-items: center; gap: 12px;
  padding: 16px 20px; background: var(--bg-card);
  border: 1px solid var(--border-default); border-radius: var(--radius-lg);
  flex-wrap: wrap;
}
.bp-like-btn {
  display: flex; align-items: center; gap: 7px;
  padding: 8px 16px; border-radius: var(--radius-md);
  background: var(--bg-surface); border: 1px solid var(--border-default);
  font-family: var(--font-sans); font-size: 14px; font-weight: 500;
  color: var(--text-muted); cursor: pointer; transition: all 200ms;
}
.bp-like-btn:hover:not(:disabled) { background: rgba(239,68,68,0.1); border-color: rgba(239,68,68,0.3); color: #ef4444; }
.bp-like-btn.liked { background: rgba(239,68,68,0.12); border-color: rgba(239,68,68,0.3); color: #ef4444; cursor: default; }
.bp-view-count { display: flex; align-items: center; gap: 5px; font-size: 13px; color: var(--text-faint); }

/* Subscribe CTA */
.bp-subscribe {
  background: var(--bg-card); border: 1px solid var(--border-default);
  border-radius: var(--radius-xl); padding: 32px 36px;
  text-align: center;
}
.bp-subscribe-form { display: flex; gap: 10px; max-width: 440px; margin: 0 auto; }
/* Subscribe extras */
.bp-subscribe-success {
  display: flex; align-items: center; gap: 12px;
  background: rgba(34,197,94,0.08); border: 1px solid rgba(34,197,94,0.2);
  border-radius: var(--radius-md); padding: 12px 14px;
  max-width: 440px; margin: 0 auto;
}
.bp-subscribe-check {
  width: 28px; height: 28px; border-radius: 50%; flex-shrink: 0;
  background: rgba(34,197,94,0.15); border: 1px solid rgba(34,197,94,0.3);
  color: #22c55e; display: flex; align-items: center; justify-content: center;
  font-size: 13px; font-weight: 700;
}
.bp-subscribe-spinner {
  width: 14px; height: 14px; border-radius: 50%;
  border: 2px solid rgba(255,255,255,0.3);
  border-top-color: #fff;
  animation: bp-shimmer 0.7s linear infinite;
  display: inline-block;
}
.bp-subscribe-input--error { border-color: #ef4444 !important; box-shadow: 0 0 0 3px rgba(239,68,68,0.1) !important; }
@media (max-width: 500px) { .bp-subscribe-form { flex-direction: column; } }

/* Skeleton */
.sk-block {
  background: linear-gradient(90deg, var(--bg-elevated) 25%, var(--bg-surface) 50%, var(--bg-elevated) 75%);
  background-size: 200% 100%;
  animation: bp-shimmer 1.4s ease-in-out infinite;
}
@keyframes bp-shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
.bl-cat-pill { display: inline-flex; align-items: center; }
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
function ClockIcon() {
  return (
    <svg
      width="13"
      height="13"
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
function CalIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}
function EyeIcon() {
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
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill={filled ? "#ef4444" : "none"}
      stroke={filled ? "#ef4444" : "currentColor"}
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}
function TwitterIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}
function LinkedInIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}
function CopyIcon() {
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
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}
function CheckIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
function ImagePlaceholderIcon({ color }: { color: string }) {
  return (
    <svg
      width="64"
      height="64"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1"
      strokeLinecap="round"
      opacity="0.3"
    >
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </svg>
  );
}
