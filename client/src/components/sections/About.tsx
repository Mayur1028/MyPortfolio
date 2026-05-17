// src/components/sections/About.tsx
// Redesigned — no avatar repeat, no social links repeat.
// Layout: full-width header → two-col (bio narrative | identity/stats card)
//         → highlight cards row at bottom.

import { useRef, useEffect, useState } from "react";
import { useProfile } from "../../hooks/useProfile";

type Highlight = { icon: string; title: string; desc: string };

function useInView(threshold = 0.1) {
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

// ── Skeleton ───────────────────────────────────────────────────
function Sk({ w, h, r = 6 }: { w: number | string; h: number; r?: number }) {
  return (
    <span
      style={{
        display: "block",
        width: w,
        height: h,
        borderRadius: r,
        background:
          "linear-gradient(90deg, var(--bg-elevated) 25%, var(--bg-surface) 50%, var(--bg-elevated) 75%)",
        backgroundSize: "200% 100%",
        animation: "ab-shimmer 1.4s ease-in-out infinite",
      }}
    />
  );
}

// ── Stat pill ──────────────────────────────────────────────────
function StatPill({
  value,
  suffix,
  label,
  visible,
  delay,
}: {
  value: number;
  suffix: string;
  label: string;
  visible: boolean;
  delay: number;
}) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!visible || value === 0) return;
    let start: number | null = null;
    const step = (ts: number) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / 1200, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setCount(Math.floor(eased * value));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [visible, value]);

  return (
    <div
      className="ab-stat"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(16px)",
        transition: `opacity 0.5s ease ${delay}ms, transform 0.5s ease ${delay}ms`,
      }}
    >
      <span className="ab-stat-val">
        {count}
        {suffix}
      </span>
      <span className="ab-stat-lbl">{label}</span>
    </div>
  );
}

// ── Highlight card ─────────────────────────────────────────────
function HCard({
  h,
  visible,
  delay,
}: {
  h: Highlight;
  visible: boolean;
  delay: number;
}) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      className="ab-hcard"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(24px)",
        transition: `opacity 0.55s ease ${delay}ms, transform 0.55s ease ${delay}ms`,
        borderColor: hov ? "var(--accent-primary)" : "var(--border-default)",
        boxShadow: hov
          ? "0 0 0 1px var(--accent-primary-10), var(--shadow-md)"
          : "none",
      }}
    >
      <div
        className="ab-hcard-icon"
        style={{
          background: hov
            ? "linear-gradient(135deg, var(--accent-primary-20), var(--accent-cyan-15))"
            : "var(--bg-elevated)",
          borderColor: hov ? "var(--accent-primary)" : "var(--border-default)",
        }}
      >
        {h.icon}
      </div>
      <div>
        <p className="ab-hcard-title">{h.title}</p>
        <p className="ab-hcard-desc">{h.desc}</p>
      </div>
    </div>
  );
}

// ── Main ───────────────────────────────────────────────────────
export default function About() {
  const { data: profile, isLoading } = useProfile();
  const { ref: secRef, inView } = useInView(0.08);
  const { ref: cardRef, inView: cardInView } = useInView(0.1);
  const { ref: statRef, inView: statInView } = useInView(0.2);

  const highlights: Highlight[] = (() => {
    try {
      const p = JSON.parse((profile as any)?.aboutHighlights ?? "[]");
      return Array.isArray(p) ? p : [];
    } catch {
      return [];
    }
  })();

  const bioParagraphs = ((profile as any)?.aboutBio ?? "")
    .split("\n")
    .map((s: string) => s.trim())
    .filter(Boolean);

  const servicesText =
    (profile as any)?.servicesText ||
    "Open to freelance, full-time & long-term collaborations";

  const stats = [
    { value: profile?.yearsExperience ?? 5, suffix: "+", label: "Years" },
    { value: profile?.projectsCompleted ?? 50, suffix: "+", label: "Projects" },
    { value: profile?.happyClients ?? 30, suffix: "+", label: "Clients" },
    { value: profile?.productsSold ?? 200, suffix: "+", label: "Products" },
  ];

  return (
    <>
      <style>{CSS}</style>
      <section id="about" className="ab-section" ref={secRef}>
        {/* ── decorative blobs ── */}
        <div className="ab-blob ab-blob-1" />
        <div className="ab-blob ab-blob-2" />

        <div className="ab-inner">
          {/* ── Header ── */}
          <div
            className="ab-header"
            style={{
              opacity: inView ? 1 : 0,
              transform: inView ? "none" : "translateY(20px)",
              transition: "opacity 0.6s ease, transform 0.6s ease",
            }}
          >
            <span className="section-label">About Me</span>
            <h2 className="section-heading">
              Passionate about building{" "}
              <span className="gradient-text">
                <br></br>great things
              </span>
            </h2>
          </div>

          {/* ── Two-column main body ── */}
          <div className="ab-body">
            {/* LEFT — narrative bio */}
            <div
              className="ab-bio-col"
              style={{
                opacity: inView ? 1 : 0,
                transform: inView ? "none" : "translateX(-28px)",
                transition:
                  "opacity 0.65s ease 120ms, transform 0.65s ease 120ms",
              }}
            >
              {/* Decorative quote mark */}
              <div className="ab-quote-mark">"</div>

              <div className="ab-bio-text">
                {isLoading ? (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                    }}
                  >
                    {[100, 92, 85, 100, 78, 90].map((w, i) => (
                      <Sk key={i} w={`${w}%`} h={17} />
                    ))}
                  </div>
                ) : bioParagraphs.length > 0 ? (
                  bioParagraphs.map((para: string, i: number) => (
                    <p
                      key={i}
                      className="ab-para"
                      style={{
                        opacity: inView ? 1 : 0,
                        transform: inView ? "none" : "translateY(10px)",
                        transition: `opacity 0.5s ease ${180 + i * 80}ms, transform 0.5s ease ${180 + i * 80}ms`,
                      }}
                    >
                      {para}
                    </p>
                  ))
                ) : (
                  <p className="ab-para">
                    Full-Stack Developer &amp; Freelancer building scalable web
                    apps and SaaS products that actually ship. I love turning
                    complex problems into clean, maintainable solutions.
                  </p>
                )}
              </div>

              {/* Services pill */}
              <div className="ab-services">
                <span className="ab-services-dot" />
                <span>{servicesText}</span>
              </div>

              {/* Resume CTA — only shown if resumeUrl exists */}
              {profile?.resumeUrl && (
                <a
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ab-resume-btn"
                >
                  <DownloadIcon />
                  Download Resume
                </a>
              )}
            </div>

            {/* RIGHT — identity card */}
            <div
              className="ab-card-col"
              ref={cardRef}
              style={{
                opacity: inView ? 1 : 0,
                transform: inView ? "none" : "translateX(28px) scale(0.97)",
                transition:
                  "opacity 0.65s ease 200ms, transform 0.65s cubic-bezier(0.34,1.56,0.64,1) 200ms",
              }}
            >
              <div className="ab-id-card">
                {/* Card header stripe */}
                <div className="ab-card-stripe" />

                {/* Name + title block */}
                <div className="ab-card-identity">
                  <div className="ab-card-monogram">
                    {isLoading ? (
                      <Sk w={40} h={40} r={10} />
                    ) : (
                      (profile?.name ?? "JD")
                        .split(" ")
                        .slice(0, 2)
                        .map((w: string) => w[0])
                        .join("")
                        .toUpperCase()
                    )}
                  </div>
                  <div>
                    <p className="ab-card-name">
                      {isLoading ? (
                        <Sk w={140} h={18} />
                      ) : (
                        (profile?.name ?? "Your Name")
                      )}
                    </p>
                    <p className="ab-card-title">
                      {isLoading ? (
                        <Sk w={200} h={13} />
                      ) : (
                        (profile?.title ?? "Full-Stack Developer")
                      )}
                    </p>
                  </div>
                </div>

                <div className="ab-card-divider" />

                {/* Info rows */}
                <div className="ab-card-rows">
                  {profile?.location && (
                    <div className="ab-card-row">
                      <span className="ab-card-row-icon">
                        <PinIcon />
                      </span>
                      <span className="ab-card-row-val">
                        {profile.location}
                      </span>
                    </div>
                  )}
                  {profile?.email && (
                    <div className="ab-card-row">
                      <span className="ab-card-row-icon">
                        <MailIcon />
                      </span>
                      <a
                        href={`mailto:${profile.email}`}
                        className="ab-card-row-link"
                      >
                        {profile.email}
                      </a>
                    </div>
                  )}
                  <div className="ab-card-row">
                    <span className="ab-card-row-icon">
                      <CircleIcon active={profile?.isAvailable !== false} />
                    </span>
                    <span
                      className="ab-card-row-val"
                      style={{
                        color:
                          profile?.isAvailable !== false
                            ? "#22c55e"
                            : "#f59e0b",
                        fontWeight: 500,
                      }}
                    >
                      {profile?.isAvailable !== false
                        ? "Available for work"
                        : "Currently busy"}
                    </span>
                  </div>
                  {profile?.availability && profile.isAvailable && (
                    <div className="ab-card-row">
                      <span className="ab-card-row-icon">
                        <ClockIcon />
                      </span>
                      <span className="ab-card-row-val">
                        {profile.availability}
                      </span>
                    </div>
                  )}
                </div>

                <div className="ab-card-divider" />

                {/* Social links */}
                {!isLoading && (
                  <div className="ab-card-socials">
                    {profile?.githubUrl && (
                      <a
                        href={profile.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ab-card-social"
                        aria-label="GitHub"
                      >
                        <GithubIcon />
                      </a>
                    )}
                    {profile?.linkedinUrl && (
                      <a
                        href={profile.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ab-card-social"
                        aria-label="LinkedIn"
                      >
                        <LinkedinIcon />
                      </a>
                    )}
                    {profile?.twitterUrl && (
                      <a
                        href={profile.twitterUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ab-card-social"
                        aria-label="Twitter / X"
                      >
                        <TwitterIcon />
                      </a>
                    )}
                    {profile?.websiteUrl && (
                      <a
                        href={profile.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ab-card-social"
                        aria-label="Website"
                      >
                        <GlobeIcon />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ── Stats strip ── */}
          <div className="ab-stats-strip" ref={statRef}>
            {stats.map(({ value, suffix, label }, i) => (
              <StatPill
                key={label}
                value={value}
                suffix={suffix}
                label={label}
                visible={statInView}
                delay={i * 90}
              />
            ))}
          </div>

          {/* ── Highlight cards ── */}
          {(isLoading || highlights.length > 0) && (
            <div className="ab-highlights">
              {isLoading
                ? [0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      style={{
                        borderRadius: "var(--radius-xl)",
                        overflow: "hidden",
                      }}
                    >
                      <Sk w="100%" h={110} r={14} />
                    </div>
                  ))
                : highlights.map((h, i) => (
                    <HCard
                      key={i}
                      h={h}
                      visible={inView}
                      delay={400 + i * 80}
                    />
                  ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

// ── CSS ────────────────────────────────────────────────────────
const CSS = `
@keyframes ab-shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

.ab-section {
  padding: 100px 24px;
  background: var(--bg-page);
  position: relative;
  overflow: hidden;
}

/* Decorative blobs */
.ab-blob {
  position: absolute; border-radius: 50%;
  pointer-events: none; filter: blur(80px);
}
.ab-blob-1 {
  width: 480px; height: 480px;
  top: -80px; right: -120px;
  background: radial-gradient(circle, rgba(99,102,241,0.06) 0%, transparent 70%);
}
.ab-blob-2 {
  width: 360px; height: 360px;
  bottom: -60px; left: -80px;
  background: radial-gradient(circle, rgba(6,182,212,0.05) 0%, transparent 70%);
}

.ab-inner {
  max-width: 1160px; margin: 0 auto;
  display: flex; flex-direction: column; gap: 60px;
  position: relative; z-index: 1;
}

/* Header */
.ab-header {
  display: flex; flex-direction: column;
  align-items: center; gap: 16px; text-align: center;
}

/* Two-col body */
.ab-body {
  display: grid;
  grid-template-columns: 1fr 340px;
  gap: 52px;
  align-items: start;
}
@media (max-width: 920px) {
  .ab-body { grid-template-columns: 1fr; gap: 36px; }
}

/* ── Bio column ── */
.ab-bio-col {
  display: flex; flex-direction: column; gap: 24px;
  position: relative;
}

.ab-quote-mark {
  font-size: 120px; font-weight: 900; line-height: 0.7;
  color: var(--accent-primary-10);
  font-family: Georgia, serif;
  position: absolute; top: -24px; left: -12px;
  pointer-events: none; user-select: none;
  z-index: 0;
}

.ab-bio-text {
  display: flex; flex-direction: column; gap: 16px;
  position: relative; z-index: 1;
  padding-left: 20px;
  border-left: 2px solid var(--accent-primary-20);
}

.ab-para {
  font-size: 15.5px; color: var(--text-secondary);
  line-height: 1.85; margin: 0;
}
@media (max-width: 640px) { .ab-para { font-size: 14px; } }

.ab-services {
  display: inline-flex; align-items: center; gap: 10px;
  font-size: 13px; font-weight: 500; color: var(--accent-primary-h);
  background: var(--accent-primary-10); border: 1px solid var(--accent-primary-20);
  border-radius: 99px; padding: 8px 18px; width: fit-content;
}
.ab-services-dot {
  width: 7px; height: 7px; border-radius: 50%;
  background: var(--accent-primary);
  box-shadow: 0 0 8px rgba(99,102,241,0.5);
  animation: pulse-dot 2s ease-in-out infinite;
  flex-shrink: 0;
}

.ab-resume-btn {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 10px 20px; border-radius: var(--radius-md);
  background: var(--bg-surface); border: 1px solid var(--border-default);
  color: var(--text-secondary); font-size: 13px; font-weight: 500;
  text-decoration: none; width: fit-content;
  transition: all 180ms;
}
.ab-resume-btn:hover {
  border-color: var(--accent-primary);
  background: var(--accent-primary-10);
  color: var(--accent-primary-h);
  transform: translateY(-2px);
}

/* ── Identity card ── */
.ab-card-col {}

.ab-id-card {
  background: var(--bg-card);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-2xl);
  overflow: hidden;
  box-shadow: var(--shadow-lg);
  position: relative;
}

.ab-card-stripe {
  height: 4px;
  background: linear-gradient(90deg, var(--accent-primary), var(--accent-cyan), var(--accent-primary));
  background-size: 200% 100%;
  animation: ab-stripe 3s linear infinite;
}
@keyframes ab-stripe {
  0%   { background-position: 0% 0; }
  100% { background-position: 200% 0; }
}

.ab-card-identity {
  display: flex; align-items: center; gap: 16px;
  padding: 24px 24px 20px;
}

.ab-card-monogram {
  width: 52px; height: 52px; border-radius: var(--radius-lg); flex-shrink: 0;
  background: linear-gradient(135deg, var(--accent-primary-20), var(--accent-cyan-15));
  border: 1px solid var(--accent-primary-20);
  display: flex; align-items: center; justify-content: center;
  font-size: 18px; font-weight: 800; letter-spacing: -0.04em;
  background-clip: text;
  color: var(--accent-primary-h);
}

.ab-card-name {
  font-size: 16px; font-weight: 700; color: var(--text-primary);
  letter-spacing: -0.02em; margin: 0 0 3px;
}
.ab-card-title {
  font-size: 12px; color: var(--text-muted); margin: 0; line-height: 1.4;
}

.ab-card-divider {
  height: 1px; background: var(--border-subtle); margin: 0 24px;
}

.ab-card-rows {
  display: flex; flex-direction: column; gap: 12px;
  padding: 18px 24px;
}
.ab-card-row {
  display: flex; align-items: center; gap: 10px;
}
.ab-card-row-icon {
  color: var(--text-faint); display: flex; flex-shrink: 0;
}
.ab-card-row-val {
  font-size: 13px; color: var(--text-secondary);
}
.ab-card-row-link {
  font-size: 13px; color: var(--accent-primary-h);
  text-decoration: none;
}
.ab-card-row-link:hover { text-decoration: underline; }

.ab-card-socials {
  display: flex; gap: 8px; padding: 16px 24px 20px; flex-wrap: wrap;
}
.ab-card-social {
  width: 34px; height: 34px; border-radius: var(--radius-md);
  border: 1px solid var(--border-default); background: var(--bg-surface);
  color: var(--text-muted); display: flex; align-items: center; justify-content: center;
  text-decoration: none; transition: all 160ms;
}
.ab-card-social:hover {
  border-color: var(--accent-primary);
  background: var(--accent-primary-10);
  color: var(--accent-primary-h);
  transform: translateY(-2px);
}

/* ── Stats strip ── */
.ab-stats-strip {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1px;
  background: var(--border-default);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-xl);
  overflow: hidden;
}
@media (max-width: 640px) {
  .ab-stats-strip { grid-template-columns: repeat(2, 1fr); }
}

.ab-stat {
  display: flex; flex-direction: column; align-items: center;
  gap: 4px; padding: 24px 20px;
  background: var(--bg-card);
  transition: background 200ms;
}
.ab-stat:hover { background: var(--bg-surface); }

.ab-stat-val {
  font-size: clamp(22px, 3.5vw, 32px);
  font-weight: 800; letter-spacing: -0.04em;
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-cyan));
  -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  background-clip: text; line-height: 1;
  font-variant-numeric: tabular-nums;
}
.ab-stat-lbl {
  font-size: 11px; color: var(--text-faint); font-weight: 500;
  text-transform: uppercase; letter-spacing: 0.08em;
}

/* ── Highlight cards ── */
.ab-highlights {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}
@media (max-width: 640px) {
  .ab-highlights { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 400px) {
  .ab-highlights { grid-template-columns: 1fr; }
}

.ab-hcard {
  background: var(--bg-card);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-xl);
  padding: 20px;
  display: flex; align-items: flex-start; gap: 14px;
  transition: border-color 200ms, box-shadow 200ms;
  cursor: default;
}

.ab-hcard-icon {
  width: 42px; height: 42px; flex-shrink: 0;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-default);
  display: flex; align-items: center; justify-content: center;
  font-size: 20px;
  transition: background 200ms, border-color 200ms;
}
.ab-hcard-title {
  font-size: 14px; font-weight: 600; color: var(--text-primary);
  margin: 0 0 4px; letter-spacing: -0.01em;
}
.ab-hcard-desc {
  font-size: 12px; color: var(--text-muted); margin: 0; line-height: 1.6;
}
`;

// ── Icons ──────────────────────────────────────────────────────
function PinIcon() {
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
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}
function MailIcon() {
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
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <polyline points="22,6 12,13 2,6" />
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
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}
function CircleIcon({ active }: { active: boolean }) {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke={active ? "#22c55e" : "#f59e0b"}
      strokeWidth="2"
      strokeLinecap="round"
    >
      <circle cx="12" cy="12" r="10" />
      <circle
        cx="12"
        cy="12"
        r="4"
        fill={active ? "#22c55e" : "#f59e0b"}
        stroke="none"
      />
    </svg>
  );
}
function GithubIcon() {
  return (
    <svg
      width="15"
      height="15"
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
function LinkedinIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}
function TwitterIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 4l16 16M4 20L20 4" />
    </svg>
  );
}
function GlobeIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}
function DownloadIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}
