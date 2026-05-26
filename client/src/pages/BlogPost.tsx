// src/pages/BlogPost.tsx
// Public blog post page — renders blocks from content string
// Supports: headings, paragraphs (bold/italic/underline/alignment),
//           images (named/captioned), code (copy button), dividers

import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { setSeo } from "../utils/seo";

import { useBlogPost, useLikeBlogPost } from "../hooks/useBlog";
import { useSubscribe } from "../hooks/useSubscribe";

// ─────────────────────────────────────────────────────────────────
// MARKDOWN → HTML RENDERER
// ─────────────────────────────────────────────────────────────────

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// HTML-escape a raw string BEFORE inserting into attribute or visible text
function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;") // ← crucial for attribute values
    .replace(/'/g, "&#39;");
}

function decodeHtmlField(raw: string): string {
  const m = raw.match(/^:::html:::(.+)$/);
  if (!m) return raw; // plain text / legacy markdown
  try {
    return decodeURIComponent(escape(atob(m[1])));
  } catch {
    try {
      return atob(m[1]);
    } catch {
      return raw;
    }
  }
}

// Inline markdown formatting.
// IMPORTANT: caller must pass ALREADY HTML-escaped text.
// Do NOT pass raw user content directly — escape it with esc() first.
// Do NOT pass strings that already contain HTML tags (like <br/>) —
// format each line individually, then join with <br/> afterward.
function inlineFormat(escapedText: string): string {
  return escapedText
    .replace(/\*\*\*(.+?)\*\*\*/g, "<strong><em>$1</em></strong>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>") // bold
    .replace(/\*(.+?)\*/g, "<em>$1</em>") // italic
    .replace(/__(.+?)__/g, "<u>$1</u>") // underline
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(
      /\[(.+?)\]\((.+?)\)/g,
      '<a href="$2" target="_blank" rel="noopener">$1</a>',
    );
}

// Escape then format a single raw line of prose text.
// Use this for every line before joining with <br/>.
function formatLine(raw: string): string {
  return inlineFormat(esc(raw));
}

function containsHtml(s: string): boolean {
  return /<[a-zA-Z/][^>]*>/.test(s);
}

/**
 * If the decoded string already contains HTML tags, return it as-is
 * (it was stored by the rich editor and is already safe HTML).
 * Otherwise escape plain text and apply inline markdown formatting.
 */
function safeFormat(decoded: string): string {
  if (containsHtml(decoded)) return decoded;
  return inlineFormat(esc(decoded));
}

function renderMarkdown(md: string): string {
  if (!md) return "";

  const lines = md.split("\n");
  const out: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // ── Code block ──────────────────────────────────────────────
    const codeFence = line.match(/^```(\w*)\s*$/);
    if (codeFence) {
      const lang = codeFence[1] || "plaintext";
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trimEnd().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      const rawCode = codeLines.join("\n");
      // FIX 1: Store code as a base64 data attribute to avoid any
      // quoting/escaping issues with JSON.stringify in HTML attributes.
      // The copy button reads this via dataset and atob().
      const encoded = esc(rawCode); // for <code> display
      const b64 = btoa(unescape(encodeURIComponent(rawCode))); // for data attr

      out.push(
        `<div class="bp-code-block">` +
          `<div class="bp-code-header">` +
          `<span class="bp-code-lang">${esc(lang)}</span>` +
          // FIX 1: data attribute uses base64, NO inline onclick
          `<button class="bp-copy-btn" data-b64="${b64}" data-lang="${esc(lang)}">Copy</button>` +
          `</div>` +
          `<pre><code>${encoded}</code></pre>` +
          `</div>`,
      );
      i++; // skip closing ```
      continue;
    }

    // ── Heading ──────────────────────────────────────────────────
    const h2 = line.match(/^## (.+)$/);
    if (h2) {
      const text = h2[1];
      out.push(`<h2 id="${slugify(text)}">${formatLine(text)}</h2>`);
      i++;
      continue;
    }
    const h3 = line.match(/^### (.+)$/);
    if (h3) {
      const text = h3[1];
      out.push(`<h3 id="${slugify(text)}">${formatLine(text)}</h3>`);
      i++;
      continue;
    }

    // ── Divider ──────────────────────────────────────────────────
    if (line.trim() === "---") {
      out.push(`<div class="bp-hr-wrap"><hr class="bp-divider"/></div>`);
      i++;
      continue;
    }

    // ── Image (markdown syntax) ──────────────────────────────────
    const imgMatch = line.match(/^!\[(.+?)\]\((.+?)\)$/);
    if (imgMatch) {
      const alt = imgMatch[1] === "image" ? "" : imgMatch[1];
      const url = imgMatch[2];
      let caption = "";
      if (i + 1 < lines.length) {
        const capMatch = lines[i + 1].match(/^\*(.+?)\*$/);
        if (capMatch) {
          caption = capMatch[1];
          i++;
        }
      }
      out.push(
        `<figure class="bp-figure">` +
          `<img src="${esc(url)}" alt="${esc(alt)}" loading="lazy" class="bp-figure-img"/>` +
          (caption
            ? `<figcaption class="bp-figure-caption">${esc(caption)}</figcaption>`
            : "") +
          `</figure>`,
      );
      i++;
      continue;
    }

    // ── Unordered list ───────────────────────────────────────────
    // Collect consecutive "- " lines into a <ul>.
    // Each line is escaped+formatted independently so **bold** works
    // correctly without cross-line regex pollution.
    if (line.match(/^[-*] /)) {
      const items: string[] = [];
      while (i < lines.length && lines[i].match(/^[-*] /)) {
        const itemText = lines[i].replace(/^[-*] /, "");
        items.push(`<li>${safeFormat(decodeHtmlField(itemText))}</li>`);
        i++;
      }
      out.push(`<ul>${items.join("")}</ul>`);
      continue; // i already advanced past all list items
    }

    // ── Ordered list ─────────────────────────────────────────────
    if (line.match(/^\d+\. /)) {
      const items: string[] = [];
      while (i < lines.length && lines[i].match(/^\d+\. /)) {
        const itemText = lines[i].replace(/^\d+\. /, "");
        items.push(`<li>${safeFormat(decodeHtmlField(itemText))}</li>`);
        i++;
      }
      out.push(`<ol>${items.join("")}</ol>`);
      continue;
    }

    // ── Alignment prefix paragraph ───────────────────────────────
    if (line.startsWith(":::center:::") || line.startsWith(":::right:::")) {
      const align = line.startsWith(":::center:::") ? "center" : "right";
      let textLine = decodeHtmlField(
        line.replace(/^:::(?:center|right):::\n?/, ""),
      );
      if (!textLine && i + 1 < lines.length) {
        i++;
        textLine = lines[i];
      }
      const paraLines = [textLine];
      while (
        i + 1 < lines.length &&
        lines[i + 1].trim() &&
        !lines[i + 1].startsWith("#") &&
        !lines[i + 1].startsWith(":::")
      ) {
        i++;
        paraLines.push(lines[i]);
      }
      // Each line escaped+formatted independently, then joined with <br/>
      const html = paraLines
        .map((l) => decodeHtmlField(l))
        .map((decoded) => safeFormat(decoded))
        .join("<br/>");
      out.push(`<p style="text-align:${align}">${html}</p>`);
      i++;
      continue;
    }

    // ── Blank line ───────────────────────────────────────────────
    if (!line.trim()) {
      i++;
      continue;
    }

    // ── Regular paragraph ────────────────────────────────────────
    const paraLines = [line];
    while (
      i + 1 < lines.length &&
      lines[i + 1].trim() &&
      !lines[i + 1].startsWith("#") &&
      !lines[i + 1].startsWith("```") &&
      !lines[i + 1].startsWith("---") &&
      !lines[i + 1].startsWith("![") &&
      !lines[i + 1].startsWith(":::") &&
      !lines[i + 1].match(/^[-*] /) && // stop at list items
      !lines[i + 1].match(/^\d+\. /) // stop at ordered list items
    ) {
      i++;
      paraLines.push(lines[i]);
    }
    // Each line escaped+formatted individually, then joined with <br/>.
    // This prevents bold/italic regex from accidentally matching
    // across line boundaries through the join character.
    const paraHtml = paraLines
      .map((l) => safeFormat(decodeHtmlField(l)))
      .join("<br/>");
    out.push(`<p>${paraHtml}</p>`);
    i++;
  }

  return out.join("\n");
}

// Extract TOC from h2 headings
function extractTOC(md: string): { label: string; slug: string }[] {
  return (md.match(/^## .+$/gm) ?? []).map((h) => {
    const label = h.replace(/^## /, "");
    return { label, slug: slugify(label) };
  });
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

// ─────────────────────────────────────────────────────────────────
// SUBSCRIBE CTA
// ─────────────────────────────────────────────────────────────────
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
    <div className="bp-subscribe-cta">
      <div className="bp-subscribe-cta-inner">
        <div className="bp-subscribe-icon-wrap">
          <MailIcon />
        </div>
        <div className="bp-subscribe-text">
          <h3 className="bp-subscribe-heading">Stay in the loop</h3>
          <p className="bp-subscribe-sub">
            Get new articles, tutorials and project updates delivered straight
            to your inbox. No spam, ever.
          </p>
        </div>
        {isSuccess ? (
          <div className="bp-subscribe-done">
            <span className="bp-subscribe-done-check">✓</span>
            <div>
              <p
                style={{
                  fontSize: 14,
                  fontWeight: 700,
                  color: "#22c55e",
                  margin: "0 0 2px",
                }}
              >
                You're in!
              </p>
              <p
                style={{ fontSize: 12, color: "var(--text-muted)", margin: 0 }}
              >
                Check your inbox to confirm.
              </p>
            </div>
          </div>
        ) : (
          <form className="bp-subscribe-form" onSubmit={handleSubmit}>
            <input
              className={`bp-subscribe-input${isError ? " bp-subscribe-input--error" : ""}`}
              placeholder="your@email.com"
              type="email"
              required
              value={email}
              disabled={isLoading}
              onChange={(e) => {
                setEmail(e.target.value);
                if (isError) reset();
              }}
            />
            <button
              className="bp-subscribe-btn"
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="bp-subscribe-spinner" />
              ) : (
                <>
                  Subscribe <ArrowRightSmIcon />
                </>
              )}
            </button>
          </form>
        )}
        {isError && errorMsg && (
          <p style={{ fontSize: 12, color: "#ef4444", marginTop: 6 }}>
            {errorMsg}
          </p>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// DEMO POST
// ─────────────────────────────────────────────────────────────────
const DEMO_POST = {
  id: 1,
  slug: "building-scalable-saas-nextjs-15",
  title: "Building Scalable SaaS Applications with Next.js 15",
  excerpt:
    "Learn how to architect and build production-ready SaaS applications using the latest Next.js features.",
  content: `## Introduction

Building a SaaS application requires careful planning and the right technology choices. In this guide, we'll explore how to leverage Next.js 15's powerful features.

## Why Next.js 15 for SaaS?

Next.js 15 brings several features that make it ideal for SaaS:

- **Server Components**: Reduce client-side JavaScript
- **App Router**: Better organization and nested layouts
- **Server Actions**: Simplified form handling

## Setting Up the Project

Let's start by creating a new project:

\`\`\`bash
npx create-next-app@latest my-saas --typescript --tailwind
cd my-saas
npm install
\`\`\`

## Authentication Implementation

Here's a basic auth setup:

\`\`\`typescript
import NextAuth from "next-auth";
import { authOptions } from "./auth-options";

export default NextAuth(authOptions);
\`\`\`

:::center:::
This approach keeps auth logic centralized and maintainable.

## Conclusion

Next.js 15 provides a solid foundation for scalability and performance.`,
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

// ─────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────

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
  const [tocOpen, setTocOpen] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const proseRef = useRef<HTMLDivElement>(null);

  const displayPost =
    isError || (!isLoading && !post) ? DEMO_POST : (post ?? DEMO_POST);
  const cc = getCatColor(displayPost.category);
  const toc = extractTOC(displayPost.content);
  const html = renderMarkdown(displayPost.content);

  useEffect(() => {
    if (displayPost) setLikeCount(displayPost.likes);
  }, [displayPost?.id]);

  // FIX 1: Delegated click listener for copy buttons — no inline onclick needed.
  // Reads code from data-b64 (base64) so no quoting issues ever.
  useEffect(() => {
    const prose = proseRef.current;
    if (!prose) return;

    const handleClick = (e: MouseEvent) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>(
        ".bp-copy-btn",
      );
      if (!btn) return;
      const b64 = btn.dataset.b64;
      if (!b64) return;

      try {
        const code = decodeURIComponent(escape(atob(b64)));
        navigator.clipboard.writeText(code).then(() => {
          btn.textContent = "✓ Copied";
          btn.classList.add("copied");
          setTimeout(() => {
            btn.textContent = "Copy";
            btn.classList.remove("copied");
          }, 2000);
        });
      } catch {
        // fallback: select text inside the pre
        const pre = btn.closest(".bp-code-block")?.querySelector("pre");
        if (pre) {
          const range = document.createRange();
          range.selectNodeContents(pre);
          window.getSelection()?.removeAllRanges();
          window.getSelection()?.addRange(range);
        }
      }
    };

    prose.addEventListener("click", handleClick);
    return () => prose.removeEventListener("click", handleClick);
  }, [html]); // re-attach whenever html changes

  // Read progress
  useEffect(() => {
    const onScroll = () => {
      const el = contentRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrolled = Math.max(0, -rect.top);
      setReadProgress(
        Math.min(100, Math.round((scrolled / el.offsetHeight) * 100)),
      );
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Active TOC section
  useEffect(() => {
    if (!toc.length) return;
    const OFFSET = 64 + 52 + 40;
    const getActive = () => {
      const headingEls = toc
        .map(({ slug: s }) => document.getElementById(s))
        .filter(Boolean) as HTMLElement[];
      if (!headingEls.length) return;
      const scrollY = window.scrollY + OFFSET;
      let current = headingEls[0]?.id ?? "";
      for (const el of headingEls) {
        if (el.offsetTop <= scrollY) current = el.id;
        else break;
      }
      setActiveSection(current);
    };
    getActive();
    window.addEventListener("scroll", getActive, { passive: true });
    return () => window.removeEventListener("scroll", getActive);
  }, [toc, html]);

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

  const scrollToSection = (s: string) => {
    const el = document.getElementById(s);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 130;
      window.scrollTo({ top, behavior: "smooth" });
      setActiveSection(s);
      setTocOpen(false);
    }
  };

  const wordCount = displayPost.content.trim().split(/\s+/).length;

  useEffect(() => {
    setSeo({
      title: `${displayPost.title} | MayursDev`,
      description: displayPost.excerpt,
      image: displayPost.coverImage ?? undefined,
      url: window.location.href,
      type: "article",
    });
  }, [displayPost.id]);

  if (isLoading) {
    return (
      <>
        <style>{CSS}</style>
        <div className="bp-page">
          <div className="bp-loading-bar" />
          <div className="bp-skeleton-wrap">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="sk-block"
                style={{
                  height: i === 0 ? 48 : i === 1 ? 20 : i === 2 ? 360 : 16,
                  width: i === 1 ? "50%" : i === 3 ? "75%" : "100%",
                  borderRadius: 8,
                  marginBottom: 18,
                }}
              />
            ))}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{CSS}</style>
      <div className="bp-page">
        {/* Reading progress */}
        <div
          className="bp-progress-bar"
          style={{
            width: `${readProgress}%`,
            background: `linear-gradient(90deg, var(--accent-primary), ${cc})`,
          }}
        />

        {/* Top bar */}
        <div className="bp-topbar">
          <div className="bp-topbar-inner">
            <button className="bp-back-btn" onClick={() => navigate("/blog")}>
              <ArrowLeftIcon /> Back to Blog
            </button>
            <div className="bp-share-cluster">
              <button
                className="bp-share-pill"
                onClick={() =>
                  shareUrl("twitter", window.location.href, displayPost.title)
                }
                title="Share on X"
              >
                <XIcon />
              </button>
              <button
                className="bp-share-pill"
                onClick={() =>
                  shareUrl("linkedin", window.location.href, displayPost.title)
                }
                title="LinkedIn"
              >
                <LinkedInIcon />
              </button>
              <button
                className="bp-share-pill"
                onClick={handleCopy}
                style={copied ? { color: "var(--accent-green)" } : {}}
              >
                {copied ? <CheckIcon /> : <CopyIcon />}
              </button>
            </div>
          </div>
        </div>

        {/* Hero */}
        <header className="bp-hero">
          <div className="bp-hero-inner">
            <div className="bp-hero-meta">
              <span
                className="bp-cat-pill"
                style={{
                  background: `${cc}18`,
                  border: `1px solid ${cc}30`,
                  color: cc,
                }}
              >
                {displayPost.category}
              </span>
              {displayPost.featured && (
                <span className="bp-featured-pill">
                  <StarIcon /> Featured
                </span>
              )}
              <span className="bp-meta-dot" />
              <span className="bp-meta-text">
                <CalIcon /> {formatDate(displayPost.publishedAt)}
              </span>
              <span className="bp-meta-dot" />
              <span className="bp-meta-text">
                <ClockIcon /> {displayPost.readTime}
              </span>
              <span className="bp-meta-dot" />
              <span className="bp-meta-text">
                <WordsIcon /> {wordCount.toLocaleString()} words
              </span>
            </div>

            <h1 className="bp-title">{displayPost.title}</h1>
            <p className="bp-excerpt">{displayPost.excerpt}</p>

            <div className="bp-author-bar">
              <div className="bp-author">
                <div
                  className="bp-avatar"
                  style={{
                    background: `linear-gradient(135deg, ${cc}50, ${cc}20)`,
                    border: `2px solid ${cc}30`,
                  }}
                >
                  {displayPost.authorAvatar ? (
                    <img
                      src={displayPost.authorAvatar}
                      alt=""
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        borderRadius: "50%",
                      }}
                    />
                  ) : (
                    <span style={{ color: cc, fontWeight: 700, fontSize: 15 }}>
                      {(displayPost.authorName ?? "A").charAt(0)}
                    </span>
                  )}
                </div>
                <div>
                  <div className="bp-author-name">
                    {displayPost.authorName ?? "Author"}
                  </div>
                  <div className="bp-author-title">
                    {displayPost.authorTitle ?? "Writer"}
                  </div>
                </div>
              </div>
              <div className="bp-hero-stats">
                <span className="bp-stat">
                  <EyeIcon /> {displayPost.views.toLocaleString()} views
                </span>
                <span className="bp-stat">
                  <HeartIconSmall /> {likeCount} likes
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Cover */}
        <div className="bp-cover-zone">
          <div className="bp-cover-frame">
            {displayPost.coverImage ? (
              <img
                src={displayPost.coverImage}
                alt={displayPost.title}
                className="bp-cover-img"
              />
            ) : (
              <div
                className="bp-cover-placeholder"
                style={{
                  background: `linear-gradient(135deg, var(--bg-card) 0%, #0d1a28 60%, ${cc}18 100%)`,
                }}
              >
                <div className="bp-cover-grid" />
                <div
                  className="bp-cover-icon"
                  style={{ color: cc, opacity: 0.25 }}
                >
                  <PlaceholderIcon />
                </div>
                <div className="bp-cover-title-overlay">
                  {displayPost.title}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Main layout */}
        <div className="bp-layout">
          {/* TOC sidebar */}
          {toc.length > 0 && (
            <aside className="bp-toc-sidebar">
              <div className="bp-toc-sticky">
                <div className="bp-toc-card">
                  <p className="bp-toc-label">Contents</p>
                  <nav className="bp-toc-nav">
                    {toc.map(({ label, slug: s }, i) => (
                      <button
                        key={s}
                        className={`bp-toc-item${activeSection === s ? " active" : ""}`}
                        onClick={() => scrollToSection(s)}
                        style={
                          activeSection === s
                            ? { color: cc, borderLeftColor: cc }
                            : {}
                        }
                      >
                        <span className="bp-toc-num">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="bp-toc-text">{label}</span>
                      </button>
                    ))}
                  </nav>
                  <div className="bp-toc-progress-track">
                    <div
                      className="bp-toc-progress-fill"
                      style={{ height: `${readProgress}%`, background: cc }}
                    />
                  </div>
                </div>
              </div>
            </aside>
          )}

          {/* Article */}
          <article className="bp-article" ref={contentRef}>
            {/* Mobile TOC */}
            {toc.length > 0 && (
              <div className="bp-mobile-toc">
                <button
                  className="bp-mobile-toc-toggle"
                  onClick={() => setTocOpen((v) => !v)}
                >
                  <ListIcon /> Table of Contents
                  <span style={{ marginLeft: "auto", fontSize: 11 }}>
                    {tocOpen ? "▲" : "▼"}
                  </span>
                </button>
                {tocOpen && (
                  <nav className="bp-mobile-toc-nav">
                    {toc.map(({ label, slug: s }, i) => (
                      <button
                        key={s}
                        className={`bp-mobile-toc-item${activeSection === s ? " active" : ""}`}
                        onClick={() => scrollToSection(s)}
                      >
                        <span
                          style={{
                            color: "var(--text-faint)",
                            fontSize: 11,
                            minWidth: 20,
                          }}
                        >
                          {i + 1}.
                        </span>
                        {label}
                      </button>
                    ))}
                  </nav>
                )}
              </div>
            )}

            {/* Prose — ref used by copy-button delegated listener */}
            <div
              className="bp-prose"
              ref={proseRef}
              dangerouslySetInnerHTML={{ __html: html }}
            />

            {/* Tags */}
            {displayPost.tags.length > 0 && (
              <div className="bp-tags-section">
                <span className="bp-tags-label">
                  <TagIcon /> Topics
                </span>
                <div className="bp-tags-list">
                  {displayPost.tags.map((t) => (
                    <span key={t} className="bp-tag">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Engagement */}
            <div className="bp-engagement">
              <div className="bp-engagement-left">
                <button
                  className={`bp-like-btn${liked ? " liked" : ""}`}
                  onClick={handleLike}
                  disabled={liked}
                >
                  <HeartIconFull filled={liked} />
                  <span>{likeCount}</span>
                  <span className="bp-like-label">
                    {liked ? "Liked!" : "Like this"}
                  </span>
                </button>
                <div className="bp-views-pill">
                  <EyeIcon /> {displayPost.views.toLocaleString()} reads
                </div>
              </div>
              <div className="bp-engagement-right">
                <span style={{ fontSize: 12, color: "var(--text-faint)" }}>
                  Share:
                </span>
                <button
                  className="bp-share-pill"
                  onClick={() =>
                    shareUrl("twitter", window.location.href, displayPost.title)
                  }
                >
                  <XIcon />
                </button>
                <button
                  className="bp-share-pill"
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
                  className="bp-share-pill"
                  onClick={handleCopy}
                  style={copied ? { color: "var(--accent-green)" } : {}}
                >
                  {copied ? <CheckIcon /> : <CopyIcon />}
                </button>
              </div>
            </div>

            {/* Author card */}
            <div className="bp-author-card">
              <div
                className="bp-author-card-avatar"
                style={{
                  background: `linear-gradient(135deg, ${cc}40, ${cc}10)`,
                  border: `2px solid ${cc}25`,
                }}
              >
                {displayPost.authorAvatar ? (
                  <img
                    src={displayPost.authorAvatar}
                    alt=""
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      borderRadius: "50%",
                    }}
                  />
                ) : (
                  <span style={{ color: cc, fontWeight: 800, fontSize: 22 }}>
                    {(displayPost.authorName ?? "A").charAt(0)}
                  </span>
                )}
              </div>
              <div className="bp-author-card-info">
                <p className="bp-author-card-written">Written by</p>
                <p className="bp-author-card-name">
                  {displayPost.authorName ?? "Author"}
                </p>
                <p className="bp-author-card-role">
                  {displayPost.authorTitle ?? "Writer"}
                </p>
              </div>
              <div
                className="bp-author-card-badge"
                style={{
                  background: `${cc}12`,
                  border: `1px solid ${cc}25`,
                  color: cc,
                }}
              >
                {displayPost.category}
              </div>
            </div>

            <SubscribeCTA />
          </article>
        </div>
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────
// CSS
// ─────────────────────────────────────────────────────────────────

const CSS = `
.bp-page { min-height: 100vh; background: var(--bg-page); position: relative; }

.bp-progress-bar { position: fixed; top: var(--nav-height); left: 0; height: 2px; z-index: 200; transition: width 80ms linear; border-radius: 0 2px 2px 0; }

.bp-loading-bar { height: 2px; background: linear-gradient(90deg, var(--accent-primary), var(--accent-cyan)); animation: bp-slide 1.4s ease-in-out infinite; }
@keyframes bp-slide { 0%,100%{transform:translateX(-100%)} 50%{transform:translateX(100%)} }
.bp-skeleton-wrap { max-width: 760px; margin: 80px auto; padding: 0 24px; }
.sk-block { background: linear-gradient(90deg, var(--bg-elevated) 25%, var(--bg-surface) 50%, var(--bg-elevated) 75%); background-size: 200% 100%; animation: bp-shimmer 1.4s ease-in-out infinite; }
@keyframes bp-shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }

.bp-topbar { position: sticky; top: var(--nav-height); z-index: 100; background: var(--bg-card); border-bottom: 1px solid var(--border-default); backdrop-filter: blur(12px); }
.bp-topbar-inner { max-width: 1280px; margin: 0 auto; padding: 0 24px; height: 52px; display: flex; align-items: center; justify-content: space-between; }
.bp-back-btn { display: inline-flex; align-items: center; gap: 7px; font-size: 13px; font-weight: 500; color: var(--text-muted); background: none; border: none; cursor: pointer; font-family: var(--font-sans); padding: 6px 10px; border-radius: var(--radius-md); transition: all 150ms; }
.bp-back-btn:hover { color: var(--text-primary); background: var(--bg-surface); }
.bp-share-cluster { display: flex; align-items: center; gap: 6px; }

.bp-hero { background: var(--bg-card); border-bottom: 1px solid var(--border-default); }
.bp-hero-inner { max-width: 820px; margin: 0 auto; padding: 52px 24px 48px; display: flex; flex-direction: column; gap: 20px; }
.bp-hero-meta { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.bp-cat-pill { font-size: 11px; font-weight: 700; padding: 4px 12px; border-radius: 99px; text-transform: uppercase; letter-spacing: 0.06em; }
.bp-featured-pill { display: inline-flex; align-items: center; gap: 5px; font-size: 11px; font-weight: 600; padding: 4px 10px; border-radius: 99px; background: rgba(251,191,36,0.1); border: 1px solid rgba(251,191,36,0.25); color: #f59e0b; }
.bp-meta-dot { width: 3px; height: 3px; border-radius: 50%; background: var(--border-strong); }
.bp-meta-text { display: inline-flex; align-items: center; gap: 5px; font-size: 12px; color: var(--text-faint); }
.bp-title { font-size: clamp(26px, 4.5vw, 48px); font-weight: 800; letter-spacing: -0.03em; line-height: 1.18; color: var(--text-primary); }
.bp-excerpt { font-size: 17px; color: var(--text-muted); line-height: 1.75; max-width: 700px; border-left: 3px solid var(--accent-primary); padding-left: 18px; font-style: italic; }
.bp-author-bar { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; padding-top: 20px; border-top: 1px solid var(--border-subtle); }
.bp-author { display: flex; align-items: center; gap: 12px; }
.bp-avatar { width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0; overflow: hidden; }
.bp-author-name { font-size: 14px; font-weight: 600; color: var(--text-primary); }
.bp-author-title { font-size: 12px; color: var(--text-faint); margin-top: 1px; }
.bp-hero-stats { display: flex; align-items: center; gap: 14px; }
.bp-stat { display: inline-flex; align-items: center; gap: 5px; font-size: 12px; color: var(--text-faint); }

.bp-cover-zone { max-width: 940px; margin: 0 auto; padding: 32px 24px 0; }
.bp-cover-frame { border-radius: var(--radius-2xl); overflow: hidden; border: 1px solid var(--border-default); box-shadow: var(--shadow-lg); }
.bp-cover-img { width: 100%; max-height: 500px; object-fit: cover; display: block; }
.bp-cover-placeholder { height: 380px; position: relative; display: flex; align-items: center; justify-content: center; }
.bp-cover-grid { position: absolute; inset: 0; background-image: linear-gradient(var(--grid-line) 1px, transparent 1px), linear-gradient(90deg, var(--grid-line) 1px, transparent 1px); background-size: 32px 32px; }
.bp-cover-icon { position: relative; z-index: 1; }
.bp-cover-title-overlay { position: absolute; bottom: 0; left: 0; right: 0; padding: 32px 36px 28px; background: linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 100%); color: rgba(255,255,255,0.85); font-size: clamp(16px, 2.5vw, 24px); font-weight: 700; letter-spacing: -0.02em; line-height: 1.3; z-index: 1; }
@media (max-width: 640px) { .bp-cover-placeholder { height: 240px; } }

.bp-layout { max-width: 1280px; margin: 0 auto; padding: 48px 24px 100px; display: grid; grid-template-columns: 240px 1fr; gap: 52px; }
@media (max-width: 1024px) { .bp-layout { grid-template-columns: 1fr; gap: 32px; } }

.bp-toc-sidebar { display: block; align-self: stretch; position: relative; padding-top: 40px; }
@media (max-width: 1024px) { .bp-toc-sidebar { display: none; } }
.bp-toc-sticky { position: sticky; top: calc(var(--nav-height, 64px) + 52px + 12px); }
.bp-toc-card { background: var(--bg-card); border: 1px solid var(--border-default); border-radius: var(--radius-lg); padding: 20px 0 20px 20px; position: relative; overflow: hidden; max-height: calc(100vh - var(--nav-height, 64px) - 52px - 24px); overflow-y: auto; }
.bp-toc-label { font-size: 10px; font-weight: 700; color: var(--text-faint); text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 14px; padding-right: 20px; }
.bp-toc-nav { display: flex; flex-direction: column; gap: 1px; padding-right: 16px; }
.bp-toc-item { display: flex; align-items: flex-start; gap: 10px; text-align: left; padding: 7px 10px; border-radius: var(--radius-sm); font-size: 12px; color: var(--text-muted); cursor: pointer; background: none; border: none; border-left: 2px solid transparent; font-family: var(--font-sans); transition: color 150ms, background 150ms, border-color 150ms; line-height: 1.45; margin-left: -2px; }
.bp-toc-item:hover { color: var(--text-primary); background: var(--bg-surface); }
.bp-toc-item.active { color: var(--text-primary); background: var(--bg-surface); font-weight: 600; }
.bp-toc-num { font-size: 10px; font-weight: 700; color: var(--text-faint); min-width: 18px; line-height: 1.8; flex-shrink: 0; transition: color 150ms; }
.bp-toc-item.active .bp-toc-num { color: inherit; }
.bp-toc-text { flex: 1; }
.bp-toc-progress-track { position: absolute; right: 0; top: 0; bottom: 0; width: 3px; background: var(--border-default); }
.bp-toc-progress-fill { width: 100%; border-radius: 99px; transition: height 120ms linear; }

.bp-mobile-toc { display: none; margin-bottom: 28px; border: 1px solid var(--border-default); border-radius: var(--radius-lg); overflow: hidden; background: var(--bg-card); }
@media (max-width: 1024px) { .bp-mobile-toc { display: block; } }
.bp-mobile-toc-toggle { width: 100%; display: flex; align-items: center; gap: 8px; padding: 14px 18px; font-size: 13px; font-weight: 600; color: var(--text-primary); background: none; border: none; cursor: pointer; font-family: var(--font-sans); border-bottom: 1px solid var(--border-subtle); }
.bp-mobile-toc-nav { padding: 10px 0; }
.bp-mobile-toc-item { display: flex; align-items: center; gap: 10px; width: 100%; text-align: left; padding: 9px 18px; font-size: 13px; color: var(--text-muted); background: none; border: none; cursor: pointer; font-family: var(--font-sans); transition: color 150ms, background 150ms; }
.bp-mobile-toc-item:hover { color: var(--text-primary); background: var(--bg-surface); }
.bp-mobile-toc-item.active { color: var(--text-primary); font-weight: 600; }

.bp-article { min-width: 0; display: flex; flex-direction: column; gap: 36px; }

/* ── Prose ── */
.bp-prose { color: var(--text-secondary); font-size: 16px; line-height: 1.9; max-width: 72ch; }
.bp-prose h1,.bp-prose h2,.bp-prose h3,.bp-prose h4 { color: var(--text-primary); font-weight: 700; letter-spacing: -0.025em; line-height: 1.28; margin: 44px 0 16px; }
.bp-prose h1 { font-size: 32px; }
.bp-prose h2 { font-size: 24px; padding-top: 44px; margin-top: 44px; border-top: 1px solid var(--border-default); position: relative; scroll-margin-top: calc(var(--nav-height, 64px) + 52px + 24px); }
.bp-prose h2::before { content: ""; position: absolute; top: -1px; left: 0; width: 48px; height: 2px; background: linear-gradient(90deg, var(--accent-primary), var(--accent-cyan)); }
.bp-prose h3 { font-size: 19px; margin-top: 32px; scroll-margin-top: calc(var(--nav-height, 64px) + 52px + 24px); }
.bp-prose p { margin: 0 0 22px; }
.bp-prose ul,.bp-prose ol { margin: 0 0 22px; padding-left: 0; list-style: none; }
.bp-prose li { position: relative; padding-left: 24px; margin: 10px 0; color: var(--text-secondary); }
.bp-prose ul > li::before { content: ""; position: absolute; left: 6px; top: 11px; width: 5px; height: 5px; border-radius: 50%; background: var(--accent-primary); }
.bp-prose ol { counter-reset: ol-counter; }
.bp-prose ol > li { counter-increment: ol-counter; }
.bp-prose ol > li::before { content: counter(ol-counter) "."; position: absolute; left: 0; top: 0; font-size: 12px; font-weight: 700; color: var(--accent-primary); min-width: 20px; }
.bp-prose a { color: var(--accent-primary-h); text-decoration: underline; text-underline-offset: 3px; text-decoration-color: var(--accent-primary-20); transition: text-decoration-color 150ms; }
.bp-prose a:hover { text-decoration-color: var(--accent-primary); }

/* FIX 2: explicit strong/b styling so bold is always visible */
.bp-prose strong,
.bp-prose b { color: var(--text-primary); font-weight: 700; }
.bp-prose em { font-style: italic; }
.bp-prose u { text-decoration: underline; text-underline-offset: 3px; }
.bp-prose code { font-family: var(--font-mono); font-size: 13px; background: var(--bg-elevated); border: 1px solid var(--border-default); padding: 2px 7px; border-radius: 5px; color: var(--accent-cyan-h); }
.bp-prose blockquote { border-left: 3px solid var(--accent-primary); margin: 8px 0 28px; padding: 16px 22px; background: var(--accent-primary-10); border-radius: 0 var(--radius-md) var(--radius-md) 0; color: var(--text-muted); font-style: italic; font-size: 15px; }

/* FIX 3: hr / divider — explicit visible style, not just relying on the prose wrapper */
.bp-prose hr,
.bp-divider { 
  border: none; 
  height: 1px; 
  background: linear-gradient(90deg, transparent, var(--border-strong) 20%, var(--border-strong) 80%, transparent);
  margin: 48px 0; 
  display: block;
}
.bp-hr-wrap { margin: 48px 0; }
.bp-hr-wrap hr { margin: 0; }

/* ── Code block ── */
.bp-code-block { margin: 8px 0 28px; border-radius: var(--radius-lg); overflow: hidden; border: 1px solid rgba(255,255,255,0.06); background: #07101d; }
.bp-code-header { display: flex; align-items: center; justify-content: space-between; padding: 10px 18px; background: rgba(255,255,255,0.03); border-bottom: 1px solid rgba(255,255,255,0.06); }
.bp-code-lang { font-size: 11px; font-weight: 600; color: var(--text-faint); font-family: var(--font-mono); text-transform: uppercase; letter-spacing: 0.08em; }
/* FIX 1: copy button is now driven by delegated listener, not inline onclick */
.bp-copy-btn { font-size: 11px; font-weight: 500; padding: 4px 12px; border-radius: 5px; border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.05); color: #94a3b8; cursor: pointer; font-family: var(--font-sans); transition: all 150ms; user-select: none; }
.bp-copy-btn:hover { background: rgba(255,255,255,0.1); color: #e2e8f0; border-color: rgba(255,255,255,0.2); }
.bp-copy-btn.copied { background: rgba(34,197,94,0.15); color: #22c55e; border-color: rgba(34,197,94,0.3); }
.bp-code-block pre { margin: 0; padding: 0; background: transparent; border: none; }
.bp-code-block code { display: block; padding: 18px 20px; color: #e2e8f0; font-family: var(--font-mono); font-size: 13.5px; line-height: 1.75; overflow-x: auto; white-space: pre; }

/* ── Image figure ── */
.bp-figure { margin: 8px 0 28px; }
.bp-figure-img { width: 100%; border-radius: var(--radius-lg); border: 1px solid var(--border-default); display: block; }
.bp-figure-caption { font-size: 12px; color: var(--text-faint); text-align: center; margin-top: 8px; font-style: italic; }

/* ── Tags / engagement / author / subscribe ── */
.bp-tags-section { display: flex; align-items: flex-start; gap: 14px; flex-wrap: wrap; padding: 24px 0; border-top: 1px solid var(--border-subtle); border-bottom: 1px solid var(--border-subtle); }
.bp-tags-label { display: inline-flex; align-items: center; gap: 5px; font-size: 12px; font-weight: 600; color: var(--text-faint); text-transform: uppercase; letter-spacing: 0.06em; white-space: nowrap; padding-top: 3px; }
.bp-tags-list { display: flex; gap: 8px; flex-wrap: wrap; }
.bp-tag { padding: 5px 13px; border-radius: 99px; font-size: 12px; font-weight: 500; background: var(--bg-elevated); border: 1px solid var(--border-default); color: var(--text-muted); transition: all 150ms; cursor: default; }
.bp-tag:hover { border-color: var(--accent-primary); color: var(--accent-primary-h); background: var(--accent-primary-10); }

.bp-engagement { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 18px 22px; background: var(--bg-card); border: 1px solid var(--border-default); border-radius: var(--radius-xl); }
.bp-engagement-left { display: flex; align-items: center; gap: 12px; }
.bp-engagement-right { display: flex; align-items: center; gap: 8px; }
.bp-like-btn { display: flex; align-items: center; gap: 8px; padding: 9px 18px; border-radius: var(--radius-md); background: var(--bg-surface); border: 1px solid var(--border-default); font-family: var(--font-sans); font-size: 13px; font-weight: 500; color: var(--text-muted); cursor: pointer; transition: all 200ms; }
.bp-like-btn:hover:not(:disabled) { background: rgba(239,68,68,0.08); border-color: rgba(239,68,68,0.25); color: #ef4444; }
.bp-like-btn.liked { background: rgba(239,68,68,0.1); border-color: rgba(239,68,68,0.25); color: #ef4444; cursor: default; }
.bp-like-label { font-size: 12px; }
.bp-views-pill { display: flex; align-items: center; gap: 5px; font-size: 12px; color: var(--text-faint); padding: 9px 14px; background: var(--bg-surface); border: 1px solid var(--border-default); border-radius: var(--radius-md); }
.bp-share-pill { width: 36px; height: 36px; border-radius: var(--radius-md); background: var(--bg-surface); border: 1px solid var(--border-default); display: flex; align-items: center; justify-content: center; cursor: pointer; color: var(--text-muted); transition: all 150ms; }
.bp-share-pill:hover { background: var(--bg-elevated); color: var(--text-primary); border-color: var(--border-strong); }

.bp-author-card { display: flex; align-items: center; gap: 18px; flex-wrap: wrap; padding: 24px 28px; background: var(--bg-card); border: 1px solid var(--border-default); border-radius: var(--radius-xl); }
.bp-author-card-avatar { width: 64px; height: 64px; border-radius: 50%; flex-shrink: 0; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.bp-author-card-info { flex: 1; min-width: 140px; }
.bp-author-card-written { font-size: 11px; color: var(--text-faint); text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 3px; }
.bp-author-card-name { font-size: 16px; font-weight: 700; color: var(--text-primary); letter-spacing: -0.01em; }
.bp-author-card-role { font-size: 13px; color: var(--text-muted); margin-top: 2px; }
.bp-author-card-badge { padding: 6px 14px; border-radius: 99px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; }

.bp-subscribe-cta { border-radius: var(--radius-2xl); overflow: hidden; border: 1px solid var(--border-default); background: var(--bg-card); position: relative; }
.bp-subscribe-cta::before { content: ""; position: absolute; inset: 0; background: linear-gradient(135deg, var(--accent-primary-10) 0%, var(--accent-cyan-10) 100%); pointer-events: none; }
.bp-subscribe-cta-inner { position: relative; z-index: 1; padding: 36px 40px; display: flex; flex-direction: column; gap: 18px; align-items: center; text-align: center; }
.bp-subscribe-icon-wrap { width: 52px; height: 52px; border-radius: var(--radius-lg); background: var(--accent-primary-10); border: 1px solid var(--accent-primary-20); display: flex; align-items: center; justify-content: center; color: var(--accent-primary-h); }
.bp-subscribe-text { max-width: 480px; }
.bp-subscribe-heading { font-size: 20px; font-weight: 700; color: var(--text-primary); letter-spacing: -0.02em; margin-bottom: 6px; }
.bp-subscribe-sub { font-size: 14px; color: var(--text-muted); line-height: 1.65; }
.bp-subscribe-form { display: flex; gap: 10px; width: 100%; max-width: 420px; }
.bp-subscribe-input { flex: 1; padding: 11px 16px; border-radius: var(--radius-md); border: 1px solid var(--border-default); background: var(--bg-surface); color: var(--text-primary); font-family: var(--font-sans); font-size: 14px; outline: none; transition: border-color 150ms, box-shadow 150ms; }
.bp-subscribe-input:focus { border-color: var(--accent-primary); box-shadow: 0 0 0 3px var(--accent-primary-10); }
.bp-subscribe-input--error { border-color: #ef4444 !important; }
.bp-subscribe-btn { display: inline-flex; align-items: center; gap: 6px; padding: 11px 22px; border-radius: var(--radius-md); background: var(--accent-primary); color: #fff; font-size: 13px; font-weight: 600; border: none; cursor: pointer; font-family: var(--font-sans); white-space: nowrap; box-shadow: 0 2px 10px rgba(99,102,241,0.35); transition: background 150ms, box-shadow 150ms; }
.bp-subscribe-btn:hover:not(:disabled) { background: var(--accent-primary-h); box-shadow: 0 4px 16px rgba(99,102,241,0.45); }
.bp-subscribe-btn:disabled { opacity: 0.65; cursor: not-allowed; }
.bp-subscribe-spinner { width: 14px; height: 14px; border-radius: 50%; border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff; animation: bp-spin 0.7s linear infinite; display: inline-block; }
@keyframes bp-spin { to { transform: rotate(360deg); } }
.bp-subscribe-done { display: flex; align-items: center; gap: 12px; background: rgba(34,197,94,0.08); border: 1px solid rgba(34,197,94,0.2); border-radius: var(--radius-md); padding: 13px 18px; }
.bp-subscribe-done-check { width: 30px; height: 30px; border-radius: 50%; flex-shrink: 0; background: rgba(34,197,94,0.15); border: 1px solid rgba(34,197,94,0.3); color: #22c55e; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 700; }
@media (max-width: 500px) { .bp-subscribe-form { flex-direction: column; } .bp-subscribe-cta-inner { padding: 28px 20px; } }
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
    >
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  );
}
function ArrowRightSmIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}
function ClockIcon() {
  return (
    <svg
      width="12"
      height="12"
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
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}
function WordsIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="15" y2="12" />
      <line x1="3" y1="18" x2="18" y2="18" />
    </svg>
  );
}
function EyeIcon() {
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
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
function HeartIconSmall() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}
function HeartIconFull({ filled }: { filled: boolean }) {
  return (
    <svg
      width="16"
      height="16"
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
function XIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}
function LinkedInIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}
function CopyIcon() {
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
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}
function CheckIcon() {
  return (
    <svg
      width="13"
      height="13"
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
function StarIcon() {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="none"
    >
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}
function TagIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
      <line x1="7" y1="7" x2="7.01" y2="7" />
    </svg>
  );
}
function ListIcon() {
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
      <line x1="8" y1="6" x2="21" y2="6" />
      <line x1="8" y1="12" x2="21" y2="12" />
      <line x1="8" y1="18" x2="21" y2="18" />
      <line x1="3" y1="6" x2="3.01" y2="6" />
      <line x1="3" y1="12" x2="3.01" y2="12" />
      <line x1="3" y1="18" x2="3.01" y2="18" />
    </svg>
  );
}
function MailIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="M22 7l-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}
function PlaceholderIcon() {
  return (
    <svg
      width="80"
      height="80"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="0.8"
      strokeLinecap="round"
    >
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </svg>
  );
}
