// src/components/sections/Education.tsx
// Public portfolio section — accordion education cards + certification sidebar
// MOBILE RESPONSIVE: single-column below 900px, tight spacing below 640px, touch-friendly targets

import { useRef, useEffect, useState } from "react";
import { useEducation, useCertifications } from "../../hooks/useEducation";
import type { Education, Certification } from "../../types";

// ─────────────────────────────────────────────────────────────────────────────
// DEMO DATA
// ─────────────────────────────────────────────────────────────────────────────
const DEMO_EDUCATION: Education[] = [
  {
    id: 1,
    degree: "B.Sc. Computer Science",
    school: "MIT",
    location: "Cambridge, MA",
    period: "2015 – 2019",
    gpa: "3.9",
    description:
      "Specialization in Software Engineering and Distributed Systems. Thesis on fault-tolerant consensus algorithms in large-scale distributed networks. Graduated with honours.",
    achievements: [
      "Dean's List all 4 semesters",
      "Best Undergraduate Thesis Award — Distributed Systems track",
      "Teaching Assistant for Algorithms & Data Structures (2 years)",
      "HackMIT finalist — built a real-time collaborative code editor",
    ],
    courses: [
      "Algorithms",
      "Distributed Systems",
      "Operating Systems",
      "Machine Learning",
      "Computer Networks",
      "Database Systems",
    ],
    order: 0,
  },
  {
    id: 2,
    degree: "Full-Stack Web Development Bootcamp",
    school: "App Academy",
    location: "San Francisco, CA",
    period: "2019",
    gpa: null,
    description:
      "Intensive 16-week program covering the full web development stack. Acceptance rate under 3%. Built 5 full-stack projects from scratch, including a Spotify clone and an Airbnb-style marketplace.",
    achievements: [
      "Top 5% of cohort — nominated for alumni spotlight",
      "Built and deployed 5 full-stack projects during the program",
    ],
    courses: ["React", "Ruby on Rails", "PostgreSQL", "Redux", "REST APIs"],
    order: 1,
  },
];

const DEMO_CERTIFICATIONS: Certification[] = [
  {
    id: 1,
    name: "AWS Solutions Architect – Associate",
    issuer: "Amazon Web Services",
    year: 2023,
    credentialId: "AWS-SAA-C03-12345",
    url: "https://aws.amazon.com/certification/",
    order: 0,
  },
  {
    id: 2,
    name: "Professional Scrum Master I",
    issuer: "Scrum.org",
    year: 2022,
    credentialId: "PSM-I-98765",
    url: "https://www.scrum.org/certificates",
    order: 1,
  },
  {
    id: 3,
    name: "Google Cloud Associate Engineer",
    issuer: "Google Cloud",
    year: 2023,
    credentialId: "GCP-ACE-54321",
    url: "https://cloud.google.com/certification",
    order: 2,
  },
  {
    id: 4,
    name: "Meta Frontend Developer",
    issuer: "Meta / Coursera",
    year: 2022,
    credentialId: "META-FE-11223",
    url: null,
    order: 3,
  },
];

// ── IntersectionObserver helper ───────────────────────────────────────────────
function useInView(threshold = 0.12) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setInView(true);
      },
      { threshold },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, inView };
}

// ── Shimmer skeleton ──────────────────────────────────────────────────────────
function Skeleton({
  w,
  h,
  radius = 6,
}: {
  w: number | string;
  h: number;
  radius?: number;
}) {
  return (
    <span
      style={{
        display: "block",
        width: w,
        height: h,
        borderRadius: radius,
        background:
          "linear-gradient(90deg, var(--bg-elevated) 25%, var(--bg-surface) 50%, var(--bg-elevated) 75%)",
        backgroundSize: "200% 100%",
        animation: "edu-shimmer 1.4s ease-in-out infinite",
      }}
    />
  );
}

// ── Single expandable education card ─────────────────────────────────────────
function EduCard({
  edu,
  index,
  inView,
}: {
  edu: Education;
  index: number;
  inView: boolean;
}) {
  const [open, setOpen] = useState(index === 0);
  const contentRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | "auto">(
    index === 0 ? "auto" : 0,
  );

  useEffect(() => {
    if (!contentRef.current) return;
    if (open) {
      const h = contentRef.current.scrollHeight;
      setHeight(h);
      const timer = setTimeout(() => setHeight("auto"), 320);
      return () => clearTimeout(timer);
    } else {
      setHeight(contentRef.current.scrollHeight);
      requestAnimationFrame(() => setHeight(0));
    }
  }, [open]);

  return (
    <div
      style={{
        background: "var(--bg-page)",
        border: `1px solid ${open ? "var(--accent-primary)" : "var(--border-default)"}`,
        borderRadius: "var(--radius-xl)",
        overflow: "hidden",
        opacity: inView ? 1 : 0,
        transform: inView ? "translateY(0)" : "translateY(24px)",
        transition: `opacity 0.55s ease ${index * 100}ms, transform 0.55s ease ${index * 100}ms, border-color 200ms, box-shadow 200ms`,
        boxShadow: open
          ? "var(--shadow-md), 0 0 0 1px var(--accent-primary-10)"
          : "var(--shadow-sm)",
      }}
    >
      {/* Header — always visible, click to toggle */}
      <button
        onClick={() => setOpen((o) => !o)}
        style={{
          width: "100%",
          textAlign: "left",
          padding: "16px",
          background: "none",
          border: "none",
          cursor: "pointer",
          fontFamily: "var(--font-sans)",
          display: "flex",
          alignItems: "flex-start",
          gap: 12,
          WebkitTapHighlightColor: "transparent",
        }}
        className="edu-card-btn"
      >
        {/* Icon circle */}
        <div
          className="edu-icon-circle"
          style={{
            background: open
              ? "linear-gradient(135deg, var(--accent-primary-20), var(--accent-cyan-15))"
              : "var(--bg-surface)",
            border: `1px solid ${open ? "var(--accent-primary)" : "var(--border-default)"}`,
          }}
        >
          <GraduationIcon
            color={open ? "var(--accent-primary-h)" : "var(--text-muted)"}
          />
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Title + period row */}
          <div className="edu-card-header-row">
            <div style={{ flex: 1, minWidth: 0 }}>
              <h3
                className="edu-degree"
                style={{
                  color: open ? "var(--text-primary)" : "var(--text-secondary)",
                }}
              >
                {edu.degree}
              </h3>
              <p className="edu-school">
                {edu.school}
                {edu.location ? ` · ${edu.location}` : ""}
              </p>
            </div>

            {/* Period + GPA — stacks on very small screens */}
            <div className="edu-card-meta">
              <span className="edu-period-badge">{edu.period}</span>
              {edu.gpa && <span className="edu-gpa-badge">GPA {edu.gpa}</span>}
            </div>
          </div>
        </div>

        {/* Chevron */}
        <div
          className="edu-chevron"
          style={{
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
          }}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
      </button>

      {/* Expandable body */}
      <div
        ref={contentRef}
        style={{
          height: typeof height === "number" ? `${height}px` : height,
          overflow: "hidden",
          transition: "height 300ms cubic-bezier(0.4,0,0.2,1)",
        }}
      >
        <div className="edu-card-body">
          {/* Divider */}
          <div className="edu-body-divider" />

          {/* Description */}
          {edu.description && (
            <p className="edu-body-desc">{edu.description}</p>
          )}

          {/* Achievements */}
          {edu.achievements.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <p className="edu-section-label">Achievements</p>
              <ul
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                  listStyle: "none",
                  padding: 0,
                  margin: 0,
                }}
              >
                {edu.achievements.map((a, i) => (
                  <li
                    key={i}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 10,
                    }}
                  >
                    <span className="edu-check-icon">
                      <svg
                        width="10"
                        height="10"
                        viewBox="0 0 12 12"
                        fill="none"
                        stroke="#22c55e"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="2 6 5 9 10 3" />
                      </svg>
                    </span>
                    <span className="edu-achievement-text">{a}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Courses */}
          {edu.courses.length > 0 && (
            <div>
              <p className="edu-section-label">Key Courses</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {edu.courses.map((c, i) => (
                  <span
                    key={i}
                    className="badge badge-primary edu-course-badge"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Certification badge card ──────────────────────────────────────────────────
function CertCard({
  cert,
  index,
  inView,
}: {
  cert: Certification;
  index: number;
  inView: boolean;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="cert-card"
      style={{
        border: `1px solid ${hovered ? "var(--accent-cyan)" : "var(--border-default)"}`,
        opacity: inView ? 1 : 0,
        transform: inView ? "translateX(0)" : "translateX(20px)",
        transition: `opacity 0.5s ease ${300 + index * 80}ms, transform 0.5s ease ${300 + index * 80}ms, border-color 200ms, box-shadow 200ms`,
        boxShadow: hovered ? "var(--shadow-md)" : "var(--shadow-sm)",
        cursor: cert.url ? "pointer" : "default",
      }}
      onClick={() =>
        cert.url && window.open(cert.url, "_blank", "noopener noreferrer")
      }
    >
      <div
        className="cert-icon"
        style={{
          background: hovered ? "var(--accent-cyan-15)" : "var(--bg-surface)",
          border: `1px solid ${hovered ? "var(--accent-cyan)" : "var(--border-default)"}`,
        }}
      >
        <AwardIcon
          color={hovered ? "var(--accent-cyan)" : "var(--text-muted)"}
        />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p className="cert-name">{cert.name}</p>
        <p className="cert-meta">
          {cert.issuer} · {cert.year}
        </p>
      </div>
      {cert.url && (
        <div
          className="cert-external"
          style={{
            color: hovered ? "var(--accent-cyan)" : "var(--text-faint)",
          }}
        >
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
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            <polyline points="15 3 21 3 21 9" />
            <line x1="10" y1="14" x2="21" y2="3" />
          </svg>
        </div>
      )}
    </div>
  );
}

// ── MAIN SECTION ─────────────────────────────────────────────────────────────
export default function EducationSection() {
  const { data: liveEducation = [], isLoading: eduLoading } = useEducation();
  const { data: liveCertifications = [], isLoading: certLoading } =
    useCertifications();
  const { ref, inView } = useInView(0.08);

  const isLoading = eduLoading || certLoading;

  const education = liveEducation.length > 0 ? liveEducation : DEMO_EDUCATION;
  const certifications =
    liveCertifications.length > 0 ? liveCertifications : DEMO_CERTIFICATIONS;
  const isDemo =
    !isLoading &&
    (liveEducation.length === 0 || liveCertifications.length === 0);

  return (
    <>
      <style>{EDU_CSS}</style>
      <section id="education" ref={ref} className="edu-section">
        <div className="edu-inner">
          {/* Section header */}
          <div
            className="edu-header"
            style={{
              opacity: inView ? 1 : 0,
              transform: inView ? "translateY(0)" : "translateY(20px)",
              transition: "opacity 0.6s ease, transform 0.6s ease",
            }}
          >
            <span className="section-label">Education</span>
            <h2 className="section-heading" style={{ marginTop: 12 }}>
              Academic <span className="gradient-text">background</span>
            </h2>
            <p className="edu-subtitle">
              My formal education and self-directed learning journey that shaped
              my technical foundation.
            </p>
          </div>

          {/* Demo notice */}
          {isDemo && (
            <div className="edu-demo-notice">
              Showing demo data — connect your backend to load live entries
            </div>
          )}

          {/* Two-column layout → stacks on mobile */}
          <div className="edu-layout">
            {/* Education cards column */}
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {isLoading
                ? [1, 2].map((i) => (
                    <div
                      key={i}
                      style={{
                        borderRadius: "var(--radius-xl)",
                        overflow: "hidden",
                      }}
                    >
                      <Skeleton w="100%" h={88} radius={20} />
                    </div>
                  ))
                : education.map((edu, i) => (
                    <EduCard key={edu.id} edu={edu} index={i} inView={inView} />
                  ))}
            </div>

            {/* Certifications sidebar */}
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div
                className="certs-panel"
                style={{
                  opacity: inView ? 1 : 0,
                  transform: inView ? "translateY(0)" : "translateY(20px)",
                  transition:
                    "opacity 0.6s ease 200ms, transform 0.6s ease 200ms",
                }}
              >
                {/* Panel header */}
                <div className="certs-panel-header">
                  <div className="certs-panel-icon">
                    <AwardIcon color="var(--accent-cyan)" />
                  </div>
                  <div>
                    <p className="certs-panel-title">Certifications</p>
                    <p className="certs-panel-count">
                      {certLoading
                        ? "Loading…"
                        : `${certifications.length} credential${certifications.length !== 1 ? "s" : ""}`}
                    </p>
                  </div>
                </div>

                {/* Cert list */}
                <div className="certs-list">
                  {certLoading
                    ? [1, 2, 3].map((i) => (
                        <Skeleton key={i} w="100%" h={56} radius={10} />
                      ))
                    : certifications.map((cert, i) => (
                        <CertCard
                          key={cert.id}
                          cert={cert}
                          index={i}
                          inView={inView}
                        />
                      ))}
                </div>
              </div>

              {/* Always-learning decorative card */}
              <div
                className="learning-card"
                style={{
                  opacity: inView ? 1 : 0,
                  transform: inView ? "translateY(0)" : "translateY(20px)",
                  transition:
                    "opacity 0.6s ease 380ms, transform 0.6s ease 380ms",
                }}
              >
                <div style={{ fontSize: 26, marginBottom: 8 }}>📚</div>
                <p className="learning-title">Always Learning</p>
                <p className="learning-body">
                  I dedicate time every week to courses, papers, and side
                  projects to stay sharp.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

// ── Icons ─────────────────────────────────────────────────────────────────────
function GraduationIcon({ color = "currentColor" }: { color?: string }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c3 3 9 3 12 0v-5" />
    </svg>
  );
}

function AwardIcon({ color = "currentColor" }: { color?: string }) {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="8" r="6" />
      <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11" />
    </svg>
  );
}

// ── CSS — mobile-first ────────────────────────────────────────────────────────
const EDU_CSS = `
@keyframes edu-shimmer {
  0%   { background-position: 200% 0 }
  100% { background-position: -200% 0 }
}

/* ── Section ── */
.edu-section {
  padding: 72px 16px;
  background: var(--bg-card);
  position: relative;
  overflow: hidden;
}
@media (min-width: 640px) {
  .edu-section { padding: 96px 24px; }
}
.edu-section::before {
  content: '';
  position: absolute;
  bottom: -100px; left: -100px;
  width: 400px; height: 400px; border-radius: 50%;
  background: radial-gradient(circle, rgba(6,182,212,0.06) 0%, transparent 65%);
  pointer-events: none;
}

/* ── Inner container ── */
.edu-inner {
  max-width: 1100px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 40px;
}
@media (min-width: 640px) {
  .edu-inner { gap: 56px; }
}

/* ── Header ── */
.edu-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.edu-subtitle {
  font-size: 14px;
  color: var(--text-muted);
  max-width: 440px;
  margin-top: 10px;
  line-height: 1.7;
}
@media (min-width: 640px) {
  .edu-subtitle { font-size: 15px; max-width: 520px; }
}

/* ── Demo notice ── */
.edu-demo-notice {
  text-align: center;
  font-size: 11px;
  color: var(--text-faint);
  margin-top: -28px;
}

/* ── Two-column layout ── */
.edu-layout {
  display: grid;
  grid-template-columns: 1fr;         /* stack on mobile */
  gap: 24px;
  align-items: start;
}
@media (min-width: 900px) {
  .edu-layout {
    grid-template-columns: 1fr 300px;  /* side-by-side on desktop */
    gap: 32px;
  }
}
@media (min-width: 1040px) {
  .edu-layout {
    grid-template-columns: 1fr 320px;
  }
}

/* ── Edu card button ── */
.edu-card-btn {
  -webkit-tap-highlight-color: transparent;
}

/* ── Edu card icon circle ── */
.edu-icon-circle {
  width: 38px; height: 38px;
  border-radius: var(--radius-lg);
  flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  transition: background 250ms, border-color 250ms;
  margin-top: 2px;
}
@media (min-width: 480px) {
  .edu-icon-circle { width: 42px; height: 42px; }
}
@media (min-width: 640px) {
  .edu-icon-circle { width: 44px; height: 44px; }
}

/* ── Card header row ── */
.edu-card-header-row {
  display: flex;
  flex-direction: column;          /* stack on mobile */
  gap: 6px;
}
@media (min-width: 520px) {
  .edu-card-header-row {
    flex-direction: row;           /* side-by-side on larger phones */
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
  }
}

/* ── Degree title ── */
.edu-degree {
  font-size: 14px; font-weight: 700;
  letter-spacing: -0.01em; line-height: 1.3;
  transition: color 200ms;
}
@media (min-width: 480px) { .edu-degree { font-size: 15px; } }
@media (min-width: 640px) { .edu-degree { font-size: 16px; } }

/* ── School name ── */
.edu-school {
  font-size: 12px; font-weight: 500;
  color: var(--accent-cyan);
  margin-top: 3px;
}
@media (min-width: 480px) { .edu-school { font-size: 13px; } }

/* ── Period + GPA group ── */
.edu-card-meta {
  display: flex;
  flex-direction: row;           /* horizontal on mobile */
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  flex-shrink: 0;
}
@media (min-width: 520px) {
  .edu-card-meta {
    flex-direction: column;      /* stack on wider layouts */
    align-items: flex-end;
    gap: 4px;
  }
}

.edu-period-badge {
  font-size: 10px; font-weight: 500; color: var(--text-muted);
  background: var(--bg-surface); border: 1px solid var(--border-default);
  border-radius: var(--radius-md); padding: 2px 8px; white-space: nowrap;
}
@media (min-width: 480px) { .edu-period-badge { font-size: 11px; padding: 3px 10px; } }
@media (min-width: 640px) { .edu-period-badge { font-size: 12px; } }

.edu-gpa-badge {
  font-size: 10px; font-weight: 600; color: var(--accent-primary-h);
  background: var(--accent-primary-10); border: 1px solid var(--accent-primary-20);
  border-radius: var(--radius-md); padding: 2px 7px; white-space: nowrap;
}
@media (min-width: 480px) { .edu-gpa-badge { font-size: 11px; padding: 2px 8px; } }

/* ── Chevron ── */
.edu-chevron {
  width: 26px; height: 26px; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  color: var(--text-faint);
  transition: transform 300ms cubic-bezier(0.4,0,0.2,1);
  margin-top: 4px;
}
@media (min-width: 480px) { .edu-chevron { width: 28px; height: 28px; } }

/* ── Expanded card body ── */
.edu-card-body {
  padding: 0 14px 16px 14px;
}
@media (min-width: 480px) {
  .edu-card-body {
    padding: 0 16px 20px 66px; /* left-indent to align with title on larger screens */
  }
}
@media (min-width: 640px) {
  .edu-card-body { padding: 0 24px 24px 84px; }
}

.edu-body-divider {
  height: 1px;
  background: var(--border-subtle);
  margin-bottom: 14px;
}
@media (min-width: 480px) { .edu-body-divider { margin-bottom: 16px; } }

.edu-body-desc {
  font-size: 13px; color: var(--text-muted); line-height: 1.75; margin-bottom: 16px;
}
@media (min-width: 640px) { .edu-body-desc { font-size: 14px; margin-bottom: 20px; } }

.edu-section-label {
  font-size: 10px; font-weight: 600; color: var(--text-faint);
  letter-spacing: 0.06em; text-transform: uppercase; margin-bottom: 8px;
}
@media (min-width: 480px) { .edu-section-label { font-size: 11px; margin-bottom: 10px; } }

.edu-check-icon {
  width: 16px; height: 16px; border-radius: 50%; flex-shrink: 0;
  margin-top: 2px;
  background: rgba(34,197,94,0.12);
  border: 1px solid rgba(34,197,94,0.25);
  display: flex; align-items: center; justify-content: center;
}
@media (min-width: 480px) {
  .edu-check-icon { width: 18px; height: 18px; margin-top: 1px; }
}

.edu-achievement-text {
  font-size: 12px; color: var(--text-secondary); line-height: 1.6;
}
@media (min-width: 640px) { .edu-achievement-text { font-size: 13px; } }

.edu-course-badge {
  font-size: 10px !important;
}
@media (min-width: 480px) { .edu-course-badge { font-size: 11px !important; } }

/* ── Certifications panel ── */
.certs-panel {
  background: var(--bg-card);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-xl);
  overflow: hidden;
}

.certs-panel-header {
  padding: 14px 16px;
  border-bottom: 1px solid var(--border-subtle);
  background: var(--bg-surface);
  display: flex; align-items: center; gap: 10px;
}
@media (min-width: 480px) {
  .certs-panel-header { padding: 16px 20px; gap: 12px; }
}

.certs-panel-icon {
  width: 30px; height: 30px;
  border-radius: var(--radius-md);
  background: var(--accent-cyan-10);
  border: 1px solid var(--accent-cyan-15);
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
@media (min-width: 480px) { .certs-panel-icon { width: 32px; height: 32px; } }

.certs-panel-title {
  font-size: 13px; font-weight: 600; color: var(--text-primary);
}
@media (min-width: 480px) { .certs-panel-title { font-size: 14px; } }

.certs-panel-count {
  font-size: 10px; color: var(--text-faint);
}
@media (min-width: 480px) { .certs-panel-count { font-size: 11px; } }

.certs-list {
  padding: 12px;
  display: flex; flex-direction: column; gap: 8px;
}
@media (min-width: 480px) { .certs-list { padding: 14px; gap: 10px; } }

/* ── Cert card ── */
.cert-card {
  background: var(--bg-page);
  border-radius: var(--radius-lg);
  padding: 10px 12px;
  display: flex; align-items: center; gap: 10px;
  transition: border-color 200ms, box-shadow 200ms;
  -webkit-tap-highlight-color: transparent;
}
@media (min-width: 480px) {
  .cert-card { padding: 12px 14px; gap: 12px; }
}

.cert-icon {
  width: 32px; height: 32px; border-radius: var(--radius-md); flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  transition: all 200ms;
}
@media (min-width: 480px) { .cert-icon { width: 36px; height: 36px; } }

.cert-name {
  font-size: 12px; font-weight: 600; color: var(--text-primary); line-height: 1.3; margin-bottom: 2px;
}
@media (min-width: 480px) { .cert-name { font-size: 13px; } }

.cert-meta {
  font-size: 10px; color: var(--text-muted);
}
@media (min-width: 480px) { .cert-meta { font-size: 11px; } }

.cert-external {
  flex-shrink: 0; transition: color 200ms;
}

/* ── Always-learning card ── */
.learning-card {
  background: var(--bg-page);
  border: 1px solid var(--accent-primary-20);
  border-radius: var(--radius-xl);
  padding: 16px;
}
@media (min-width: 480px) { .learning-card { padding: 20px; } }

.learning-title {
  font-size: 13px; font-weight: 600; color: var(--text-primary); margin-bottom: 5px;
}
@media (min-width: 480px) { .learning-title { font-size: 13px; } }

.learning-body {
  font-size: 11px; color: var(--text-muted); line-height: 1.65;
}
@media (min-width: 480px) { .learning-body { font-size: 12px; } }
`;
