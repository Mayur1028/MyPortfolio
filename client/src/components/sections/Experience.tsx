// src/components/sections/Experience.tsx
// Stunning vertical timeline with:
//  - Animated entry (IntersectionObserver stagger)
//  - Expandable cards (achievements + tech stack)
//  - Glowing timeline dot + gradient connector
//  - Type badge (Full-time / Freelance / etc.)
//  - Falls back to rich DEMO data when DB is empty
//  - MOBILE RESPONSIVE: full reflow at 640px / 480px / 360px

import { useRef, useEffect, useState } from "react";
import { useExperiences } from "../../hooks/useExperiences";
import type { Experience } from "../../types";

// ─────────────────────────────────────────────────────────────────────────────
// DEMO DATA
// ─────────────────────────────────────────────────────────────────────────────
const DEMO: Experience[] = [
  {
    id: 1,
    title: "Senior Full-Stack Developer",
    company: "TechCorp Inc.",
    location: "San Francisco, CA",
    period: "2022 – Present",
    type: "Full-time",
    description:
      "Led architecture and development of a multi-tenant SaaS platform serving 10k+ users. Drove a 40% reduction in API latency through query optimization and caching layers. Mentored a cross-functional team of 4 engineers across two sprint cycles.",
    achievements: [
      "Reduced API latency by 40% via Redis caching and query optimization",
      "Scaled platform from 2k to 10k+ monthly active users",
      "Introduced CI/CD pipelines cutting deployment time by 60%",
      "Mentored 4 junior engineers through structured code reviews",
    ],
    technologies: [
      "React",
      "Node.js",
      "TypeScript",
      "AWS",
      "PostgreSQL",
      "Redis",
      "Docker",
    ],
    link: "https://techcorp.com",
    order: 0,
  },
  {
    id: 2,
    title: "Full-Stack Developer",
    company: "StartupXYZ",
    location: "Remote",
    period: "2020 – 2022",
    type: "Full-time",
    description:
      "Built the core product from the ground up — from database schema design to pixel-perfect UI. Shipped 3 major product releases and integrated Stripe billing, growing ARR from $0 to $400k.",
    achievements: [
      "Architected the full product stack from zero to production",
      "Grew active users from 0 to 8,000 in 18 months",
      "Integrated Stripe billing, achieving $400k ARR",
      "Shipped 3 major releases on schedule with zero critical bugs",
    ],
    technologies: [
      "Next.js",
      "TypeScript",
      "Prisma",
      "Stripe",
      "PostgreSQL",
      "Vercel",
    ],
    link: null,
    order: 1,
  },
  {
    id: 3,
    title: "Frontend Developer",
    company: "Agency Studio",
    location: "London, UK",
    period: "2019 – 2020",
    type: "Freelance",
    description:
      "Delivered pixel-perfect, performant UIs for 15+ client projects spanning e-commerce, SaaS, and marketing. Raised Lighthouse scores by an average of 30 points across all sites.",
    achievements: [
      "Delivered 15+ client projects on time and within budget",
      "Improved average Lighthouse score from 58 → 90+",
      "Reduced largest contentful paint by 2.1s on flagship e-commerce project",
    ],
    technologies: ["React", "SASS", "Figma", "REST APIs", "Gatsby"],
    link: null,
    order: 2,
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Type badge colors
// ─────────────────────────────────────────────────────────────────────────────
const TYPE_COLORS: Record<
  string,
  { bg: string; border: string; color: string }
> = {
  "Full-time": {
    bg: "rgba(99,102,241,0.1)",
    border: "rgba(99,102,241,0.25)",
    color: "#818cf8",
  },
  Freelance: {
    bg: "rgba(6,182,212,0.1)",
    border: "rgba(6,182,212,0.25)",
    color: "#38bdf8",
  },
  "Part-time": {
    bg: "rgba(16,185,129,0.1)",
    border: "rgba(16,185,129,0.25)",
    color: "#34d399",
  },
  Contract: {
    bg: "rgba(245,158,11,0.1)",
    border: "rgba(245,158,11,0.25)",
    color: "#fbbf24",
  },
  Internship: {
    bg: "rgba(244,63,94,0.1)",
    border: "rgba(244,63,94,0.25)",
    color: "#fb7185",
  },
};
function typeColor(type: string) {
  return TYPE_COLORS[type] ?? TYPE_COLORS["Full-time"];
}

// ─────────────────────────────────────────────────────────────────────────────
// useInView
// ─────────────────────────────────────────────────────────────────────────────
function useInView(threshold = 0.12) {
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

// ─────────────────────────────────────────────────────────────────────────────
// ExperienceCard
// ─────────────────────────────────────────────────────────────────────────────
function ExperienceCard({
  exp,
  index,
  isLast,
  animate,
}: {
  exp: Experience;
  index: number;
  isLast: boolean;
  animate: boolean;
}) {
  const [expanded, setExpanded] = useState(index === 0);
  const [hovered, setHovered] = useState(false);
  const tc = typeColor(exp.type);
  const delay = index * 120;
  const isEven = index % 2 === 0;

  return (
    <div
      className="exp-row"
      style={{
        opacity: animate ? 1 : 0,
        transform: animate ? "translateY(0)" : "translateY(32px)",
        transition: `opacity 0.65s ease ${delay}ms, transform 0.65s ease ${delay}ms`,
      }}
    >
      {/* ── Timeline spine (left column) — hidden on mobile via CSS ── */}
      <div className="exp-spine">
        <div
          className="exp-dot"
          style={{
            boxShadow: hovered
              ? "0 0 0 4px rgba(99,102,241,0.2), 0 0 16px rgba(99,102,241,0.4)"
              : "0 0 0 3px rgba(99,102,241,0.15)",
          }}
        />
        {!isLast && <div className="exp-line" />}
      </div>

      {/* ── Card ── */}
      <div
        className="exp-card"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          borderColor: hovered
            ? "var(--accent-primary)"
            : "var(--border-default)",
          boxShadow: hovered
            ? "0 0 0 1px rgba(99,102,241,0.12), 0 12px 40px rgba(0,0,0,0.12)"
            : "var(--shadow-sm)",
        }}
      >
        {/* Card glow on hover */}
        <div className="exp-card-glow" style={{ opacity: hovered ? 1 : 0 }} />

        {/* ── Top row ── */}
        <div className="exp-top">
          {/* Left: company logo placeholder + meta */}
          <div className="exp-meta">
            {/* Company avatar */}
            <div
              className="exp-company-avatar"
              style={{
                background: `linear-gradient(135deg, ${isEven ? "#6366f1, #818cf8" : "#06b6d4, #38bdf8"})`,
              }}
            >
              {exp.company.charAt(0)}
            </div>

            <div className="exp-title-group">
              <h3 className="exp-title">{exp.title}</h3>
              <div className="exp-company-row">
                <span className="exp-company">{exp.company}</span>
                <span className="exp-sep">·</span>
                <span className="exp-location">
                  <PinIcon />
                  {exp.location}
                </span>
              </div>
            </div>
          </div>

          {/* Right: period + type badge — stacks on mobile */}
          <div className="exp-right-meta">
            <span className="exp-period">{exp.period}</span>
            <span
              className="exp-type-badge"
              style={{
                background: tc.bg,
                border: `1px solid ${tc.border}`,
                color: tc.color,
              }}
            >
              {exp.type}
            </span>
          </div>
        </div>

        {/* ── Description ── */}
        <p className="exp-desc">{exp.description}</p>

        {/* ── Tech pills (always visible) ── */}
        <div className="exp-tech-row">
          {exp.technologies.map((tech) => (
            <span key={tech} className="exp-tech-pill">
              {tech}
            </span>
          ))}
        </div>

        {/* ── Expandable: achievements ── */}
        {exp.achievements.length > 0 && (
          <div
            className="exp-achievements"
            style={{
              maxHeight: expanded ? `${exp.achievements.length * 52}px` : "0px",
              opacity: expanded ? 1 : 0,
            }}
          >
            <div className="exp-achievements-inner">
              <p className="exp-achievements-label">Key Achievements</p>
              {exp.achievements.map((a, i) => (
                <div key={i} className="exp-achievement-item">
                  <span className="exp-achievement-dot" />
                  <span>{a}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Footer row ── */}
        <div className="exp-footer">
          {exp.link ? (
            <a
              href={exp.link}
              target="_blank"
              rel="noopener noreferrer"
              className="exp-link-btn"
              onClick={(e) => e.stopPropagation()}
            >
              <ExternalIcon />
              Visit Company
            </a>
          ) : (
            <span />
          )}

          {exp.achievements.length > 0 && (
            <button
              className="exp-expand-btn"
              onClick={() => setExpanded((e) => !e)}
            >
              {expanded ? "Hide details" : "Show achievements"}
              <ChevronIcon open={expanded} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Skeleton
// ─────────────────────────────────────────────────────────────────────────────
function SkeletonCard({ delay }: { delay: number }) {
  return (
    <div className="exp-row">
      <div className="exp-spine">
        <div className="exp-dot" style={{ background: "var(--bg-elevated)" }} />
        <div className="exp-line" />
      </div>
      <div className="exp-card" style={{ gap: 16 }}>
        <div className="exp-top">
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              className="sk-block"
              style={{
                width: 44,
                height: 44,
                borderRadius: "var(--radius-lg)",
                flexShrink: 0,
                animationDelay: `${delay}ms`,
              }}
            />
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div
                className="sk-block"
                style={{
                  width: 180,
                  height: 16,
                  borderRadius: 6,
                  animationDelay: `${delay}ms`,
                }}
              />
              <div
                className="sk-block"
                style={{
                  width: 120,
                  height: 12,
                  borderRadius: 6,
                  animationDelay: `${delay}ms`,
                }}
              />
            </div>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 8,
              alignItems: "flex-end",
            }}
          >
            <div
              className="sk-block"
              style={{
                width: 90,
                height: 14,
                borderRadius: 6,
                animationDelay: `${delay}ms`,
              }}
            />
            <div
              className="sk-block"
              style={{
                width: 64,
                height: 22,
                borderRadius: 99,
                animationDelay: `${delay}ms`,
              }}
            />
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {["100%", "85%", "70%"].map((w, i) => (
            <div
              key={i}
              className="sk-block"
              style={{
                width: w,
                height: 13,
                borderRadius: 6,
                animationDelay: `${delay}ms`,
              }}
            />
          ))}
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {[56, 68, 52, 76, 60].map((w, i) => (
            <div
              key={i}
              className="sk-block"
              style={{
                width: w,
                height: 24,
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

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
export default function ExperienceSection() {
  const { data: liveData = [], isLoading } = useExperiences();
  const { ref: sectionRef, inView } = useInView(0.05);
  const { ref: timelineRef, inView: timelineInView } = useInView(0.04);

  const experiences = liveData.length > 0 ? liveData : DEMO;
  const isDemo = liveData.length === 0 && !isLoading;

  const startYear =
    experiences[experiences.length - 1]?.period?.split(/[–—-]/)[0]?.trim() ??
    "";

  return (
    <>
      <style>{EXP_CSS}</style>

      <section id="experience" className="exp-section">
        <div className="exp-bg" />

        <div className="exp-inner" ref={sectionRef}>
          {/* ── Header ── */}
          <div
            className="exp-header"
            style={{
              opacity: inView ? 1 : 0,
              transform: inView ? "translateY(0)" : "translateY(24px)",
              transition: "opacity 0.65s ease, transform 0.65s ease",
            }}
          >
            <span className="section-label">Experience</span>
            <h2 className="section-heading">
              My <span className="gradient-text">work history</span>
            </h2>
            <p className="exp-subtitle">
              {startYear
                ? `${new Date().getFullYear() - parseInt(startYear)}+ years of building products people love`
                : "A journey through products, teams, and technologies"}
            </p>

            {/* Summary chips */}
            <div className="exp-summary-chips">
              {[
                { label: `${experiences.length} Positions` },
                {
                  label: `${[...new Set(experiences.flatMap((e) => e.technologies))].length}+ Technologies`,
                },
                {
                  label: `${[...new Set(experiences.map((e) => e.company))].length} Companies`,
                },
              ].map(({ label }) => (
                <span key={label} className="exp-summary-chip">
                  {label}
                </span>
              ))}
            </div>
          </div>

          {isDemo && (
            <div className="exp-demo-notice">
              Showing demo data — connect your backend to load live experience
            </div>
          )}

          {/* ── Timeline ── */}
          <div className="exp-timeline" ref={timelineRef}>
            {isLoading
              ? [0, 1, 2].map((i) => <SkeletonCard key={i} delay={i * 120} />)
              : experiences.map((exp, i) => (
                  <ExperienceCard
                    key={exp.id}
                    exp={exp}
                    index={i}
                    isLast={i === experiences.length - 1}
                    animate={timelineInView}
                  />
                ))}
          </div>
        </div>
      </section>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CSS — fully mobile-first
// ─────────────────────────────────────────────────────────────────────────────
const EXP_CSS = `
/* ── Section ── */
.exp-section {
  padding: 80px 16px;
  background: var(--bg-page);
  position: relative;
  overflow: hidden;
}
@media (min-width: 640px) {
  .exp-section { padding: 100px 24px; }
}

.exp-bg {
  position: absolute;
  bottom: -100px; right: -100px;
  width: 500px; height: 500px; border-radius: 50%;
  background: radial-gradient(circle, rgba(6,182,212,0.05) 0%, transparent 65%);
  pointer-events: none;
}

.exp-inner {
  max-width: 860px;
  margin: 0 auto;
  display: flex; flex-direction: column; gap: 40px;
}
@media (min-width: 640px) {
  .exp-inner { gap: 56px; }
}

/* ── Header ── */
.exp-header {
  display: flex; flex-direction: column;
  align-items: center; gap: 12px; text-align: center;
}
@media (min-width: 640px) {
  .exp-header { gap: 16px; }
}

.exp-subtitle {
  font-size: 14px;
  color: var(--text-muted);
  max-width: 420px;
  line-height: 1.65;
}
@media (min-width: 640px) {
  .exp-subtitle { font-size: 15px; max-width: 480px; }
}

/* ── Summary chips ── */
.exp-summary-chips {
  display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; margin-top: 4px;
}
.exp-summary-chip {
  font-size: 11px; font-weight: 500; color: var(--text-secondary);
  background: var(--bg-card); border: 1px solid var(--border-default);
  border-radius: var(--radius-md); padding: 4px 12px;
}
@media (min-width: 640px) {
  .exp-summary-chip { font-size: 12px; padding: 5px 14px; }
}

/* ── Demo notice ── */
.exp-demo-notice {
  text-align: center;
  font-size: 11px;
  color: var(--text-faint);
  margin-top: -24px;
}

/* ── Timeline container ── */
.exp-timeline {
  display: flex; flex-direction: column; gap: 0;
}

/* ── Row = spine + card ── */
.exp-row {
  display: flex; gap: 16px; align-items: flex-start;
}
@media (min-width: 640px) {
  .exp-row { gap: 24px; }
}

/* ── Spine — hidden below 520px ── */
.exp-spine {
  display: flex; flex-direction: column; align-items: center;
  flex-shrink: 0; padding-top: 20px;
}
@media (max-width: 519px) {
  .exp-spine { display: none; }
}

.exp-dot {
  width: 13px; height: 13px; border-radius: 50%; flex-shrink: 0;
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-cyan));
  transition: box-shadow 300ms;
  position: relative; z-index: 1;
}
.exp-line {
  width: 2px; flex: 1; min-height: 28px;
  background: linear-gradient(180deg, var(--accent-primary) 0%, var(--border-default) 100%);
  margin: 7px 0;
  border-radius: 99px;
}

/* ── Card ── */
.exp-card {
  flex: 1; min-width: 0;
  background: var(--bg-card);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-xl);
  padding: 16px 14px 14px;
  margin-bottom: 16px;
  display: flex; flex-direction: column; gap: 12px;
  transition: border-color 220ms, box-shadow 220ms;
  position: relative; overflow: hidden;
}
@media (min-width: 480px) {
  .exp-card { padding: 20px 20px 16px; gap: 13px; }
}
@media (min-width: 640px) {
  .exp-card { padding: 24px 24px 20px; gap: 14px; margin-bottom: 24px; }
}

/* Inner glow */
.exp-card-glow {
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--accent-primary), transparent);
  transition: opacity 300ms;
  pointer-events: none;
}

/* ── Top row ── */
.exp-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10px;
  flex-wrap: wrap;
}
@media (min-width: 480px) {
  .exp-top { gap: 16px; flex-wrap: nowrap; }
}

.exp-meta {
  display: flex; align-items: flex-start; gap: 10px; min-width: 0; flex: 1;
}
@media (min-width: 480px) {
  .exp-meta { gap: 14px; align-items: center; }
}

.exp-title-group {
  min-width: 0; flex: 1;
}

.exp-company-avatar {
  width: 40px; height: 40px; border-radius: var(--radius-lg);
  display: flex; align-items: center; justify-content: center;
  font-size: 16px; font-weight: 800; color: #fff; flex-shrink: 0;
  letter-spacing: -0.02em;
}
@media (min-width: 480px) {
  .exp-company-avatar { width: 44px; height: 44px; font-size: 18px; }
}
@media (min-width: 640px) {
  .exp-company-avatar { width: 48px; height: 48px; font-size: 20px; }
}

.exp-title {
  font-size: 14px; font-weight: 700; color: var(--text-primary);
  letter-spacing: -0.02em; line-height: 1.3;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
@media (min-width: 480px) { .exp-title { font-size: 15px; white-space: normal; } }
@media (min-width: 640px) { .exp-title { font-size: 17px; } }

.exp-company-row {
  display: flex; align-items: center; gap: 5px; margin-top: 3px; flex-wrap: wrap;
}
.exp-company { font-size: 12px; color: var(--accent-primary-h); font-weight: 600; }
@media (min-width: 480px) { .exp-company { font-size: 13px; } }
.exp-sep { color: var(--text-faint); font-size: 12px; }
.exp-location {
  display: flex; align-items: center; gap: 3px;
  font-size: 11px; color: var(--text-muted);
}
@media (min-width: 480px) { .exp-location { font-size: 12px; gap: 4px; } }
@media (min-width: 640px) { .exp-location { font-size: 13px; } }

/* ── Right meta (period + badge) ── */
.exp-right-meta {
  display: flex;
  flex-direction: row;          /* horizontal on mobile */
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
  flex-wrap: wrap;
}
@media (min-width: 480px) {
  .exp-right-meta {
    flex-direction: column;     /* stack vertically when there's space */
    align-items: flex-end;
    gap: 6px;
  }
}

.exp-period {
  font-size: 10px; font-weight: 500; color: var(--text-muted);
  background: var(--bg-surface); border: 1px solid var(--border-default);
  border-radius: var(--radius-sm); padding: 3px 8px;
  white-space: nowrap;
}
@media (min-width: 480px) { .exp-period { font-size: 11px; padding: 3px 10px; } }
@media (min-width: 640px) { .exp-period { font-size: 12px; } }

.exp-type-badge {
  font-size: 10px; font-weight: 600; border-radius: 99px; padding: 2px 8px;
  white-space: nowrap; letter-spacing: 0.02em;
}
@media (min-width: 480px) { .exp-type-badge { font-size: 11px; padding: 3px 10px; } }

/* ── Description ── */
.exp-desc {
  font-size: 13px; color: var(--text-secondary); line-height: 1.7;
}
@media (min-width: 640px) { .exp-desc { font-size: 14px; } }

/* ── Tech pills ── */
.exp-tech-row { display: flex; flex-wrap: wrap; gap: 6px; }
.exp-tech-pill {
  font-size: 10px; font-weight: 500; padding: 3px 9px;
  border-radius: var(--radius-md);
  background: var(--bg-surface); border: 1px solid var(--border-default);
  color: var(--text-secondary); letter-spacing: 0.01em;
  transition: border-color 180ms, background 180ms, color 180ms;
  cursor: default;
}
@media (min-width: 480px) { .exp-tech-pill { font-size: 11px; padding: 4px 11px; } }
.exp-tech-pill:hover {
  border-color: var(--accent-primary);
  background: var(--accent-primary-10);
  color: var(--accent-primary-h);
}

/* ── Achievements (animated expand) ── */
.exp-achievements {
  overflow: hidden;
  transition: max-height 0.45s cubic-bezier(0.4,0,0.2,1), opacity 0.35s ease;
}
.exp-achievements-inner {
  display: flex; flex-direction: column; gap: 9px;
  border-top: 1px solid var(--border-subtle);
  padding-top: 12px;
}
@media (min-width: 640px) {
  .exp-achievements-inner { gap: 10px; padding-top: 14px; }
}
.exp-achievements-label {
  font-size: 10px; font-weight: 700; text-transform: uppercase;
  letter-spacing: 0.08em; color: var(--text-faint); margin-bottom: 2px;
}
@media (min-width: 480px) { .exp-achievements-label { font-size: 11px; } }
.exp-achievement-item {
  display: flex; align-items: flex-start; gap: 9px;
  font-size: 12px; color: var(--text-secondary); line-height: 1.6;
}
@media (min-width: 640px) { .exp-achievement-item { font-size: 13px; gap: 10px; } }
.exp-achievement-dot {
  width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0;
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-cyan));
  margin-top: 7px;
}

/* ── Footer ── */
.exp-footer {
  display: flex; align-items: center; justify-content: space-between;
  padding-top: 2px; flex-wrap: wrap; gap: 8px;
}
.exp-link-btn {
  display: inline-flex; align-items: center; gap: 5px;
  font-size: 11px; font-weight: 500; color: var(--text-muted);
  text-decoration: none; transition: color 180ms;
  min-height: 32px; /* larger tap target */
}
.exp-link-btn:hover { color: var(--accent-primary-h); }
.exp-expand-btn {
  display: inline-flex; align-items: center; gap: 5px;
  font-size: 11px; font-weight: 500; color: var(--text-muted);
  background: none; border: none; cursor: pointer;
  font-family: var(--font-sans); padding: 4px 0;
  min-height: 32px; /* larger tap target */
  transition: color 180ms;
}
@media (min-width: 480px) {
  .exp-link-btn { font-size: 12px; }
  .exp-expand-btn { font-size: 12px; }
}
.exp-expand-btn:hover { color: var(--accent-primary-h); }

/* ── Skeleton ── */
.sk-block {
  background: linear-gradient(
    90deg, var(--bg-elevated) 25%, var(--bg-surface) 50%, var(--bg-elevated) 75%
  );
  background-size: 200% 100%;
  animation: sk-shimmer 1.4s ease-in-out infinite;
}
@keyframes sk-shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
`;

/* ── Tiny icons ── */
function PinIcon() {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}
function ExternalIcon() {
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
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}
function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{
        transform: open ? "rotate(180deg)" : "rotate(0deg)",
        transition: "transform 300ms ease",
      }}
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}
