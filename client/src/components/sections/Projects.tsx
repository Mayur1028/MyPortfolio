// src/components/sections/Projects.tsx
// Public projects grid — matches the reference screenshot:
//   • "Featured projects" heading with gradient text
//   • Filter pill tabs (All / Web Apps / SaaS / Open Source / Mobile)
//   • Cards with gradient thumbnail, Featured badge, category label,
//     stars/forks counts, title, description, tech tags,
//     Live Demo + GitHub buttons — ONLY rendered when URLs exist
//   • Smooth filter animation, hover lift, IntersectionObserver stagger
//   • Falls back to rich DEMO data when DB is empty

import { useRef, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useProjects } from "../../hooks/useProjects";

// ── Types ────────────────────────────────────────────────────────────────────
interface Project {
  id: number;
  slug: string;
  title: string;
  description: string;
  longDescription?: string | null;
  imageUrl?: string | null;
  previewImages?: string[]; // ← ADD
  videoUrl?: string | null;
  category: string;
  tags: string[];
  tech: string[];
  liveUrl?: string | null;
  githubUrl?: string | null;
  stars: number;
  forks: number;
  featured: boolean;
  order: number;
}

// ── DEMO data ────────────────────────────────────────────────────────────────
const DEMO: Project[] = [
  {
    id: 1,
    slug: "cloudsync-pro",
    title: "CloudSync Pro",
    description:
      "A powerful cloud storage and sync solution with real-time collaboration features. Built with Next.js and deployed on AWS.",
    category: "SaaS",
    featured: true,
    stars: 245,
    forks: 42,
    order: 0,
    tags: ["Next.js", "PostgreSQL", "AWS", "Stripe", "Redis", "TypeScript"],
    tech: ["Next.js", "PostgreSQL", "AWS", "Stripe", "Redis", "TypeScript"],
    liveUrl: "https://example.com",
    githubUrl: "https://github.com",
    imageUrl:
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&q=80",
    previewImages: [
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&q=80",
    ],
  },
  {
    id: 2,
    slug: "taskflow",
    title: "TaskFlow",
    description:
      "Project management tool with Kanban boards, time tracking, and team collaboration. Helps teams stay organized and ship faster.",
    category: "Web Apps",
    featured: true,
    stars: 189,
    forks: 28,
    order: 1,
    tags: ["React", "Node.js", "MongoDB", "Socket.io", "GraphQL"],
    tech: ["React", "Node.js", "MongoDB", "Socket.io", "GraphQL"],
    liveUrl: "https://example.com",
    githubUrl: null,
    imageUrl:
      "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&q=80",
    previewImages: [
      "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&q=80",
    ],
  },
  {
    id: 3,
    slug: "devkit-cli",
    title: "DevKit CLI",
    description:
      "Command-line toolkit for developers with scaffolding, code generation, and project management. Used by 5k+ developers.",
    category: "Open Source",
    featured: true,
    stars: 512,
    forks: 87,
    order: 2,
    tags: ["TypeScript", "Node.js", "CLI", "Inquirer", "Chalk"],
    tech: ["TypeScript", "Node.js", "CLI", "Inquirer", "Chalk"],
    liveUrl: null,
    githubUrl: "https://github.com",
    imageUrl:
      "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&q=80",
    previewImages: [
      "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&q=80",
    ],
  },
  {
    id: 4,
    slug: "fintrack-mobile",
    title: "FinTrack Mobile",
    description:
      "Personal finance tracker with bank sync, spending insights, and budget planning. Real-time notifications for transactions.",
    category: "Mobile",
    featured: false,
    stars: 98,
    forks: 14,
    order: 3,
    tags: ["React Native", "Expo", "Plaid", "Firebase"],
    tech: ["React Native", "Expo", "Plaid", "Firebase"],
    liveUrl: "https://example.com",
    githubUrl: "https://github.com",
    imageUrl:
      "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&q=80",
    previewImages: [
      "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&q=80",
    ],
  },
  {
    id: 5,
    slug: "ui-forge",
    title: "UI Forge",
    description:
      "Design system and component library with 80+ accessible, themeable UI primitives. Built for speed and flexibility.",
    category: "Open Source",
    featured: false,
    stars: 334,
    forks: 56,
    order: 4,
    tags: ["React", "TypeScript", "Storybook", "Radix UI"],
    tech: ["React", "TypeScript", "Storybook", "Radix UI"],
    liveUrl: null,
    githubUrl: "https://github.com",
    imageUrl:
      "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&q=80",
    previewImages: [
      "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&q=80",
    ],
  },
  {
    id: 6,
    slug: "saas-starter",
    title: "SaaS Starter Kit",
    description:
      "Production-ready SaaS boilerplate with auth, billing, teams, and admin panel. Launch your next SaaS in days.",
    category: "SaaS",
    featured: false,
    stars: 421,
    forks: 73,
    order: 5,
    tags: ["Next.js", "Prisma", "Stripe", "NextAuth", "Tailwind"],
    tech: ["Next.js", "Prisma", "Stripe", "NextAuth", "Tailwind"],
    liveUrl: "https://example.com",
    githubUrl: "https://github.com",
    imageUrl:
      "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&q=80",
    previewImages: [
      "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&q=80",
    ],
  },
];

// ── Gradient thumbnails per category ─────────────────────────────────────────
const THUMB_GRADIENTS: Record<string, string> = {
  SaaS: "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f4c75 100%)",
  "Web Apps": "linear-gradient(135deg, #0f172a 0%, #1a1a2e 50%, #16213e 100%)",
  "Open Source":
    "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0d3b2e 100%)",
  Mobile: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #312e81 100%)",
};
function thumbGrad(cat: string) {
  return THUMB_GRADIENTS[cat] ?? THUMB_GRADIENTS["SaaS"];
}

// ── Category color labels ─────────────────────────────────────────────────────
const CAT_COLORS: Record<string, string> = {
  SaaS: "#818cf8",
  "Web Apps": "#38bdf8",
  "Open Source": "#34d399",
  Mobile: "#fb923c",
};
function catColor(cat: string) {
  return CAT_COLORS[cat] ?? "#818cf8";
}

// ── useInView hook ────────────────────────────────────────────────────────────
function useInView(threshold = 0.08) {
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

// ── Stack icon SVG (matches screenshot thumbnail icon) ────────────────────────
function StackIcon({ color = "rgba(99,102,241,0.4)" }: { color?: string }) {
  return (
    <svg
      width="56"
      height="56"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polygon points="12 2 2 7 12 12 22 7 12 2" />
      <polyline points="2 17 12 22 22 17" />
      <polyline points="2 12 12 17 22 12" />
    </svg>
  );
}

// ── Project Card ──────────────────────────────────────────────────────────────
function ProjectCard({
  project,
  delay,
  animate,
}: {
  project: Project;
  delay: number;
  animate: boolean;
}) {
  const [hov, setHov] = useState(false);
  const cc = catColor(project.category);

  return (
    <div
      className="proj-card"
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        opacity: animate ? 1 : 0,
        transform: animate
          ? "translateY(0) scale(1)"
          : "translateY(28px) scale(0.97)",
        transition: `opacity 0.55s ease ${delay}ms, transform 0.55s ease ${delay}ms`,
        borderColor: hov ? "var(--border-strong)" : "var(--border-default)",
        boxShadow: hov
          ? "0 20px 60px rgba(0,0,0,0.25), 0 0 0 1px rgba(99,102,241,0.1)"
          : "var(--shadow-sm)",
      }}
    >
      {/* ── Thumbnail ── */}
      <div
        className="proj-thumb"
        style={{
          background: thumbGrad(project.category),
          position: "relative",
        }}
      >
        {/* Cover image from previewImages[0] or imageUrl */}
        {(project.previewImages?.[0] || project.imageUrl) && (
          <img
            src={project.previewImages?.[0] ?? project.imageUrl!}
            alt={project.title}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 0.4,
            }}
          />
        )}
        {/* Featured badge */}
        {project.featured && (
          <span className="proj-featured-badge">
            <StarFilledIcon /> Featured
          </span>
        )}

        {/* Hover action buttons — only when URLs exist */}
        <div className="proj-thumb-actions" style={{ opacity: hov ? 1 : 0 }}>
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="proj-thumb-btn"
              title="Live Demo"
              onClick={(e) => e.stopPropagation()}
            >
              <ExternalIcon />
            </a>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="proj-thumb-btn"
              title="GitHub"
              onClick={(e) => e.stopPropagation()}
            >
              <GithubIcon />
            </a>
          )}
        </div>

        {/* Decorative stack icon */}
        <div
          className="proj-thumb-icon"
          style={{
            opacity: hov ? 0.6 : 0.35,
            transform: hov ? "scale(1.1)" : "scale(1)",
          }}
        >
          <StackIcon color={cc + "80"} />
        </div>

        {/* Subtle grid overlay */}
        <div className="proj-thumb-grid" />
      </div>

      {/* ── Card body ── */}
      <div className="proj-body">
        {/* Category + stats row */}
        <div className="proj-meta-row">
          <span className="proj-category" style={{ color: cc }}>
            {project.category}
          </span>
          <div className="proj-stats">
            {project.stars > 0 && (
              <span className="proj-stat">
                <StarIcon /> {project.stars}
              </span>
            )}
            {project.forks > 0 && (
              <span className="proj-stat">
                <ForkIcon /> {project.forks}
              </span>
            )}
          </div>
        </div>

        {/* Title */}
        <Link to={`/projects/${project.slug}`} className="proj-title-link">
          <h3
            className="proj-title"
            style={{
              color: hov ? "var(--accent-primary-h)" : "var(--text-primary)",
            }}
          >
            {project.title}
          </h3>
        </Link>

        {/* Description */}
        <p className="proj-desc">{project.description}</p>

        {/* Tech tags */}
        <div className="proj-tags">
          {project.tags.slice(0, 5).map((t) => (
            <span key={t} className="proj-tag">
              {t}
            </span>
          ))}
          {project.tags.length > 5 && (
            <span className="proj-tag proj-tag--more">
              +{project.tags.length - 5}
            </span>
          )}
        </div>

        {/* Action buttons — only shown when URLs exist */}
        {(project.liveUrl || project.githubUrl) && (
          <div className="proj-actions">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="proj-btn proj-btn--primary"
              >
                <ExternalIcon size={13} /> Live Demo
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="proj-btn proj-btn--secondary"
              >
                <GithubIcon size={14} /> GitHub
              </a>
            )}
            <Link
              to={`/projects/${project.slug}`}
              className="proj-btn proj-btn--ghost"
            >
              Details
            </Link>
          </div>
        )}
        {/* If no URLs, just show details link */}
        {!project.liveUrl && !project.githubUrl && (
          <div className="proj-actions">
            <Link
              to={`/projects/${project.slug}`}
              className="proj-btn proj-btn--secondary"
              style={{ flex: 1, justifyContent: "center" }}
            >
              View Details
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Skeleton card ─────────────────────────────────────────────────────────────
function SkeletonCard({ delay }: { delay: number }) {
  return (
    <div className="proj-card" style={{ borderColor: "var(--border-default)" }}>
      <div
        className="proj-thumb sk-block"
        style={{ animationDelay: `${delay}ms` }}
      />
      <div className="proj-body" style={{ gap: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <div
            className="sk-block"
            style={{
              width: 70,
              height: 14,
              borderRadius: 6,
              animationDelay: `${delay}ms`,
            }}
          />
          <div
            className="sk-block"
            style={{
              width: 50,
              height: 14,
              borderRadius: 6,
              animationDelay: `${delay}ms`,
            }}
          />
        </div>
        <div
          className="sk-block"
          style={{
            width: "65%",
            height: 20,
            borderRadius: 6,
            animationDelay: `${delay}ms`,
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <div
            className="sk-block"
            style={{
              width: "100%",
              height: 13,
              borderRadius: 4,
              animationDelay: `${delay}ms`,
            }}
          />
          <div
            className="sk-block"
            style={{
              width: "80%",
              height: 13,
              borderRadius: 4,
              animationDelay: `${delay}ms`,
            }}
          />
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {[56, 72, 60, 48].map((w, i) => (
            <div
              key={i}
              className="sk-block"
              style={{
                width: w,
                height: 22,
                borderRadius: 99,
                animationDelay: `${delay + i * 40}ms`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// ── MAIN ──────────────────────────────────────────────────────────────────────
export default function ProjectsSection() {
  const { ref: sectionRef, inView } = useInView(0.05);
  const { ref: gridRef, inView: gridInView } = useInView(0.03);

  const { data: projects = DEMO, isLoading } = useProjects();
  // Build category list dynamically from data
  const allCategories = [
    "All",
    ...Array.from(new Set(projects.map((p) => p.category))),
  ];
  const [activeCategory, setActiveCategory] = useState("All");

  const filtered =
    activeCategory === "All"
      ? projects
      : projects.filter((p) => p.category === activeCategory);

  return (
    <>
      <style>{PROJ_CSS}</style>

      <section id="projects" className="proj-section">
        <div className="proj-bg-accent" />

        <div className="proj-inner" ref={sectionRef}>
          {/* ── Header ── */}
          <div
            className="proj-header"
            style={{
              opacity: inView ? 1 : 0,
              transform: inView ? "translateY(0)" : "translateY(24px)",
              transition: "opacity 0.6s ease, transform 0.6s ease",
            }}
          >
            <span className="section-label">My Work</span>
            <h2 className="section-heading proj-heading">
              Featured <span className="gradient-text">projects</span>
            </h2>
            <p className="proj-subtitle">
              A collection of projects I've worked on, from SaaS applications to
              open-source tools.
            </p>
          </div>

          {/* ── Filter tabs ── */}
          <div
            className="proj-filters"
            style={{
              opacity: inView ? 1 : 0,
              transition: "opacity 0.6s ease 150ms",
            }}
          >
            {allCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`proj-filter-btn ${activeCategory === cat ? "proj-filter-btn--active" : ""}`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* ── Grid ── */}
          <div ref={gridRef} className="proj-grid">
            {isLoading
              ? [0, 1, 2, 3, 4, 5].map((i) => (
                  <SkeletonCard key={i} delay={i * 80} />
                ))
              : filtered.map((proj, i) => (
                  <ProjectCard
                    key={proj.id}
                    project={proj}
                    delay={i * 80}
                    animate={gridInView}
                  />
                ))}
          </div>

          {/* No results */}
          {!isLoading && filtered.length === 0 && (
            <div
              style={{
                textAlign: "center",
                padding: "60px 0",
                color: "var(--text-faint)",
                fontSize: 14,
              }}
            >
              No projects in this category yet.
            </div>
          )}
        </div>
      </section>
    </>
  );
}

// ── CSS ───────────────────────────────────────────────────────────────────────
const PROJ_CSS = `
.proj-section {
  padding: 100px 24px;
  background: var(--bg-page);
  position: relative; overflow: hidden;
}
.proj-bg-accent {
  position: absolute; top: -60px; left: 50%; transform: translateX(-50%);
  width: 800px; height: 500px; border-radius: 50%;
  background: radial-gradient(ellipse, rgba(99,102,241,0.05) 0%, transparent 65%);
  pointer-events: none;
}
.proj-inner {
  max-width: 1200px; margin: 0 auto;
  display: flex; flex-direction: column; gap: 48px;
}

/* Header */
.proj-header { display: flex; flex-direction: column; align-items: center; gap: 16px; text-align: center; }
.proj-heading { font-size: clamp(2rem, 5vw, 3.2rem); }
.proj-subtitle { font-size: 15px; color: var(--text-muted); max-width: 520px; line-height: 1.7; }
@media (max-width: 640px) { .proj-subtitle { font-size: 14px; } }

/* Filter tabs */
.proj-filters {
  display: flex; gap: 8px; flex-wrap: wrap; justify-content: center;
}
.proj-filter-btn {
  padding: 8px 20px; border-radius: 99px;
  border: 1px solid var(--border-default);
  background: var(--bg-surface); color: var(--text-muted);
  font-size: 13px; font-weight: 500; font-family: var(--font-sans);
  cursor: pointer; transition: all 200ms;
  white-space: nowrap;
}
.proj-filter-btn:hover { border-color: var(--border-strong); color: var(--text-primary); background: var(--bg-elevated); }
.proj-filter-btn--active {
  background: var(--accent-primary) !important;
  border-color: var(--accent-primary) !important;
  color: #fff !important;
  box-shadow: 0 4px 14px rgba(99,102,241,0.35);
}

/* Grid */
.proj-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}
@media (max-width: 1024px) { .proj-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 640px)  { .proj-grid { grid-template-columns: 1fr; gap: 16px; } }

/* Card */
.proj-card {
  background: var(--bg-card);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-xl);
  overflow: hidden;
  display: flex; flex-direction: column;
  transition: border-color 220ms, box-shadow 220ms, transform 220ms;
}
.proj-card:hover { transform: translateY(-4px); }

/* Thumbnail */
.proj-thumb {
  height: 200px;
  position: relative;
  overflow: hidden;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
@media (max-width: 640px) { .proj-thumb { height: 170px; } }

.proj-featured-badge {
  position: absolute; top: 12px; left: 12px;
  display: inline-flex; align-items: center; gap: 5px;
  background: rgba(99,102,241,0.85); color: #fff;
  font-size: 11px; font-weight: 600; padding: 4px 10px;
  border-radius: 99px; backdrop-filter: blur(8px);
  letter-spacing: 0.02em;
}

/* Hover action buttons on thumbnail */
.proj-thumb-actions {
  position: absolute; top: 12px; right: 12px;
  display: flex; gap: 8px;
  transition: opacity 200ms;
}
.proj-thumb-btn {
  width: 36px; height: 36px; border-radius: "var(--radius-md)";
  background: rgba(255,255,255,0.12);
  border: 1px solid rgba(255,255,255,0.18);
  backdrop-filter: blur(10px);
  color: #fff; display: flex; align-items: center; justify-content: center;
  text-decoration: none; border-radius: 10px;
  transition: background 150ms, transform 150ms;
}
.proj-thumb-btn:hover { background: rgba(255,255,255,0.22); transform: translateY(-1px); }

.proj-thumb-icon {
  position: absolute;
  transition: opacity 250ms, transform 250ms;
}
.proj-thumb-grid {
  position: absolute; inset: 0;
  background-image:
    linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
  background-size: 32px 32px;
}

/* Card body */
.proj-body {
  padding: 20px 20px 20px;
  display: flex; flex-direction: column; gap: 10px;
  flex: 1;
}

.proj-meta-row { display: flex; align-items: center; justify-content: space-between; }
.proj-category { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; }
.proj-stats { display: flex; align-items: center; gap: 10px; }
.proj-stat  { display: flex; align-items: center; gap: 4px; font-size: 12px; color: var(--text-faint); }

.proj-title-link { text-decoration: none; }
.proj-title {
  font-size: 18px; font-weight: 700; letter-spacing: -0.02em;
  line-height: 1.25; transition: color 180ms;
}
@media (max-width: 640px) { .proj-title { font-size: 16px; } }

.proj-desc {
  font-size: 13px; color: var(--text-muted); line-height: 1.65;
  display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Tags */
.proj-tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 2px; }
.proj-tag {
  font-size: 11px; font-weight: 500; padding: 3px 10px;
  border-radius: var(--radius-md);
  background: var(--bg-surface); border: 1px solid var(--border-default);
  color: var(--text-secondary);
}
.proj-tag--more { color: var(--text-faint); }

/* Action buttons */
.proj-actions {
  display: flex; gap: 8px; flex-wrap: wrap; margin-top: 4px;
}
.proj-btn {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 8px 14px; border-radius: var(--radius-md);
  font-size: 12px; font-weight: 600; text-decoration: none;
  transition: all 180ms; border: 1px solid transparent;
  white-space: nowrap;
}
.proj-btn--primary {
  background: var(--accent-primary); color: #fff;
  box-shadow: 0 2px 8px rgba(99,102,241,0.3);
}
.proj-btn--primary:hover { background: var(--accent-primary-h); box-shadow: 0 4px 14px rgba(99,102,241,0.4); transform: translateY(-1px); }
.proj-btn--secondary {
  background: var(--bg-surface); color: var(--text-secondary);
  border-color: var(--border-default);
}
.proj-btn--secondary:hover { border-color: var(--border-strong); color: var(--text-primary); background: var(--bg-elevated); }
.proj-btn--ghost { color: var(--text-muted); }
.proj-btn--ghost:hover { color: var(--text-primary); }

/* Skeleton */
.sk-block {
  background: linear-gradient(90deg, var(--bg-elevated) 25%, var(--bg-surface) 50%, var(--bg-elevated) 75%);
  background-size: 200% 100%;
  animation: sk-shimmer 1.4s ease-in-out infinite;
}
@keyframes sk-shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
`;

/* ── Tiny SVG icons ── */
function ExternalIcon({ size = 13 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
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
function GithubIcon({ size = 15 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
    </svg>
  );
}
function StarIcon() {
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
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}
function StarFilledIcon() {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="none"
    >
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}
function ForkIcon() {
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
      <line x1="6" y1="3" x2="6" y2="15" />
      <circle cx="18" cy="6" r="3" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="6" cy="6" r="3" />
      <path d="M18 9a9 9 0 0 1-9 9" />
    </svg>
  );
}
