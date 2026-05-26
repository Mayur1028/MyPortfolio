// src/components/sections/Skills.tsx
// Public-facing Skills section.
// Matches the screenshot: tech-badge marquee + colored category cards with animated bars.
// Uses live data from useSkillCategories() hook; falls back to DEMO data when empty.

import { useEffect, useRef, useState } from "react";
import { useSkillCategories } from "../../hooks/useSkills";
import type { CatWithSkills } from "../../hooks/useSkills";
import type { JSX } from "react";

// ─────────────────────────────────────────────────────────────────────────────
// DEMO DATA — shown when the DB has no categories yet
// ─────────────────────────────────────────────────────────────────────────────
const DEMO_CATEGORIES: CatWithSkills[] = [
  {
    id: 1,
    title: "Frontend",
    icon: "Palette",
    colorKey: "indigo",
    order: 0,
    skills: [
      { id: 1, categoryId: 1, name: "React / Next.js", level: 95, order: 0 },
      { id: 2, categoryId: 1, name: "TypeScript", level: 90, order: 1 },
      { id: 3, categoryId: 1, name: "Tailwind CSS", level: 95, order: 2 },
      { id: 4, categoryId: 1, name: "Framer Motion", level: 85, order: 3 },
    ],
  },
  {
    id: 2,
    title: "Backend",
    icon: "Server",
    colorKey: "emerald",
    order: 1,
    skills: [
      { id: 5, categoryId: 2, name: "Node.js", level: 90, order: 0 },
      { id: 6, categoryId: 2, name: "Python", level: 85, order: 1 },
      { id: 7, categoryId: 2, name: "GraphQL", level: 80, order: 2 },
      { id: 8, categoryId: 2, name: "REST APIs", level: 95, order: 3 },
    ],
  },
  {
    id: 3,
    title: "Database",
    icon: "Database",
    colorKey: "orange",
    order: 2,
    skills: [
      { id: 9, categoryId: 3, name: "PostgreSQL", level: 90, order: 0 },
      { id: 10, categoryId: 3, name: "MongoDB", level: 85, order: 1 },
      { id: 11, categoryId: 3, name: "Redis", level: 80, order: 2 },
      { id: 12, categoryId: 3, name: "Prisma ORM", level: 90, order: 3 },
    ],
  },
  {
    id: 4,
    title: "DevOps",
    icon: "Cloud",
    colorKey: "rose",
    order: 3,
    skills: [
      { id: 13, categoryId: 4, name: "Docker", level: 85, order: 0 },
      { id: 14, categoryId: 4, name: "AWS / Vercel", level: 90, order: 1 },
      { id: 15, categoryId: 4, name: "CI/CD", level: 85, order: 2 },
      { id: 16, categoryId: 4, name: "Linux", level: 80, order: 3 },
    ],
  },
];

// Tech badges shown in the marquee strip
const TECH_BADGES = [
  { name: "React", icon: "⚛️" },
  { name: "Next.js", icon: "▲" },
  { name: "Node.js", icon: "🟢" },
  { name: "PostgreSQL", icon: "🐘" },
  { name: "Docker", icon: "🐳" },
  { name: "Git", icon: "🔀" },
  { name: "AWS", icon: "☁️" },
  { name: "React Native", icon: "📱" },
  { name: "TypeScript", icon: "🔷" },
  { name: "Auth", icon: "🔐" },
  { name: "Redis", icon: "🔴" },
  { name: "GraphQL", icon: "◈" },
  { name: "Prisma", icon: "◆" },
  { name: "Tailwind", icon: "🎨" },
  { name: "Python", icon: "🐍" },
];

// ─────────────────────────────────────────────────────────────────────────────
// Color palette — mirrors the admin PALETTE
// ─────────────────────────────────────────────────────────────────────────────
const PALETTE: Record<
  string,
  {
    from: string;
    to: string;
    bg: string;
    border: string;
    label: string;
    icon: string;
    iconBg: string;
  }
> = {
  indigo: {
    from: "#6366f1",
    to: "#818cf8",
    bg: "rgba(99,102,241,0.07)",
    border: "rgba(99,102,241,0.20)",
    label: "#818cf8",
    icon: "#6366f1",
    iconBg: "rgba(99,102,241,0.15)",
  },
  cyan: {
    from: "#06b6d4",
    to: "#38bdf8",
    bg: "rgba(6,182,212,0.07)",
    border: "rgba(6,182,212,0.20)",
    label: "#38bdf8",
    icon: "#06b6d4",
    iconBg: "rgba(6,182,212,0.15)",
  },
  emerald: {
    from: "#10b981",
    to: "#34d399",
    bg: "rgba(16,185,129,0.07)",
    border: "rgba(16,185,129,0.20)",
    label: "#34d399",
    icon: "#10b981",
    iconBg: "rgba(16,185,129,0.15)",
  },
  orange: {
    from: "#f97316",
    to: "#fb923c",
    bg: "rgba(249,115,22,0.07)",
    border: "rgba(249,115,22,0.20)",
    label: "#fb923c",
    icon: "#f97316",
    iconBg: "rgba(249,115,22,0.15)",
  },
  rose: {
    from: "#f43f5e",
    to: "#fb7185",
    bg: "rgba(244,63,94,0.07)",
    border: "rgba(244,63,94,0.20)",
    label: "#fb7185",
    icon: "#f43f5e",
    iconBg: "rgba(244,63,94,0.15)",
  },
  violet: {
    from: "#8b5cf6",
    to: "#a78bfa",
    bg: "rgba(139,92,246,0.07)",
    border: "rgba(139,92,246,0.20)",
    label: "#a78bfa",
    icon: "#8b5cf6",
    iconBg: "rgba(139,92,246,0.15)",
  },
  amber: {
    from: "#f59e0b",
    to: "#fbbf24",
    bg: "rgba(245,158,11,0.07)",
    border: "rgba(245,158,11,0.20)",
    label: "#fbbf24",
    icon: "#f59e0b",
    iconBg: "rgba(245,158,11,0.15)",
  },
  teal: {
    from: "#14b8a6",
    to: "#2dd4bf",
    bg: "rgba(20,184,166,0.07)",
    border: "rgba(20,184,166,0.20)",
    label: "#2dd4bf",
    icon: "#14b8a6",
    iconBg: "rgba(20,184,166,0.15)",
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Icon map for category header
// ─────────────────────────────────────────────────────────────────────────────
function CategoryIcon({ name, color }: { name: string; color: string }) {
  const icons: Record<string, JSX.Element> = {
    Palette: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="13.5" cy="6.5" r=".5" fill={color} />
        <circle cx="17.5" cy="10.5" r=".5" fill={color} />
        <circle cx="8.5" cy="7.5" r=".5" fill={color} />
        <circle cx="6.5" cy="12.5" r=".5" fill={color} />
        <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
      </svg>
    ),
    Server: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="2" y="2" width="20" height="8" rx="2" />
        <rect x="2" y="14" width="20" height="8" rx="2" />
        <line x1="6" y1="6" x2="6.01" y2="6" />
        <line x1="6" y1="18" x2="6.01" y2="18" />
      </svg>
    ),
    Database: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <ellipse cx="12" cy="5" rx="9" ry="3" />
        <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
        <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
      </svg>
    ),
    Cloud: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
      </svg>
    ),
    Code: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    ),
    Box: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      </svg>
    ),
  };
  return icons[name] ?? icons.Code;
}

// ─────────────────────────────────────────────────────────────────────────────
// useInView
// ─────────────────────────────────────────────────────────────────────────────
function useInView(threshold = 0.15) {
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
// Animated progress bar
// ─────────────────────────────────────────────────────────────────────────────
function SkillBar({
  name,
  level,
  colorFrom,
  colorTo,
  animate,
  delay,
}: {
  name: string;
  level: number;
  colorFrom: string;
  colorTo: string;
  animate: boolean;
  delay: number;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span
          style={{
            fontSize: 14,
            fontWeight: 500,
            color: "var(--text-secondary)",
          }}
        >
          {name}
        </span>
        <span
          style={{
            fontSize: 13,
            fontWeight: 600,
            fontVariantNumeric: "tabular-nums",
            color: colorFrom,
            opacity: animate ? 1 : 0,
            transition: `opacity 0.4s ease ${delay + 400}ms`,
          }}
        >
          {level}%
        </span>
      </div>
      <div
        style={{
          height: 6,
          borderRadius: 99,
          background: "var(--bg-elevated)",
          overflow: "hidden",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            width: animate ? `${level}%` : "0%",
            background: `linear-gradient(90deg, ${colorFrom}, ${colorTo})`,
            borderRadius: 99,
            transition: `width 0.9s cubic-bezier(0.4,0,0.2,1) ${delay}ms`,
            boxShadow: animate ? `0 0 8px ${colorFrom}60` : "none",
          }}
        />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Category Card
// ─────────────────────────────────────────────────────────────────────────────
function CategoryCard({
  cat,
  animate,
  cardDelay,
}: {
  cat: CatWithSkills;
  animate: boolean;
  cardDelay: number;
}) {
  const pal = PALETTE[cat.colorKey] ?? PALETTE.indigo;
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: "var(--bg-page)",
        border: `1px solid ${hovered ? pal.border : "var(--border-default)"}`,
        borderRadius: "var(--radius-xl)",
        padding: "28px 24px",
        display: "flex",
        flexDirection: "column",
        gap: 20,
        opacity: animate ? 1 : 0,
        transform: animate ? "translateY(0)" : "translateY(24px)",
        transition: `opacity 0.6s ease ${cardDelay}ms, transform 0.6s ease ${cardDelay}ms, border-color 200ms, box-shadow 200ms`,
        boxShadow: hovered
          ? `0 0 0 1px ${pal.from}18, 0 8px 32px ${pal.from}12`
          : "var(--shadow-sm)",
      }}
    >
      {/* Card header */}
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: "var(--radius-lg)",
            background: pal.iconBg,
            border: `1px solid ${pal.border}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            transition: "transform 200ms",
            transform: hovered ? "scale(1.08)" : "scale(1)",
          }}
        >
          <CategoryIcon name={cat.icon} color={pal.icon} />
        </div>
        <div>
          <h3
            style={{
              fontSize: 18,
              fontWeight: 700,
              color: "var(--text-primary)",
              letterSpacing: "-0.02em",
            }}
          >
            {cat.title}
          </h3>
          <p
            style={{
              fontSize: 12,
              color: pal.label,
              fontWeight: 500,
              marginTop: 2,
            }}
          >
            {cat.skills.length} skill{cat.skills.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {/* Skill bars */}
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {cat.skills.map((skill, i) => (
          <SkillBar
            key={skill.id}
            name={skill.name}
            level={skill.level}
            colorFrom={pal.from}
            colorTo={pal.to}
            animate={animate}
            delay={cardDelay + i * 80}
          />
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Marquee badge strip
// ─────────────────────────────────────────────────────────────────────────────
function BadgeMarquee() {
  const doubled = [...TECH_BADGES, ...TECH_BADGES];
  return (
    <div className="skills-marquee-wrapper">
      <div className="skills-marquee-track">
        {doubled.map((b, i) => (
          <div key={i} className="skills-badge">
            <span className="skills-badge-icon">{b.icon}</span>
            <span className="skills-badge-name">{b.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Skeleton loader
// ─────────────────────────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border-default)",
        borderRadius: "var(--radius-xl)",
        padding: "28px 24px",
        display: "flex",
        flexDirection: "column",
        gap: 20,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div
          className="sk-block"
          style={{
            width: 48,
            height: 48,
            borderRadius: "var(--radius-lg)",
            flexShrink: 0,
          }}
        />
        <div
          style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}
        >
          <div
            className="sk-block"
            style={{ width: "55%", height: 18, borderRadius: 6 }}
          />
          <div
            className="sk-block"
            style={{ width: "30%", height: 12, borderRadius: 6 }}
          />
        </div>
      </div>
      {[90, 78, 85, 70].map((w, i) => (
        <div
          key={i}
          style={{ display: "flex", flexDirection: "column", gap: 6 }}
        >
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <div
              className="sk-block"
              style={{ width: `${w}%`, height: 14, borderRadius: 4 }}
            />
            <div
              className="sk-block"
              style={{ width: 32, height: 14, borderRadius: 4 }}
            />
          </div>
          <div
            className="sk-block"
            style={{ width: "100%", height: 6, borderRadius: 99 }}
          />
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
export default function SkillsSection() {
  const { data: liveCategories = [], isLoading } = useSkillCategories();
  const { ref: sectionRef, inView } = useInView(0.08);
  const { ref: gridRef, inView: gridInView } = useInView(0.05);

  // Use live data if available, else demo
  const categories =
    liveCategories.length > 0 ? liveCategories : DEMO_CATEGORIES;
  const isDemo = liveCategories.length === 0 && !isLoading;

  return (
    <>
      <style>{SKILLS_CSS}</style>

      <section id="skills" className="skills-section">
        {/* Subtle background accent */}
        <div className="skills-bg-accent" />

        <div className="skills-inner" ref={sectionRef}>
          {/* ── Header ── */}
          <div
            className="skills-header"
            style={{
              opacity: inView ? 1 : 0,
              transform: inView ? "translateY(0)" : "translateY(20px)",
              transition: "opacity 0.6s ease, transform 0.6s ease",
            }}
          >
            <span className="section-label">My Skills</span>
            <h2 className="section-heading skills-title">
              Technologies I <span className="gradient-text">work with</span>
            </h2>
            <p className="skills-subtitle">
              I've worked with a wide range of technologies throughout my
              career. Here are the tools and frameworks I use to bring ideas to
              life.
            </p>
          </div>

          {/* ── Badge marquee ── */}
          <div
            style={{
              opacity: inView ? 1 : 0,
              transform: inView ? "translateY(0)" : "translateY(16px)",
              transition: "opacity 0.6s ease 200ms, transform 0.6s ease 200ms",
            }}
          >
            <BadgeMarquee />
          </div>

          {/* ── Category cards grid ── */}
          {isDemo && (
            <div
              style={{
                textAlign: "center",
                fontSize: 12,
                color: "var(--text-faint)",
                padding: "4px 0 0",
                opacity: inView ? 1 : 0,
                transition: "opacity 0.6s ease 300ms",
              }}
            >
              Showing demo data — connect your backend to load live skills
            </div>
          )}

          <div ref={gridRef} className="skills-grid">
            {isLoading
              ? [0, 1, 2, 3].map((i) => <SkeletonCard key={i} />)
              : categories.map((cat, i) => (
                  <CategoryCard
                    key={cat.id}
                    cat={cat}
                    animate={gridInView}
                    cardDelay={i * 100}
                  />
                ))}
          </div>
        </div>
      </section>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Scoped CSS
// ─────────────────────────────────────────────────────────────────────────────
const SKILLS_CSS = `
/* Section shell */
.skills-section {
  padding: 100px 24px;
  background: var(--bg-card);
  position: relative;
  overflow: hidden;
}

/* Subtle radial accent */
.skills-bg-accent {
  position: absolute;
  top: -120px; left: 50%;
  transform: translateX(-50%);
  width: 700px; height: 500px;
  border-radius: 50%;
  background: radial-gradient(ellipse, rgba(99,102,241,0.06) 0%, transparent 65%);
  pointer-events: none;
}

.skills-inner {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 52px;
}

/* Header */
.skills-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  text-align: center;
}
.skills-title { margin-top: 0; }
.skills-subtitle {
  font-size: 15px;
  color: var(--text-muted);
  max-width: 540px;
  line-height: 1.7;
}
@media (max-width: 640px) {
  .skills-subtitle { font-size: 14px; }
}

/* ── Marquee ── */
.skills-marquee-wrapper {
  width: 100%;
  overflow: hidden;
  position: relative;
  /* fade edges */
  -webkit-mask-image: linear-gradient(90deg, transparent 0%, black 10%, black 90%, transparent 100%);
  mask-image: linear-gradient(90deg, transparent 0%, black 10%, black 90%, transparent 100%);
}
.skills-marquee-track {
  display: flex;
  gap: 12px;
  width: max-content;
  animation: marquee-scroll 32s linear infinite;
  padding: 5px
}
.skills-marquee-wrapper:hover .skills-marquee-track {
  animation-play-state: paused;
}
@keyframes marquee-scroll {
  from { transform: translateX(0); }
  to   { transform: translateX(-50%); }
}

.skills-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 99px;
  background: var(--bg-page);
  border: 1px solid var(--border-default);
  color: var(--text-secondary);
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  cursor: default;
  transition: border-color 200ms, background 200ms, transform 200ms;
  user-select: none;
}
.skills-badge:hover {
  border-color: var(--accent-primary);
  background: var(--accent-primary-10);
  color: var(--accent-primary-h);
  transform: translateY(-2px);
}
.skills-badge-icon {
  font-size: 15px;
  line-height: 1;
  display: flex;
  align-items: center;
}
.skills-badge-name { letter-spacing: 0.01em; }

/* ── Cards grid ── */
.skills-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}
@media (max-width: 900px) {
  .skills-grid { grid-template-columns: 1fr; gap: 16px; }
}
@media (min-width: 1100px) {
  .skills-grid { grid-template-columns: repeat(2, 1fr); }
}

/* ── Skeleton ── */
.sk-block {
  background: linear-gradient(
    90deg,
    var(--bg-elevated) 25%,
    var(--bg-surface) 50%,
    var(--bg-elevated) 75%
  );
  background-size: 200% 100%;
  animation: sk-shimmer 1.4s ease-in-out infinite;
}
@keyframes sk-shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
`;
