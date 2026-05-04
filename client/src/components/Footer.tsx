// src/components/Footer.tsx
import { useState } from "react";
import { useProfile } from "../hooks/useProfile";
import { useSubscribe } from "../hooks/useSubscribe";

const NAV_LINKS = [
  { label: "About", href: "/#about" },
  { label: "Skills", href: "/#skills" },
  { label: "Experience", href: "/#experience" },
  { label: "Projects", href: "/#projects" },
];

const RESOURCE_LINKS = [
  { label: "Store", href: "/#store" },
  { label: "Blog", href: "/#blog" },
  { label: "Contact", href: "/#contact" },
  { label: "Resume", href: "/resume.pdf", external: true },
];

export default function Footer() {
  const { data: profile } = useProfile();
  const { subscribe, status, errorMsg, reset } = useSubscribe();
  const [email, setEmail] = useState("");

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    await subscribe(email.trim());
    if (status !== "error") setEmail("");
  };

  // Build social links dynamically from profile
  const socialLinks = [
    profile?.githubUrl && {
      label: "GitHub",
      href: profile.githubUrl,
      icon: <GithubIcon />,
    },
    profile?.linkedinUrl && {
      label: "LinkedIn",
      href: profile.linkedinUrl,
      icon: <LinkedinIcon />,
    },
    profile?.twitterUrl && {
      label: "Twitter / X",
      href: profile.twitterUrl,
      icon: <TwitterIcon />,
    },
    profile?.email && {
      label: "Email",
      href: `mailto:${profile.email}`,
      icon: <MailIcon />,
    },
  ].filter(Boolean) as { label: string; href: string; icon: React.ReactNode }[];

  const scrollTo = (href: string) => {
    if (!href.startsWith("/#")) return;
    document
      .getElementById(href.replace("/#", ""))
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const isLoading = status === "loading";
  const isSuccess = status === "success";
  const isError = status === "error";

  return (
    <>
      <style>{FOOTER_CSS}</style>
      <footer className="footer-root">
        {/* Main body */}
        <div className="footer-inner">
          {/* Col 1: Brand */}
          <div className="footer-col footer-col--brand">
            <div className="footer-logo">
              <div className="footer-logo-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"
                    stroke="white"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <span className="footer-brand">
                <span style={{ color: "var(--text-primary)" }}>
                  {profile?.name?.split(" ")[0] ?? "Dev"}
                </span>
                <span className="gradient-text">Dev</span>
              </span>
            </div>
            <p className="footer-tagline">
              {profile?.heroBio ??
                "Full-Stack Developer & Freelancer crafting exceptional digital experiences with modern technologies."}
            </p>
            {socialLinks.length > 0 && (
              <div className="footer-socials">
                {socialLinks.map(({ label, href, icon }) => (
                  <a
                    key={label}
                    href={href}
                    target={href.startsWith("http") ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="footer-social-btn"
                  >
                    {icon}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Col 2: Navigation */}
          <div className="footer-col">
            <h4 className="footer-col-title">Navigation</h4>
            <ul className="footer-link-list">
              {NAV_LINKS.map(({ label, href }) => (
                <li key={href}>
                  <a
                    href={href}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollTo(href);
                    }}
                    className="footer-link"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Resources */}
          <div className="footer-col">
            <h4 className="footer-col-title">Resources</h4>
            <ul className="footer-link-list">
              {RESOURCE_LINKS.map(({ label, href, external }) => (
                <li key={href}>
                  <a
                    href={href}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noopener noreferrer" : undefined}
                    onClick={
                      !external
                        ? (e) => {
                            e.preventDefault();
                            scrollTo(href);
                          }
                        : undefined
                    }
                    className="footer-link"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Newsletter */}
          <div className="footer-col">
            <h4 className="footer-col-title">Stay Updated</h4>
            <p className="footer-newsletter-desc">
              Subscribe to get notified when I publish new articles, projects,
              and products.
            </p>

            {isSuccess ? (
              <div className="footer-success-state">
                <span className="footer-success-icon">✓</span>
                <div>
                  <p className="footer-success-title">You're subscribed!</p>
                  <p className="footer-success-sub">
                    Check your inbox for updates.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="footer-newsletter">
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (isError) reset();
                  }}
                  required
                  disabled={isLoading}
                  className={`footer-email-input${isError ? " footer-email-input--error" : ""}`}
                />
                <button
                  type="submit"
                  disabled={isLoading}
                  className="footer-subscribe-btn"
                >
                  {isLoading ? (
                    <span className="footer-spinner" />
                  ) : (
                    "Subscribe"
                  )}
                </button>
              </form>
            )}

            {isError && errorMsg && (
              <p className="footer-error-msg">{errorMsg}</p>
            )}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="footer-bottom">
          <p className="footer-copy">
            © {new Date().getFullYear()} {profile?.name ?? "John Doe"}. Made
            with <span style={{ color: "#ef4444" }}>♥</span> and React.
          </p>
          <div className="footer-legal">
            {["Privacy Policy", "Terms of Service"].map((label) => (
              <a key={label} href="#" className="footer-link">
                {label}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </>
  );
}

const FOOTER_CSS = `
.footer-root {
  background: var(--bg-page)
  border-top: 1px solid var(--border-default);
  margin-top: auto;
}

.footer-inner {
  max-width: 1280px; margin: 0 auto;
  padding: 52px 24px 36px;
  display: grid;
  grid-template-columns: 1.4fr 1fr 1fr 1.4fr;
  gap: 40px;
}
@media (max-width: 1024px) {
  .footer-inner { grid-template-columns: 1fr 1fr; gap: 36px 32px; }
  .footer-col--brand { grid-column: 1 / -1; }
}
@media (max-width: 580px) {
  .footer-inner { grid-template-columns: 1fr 1fr; padding: 40px 20px 28px; gap: 28px 20px; }
  .footer-col--brand { grid-column: 1 / -1; }
}
@media (max-width: 380px) {
  .footer-inner { grid-template-columns: 1fr; }
}

.footer-col { display: flex; flex-direction: column; gap: 16px; }
.footer-col--brand { gap: 18px; }

/* Logo */
.footer-logo { display: flex; align-items: center; gap: 10px; }
.footer-logo-icon {
  width: 34px; height: 34px; border-radius: 10px; flex-shrink: 0;
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-cyan));
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 2px 8px rgba(99,102,241,0.30);
}
.footer-brand { font-size: 16px; font-weight: 700; }

.footer-tagline { font-size: 13px; line-height: 1.65; color: var(--text-muted); max-width: 260px; }
@media (max-width: 1024px) { .footer-tagline { max-width: 100%; } }

.footer-socials { display: flex; gap: 8px; flex-wrap: wrap; }
.footer-social-btn {
  width: 36px; height: 36px; border-radius: var(--radius-md);
  border: 1px solid var(--border-default); background: var(--bg-surface);
  color: var(--text-muted); display: flex; align-items: center; justify-content: center;
  text-decoration: none; transition: all var(--transition-fast);
}
.footer-social-btn:hover { color: var(--accent-primary-h); border-color: var(--accent-primary); background: var(--accent-primary-10); transform: translateY(-2px); }

.footer-col-title { font-size: 14px; font-weight: 600; color: var(--text-primary); letter-spacing: -0.01em; }

.footer-link-list { list-style: none; display: flex; flex-direction: column; gap: 10px; }
.footer-link {
  font-size: 14px; color: var(--text-muted); text-decoration: none;
  transition: color var(--transition-fast); cursor: pointer;
}
.footer-link:hover { color: var(--text-primary); }

/* Newsletter */
.footer-newsletter-desc { font-size: 13px; color: var(--text-muted); line-height: 1.55; margin: 0; }
.footer-newsletter { display: flex; gap: 8px; flex-wrap: wrap; }

.footer-email-input {
  flex: 1 1 140px; min-width: 0;
  padding: 9px 13px; border-radius: var(--radius-md);
  border: 1px solid var(--border-default); background: var(--bg-surface);
  color: var(--text-primary); font-size: 13px; font-family: var(--font-sans); outline: none;
  transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
}
.footer-email-input:focus { border-color: var(--accent-primary); box-shadow: 0 0 0 3px var(--accent-primary-10); }
.footer-email-input--error { border-color: #ef4444 !important; box-shadow: 0 0 0 3px rgba(239,68,68,0.1) !important; }
.footer-email-input:disabled { opacity: 0.6; cursor: not-allowed; }

.footer-subscribe-btn {
  padding: 9px 16px; border-radius: var(--radius-md);
  background: var(--accent-primary); color: #fff;
  font-size: 13px; font-weight: 600; border: none; cursor: pointer;
  font-family: var(--font-sans); white-space: nowrap;
  transition: background var(--transition-fast), opacity var(--transition-fast);
  box-shadow: 0 2px 8px rgba(99,102,241,0.30);
  display: flex; align-items: center; justify-content: center; min-width: 88px;
}
.footer-subscribe-btn:hover:not(:disabled) { background: var(--accent-primary-h); }
.footer-subscribe-btn:disabled { opacity: 0.7; cursor: not-allowed; }

/* Spinner */
.footer-spinner {
  width: 14px; height: 14px; border-radius: 50%;
  border: 2px solid rgba(255,255,255,0.3);
  border-top-color: #fff;
  animation: footer-spin 0.7s linear infinite;
  display: inline-block;
}
@keyframes footer-spin { to { transform: rotate(360deg); } }

/* Error */
.footer-error-msg { font-size: 12px; color: #ef4444; margin: 0; }

/* Success state */
.footer-success-state {
  display: flex; align-items: center; gap: 12px;
  background: rgba(34,197,94,0.08); border: 1px solid rgba(34,197,94,0.2);
  border-radius: var(--radius-md); padding: 12px 14px;
}
.footer-success-icon {
  width: 28px; height: 28px; border-radius: 50%;
  background: rgba(34,197,94,0.15); border: 1px solid rgba(34,197,94,0.3);
  color: #22c55e; display: flex; align-items: center; justify-content: center;
  font-size: 13px; font-weight: 700; flex-shrink: 0;
}
.footer-success-title { font-size: 13px; font-weight: 600; color: #22c55e; margin: 0 0 2px; }
.footer-success-sub { font-size: 12px; color: var(--text-muted); margin: 0; }

/* Bottom */
.footer-bottom {
  border-top: 1px solid var(--border-subtle);
  max-width: 1280px; margin: 0 auto;
  padding: 16px 24px;
  display: flex; align-items: center; justify-content: space-between;
  gap: 16px; flex-wrap: wrap;
}
@media (max-width: 580px) {
  .footer-bottom { padding: 16px 20px; flex-direction: column; align-items: flex-start; gap: 10px; }
}

.footer-copy { font-size: 13px; color: var(--text-muted); }
.footer-legal { display: flex; gap: 20px; }
`;

/* ── Icons ── */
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
