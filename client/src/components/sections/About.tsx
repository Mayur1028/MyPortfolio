// src/components/sections/About.tsx
// Stats strip REMOVED (shown in Hero already).
// Fields used: aboutBio, servicesText, aboutHighlights,
//              name, avatarUrl, location, isAvailable, title
//              githubUrl, linkedinUrl, twitterUrl, email

import { useRef, useEffect, useState } from "react";
import { useProfile } from "../../hooks/useProfile";

type Highlight = { icon: string; title: string; desc: string };

function useInView(threshold = 0.15) {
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

function HighlightCard({
  h,
  visible,
  delay,
}: {
  h: Highlight;
  visible: boolean;
  delay: number;
}) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: "var(--bg-card)",
        border: `1px solid ${hovered ? "var(--accent-primary)" : "var(--border-default)"}`,
        borderRadius: "var(--radius-xl)",
        padding: "24px 20px",
        display: "flex",
        flexDirection: "column",
        gap: 12,
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(20px)",
        transition: `opacity 0.55s ease ${delay}ms, transform 0.55s ease ${delay}ms, border-color 200ms, box-shadow 200ms`,
        boxShadow: hovered
          ? "0 0 0 1px var(--accent-primary-10), var(--shadow-md)"
          : "var(--shadow-sm)",
        cursor: "default",
      }}
    >
      <div
        style={{
          width: 48,
          height: 48,
          borderRadius: "var(--radius-lg)",
          background: hovered
            ? "linear-gradient(135deg, var(--accent-primary-20), var(--accent-cyan-15))"
            : "var(--bg-surface)",
          border: `1px solid ${hovered ? "var(--accent-primary)" : "var(--border-default)"}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 22,
          transition: "background 200ms, border-color 200ms",
          flexShrink: 0,
        }}
      >
        {h.icon}
      </div>
      <h3
        style={{
          fontSize: 15,
          fontWeight: 600,
          color: "var(--text-primary)",
          letterSpacing: "-0.01em",
        }}
      >
        {h.title}
      </h3>
      <p style={{ fontSize: 13, color: "var(--text-muted)", lineHeight: 1.65 }}>
        {h.desc}
      </p>
    </div>
  );
}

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
        animation: "about-shimmer 1.4s ease-in-out infinite",
      }}
    />
  );
}

export default function About() {
  const { data: profile, isLoading } = useProfile();
  const { ref: sectionRef, inView } = useInView(0.1);

  const highlights: Highlight[] = (() => {
    try {
      const parsed = JSON.parse((profile as any)?.aboutHighlights ?? "[]");
      return Array.isArray(parsed) ? parsed : [];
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

  return (
    <>
      <style>{ABOUT_CSS}</style>
      <section id="about" ref={sectionRef} className="about-section">
        <div className="about-inner">
          {/* Section label + heading */}
          <div
            className="about-header"
            style={{
              opacity: inView ? 1 : 0,
              transform: inView ? "translateY(0)" : "translateY(20px)",
              transition: "opacity 0.6s ease 0ms, transform 0.6s ease 0ms",
            }}
          >
            <span className="section-label">About Me</span>
            <h2 className="section-heading about-heading">
              Passionate about building{" "}
              <span className="gradient-text">great things</span>
            </h2>
          </div>

          {/* Bio + Avatar row */}
          <div className="about-bio-row">
            {/* Left: bio */}
            <div
              className="about-bio-left"
              style={{
                opacity: inView ? 1 : 0,
                transform: inView ? "translateX(0)" : "translateX(-24px)",
                transition:
                  "opacity 0.65s ease 100ms, transform 0.65s ease 100ms",
              }}
            >
              {isLoading ? (
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 10 }}
                >
                  <Skeleton w="100%" h={18} />
                  <Skeleton w="92%" h={18} />
                  <Skeleton w="80%" h={18} />
                  <Skeleton w="100%" h={18} />
                  <Skeleton w="70%" h={18} />
                </div>
              ) : bioParagraphs.length > 0 ? (
                bioParagraphs.map((para: string, i: number) => (
                  <p key={i} className="about-para">
                    {para}
                  </p>
                ))
              ) : (
                <p className="about-para">
                  Full-Stack Developer &amp; Freelancer with{" "}
                  {profile?.yearsExperience ?? 5}+ years building scalable web
                  apps, SaaS products, and everything in between. I love turning
                  complex ideas into clean, maintainable code that actually
                  ships.
                </p>
              )}

              {/* Services pill */}
              <div className="about-services-pill">
                <span className="about-services-dot" />
                {servicesText}
              </div>

              {/* Socials */}
              {!isLoading && (
                <div className="about-socials">
                  {profile?.githubUrl && (
                    <a
                      href={profile.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="about-social-btn"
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
                      className="about-social-btn"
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
                      className="about-social-btn"
                      aria-label="Twitter"
                    >
                      <TwitterIcon />
                    </a>
                  )}
                  {profile?.email && (
                    <a
                      href={`mailto:${profile.email}`}
                      className="about-social-btn"
                      aria-label="Email"
                    >
                      <MailIcon />
                    </a>
                  )}
                  {profile?.location && (
                    <span className="about-location">
                      <PinIcon /> {profile.location}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Right: avatar card */}
            <div
              className="about-avatar-col"
              style={{
                opacity: inView ? 1 : 0,
                transform: inView
                  ? "translateX(0) scale(1)"
                  : "translateX(24px) scale(0.95)",
                transition:
                  "opacity 0.65s ease 180ms, transform 0.65s cubic-bezier(0.34,1.56,0.64,1) 180ms",
              }}
            >
              <div className="about-avatar-card">
                <div className="about-avatar-ring" />
                <div className="about-avatar">
                  {profile?.avatarUrl ? (
                    <img
                      src={profile.avatarUrl}
                      alt={profile.name}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  ) : (
                    <span className="about-avatar-initials">
                      {(profile?.name ?? "JD")
                        .split(" ")
                        .slice(0, 2)
                        .map((w: string) => w[0])
                        .join("")
                        .toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="about-avatar-info">
                  <span className="about-avatar-name">
                    {isLoading ? (
                      <Skeleton w={120} h={16} />
                    ) : (
                      (profile?.name ?? "Your Name")
                    )}
                  </span>
                  <span className="about-avatar-title">
                    {isLoading ? (
                      <Skeleton w={180} h={13} />
                    ) : (
                      (profile?.title ?? "Full-Stack Developer")
                    )}
                  </span>
                </div>
                {!isLoading && (
                  <div
                    className={`about-avail-badge ${profile?.isAvailable !== false ? "about-avail-badge--on" : "about-avail-badge--off"}`}
                  >
                    <span className="about-avail-dot" />
                    {profile?.isAvailable !== false
                      ? "Available for work"
                      : "Currently busy"}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Highlight cards */}
          {(isLoading || highlights.length > 0) && (
            <div className="about-highlights">
              {isLoading
                ? [0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      style={{
                        borderRadius: "var(--radius-xl)",
                        overflow: "hidden",
                      }}
                    >
                      <Skeleton w="100%" h={160} radius={14} />
                    </div>
                  ))
                : highlights.map((h, i) => (
                    <HighlightCard
                      key={i}
                      h={h}
                      visible={inView}
                      delay={300 + i * 80}
                    />
                  ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

const ABOUT_CSS = `
@keyframes about-shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

.about-section {
  padding: 96px 24px;
  background: var(--bg-page);
  position: relative; overflow: hidden;
}
.about-section::before {
  content: '';
  position: absolute; top: -80px; right: -80px;
  width: 440px; height: 440px; border-radius: 50%;
  background: radial-gradient(circle, rgba(99,102,241,0.07) 0%, transparent 65%);
  pointer-events: none;
}

.about-inner {
  max-width: 1200px; margin: 0 auto;
  display: flex; flex-direction: column; gap: 56px;
}

/* Header */
.about-header { display: flex; flex-direction: column; align-items: center; gap: 16px; text-align: center; }
.about-heading { max-width: 600px; }

/* Bio row */
.about-bio-row {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 56px; align-items: center;
}
@media (max-width: 900px) {
  .about-bio-row { grid-template-columns: 1fr; gap: 40px; }
  .about-avatar-col { display: flex; justify-content: center; order: -1; }
}

.about-bio-left { display: flex; flex-direction: column; gap: 20px; }
.about-para { font-size: 15px; color: var(--text-secondary); line-height: 1.80; }
@media (max-width: 640px) { .about-para { font-size: 14px; } }

.about-services-pill {
  display: inline-flex; align-items: center; gap: 8px;
  font-size: 13px; font-weight: 500; color: var(--accent-primary-h);
  background: var(--accent-primary-10); border: 1px solid var(--accent-primary-20);
  border-radius: 99px; padding: 7px 16px; width: fit-content; letter-spacing: 0.01em;
}
.about-services-dot {
  width: 7px; height: 7px; border-radius: 50%;
  background: var(--accent-primary); box-shadow: 0 0 8px rgba(99,102,241,0.5);
  animation: pulse-dot 2s ease-in-out infinite; flex-shrink: 0;
}

.about-socials { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.about-social-btn {
  width: 36px; height: 36px; border-radius: var(--radius-md);
  border: 1px solid var(--border-default); background: var(--bg-surface);
  color: var(--text-muted); display: flex; align-items: center; justify-content: center;
  text-decoration: none; transition: all 180ms;
}
.about-social-btn:hover { border-color: var(--accent-primary); background: var(--accent-primary-10); color: var(--accent-primary-h); transform: translateY(-2px); }
.about-location { display: flex; align-items: center; gap: 5px; font-size: 13px; color: var(--text-muted); margin-left: 4px; }

/* Avatar card */
.about-avatar-col {}
.about-avatar-card {
  position: relative; width: 280px;
  padding-bottom: 24px;
  display: flex; flex-direction: column; align-items: center;
}
@media (max-width: 480px) {
  .about-avatar-card { width: 240px; }
}

.about-avatar-ring {
  position: absolute; top: -12px; left: 50%; transform: translateX(-50%);
  width: 200px; height: 200px; border-radius: 50%;
  border: 1px solid var(--accent-primary-20);
  background: radial-gradient(circle, var(--accent-primary-10) 0%, transparent 65%);
  animation: about-ring-pulse 4s ease-in-out infinite;
}
@media (max-width: 480px) {
  .about-avatar-ring { width: 170px; height: 170px; }
}
@keyframes about-ring-pulse {
  0%, 100% { transform: translateX(-50%) scale(1); opacity: 0.6; }
  50% { transform: translateX(-50%) scale(1.05); opacity: 1; }
}

.about-avatar {
  position: relative;
  width: 160px; height: 160px; border-radius: 50%;
  border: 3px solid var(--border-default);
  background: linear-gradient(135deg, var(--accent-primary-20), var(--accent-cyan-15));
  display: flex; align-items: center; justify-content: center;
  overflow: hidden;
  box-shadow: var(--shadow-lg), 0 0 0 6px var(--bg-page); z-index: 1;
}
@media (max-width: 480px) {
  .about-avatar { width: 136px; height: 136px; }
}
.about-avatar-initials {
  font-size: 44px; font-weight: 800; letter-spacing: -0.04em;
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-cyan));
  -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
}

.about-avatar-info {
  position: relative; z-index: 1;
  margin-top: 20px;
  background: var(--bg-card); border: 1px solid var(--border-default);
  border-radius: var(--radius-xl); padding: 14px 20px;
  width: 100%; display: flex; flex-direction: column; align-items: center; gap: 4px;
  box-shadow: var(--shadow-md);
}
.about-avatar-name { font-size: 15px; font-weight: 700; color: var(--text-primary); letter-spacing: -0.01em; }
.about-avatar-title { font-size: 12px; color: var(--text-muted); text-align: center; line-height: 1.4; }

.about-avail-badge {
  position: absolute; top: -10px; right: -10px;
  display: flex; align-items: center; gap: 6px;
  font-size: 11px; font-weight: 500; padding: 4px 10px; border-radius: 99px;
  box-shadow: var(--shadow-sm); z-index: 2; white-space: nowrap;
}
@media (max-width: 480px) {
  .about-avail-badge { right: -4px; font-size: 10px; padding: 3px 8px; }
}
.about-avail-badge--on { background: rgba(34,197,94,0.12); border: 1px solid rgba(34,197,94,0.25); color: #22c55e; }
.about-avail-badge--off { background: rgba(245,158,11,0.12); border: 1px solid rgba(245,158,11,0.25); color: #f59e0b; }
.about-avail-dot {
  width: 7px; height: 7px; border-radius: 50%; background: currentColor;
  box-shadow: 0 0 6px currentColor; animation: pulse-dot 2s ease-in-out infinite; flex-shrink: 0;
}

/* Highlights grid */
.about-highlights {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 18px;
}
@media (max-width: 640px) {
  .about-highlights { grid-template-columns: 1fr 1fr; gap: 14px; }
}
@media (max-width: 400px) {
  .about-highlights { grid-template-columns: 1fr; }
}
`;

function GithubIcon() {
  return (
    <svg
      width="16"
      height="16"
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
      width="16"
      height="16"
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
function MailIcon() {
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
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <polyline points="22,6 12,13 2,6" />
    </svg>
  );
}
function PinIcon() {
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
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}
