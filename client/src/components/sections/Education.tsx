// src/components/sections/Education.tsx
// Public portfolio section — accordion education cards + certification sidebar
import { useRef, useEffect, useState } from "react";
import { useEducation, useCertifications } from "../../hooks/useEducation";
import type { Education, Certification } from "../../types";

// ─────────────────────────────────────────────────────────────────────────────
// DEMO DATA — shown when backend returns no rows (same pattern as Experience)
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
  const [open, setOpen] = useState(index === 0); // first card open by default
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
          padding: "22px 24px",
          background: "none",
          border: "none",
          cursor: "pointer",
          fontFamily: "var(--font-sans)",
          display: "flex",
          alignItems: "flex-start",
          gap: 16,
        }}
      >
        {/* Icon circle */}
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: "var(--radius-lg)",
            flexShrink: 0,
            background: open
              ? "linear-gradient(135deg, var(--accent-primary-20), var(--accent-cyan-15))"
              : "var(--bg-surface)",
            border: `1px solid ${open ? "var(--accent-primary)" : "var(--border-default)"}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "background 250ms, border-color 250ms",
            marginTop: 2,
          }}
        >
          <GraduationIcon
            color={open ? "var(--accent-primary-h)" : "var(--text-muted)"}
          />
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: 12,
              flexWrap: "wrap",
            }}
          >
            <div>
              <h3
                style={{
                  fontSize: 16,
                  fontWeight: 700,
                  color: open ? "var(--text-primary)" : "var(--text-secondary)",
                  letterSpacing: "-0.01em",
                  transition: "color 200ms",
                }}
              >
                {edu.degree}
              </h3>
              <p
                style={{
                  fontSize: 13,
                  fontWeight: 500,
                  color: "var(--accent-cyan)",
                  marginTop: 3,
                }}
              >
                {edu.school}
                {edu.location ? ` · ${edu.location}` : ""}
              </p>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
                gap: 4,
                flexShrink: 0,
              }}
            >
              <span
                style={{
                  fontSize: 12,
                  color: "var(--text-muted)",
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border-default)",
                  borderRadius: "var(--radius-md)",
                  padding: "3px 10px",
                  whiteSpace: "nowrap",
                }}
              >
                {edu.period}
              </span>
              {edu.gpa && (
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    color: "var(--accent-primary-h)",
                    background: "var(--accent-primary-10)",
                    border: "1px solid var(--accent-primary-20)",
                    borderRadius: "var(--radius-md)",
                    padding: "2px 8px",
                  }}
                >
                  GPA {edu.gpa}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Chevron */}
        <div
          style={{
            width: 28,
            height: 28,
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--text-faint)",
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 300ms cubic-bezier(0.4,0,0.2,1)",
            marginTop: 8,
          }}
        >
          <svg
            width="16"
            height="16"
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
        <div style={{ padding: "0 24px 24px 84px" }}>
          {/* Divider */}
          <div
            style={{
              height: 1,
              background: "var(--border-subtle)",
              marginBottom: 18,
            }}
          />

          {/* Description */}
          {edu.description && (
            <p
              style={{
                fontSize: 14,
                color: "var(--text-muted)",
                lineHeight: 1.75,
                marginBottom: 20,
              }}
            >
              {edu.description}
            </p>
          )}

          {/* Achievements */}
          {edu.achievements.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <p
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: "var(--text-faint)",
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  marginBottom: 10,
                }}
              >
                Achievements
              </p>
              <ul
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                  listStyle: "none",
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
                    <span
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: "50%",
                        flexShrink: 0,
                        marginTop: 1,
                        background: "rgba(34,197,94,0.12)",
                        border: "1px solid rgba(34,197,94,0.25)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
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
                    <span
                      style={{
                        fontSize: 13,
                        color: "var(--text-secondary)",
                        lineHeight: 1.6,
                      }}
                    >
                      {a}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Courses */}
          {edu.courses.length > 0 && (
            <div>
              <p
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: "var(--text-faint)",
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  marginBottom: 10,
                }}
              >
                Key Courses
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                {edu.courses.map((c, i) => (
                  <span
                    key={i}
                    className="badge badge-primary"
                    style={{ fontSize: 11 }}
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
      style={{
        background: "var(--bg-page)",
        border: `1px solid ${hovered ? "var(--accent-cyan)" : "var(--border-default)"}`,
        borderRadius: "var(--radius-lg)",
        padding: "14px 16px",
        display: "flex",
        alignItems: "center",
        gap: 12,
        opacity: inView ? 1 : 0,
        transform: inView ? "translateX(0)" : "translateX(20px)",
        transition: `opacity 0.5s ease ${300 + index * 80}ms, transform 0.5s ease ${300 + index * 80}ms, border-color 200ms, box-shadow 200ms`,
        boxShadow: hovered ? "var(--shadow-md)" : "var(--shadow-sm)",
        cursor: cert.url ? "pointer" : "default",
        textDecoration: "none",
      }}
      onClick={() =>
        cert.url && window.open(cert.url, "_blank", "noopener noreferrer")
      }
    >
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: "var(--radius-md)",
          flexShrink: 0,
          background: hovered ? "var(--accent-cyan-15)" : "var(--bg-surface)",
          border: `1px solid ${hovered ? "var(--accent-cyan)" : "var(--border-default)"}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "all 200ms",
        }}
      >
        <AwardIcon
          color={hovered ? "var(--accent-cyan)" : "var(--text-muted)"}
        />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: "var(--text-primary)",
            lineHeight: 1.3,
            marginBottom: 2,
          }}
        >
          {cert.name}
        </p>
        <p style={{ fontSize: 11, color: "var(--text-muted)" }}>
          {cert.issuer} · {cert.year}
        </p>
      </div>
      {cert.url && (
        <div
          style={{
            color: "var(--text-faint)",
            flexShrink: 0,
            transition: "color 200ms",
            ...(hovered && { color: "var(--accent-cyan)" }),
          }}
        >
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

  // Fall back to demo data when backend returns nothing (mirrors Experience pattern)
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
            <h2 className="section-heading" style={{ marginTop: 16 }}>
              Academic <span className="gradient-text">background</span>
            </h2>
            <p
              style={{
                fontSize: 15,
                color: "var(--text-muted)",
                maxWidth: 520,
                marginTop: 12,
                lineHeight: 1.7,
              }}
            >
              My formal education and self-directed learning journey that shaped
              my technical foundation.
            </p>
          </div>

          {/* Demo notice */}
          {isDemo && (
            <div
              style={{
                textAlign: "center",
                fontSize: 12,
                color: "var(--text-faint)",
                marginTop: -32,
              }}
            >
              Showing demo data — connect your backend to load live entries
            </div>
          )}

          {/* Two-column layout: edu cards (left) + certs sidebar (right) */}
          <div className="edu-layout">
            {/* Education cards */}
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {isLoading
                ? [1, 2, 3].map((i) => (
                    <div
                      key={i}
                      style={{
                        borderRadius: "var(--radius-xl)",
                        overflow: "hidden",
                      }}
                    >
                      <Skeleton w="100%" h={96} radius={20} />
                    </div>
                  ))
                : education.map((edu, i) => (
                    <EduCard key={edu.id} edu={edu} index={i} inView={inView} />
                  ))}
            </div>

            {/* Certifications sidebar */}
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div
                style={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--border-default)",
                  borderRadius: "var(--radius-xl)",
                  overflow: "hidden",
                  opacity: inView ? 1 : 0,
                  transform: inView ? "translateX(0)" : "translateX(24px)",
                  transition:
                    "opacity 0.6s ease 200ms, transform 0.6s ease 200ms",
                }}
              >
                {/* Sidebar header */}
                <div
                  style={{
                    padding: "16px 20px",
                    borderBottom: "1px solid var(--border-subtle)",
                    background: "var(--bg-surface)",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: "var(--radius-md)",
                      background: "var(--accent-cyan-10)",
                      border: "1px solid var(--accent-cyan-15)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <AwardIcon color="var(--accent-cyan)" />
                  </div>
                  <div>
                    <p
                      style={{
                        fontSize: 14,
                        fontWeight: 600,
                        color: "var(--text-primary)",
                      }}
                    >
                      Certifications
                    </p>
                    <p style={{ fontSize: 11, color: "var(--text-faint)" }}>
                      {certLoading
                        ? "Loading…"
                        : `${certifications.length} credential${certifications.length !== 1 ? "s" : ""}`}
                    </p>
                  </div>
                </div>

                {/* Cert list */}
                <div
                  style={{
                    padding: "14px 14px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                  }}
                >
                  {certLoading
                    ? [1, 2, 3].map((i) => (
                        <Skeleton key={i} w="100%" h={64} radius={12} />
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

              {/* "Continuous Learning" decorative card */}
              <div
                style={{
                  background: "var(--bg-page)",
                  border: "1px solid var(--accent-primary-20)",
                  borderRadius: "var(--radius-xl)",
                  padding: "20px",
                  opacity: inView ? 1 : 0,
                  transform: inView ? "translateX(0)" : "translateX(24px)",
                  transition:
                    "opacity 0.6s ease 400ms, transform 0.6s ease 400ms",
                }}
              >
                <div style={{ fontSize: 28, marginBottom: 10 }}>📚</div>
                <p
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: "var(--text-primary)",
                    marginBottom: 6,
                  }}
                >
                  Always Learning
                </p>
                <p
                  style={{
                    fontSize: 12,
                    color: "var(--text-muted)",
                    lineHeight: 1.65,
                  }}
                >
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
      width="18"
      height="18"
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
      width="16"
      height="16"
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

// ── CSS ───────────────────────────────────────────────────────────────────────
const EDU_CSS = `
@keyframes edu-shimmer {
  0%   { background-position: 200% 0 }
  100% { background-position: -200% 0 }
}

.edu-section {
  padding: 96px 24px;
  background: var(--bg-card);
  position: relative;
  overflow: hidden;
}
.edu-section::before {
  content: '';
  position: absolute;
  bottom: -100px; left: -100px;
  width: 500px; height: 500px; border-radius: 50%;
  background: radial-gradient(circle, rgba(6,182,212,0.06) 0%, transparent 65%);
  pointer-events: none;
}

.edu-inner {
  max-width: 1100px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 56px;
}

.edu-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.edu-layout {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 32px;
  align-items: start;
}

@media (max-width: 900px) {
  .edu-layout {
    grid-template-columns: 1fr;
  }
}
`;
