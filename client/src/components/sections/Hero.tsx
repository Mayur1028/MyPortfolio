// src/components/sections/Hero.tsx
// Pulls live data from /api/profile via useProfile hook.
// Falls back to skeleton while loading.

import { useEffect, useRef, useState } from "react";
import { useProfile } from "../../hooks/useProfile";

function useCountUp(target: number, duration = 1400, start = false) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!start || target === 0) return;
    let startTime: number | null = null;
    const step = (ts: number) => {
      if (!startTime) startTime = ts;
      const progress = Math.min((ts - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, start]);
  return val;
}

function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);
    type P = {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      a: number;
      va: number;
    };
    const particles: P[] = Array.from({ length: 45 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.8 + 0.4,
      a: Math.random(),
      va: (Math.random() - 0.5) * 0.008,
    }));
    let raf: number;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x,
            dy = particles[i].y - particles[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist < 110) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(99,102,241,${0.12 * (1 - dist / 110)})`;
            ctx.lineWidth = 0.6;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.a += p.va;
        if (p.a < 0.05) p.va = Math.abs(p.va);
        if (p.a > 0.9) p.va = -Math.abs(p.va);
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(99,102,241,${p.a * 0.7})`;
        ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);
  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 0,
      }}
    />
  );
}

// ── Floating decorative icons ──────────────────────────────────────────────
const FLOAT_ICONS = [
  {
    id: "code",
    x: "8%",
    y: "18%",
    delay: "0s",
    dur: "6s",
    size: 38,
    opacity: 0.13,
    content: "</>",
  },
  {
    id: "rocket",
    x: "88%",
    y: "12%",
    delay: "1.2s",
    dur: "7s",
    size: 34,
    opacity: 0.12,
    content: "🚀",
  },
  {
    id: "gear",
    x: "5%",
    y: "72%",
    delay: "2.1s",
    dur: "8s",
    size: 32,
    opacity: 0.11,
    content: "⚙️",
  },
  {
    id: "lambda",
    x: "92%",
    y: "65%",
    delay: "0.8s",
    dur: "6.5s",
    size: 36,
    opacity: 0.13,
    content: "λ",
  },
  {
    id: "branch",
    x: "78%",
    y: "82%",
    delay: "1.7s",
    dur: "7.5s",
    size: 30,
    opacity: 0.1,
    content: "⎇",
  },
  {
    id: "stack",
    x: "18%",
    y: "88%",
    delay: "3s",
    dur: "6.2s",
    size: 28,
    opacity: 0.1,
    content: "{}",
  },
  {
    id: "terminal",
    x: "55%",
    y: "6%",
    delay: "0.4s",
    dur: "7.8s",
    size: 30,
    opacity: 0.09,
    content: "~$",
  },
  {
    id: "node",
    x: "38%",
    y: "92%",
    delay: "2.5s",
    dur: "6.8s",
    size: 26,
    opacity: 0.09,
    content: "⬡",
  },
];

function FloatingIcons() {
  return (
    <>
      {FLOAT_ICONS.map((icon) => (
        <div
          key={icon.id}
          className="hero-float-icon"
          style={{
            left: icon.x,
            top: icon.y,
            fontSize: icon.size,
            opacity: icon.opacity,
            animationDuration: icon.dur,
            animationDelay: icon.delay,
          }}
        >
          {icon.content}
        </div>
      ))}
    </>
  );
}

function TechPill({
  label,
  delay,
  visible,
}: {
  label: string;
  delay: number;
  visible: boolean;
}) {
  return (
    <span
      className="hero-pill"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible
          ? "translateY(0) scale(1)"
          : "translateY(8px) scale(0.92)",
        transition: `opacity 0.5s ease ${delay}ms, transform 0.5s ease ${delay}ms`,
      }}
    >
      {label}
    </span>
  );
}

// ── Fixed SocialLink: mailto uses _self, external links use _blank ──────────
function SocialLink({
  href,
  label,
  icon,
  visible,
  delay,
}: {
  href: string;
  label: string;
  icon: React.ReactNode;
  visible: boolean;
  delay: number;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="hero-social-btn"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(10px)",
        transition: `opacity 0.5s ease ${delay}ms, transform 0.5s ease ${delay}ms`,
      }}
    >
      {icon}
    </a>
  );
}

function StatCard({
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
  const count = useCountUp(value, 1200, visible);
  return (
    <div
      className="hero-stat"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(16px)",
        transition: `opacity 0.6s ease ${delay}ms, transform 0.6s ease ${delay}ms`,
      }}
    >
      <span className="hero-stat-value">
        {count}
        {suffix}
      </span>
      <span className="hero-stat-label">{label}</span>
    </div>
  );
}

export default function Hero() {
  const { data: profile, isLoading } = useProfile();
  const [visible, setVisible] = useState(false);
  const [statsVisible, setStatsVisible] = useState(false);
  const statsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 100);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setStatsVisible(true);
      },
      { threshold: 0.3 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const TECH_PILLS = [
    "React",
    "TypeScript",
    "Node.js",
    "PostgreSQL",
    "Docker",
    "Next.js",
    "Prisma",
    "AWS",
  ];

  const stats = [
    { value: profile?.yearsExperience ?? 5, suffix: "+", label: "Years Exp" },
    { value: profile?.projectsCompleted ?? 50, suffix: "+", label: "Projects" },
    { value: profile?.happyClients ?? 30, suffix: "+", label: "Clients" },
    {
      value: profile?.productsSold ?? 200,
      suffix: "+",
      label: "Products Sold",
    },
  ];

  // ── Fixed: ensure LinkedIn/GitHub/Twitter URLs have https:// prefix ──────
  const ensureHttps = (url: string | undefined, fallback: string) => {
    if (!url) return fallback;
    return url.startsWith("http") ? url : `https://${url}`;
  };

  const socials = [
    {
      label: "GitHub",
      href: ensureHttps(profile?.githubUrl ?? undefined, "https://github.com"),
      icon: <GithubIcon />,
    },
    {
      label: "LinkedIn",
      href: ensureHttps(
        profile?.linkedinUrl ?? undefined,
        "https://linkedin.com",
      ),
      icon: <LinkedinIcon />,
    },
    {
      label: "Twitter",
      href: ensureHttps(
        profile?.twitterUrl ?? undefined,
        "https://twitter.com",
      ),
      icon: <TwitterIcon />,
    },
    {
      label: "Email",
      href: `https://mail.google.com/mail/?view=cm&to=${profile?.email ?? "hello@example.com"}`,
      icon: <MailIcon />,
    },
  ];

  return (
    <>
      <style>{HERO_CSS}</style>
      <section id="hero" className="hero-section hero-glow bg-grid">
        <ParticleCanvas />
        <FloatingIcons />
        <div className="hero-spotlight" />

        <div className="hero-inner">
          {/* LEFT */}
          <div className="hero-left">
            <div
              className="hero-available"
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? "translateY(0)" : "translateY(-12px)",
                transition: "opacity 0.5s ease 0ms, transform 0.5s ease 0ms",
              }}
            >
              {profile?.isAvailable !== false ? (
                <>
                  <span className="hero-dot" />
                  <span>
                    {isLoading
                      ? "Available for work"
                      : (profile?.availability ??
                        "Available for freelance work")}
                  </span>
                </>
              ) : (
                <>
                  <span className="hero-dot hero-dot--busy" />
                  <span>Currently busy</span>
                </>
              )}
            </div>

            <h1
              className="hero-headline"
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? "translateY(0)" : "translateY(20px)",
                transition:
                  "opacity 0.65s ease 80ms, transform 0.65s ease 80ms",
              }}
            >
              {isLoading ? (
                <>
                  <span
                    className="hero-skeleton"
                    style={{
                      width: 280,
                      height: 52,
                      display: "block",
                      marginBottom: 8,
                    }}
                  />
                  <span
                    className="hero-skeleton"
                    style={{ width: 220, height: 52, display: "block" }}
                  />
                </>
              ) : (
                formatName(profile?.name ?? "John Doe")
              )}
            </h1>

            <div
              className="hero-role-row"
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? "translateY(0)" : "translateY(16px)",
                transition:
                  "opacity 0.65s ease 160ms, transform 0.65s ease 160ms",
              }}
            >
              <span className="hero-role-bar" />
              {isLoading ? (
                <span
                  className="hero-skeleton"
                  style={{ width: 240, height: 22 }}
                />
              ) : (
                <span className="hero-role-text">
                  {profile?.title ?? "Full-Stack Developer & Freelancer"}
                </span>
              )}
            </div>

            <p
              className="hero-bio"
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? "translateY(0)" : "translateY(14px)",
                transition:
                  "opacity 0.65s ease 220ms, transform 0.65s ease 220ms",
              }}
            >
              {isLoading ? (
                <>
                  <span
                    className="hero-skeleton"
                    style={{
                      width: "100%",
                      height: 18,
                      display: "block",
                      marginBottom: 6,
                    }}
                  />
                  <span
                    className="hero-skeleton"
                    style={{ width: "80%", height: 18, display: "block" }}
                  />
                </>
              ) : (
                (
                  (profile as any)?.heroBio ??
                  (profile as any)?.bio ??
                  "Full-Stack Developer & Freelancer with 5+ years building scalable web apps, SaaS products, and everything in between."
                ).slice(0, 180)
              )}
            </p>

            <div className="hero-pills">
              {TECH_PILLS.map((t, i) => (
                <TechPill
                  key={t}
                  label={t}
                  delay={280 + i * 40}
                  visible={visible}
                />
              ))}
            </div>

            <div
              className="hero-ctas"
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? "translateY(0)" : "translateY(12px)",
                transition:
                  "opacity 0.6s ease 560ms, transform 0.6s ease 560ms",
              }}
            >
              <a
                href="#projects"
                className="btn-hero-primary"
                onClick={(e) => {
                  e.preventDefault();
                  document
                    .getElementById("projects")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                <span>View Projects</span>
                <ArrowRightIcon />
              </a>
              <a
                href={profile?.resumeUrl ?? "/resume.pdf"}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-hero-outline"
              >
                <DownloadIcon />
                <span>Resume</span>
              </a>
              <a
                href="#contact"
                className="btn-hero-ghost"
                onClick={(e) => {
                  e.preventDefault();
                  document
                    .getElementById("contact")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                Hire Me
              </a>
            </div>

            <div className="hero-socials">
              {socials.map(({ href, label, icon }, i) => (
                <SocialLink
                  key={label}
                  href={href}
                  label={label}
                  icon={icon}
                  visible={visible}
                  delay={640 + i * 60}
                />
              ))}
              <span className="hero-social-divider" />
              <span className="hero-location">
                <PinIcon />
                {isLoading ? "..." : (profile?.location ?? "San Francisco, CA")}
              </span>
            </div>
          </div>

          {/* RIGHT */}
          <div className="hero-right">
            <div
              className="hero-avatar-wrap"
              style={{
                opacity: visible ? 1 : 0,
                transform: visible
                  ? "scale(1) translateY(0)"
                  : "scale(0.88) translateY(20px)",
                transition:
                  "opacity 0.7s ease 200ms, transform 0.7s cubic-bezier(0.34,1.56,0.64,1) 200ms",
              }}
            >
              <div className="hero-avatar-ring">
                <svg viewBox="0 0 200 200" className="hero-ring-svg">
                  <defs>
                    <linearGradient
                      id="ringGrad"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop offset="0%" stopColor="#6366f1" />
                      <stop offset="50%" stopColor="#06b6d4" />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="100"
                    cy="100"
                    r="96"
                    fill="none"
                    stroke="url(#ringGrad)"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeDasharray="200 400"
                  />
                </svg>
              </div>
              <div className="hero-avatar-glow" />
              <div className="hero-avatar">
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
                  <span className="hero-avatar-initials">
                    {getInitials(profile?.name ?? "John Doe")}
                  </span>
                )}
              </div>
              <div className="hero-badge hero-badge--exp">
                <span className="hero-badge-num">
                  {profile?.yearsExperience ?? 5}+
                </span>
                <span className="hero-badge-lbl">Years</span>
              </div>
              <div className="hero-badge hero-badge--proj">
                <span className="hero-badge-num">
                  {profile?.projectsCompleted ?? 50}+
                </span>
                <span className="hero-badge-lbl">Projects</span>
              </div>
            </div>

            {/* Stats row */}
            <div
              ref={statsRef}
              className="hero-stats"
              style={{
                opacity: visible ? 1 : 0,
                transition: "opacity 0.6s ease 400ms",
              }}
            >
              {stats.map(({ value, suffix, label }, i) => (
                <StatCard
                  key={label}
                  value={value}
                  suffix={suffix}
                  label={label}
                  visible={statsVisible}
                  delay={i * 100}
                />
              ))}
            </div>
          </div>
        </div>

        <div
          className="hero-scroll-hint"
          style={{
            opacity: visible ? 1 : 0,
            transition: "opacity 0.6s ease 900ms",
          }}
        >
          <span className="hero-scroll-line" />
          <span className="hero-scroll-text">Scroll to explore</span>
        </div>
      </section>
    </>
  );
}

function getInitials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

function formatName(name: string) {
  const parts = name.split(" ");
  if (parts.length === 0) return name;
  return (
    <>
      <span className="gradient-text">{parts[0]}</span>
      {parts.length > 1 && (
        <>
          {" "}
          <span style={{ color: "var(--text-primary)" }}>
            {parts.slice(1).join(" ")}
          </span>
        </>
      )}
    </>
  );
}

const HERO_CSS = `
/* ── Floating decorative icons ─────────────────────────────────────────── */
.hero-float-icon {
  position: absolute;
  z-index: 0;
  pointer-events: none;
  font-family: 'Courier New', monospace;
  font-weight: 700;
  color: var(--accent-primary, #6366f1);
  line-height: 1;
  user-select: none;
  animation: hero-float-drift linear infinite;
  filter: blur(0.3px);
}
@keyframes hero-float-drift {
  0%   { transform: translateY(0px) rotate(-4deg); }
  25%  { transform: translateY(-14px) rotate(2deg); }
  50%  { transform: translateY(-6px) rotate(-2deg); }
  75%  { transform: translateY(-18px) rotate(3deg); }
  100% { transform: translateY(0px) rotate(-4deg); }
}

/* ── Base section ──────────────────────────────────────────────────────── */
.hero-section {
  position: relative;
  min-height: calc(100vh - var(--nav-height));
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  padding: 60px 24px 80px;
}
.hero-spotlight {
  position: absolute; inset: 0;
  background:
    radial-gradient(ellipse 65% 50% at 50% 0%, rgba(99,102,241,0.10) 0%, transparent 70%),
    radial-gradient(ellipse 45% 40% at 80% 60%, rgba(6,182,212,0.07) 0%, transparent 65%);
  pointer-events: none; z-index: 0;
}

/* ── Layout ────────────────────────────────────────────────────────────── */
.hero-inner {
  position: relative; z-index: 1;
  width: 100%; max-width: 1200px; margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: 64px;
  align-items: center;
}
@media (max-width: 1024px) {
  .hero-inner { grid-template-columns: 1fr 340px; gap: 40px; }
}
@media (max-width: 768px) {
  .hero-inner { grid-template-columns: 1fr; gap: 40px; text-align: center; }
  .hero-right { order: -1; }
  .hero-role-row, .hero-socials { justify-content: center; }
  .hero-pills { justify-content: center; }
  .hero-ctas { justify-content: center; flex-wrap: wrap; }
  .hero-available { margin: 0 auto; }
}

/* ── Left ──────────────────────────────────────────────────────────────── */
.hero-left { display: flex; flex-direction: column; gap: 20px; }

.hero-available {
  display: inline-flex; align-items: center; gap: 8px;
  font-size: 12px; font-weight: 500; color: #22c55e;
  background: rgba(34,197,94,0.08); border: 1px solid rgba(34,197,94,0.18);
  border-radius: 99px; padding: 5px 14px; width: fit-content; letter-spacing: 0.02em;
}
.hero-dot {
  width: 7px; height: 7px; border-radius: 50%; background: #22c55e;
  box-shadow: 0 0 8px rgba(34,197,94,0.7);
  animation: pulse-dot 2s ease-in-out infinite; flex-shrink: 0;
}
.hero-dot--busy { background: #f59e0b; box-shadow: 0 0 8px rgba(245,158,11,0.7); }
@keyframes pulse-dot {
  0%, 100% { box-shadow: 0 0 4px rgba(34,197,94,0.5); }
  50% { box-shadow: 0 0 12px rgba(34,197,94,0.9); }
}

.hero-headline {
  font-size: clamp(2.4rem, 5.5vw, 4.6rem);
  font-weight: 800; line-height: 1.06; letter-spacing: -0.04em; color: var(--text-primary);
}
@media (max-width: 480px) {
  .hero-headline { font-size: clamp(2rem, 10vw, 2.8rem); }
}

.hero-role-row { display: flex; align-items: center; gap: 14px; }
.hero-role-bar { width: 28px; height: 3px; border-radius: 99px; background: linear-gradient(90deg, var(--accent-primary), var(--accent-cyan)); flex-shrink: 0; }
@media (max-width: 768px) { .hero-role-bar { display: none; } }
.hero-role-text { font-size: clamp(0.9rem, 2vw, 1.15rem); font-weight: 500; color: var(--text-muted); letter-spacing: 0.01em; }

.hero-bio { font-size: 15px; color: var(--text-muted); line-height: 1.75; max-width: 520px; }
@media (max-width: 768px) { .hero-bio { max-width: 100%; font-size: 14px; } }

.hero-pills { display: flex; flex-wrap: wrap; gap: 8px; }
.hero-pill {
  display: inline-flex; align-items: center;
  padding: 4px 12px; border-radius: var(--radius-md);
  font-size: 12px; font-weight: 500;
  background: var(--bg-surface); border: 1px solid var(--border-default);
  color: var(--text-secondary); letter-spacing: 0.01em;
  transition: border-color 200ms, background 200ms, color 200ms; cursor: default;
}
.hero-pill:hover { border-color: var(--accent-primary); background: var(--accent-primary-10); color: var(--accent-primary-h); }

.hero-ctas { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }

.btn-hero-primary {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 11px 22px; border-radius: var(--radius-md);
  background: var(--accent-primary); color: #fff;
  font-size: 14px; font-weight: 600; text-decoration: none;
  box-shadow: 0 0 0 0 rgba(99,102,241,0);
  transition: background 200ms, box-shadow 200ms, transform 150ms;
  position: relative; overflow: hidden;
}
.btn-hero-primary::before { content: ''; position: absolute; inset: 0; background: linear-gradient(135deg, rgba(255,255,255,0.15) 0%, transparent 60%); opacity: 0; transition: opacity 200ms; }
.btn-hero-primary:hover::before { opacity: 1; }
.btn-hero-primary:hover { background: var(--accent-primary-h); box-shadow: 0 6px 24px rgba(99,102,241,0.38); transform: translateY(-2px); }

.btn-hero-outline {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 10px 20px; border-radius: var(--radius-md);
  background: transparent; color: var(--text-primary);
  border: 1px solid var(--border-strong);
  font-size: 14px; font-weight: 500; text-decoration: none;
  transition: border-color 200ms, background 200ms, transform 150ms;
}
.btn-hero-outline:hover { border-color: var(--accent-primary); background: var(--accent-primary-10); transform: translateY(-2px); }

.btn-hero-ghost {
  display: inline-flex; align-items: center;
  padding: 10px 20px; border-radius: var(--radius-md);
  background: transparent; color: var(--text-muted);
  font-size: 14px; font-weight: 500; text-decoration: none;
  transition: color 200ms, background 200ms;
}
.btn-hero-ghost:hover { color: var(--text-primary); background: var(--bg-surface); }

.hero-socials { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.hero-social-btn {
  width: 36px; height: 36px; border-radius: var(--radius-md);
  border: 1px solid var(--border-default); background: var(--bg-surface);
  color: var(--text-muted); display: flex; align-items: center; justify-content: center;
  text-decoration: none; transition: all 180ms;
}
.hero-social-btn:hover { border-color: var(--accent-primary); background: var(--accent-primary-10); color: var(--accent-primary-h); transform: translateY(-2px); }
.hero-social-divider { width: 1px; height: 20px; background: var(--border-default); display: inline-block; }
.hero-location { display: flex; align-items: center; gap: 5px; font-size: 13px; color: var(--text-muted); }

/* ── Right column ──────────────────────────────────────────────────────── */
.hero-right { display: flex; flex-direction: column; align-items: center; gap: 28px; }

.hero-avatar-wrap {
  position: relative;
  width: 240px; height: 240px; flex-shrink: 0;
}
@media (max-width: 768px) { .hero-avatar-wrap { width: 200px; height: 200px; } }
@media (max-width: 480px) { .hero-avatar-wrap { width: 170px; height: 170px; } }

.hero-avatar-ring { position: absolute; inset: -10px; animation: spin 10s linear infinite; }
.hero-ring-svg { width: 100%; height: 100%; }
@keyframes spin { to { transform: rotate(360deg); } }

.hero-avatar-glow {
  position: absolute; inset: 0; border-radius: 50%;
  background: radial-gradient(circle, rgba(99,102,241,0.18) 0%, transparent 70%);
  animation: pulse-glow 3s ease-in-out infinite;
}
@keyframes pulse-glow {
  0%, 100% { opacity: 0.5; transform: scale(1); }
  50% { opacity: 1; transform: scale(1.06); }
}

.hero-avatar {
  position: absolute; inset: 12px; border-radius: 50%;
  background: linear-gradient(135deg, var(--accent-primary-20), var(--accent-cyan-15));
  border: 2px solid var(--border-default);
  display: flex; align-items: center; justify-content: center;
  overflow: hidden;
  box-shadow: var(--shadow-lg), 0 0 0 4px var(--bg-card);
}
.hero-avatar-initials {
  font-size: clamp(36px, 8vw, 56px);
  font-weight: 800; letter-spacing: -0.04em;
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-cyan));
  -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
}

.hero-badge {
  position: absolute; display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  background: var(--bg-card); border: 1px solid var(--border-default);
  border-radius: var(--radius-lg); box-shadow: var(--shadow-md);
  padding: 7px 12px;
  animation: float-badge 3s ease-in-out infinite;
}
@media (max-width: 480px) { .hero-badge { padding: 5px 10px; } }
.hero-badge--exp { top: 10px; right: -16px; animation-delay: 0s; }
.hero-badge--proj { bottom: 20px; left: -20px; animation-delay: 1.5s; }
@media (max-width: 480px) {
  .hero-badge--exp { right: -8px; }
  .hero-badge--proj { left: -8px; }
}
@keyframes float-badge { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
.hero-badge-num {
  font-size: 16px; font-weight: 800;
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-cyan));
  -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; line-height: 1;
}
.hero-badge-lbl { font-size: 10px; color: var(--text-muted); font-weight: 500; margin-top: 2px; }

/* ── Stats ─────────────────────────────────────────────────────────────── */
.hero-stats {
  display: grid; grid-template-columns: repeat(2, 1fr);
  gap: 10px; width: 100%; max-width: 320px;
}
@media (max-width: 768px) {
  .hero-stats { grid-template-columns: repeat(4, 1fr); max-width: 100%; gap: 8px; }
}
@media (max-width: 480px) { .hero-stats { grid-template-columns: repeat(2, 1fr); } }
.hero-stat {
  background: var(--bg-card); border: 1px solid var(--border-default);
  border-radius: var(--radius-lg); padding: 14px 16px;
  display: flex; flex-direction: column; gap: 4px;
  transition: border-color 200ms, box-shadow 200ms;
}
.hero-stat:hover { border-color: var(--accent-primary); box-shadow: 0 0 0 1px var(--accent-primary-10), var(--shadow-sm); }
.hero-stat-value {
  font-size: clamp(18px, 3vw, 26px); font-weight: 800; letter-spacing: -0.04em;
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-cyan));
  -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
  line-height: 1; font-variant-numeric: tabular-nums;
}
.hero-stat-label { font-size: 11px; color: var(--text-muted); font-weight: 500; }

/* ── Scroll hint ───────────────────────────────────────────────────────── */
.hero-scroll-hint {
  position: absolute; bottom: 28px; left: 50%; transform: translateX(-50%);
  display: flex; flex-direction: column; align-items: center; gap: 8px; z-index: 1;
}
@media (max-width: 768px) { .hero-scroll-hint { display: none; } }
.hero-scroll-line {
  width: 1px; height: 40px;
  background: linear-gradient(180deg, var(--accent-primary), transparent);
  animation: scroll-pulse 2s ease-in-out infinite;
}
@keyframes scroll-pulse { 0%, 100% { opacity: 0.4; transform: scaleY(1); } 50% { opacity: 1; transform: scaleY(1.15); } }
.hero-scroll-text { font-size: 10px; color: var(--text-faint); letter-spacing: 0.12em; text-transform: uppercase; font-weight: 500; }

/* ── Skeleton ──────────────────────────────────────────────────────────── */
.hero-skeleton {
  display: inline-block; border-radius: var(--radius-sm);
  background: linear-gradient(90deg, var(--bg-elevated) 25%, var(--bg-surface) 50%, var(--bg-elevated) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s ease-in-out infinite;
}
@keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
`;

// ── Icons ──────────────────────────────────────────────────────────────────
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
function DownloadIcon() {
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
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}
