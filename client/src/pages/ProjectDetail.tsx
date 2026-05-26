// src/pages/ProjectDetail.tsx
import { useParams, Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { projectsApi } from "../services/api";
import { setSeo } from "../utils/seo";

import type { Project } from "../types";
import { useProjects } from "../hooks/useProjects";

// ── DEMO fallback (same slugs as Projects section) ────────────────────────────
const DEMO: Project[] = [
  {
    id: 1,
    slug: "cloudsync-pro",
    title: "CloudSync Pro",
    description: "Cloud storage with real-time collaboration and file syncing.",
    longDescription:
      "A scalable cloud storage platform with real-time sync, version control, and team collaboration.",
    category: "SaaS",
    featured: true,
    stars: 245,
    forks: 42,
    tags: ["Next.js", "AWS", "Redis"],
    tech: ["Next.js", "TypeScript", "AWS S3", "Redis"],

    imageUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa",

    previewImages: [
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f",
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085",
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71",
    ],

    videoUrl: "https://www.youtube.com/watch?v=Ke90Tje7VS0",

    liveUrl: "https://example.com",
    githubUrl: "https://github.com",
    order: 0,
    createdAt: "",
  },

  {
    id: 2,
    slug: "taskflow",
    title: "TaskFlow",
    description: "Kanban-based project management tool with collaboration.",
    longDescription:
      "Manage tasks, track progress, and collaborate in real-time using Kanban boards.",
    category: "Web Apps",
    featured: true,
    stars: 189,
    forks: 28,
    tags: ["React", "Node.js", "MongoDB"],
    tech: ["React", "Node.js", "MongoDB", "Socket.io"],

    imageUrl: "https://images.unsplash.com/photo-1557804506-669a67965ba0",

    previewImages: [
      "https://images.unsplash.com/photo-1519389950473-47ba0277781c",
      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f",
    ],

    videoUrl: "https://www.youtube.com/watch?v=j9WZyLZCBzs",

    liveUrl: "https://example.com",
    githubUrl: null,
    order: 1,
    createdAt: "",
  },

  {
    id: 3,
    slug: "devkit-cli",
    title: "DevKit CLI",
    description: "CLI tool to scaffold projects instantly.",
    longDescription:
      "Boost developer productivity with automated project setup and templates.",
    category: "Open Source",
    featured: true,
    stars: 512,
    forks: 87,
    tags: ["CLI", "Node.js"],
    tech: ["Node.js", "Commander.js"],

    imageUrl: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4",

    previewImages: [
      "https://images.unsplash.com/photo-1518770660439-4636190af475",
    ],

    videoUrl: "https://www.youtube.com/watch?v=TlB_eWDSMt4",

    liveUrl: null,
    githubUrl: "https://github.com",
    order: 2,
    createdAt: "",
  },

  {
    id: 4,
    slug: "fintrack-mobile",
    title: "FinTrack Mobile",
    description: "Mobile app for expense tracking and budgeting.",
    longDescription:
      "Track spending, analyze finances, and manage budgets easily.",
    category: "Mobile",
    featured: false,
    stars: 98,
    forks: 14,
    tags: ["React Native", "Firebase"],
    tech: ["React Native", "Expo", "Firebase"],

    imageUrl: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d",

    previewImages: [
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30",
    ],

    videoUrl: "https://www.youtube.com/watch?v=0-S5a0eXPoc",

    liveUrl: "https://example.com",
    githubUrl: "https://github.com",
    order: 3,
    createdAt: "",
  },

  {
    id: 5,
    slug: "ui-forge",
    title: "UI Forge",
    description: "Reusable UI component library.",
    longDescription:
      "A modern design system with customizable and accessible components.",
    category: "Open Source",
    featured: false,
    stars: 334,
    forks: 56,
    tags: ["React", "Storybook"],
    tech: ["React", "TypeScript", "Storybook"],

    imageUrl: "https://images.unsplash.com/photo-1559028012-481c04fa702d",

    previewImages: [
      "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8",
    ],

    videoUrl: "https://www.youtube.com/watch?v=w7ejDZ8SWv8",

    liveUrl: null,
    githubUrl: "https://github.com",
    order: 4,
    createdAt: "",
  },
];

const CAT_COLORS: Record<string, string> = {
  SaaS: "#818cf8",
  "Web Apps": "#38bdf8",
  "Open Source": "#34d399",
  Mobile: "#fb923c",
};
const THUMB_GRADIENTS: Record<string, string> = {
  SaaS: "linear-gradient(135deg, #0f172a 0%, #1e293b 40%, #0f4c75 100%)",
  "Web Apps": "linear-gradient(135deg, #0f172a 0%, #1a1a2e 40%, #16213e 100%)",
  "Open Source":
    "linear-gradient(135deg, #0f172a 0%, #1e293b 40%, #0d3b2e 100%)",
  Mobile: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 40%, #312e81 100%)",
};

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

// ── MediaGallery ──────────────────────────────────────────────────────────────
function MediaGallery({
  images,
  videoUrl,
  accentColor,
}: {
  images: string[];
  videoUrl: string | null;
  accentColor: string;
}) {
  const [lightbox, setLightbox] = useState<number | null>(null);

  const isYoutube =
    videoUrl &&
    (videoUrl.includes("youtube.com") || videoUrl.includes("youtu.be"));

  // Convert youtube watch URL → embed URL
  const embedUrl = (() => {
    if (!isYoutube || !videoUrl) return null;
    const match = videoUrl.match(/(?:v=|youtu\.be\/)([^&?/]+)/);
    return match ? `https://www.youtube.com/embed/${match[1]}` : null;
  })();

  if (images.length === 0 && !videoUrl) return null;

  return (
    <>
      {/* Lightbox */}
      {lightbox !== null && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            background: "rgba(0,0,0,0.92)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
          }}
          onClick={() => setLightbox(null)}
        >
          <button
            onClick={() => setLightbox(null)}
            style={{
              position: "absolute",
              top: 20,
              right: 20,
              background: "rgba(255,255,255,0.1)",
              border: "1px solid rgba(255,255,255,0.2)",
              borderRadius: "50%",
              width: 40,
              height: 40,
              color: "#fff",
              fontSize: 20,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            ×
          </button>
          {/* Prev */}
          {images.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setLightbox((lightbox - 1 + images.length) % images.length);
              }}
              style={{
                position: "absolute",
                left: 20,
                background: "rgba(255,255,255,0.1)",
                border: "1px solid rgba(255,255,255,0.2)",
                borderRadius: "50%",
                width: 44,
                height: 44,
                color: "#fff",
                fontSize: 20,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              ‹
            </button>
          )}
          <img
            src={images[lightbox]}
            alt={`Preview ${lightbox + 1}`}
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: "90vw",
              maxHeight: "85vh",
              objectFit: "contain",
              borderRadius: 8,
            }}
          />
          {/* Next */}
          {images.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setLightbox((lightbox + 1) % images.length);
              }}
              style={{
                position: "absolute",
                right: 20,
                background: "rgba(255,255,255,0.1)",
                border: "1px solid rgba(255,255,255,0.2)",
                borderRadius: "50%",
                width: 44,
                height: 44,
                color: "#fff",
                fontSize: 20,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              ›
            </button>
          )}
          {/* Counter */}
          <div
            style={{
              position: "absolute",
              bottom: 20,
              left: "50%",
              transform: "translateX(-50%)",
              color: "rgba(255,255,255,0.5)",
              fontSize: 13,
            }}
          >
            {lightbox + 1} / {images.length}
          </div>
        </div>
      )}

      <section className="pd-section">
        <h2 className="pd-section-title">Project Media</h2>

        {/* Image grid */}
        {images.length > 0 && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                images.length === 1
                  ? "1fr"
                  : images.length === 2
                    ? "1fr 1fr"
                    : "1fr 1fr 1fr",
              gap: 10,
            }}
          >
            {images.map((url, i) => (
              <div
                key={i}
                onClick={() => setLightbox(i)}
                style={{
                  position: "relative",
                  aspectRatio: "16/9",
                  borderRadius: "var(--radius-lg)",
                  overflow: "hidden",
                  cursor: "zoom-in",
                  background: "var(--bg-elevated)",
                  border: "1px solid var(--border-default)",
                  transition: "transform 180ms, border-color 180ms",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.transform =
                    "scale(1.02)";
                  (e.currentTarget as HTMLElement).style.borderColor =
                    accentColor;
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.transform = "scale(1)";
                  (e.currentTarget as HTMLElement).style.borderColor =
                    "var(--border-default)";
                }}
              >
                <img
                  src={url}
                  alt={`Preview ${i + 1}`}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
                {i === 0 && images.length > 1 && (
                  <span
                    style={{
                      position: "absolute",
                      top: 8,
                      left: 8,
                      fontSize: 9,
                      fontWeight: 700,
                      background: `${accentColor}cc`,
                      color: "#fff",
                      borderRadius: 4,
                      padding: "2px 6px",
                      letterSpacing: "0.05em",
                    }}
                  >
                    COVER
                  </span>
                )}
                {/* Zoom hint on hover */}
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "rgba(0,0,0,0)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transition: "background 180ms",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.background =
                      "rgba(0,0,0,0.25)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.background =
                      "rgba(0,0,0,0)";
                  }}
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="rgba(255,255,255,0)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ transition: "stroke 180ms" }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as SVGElement).style.stroke =
                        "rgba(255,255,255,0.9)";
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as SVGElement).style.stroke =
                        "rgba(255,255,255,0)";
                    }}
                  >
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    <line x1="11" y1="8" x2="11" y2="14" />
                    <line x1="8" y1="11" x2="14" y2="11" />
                  </svg>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Video */}
        {videoUrl && (
          <div
            style={{
              borderRadius: "var(--radius-xl)",
              overflow: "hidden",
              border: "1px solid var(--border-default)",
              background: "var(--bg-elevated)",
              marginTop: images.length > 0 ? 16 : 0,
            }}
          >
            {isYoutube && embedUrl ? (
              <iframe
                src={embedUrl}
                title="Project demo video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{
                  width: "100%",
                  aspectRatio: "16/9",
                  display: "block",
                  border: "none",
                }}
              />
            ) : (
              <video
                src={videoUrl}
                controls
                style={{
                  width: "100%",
                  maxHeight: 480,
                  display: "block",
                  background: "#000",
                }}
                preload="metadata"
              />
            )}
          </div>
        )}
      </section>
    </>
  );
}

export default function ProjectDetail() {
  // App.tsx uses path="projects/:id" so the param is called "id"
  // but it actually holds the slug string (e.g. "cloudsync-pro")
  const { id: slugParam } = useParams<{ id: string }>();
  const slug = slugParam ?? "";

  const [project, setProject] = useState<Project | null | undefined>(undefined); // undefined = loading
  const [mounted, setMounted] = useState(false);
  const { ref: techRef, inView: techInView } = useInView(0);
  const { data: allProjects = DEMO } = useProjects();

  useEffect(() => {
    setMounted(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [slug]);

  // Fetch from API, fall back to DEMO if not found or API unreachable
  useEffect(() => {
    if (!slug) {
      setProject(null);
      return;
    }

    setProject(undefined); // reset to loading on slug change

    projectsApi
      .getBySlug(slug)
      .then((res) => {
        const data = res.data.data;
        if (data) {
          setProject(data);
        } else {
          // API returned success but no data — try DEMO
          setProject(DEMO.find((p) => p.slug === slug) ?? null);
        }
      })
      .catch(() => {
        // API unreachable — try DEMO
        setProject(DEMO.find((p) => p.slug === slug) ?? null);
      });
  }, [slug]);

  const cc = CAT_COLORS[project?.category ?? "SaaS"] ?? "#818cf8";

  useEffect(() => {
    if (!project) return;

    setSeo({
      title: `${project.title} | MayursDev`,
      description: project.description ?? project.longDescription ?? undefined,
      image: project.previewImages?.[0] ?? project.imageUrl ?? undefined,
      url: window.location.href,
      type: "article",
    });
  }, [project?.slug, project?.title]);

  // Loading state
  if (project === undefined) {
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
            Loading project…
          </p>
        </div>
      </div>
    );
  }

  // Not found
  if (project === null) {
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
        <div style={{ fontSize: 64 }}>🔍</div>
        <h1
          style={{
            fontSize: 24,
            fontWeight: 700,
            color: "var(--text-primary)",
          }}
        >
          Project not found
        </h1>
        <p style={{ color: "var(--text-muted)" }}>
          The project "{slug}" doesn't exist or has been removed.
        </p>
        <Link
          to="/#projects"
          className="btn btn-primary"
          style={{ fontSize: 14 }}
        >
          ← Back to Projects
        </Link>
      </div>
    );
  }

  const paragraphs = (project.longDescription ?? project.description)
    .split("\n\n")
    .map((s) => s.trim())
    .filter(Boolean);

  const related = allProjects.filter((p) => p.slug !== slug).slice(0, 2);
  return (
    <>
      <style>{DETAIL_CSS}</style>

      {/* Hero */}
      <div
        className="pd-hero"
        style={{
          background:
            THUMB_GRADIENTS[project.category] ?? THUMB_GRADIENTS["SaaS"],
        }}
      >
        <div className="pd-hero-grid" />
        <div
          className="pd-hero-glow"
          style={{
            background: `radial-gradient(ellipse 60% 60% at 50% 100%, ${cc}18, transparent)`,
          }}
        />
        <div
          className="pd-hero-inner"
          style={{
            opacity: mounted ? 1 : 0,
            transform: mounted ? "translateY(0)" : "translateY(20px)",
            transition: "opacity 0.6s ease 100ms, transform 0.6s ease 100ms",
          }}
        >
          <div className="pd-breadcrumb">
            <Link to="/#projects" className="pd-back-btn">
              <ArrowLeftIcon /> Back to Projects
            </Link>
            <span className="pd-breadcrumb-sep">/</span>
            <span style={{ color: cc, fontSize: 13, fontWeight: 500 }}>
              {project.category}
            </span>
          </div>

          <h1 className="pd-title">{project.title}</h1>
          <p className="pd-tagline">{project.description}</p>

          <div className="pd-meta-row">
            <span
              className="pd-cat-badge"
              style={{
                color: cc,
                borderColor: `${cc}40`,
                background: `${cc}12`,
              }}
            >
              {project.category}
            </span>
            {project.stars > 0 && (
              <span className="pd-stat">
                <StarIcon /> {project.stars} stars
              </span>
            )}
            {project.forks > 0 && (
              <span className="pd-stat">
                <ForkIcon /> {project.forks} forks
              </span>
            )}
            {project.featured && (
              <span className="pd-featured-badge">
                <StarFilledIcon /> Featured
              </span>
            )}
          </div>

          <div className="pd-ctas">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pd-btn pd-btn--primary"
              >
                <ExternalIcon /> Live Demo
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pd-btn pd-btn--secondary"
              >
                <GithubIcon /> View Source
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="pd-content">
        <div className="pd-content-inner">
          <section className="pd-section">
            <h2 className="pd-section-title">About this project</h2>
            <div className="pd-prose">
              {paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>

          {/* ── Media Gallery ─────────────────────────────────────────── */}
          {((project.previewImages ?? []).length > 0 || project.videoUrl) && (
            <MediaGallery
              images={project.previewImages ?? []}
              videoUrl={project.videoUrl ?? null}
              accentColor={cc}
            />
          )}

          {(project.tech ?? []).length > 0 && (
            <section className="pd-section" ref={techRef}>
              <h2 className="pd-section-title">Tech Stack</h2>
              <p className="pd-section-sub">
                Technologies and tools used to build this project.
              </p>
              <div className="pd-tech-grid">
                {(project.tech ?? []).map((t, i) => (
                  <div
                    key={t}
                    className="pd-tech-item"
                    style={{
                      opacity: 1,
                      transform: "translateY(0)",
                      transition: `opacity 0.5s ease ${i * 60}ms, transform 0.5s ease ${i * 60}ms`,
                      animation: techInView
                        ? `fadeUp 0.5s ease ${i * 60}ms both`
                        : "none",
                    }}
                  >
                    <div className="pd-tech-dot" style={{ background: cc }} />
                    <span>{t}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {(project.tags ?? []).length > 0 && (
            <section className="pd-section">
              <h2 className="pd-section-title">Tags</h2>
              <div className="pd-tags">
                {project.tags.map((t) => (
                  <span key={t} className="pd-tag">
                    {t}
                  </span>
                ))}
              </div>
            </section>
          )}

          {(project.liveUrl || project.githubUrl) && (
            <section className="pd-section">
              <h2 className="pd-section-title">Links</h2>
              <div className="pd-links">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pd-link-card"
                  >
                    <div className="pd-link-icon">
                      <ExternalIcon size={20} />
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
                        View the project live
                      </div>
                    </div>
                    <ArrowRightIcon />
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pd-link-card"
                  >
                    <div className="pd-link-icon">
                      <GithubIcon size={20} />
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: 14,
                          fontWeight: 600,
                          color: "var(--text-primary)",
                        }}
                      >
                        GitHub Repository
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: "var(--text-muted)",
                          marginTop: 2,
                        }}
                      >
                        Browse the source code
                      </div>
                    </div>
                    <ArrowRightIcon />
                  </a>
                )}
              </div>
            </section>
          )}

          <section className="pd-section">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 24,
              }}
            >
              <h2 className="pd-section-title" style={{ marginBottom: 0 }}>
                More Projects
              </h2>
              <Link
                to="/#projects"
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
              {related.map((p) => (
                <Link
                  key={p.slug}
                  to={`/projects/${p.slug}`}
                  className="pd-related-card"
                >
                  <div
                    className="pd-related-thumb"
                    style={{
                      background:
                        THUMB_GRADIENTS[p.category] ?? THUMB_GRADIENTS["SaaS"],
                    }}
                  >
                    <StackIcon
                      color={`${CAT_COLORS[p.category] ?? "#818cf8"}50`}
                    />
                  </div>
                  <div className="pd-related-body">
                    <span
                      className="pd-related-cat"
                      style={{ color: CAT_COLORS[p.category] ?? "#818cf8" }}
                    >
                      {p.category}
                    </span>
                    <h4 className="pd-related-title">{p.title}</h4>
                    <p className="pd-related-desc">
                      {p.description.slice(0, 80)}…
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}

const DETAIL_CSS = `
.pd-hero { padding: calc(var(--nav-height)) 24px 72px; position: relative; overflow: hidden; min-height: 420px; display: flex; align-items: flex-end; }
.pd-hero-grid { position: absolute; inset: 0; background-image: linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px); background-size: 40px 40px; }
.pd-hero-glow { position: absolute; inset: 0; pointer-events: none; }
.pd-hero-inner { position: relative; z-index: 1; max-width: 900px; margin: 0 auto; width: 100%; display: flex; flex-direction: column; gap: 20px; }
.pd-breadcrumb { display: flex; align-items: center; gap: 10px; }
.pd-back-btn { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 500; color: rgba(255,255,255,0.65); text-decoration: none; transition: color 180ms; }
.pd-back-btn:hover { color: #fff; }
.pd-breadcrumb-sep { color: rgba(255,255,255,0.3); font-size: 13px; }
.pd-title { font-size: clamp(2rem, 5vw, 3.4rem); font-weight: 800; color: #fff; letter-spacing: -0.04em; line-height: 1.1; }
.pd-tagline { font-size: 16px; color: rgba(255,255,255,0.7); max-width: 560px; line-height: 1.65; }
@media (max-width: 640px) { .pd-tagline { font-size: 14px; } }
.pd-meta-row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.pd-cat-badge { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; border: 1px solid; border-radius: 99px; padding: 3px 10px; }
.pd-stat { display: flex; align-items: center; gap: 5px; font-size: 13px; color: rgba(255,255,255,0.55); }
.pd-featured-badge { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 600; color: #fbbf24; }
.pd-ctas { display: flex; gap: 12px; flex-wrap: wrap; }
.pd-btn { display: inline-flex; align-items: center; gap: 8px; padding: 12px 24px; border-radius: var(--radius-md); font-size: 14px; font-weight: 600; text-decoration: none; transition: all 180ms; border: 1px solid transparent; }
.pd-btn--primary { background: var(--accent-primary); color: #fff; box-shadow: 0 4px 16px rgba(99,102,241,0.4); }
.pd-btn--primary:hover { background: var(--accent-primary-h); transform: translateY(-2px); }
.pd-btn--secondary { background: rgba(255,255,255,0.1); color: #fff; border-color: rgba(255,255,255,0.2); backdrop-filter: blur(8px); }
.pd-btn--secondary:hover { background: rgba(255,255,255,0.18); transform: translateY(-2px); }
.pd-content { background: var(--bg-page); padding: 60px 24px 100px; }
.pd-content-inner { max-width: 900px; margin: 0 auto; display: flex; flex-direction: column; gap: 56px; }
.pd-section { display: flex; flex-direction: column; gap: 20px; }
.pd-section-title { font-size: 20px; font-weight: 700; color: var(--text-primary); letter-spacing: -0.02em; }
.pd-section-sub { font-size: 14px; color: var(--text-muted); margin-top: -10px; }
.pd-prose { display: flex; flex-direction: column; gap: 18px; }
.pd-prose p { font-size: 15px; color: var(--text-secondary); line-height: 1.8; }
@media (max-width: 640px) { .pd-prose p { font-size: 14px; } }
.pd-tech-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 10px; }
@media (max-width: 480px) { .pd-tech-grid { grid-template-columns: repeat(2, 1fr); } }
.pd-tech-item { display: flex; align-items: center; gap: 10px; padding: 12px 14px; border-radius: var(--radius-md); background: var(--bg-card); border: 1px solid var(--border-default); font-size: 13px; font-weight: 500; color: var(--text-secondary); transition: border-color 180ms, color 180ms; }
.pd-tech-item:hover { border-color: var(--accent-primary); color: var(--text-primary); }
.pd-tech-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.pd-tags { display: flex; flex-wrap: wrap; gap: 8px; }
.pd-tag { font-size: 12px; font-weight: 500; padding: 5px 12px; border-radius: var(--radius-md); background: var(--bg-card); border: 1px solid var(--border-default); color: var(--text-secondary); }
.pd-links { display: flex; flex-direction: column; gap: 12px; }
.pd-link-card { display: flex; align-items: center; gap: 16px; padding: 18px 20px; border-radius: var(--radius-xl); background: var(--bg-card); border: 1px solid var(--border-default); text-decoration: none; transition: border-color 180ms, box-shadow 180ms; }
.pd-link-card:hover { border-color: var(--accent-primary); box-shadow: var(--shadow-md); }
.pd-link-icon { width: 44px; height: 44px; border-radius: var(--radius-lg); background: var(--accent-primary-10); border: 1px solid var(--accent-primary-20); display: flex; align-items: center; justify-content: center; color: var(--accent-primary-h); flex-shrink: 0; }
.pd-link-card > svg:last-child { margin-left: auto; color: var(--text-faint); flex-shrink: 0; }
.pd-related-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
@media (max-width: 600px) { .pd-related-grid { grid-template-columns: 1fr; } }
.pd-related-card { background: var(--bg-card); border: 1px solid var(--border-default); border-radius: var(--radius-xl); overflow: hidden; text-decoration: none; display: flex; flex-direction: column; transition: border-color 200ms, box-shadow 200ms, transform 200ms; }
.pd-related-card:hover { border-color: var(--border-strong); box-shadow: var(--shadow-md); transform: translateY(-3px); }
.pd-related-thumb { height: 120px; display: flex; align-items: center; justify-content: center; }
.pd-related-body { padding: 16px; display: flex; flex-direction: column; gap: 6px; }
.pd-related-cat { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; }
.pd-related-title { font-size: 15px; font-weight: 600; color: var(--text-primary); letter-spacing: -0.01em; }
.pd-related-desc { font-size: 12px; color: var(--text-muted); line-height: 1.6; }
@keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
`;

function ExternalIcon({ size = 14 }: { size?: number }) {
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
function StarIcon() {
  return (
    <svg
      width="13"
      height="13"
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
      width="12"
      height="12"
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
      width="13"
      height="13"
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
function StackIcon({ color = "rgba(99,102,241,0.4)" }: { color?: string }) {
  return (
    <svg
      width="48"
      height="48"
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
