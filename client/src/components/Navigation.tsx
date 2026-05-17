import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useThemeStore } from "../store/useThemeStore";
import { useProfile } from "../hooks/useProfile";

const NAV_LINKS = [
  { label: "About", href: "/#about" },
  { label: "Skills", href: "/#skills" },
  { label: "Experience", href: "/#experience" },
  { label: "Education", href: "/#education" },
  { label: "Projects", href: "/#projects" },
  { label: "Store", href: "/#store" },
  { label: "Blog", href: "/#blog" },
  { label: "Contact", href: "/#contact" },
];

export default function Navigation() {
  const { data: profile } = useProfile();
  const { isDark, toggle } = useThemeStore();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("about");
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleLinks = NAV_LINKS.filter((l) => {
    if (l.href === "/#store" && profile?.showStore === false) return false;
    if (l.href === "/#blog" && profile?.showBlog === false) return false;
    return true;
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile menu on resize to desktop
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setMobileOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (pathname !== "/") return;
    const sections = visibleLinks.map((l) => l.href.replace("/#", ""));
    const observers: IntersectionObserver[] = [];
    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveSection(id);
        },
        { threshold: 0.35 },
      );
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach((o) => o.disconnect());
  }, [pathname]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const handleNavClick = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    setMobileOpen(false);

    if (!href.startsWith("/#")) return;

    const id = href.replace("/#", "");

    if (pathname === "/") {
      // Already on home — just scroll to the section
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    } else {
      // On a different page (e.g. /blog, /store) — navigate to home with hash.
      // The hash tells MainLayout to scroll to the right section after render.
      navigate(`/#${id}`);
      // Also attempt scroll after a short delay in case the element is already mounted
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 150);
    }
  };

  const isActive = (href: string) =>
    pathname === "/" && activeSection === href.replace("/#", "");

  const glassBase = isDark
    ? scrolled
      ? "rgba(13,17,23,0.92)"
      : "rgba(13,17,23,0.75)"
    : scrolled
      ? "rgba(248,249,252,0.94)"
      : "rgba(248,249,252,0.82)";

  return (
    <>
      <style>{NAV_CSS}</style>

      <header
        className="nav-header"
        style={{
          background: glassBase,
          borderBottom: scrolled
            ? "1px solid var(--border-default)"
            : "1px solid transparent",
          boxShadow: scrolled ? "var(--shadow-sm)" : "none",
        }}
      >
        <div className="nav-inner">
          {/* ── Logo ── */}
          <Link
            to="/"
            className="nav-logo"
            onClick={() => {
              setMobileOpen(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            <div className="nav-logo-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"
                  stroke="white"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <span className="nav-brand">
              <span style={{ color: "var(--text-primary)" }}>
                {profile?.name?.split(" ")[0] ?? "Dev"}
              </span>
              <span className="gradient-text">sDev</span>
            </span>
          </Link>

          {/* ── Desktop nav ── */}
          <nav className="nav-desktop">
            {visibleLinks.map(({ label, href }) => {
              const active = isActive(href);
              return (
                <a
                  key={href}
                  href={href}
                  onClick={(e) => handleNavClick(e, href)}
                  className={`nav-link ${active ? "nav-link--active" : ""}`}
                >
                  {label}
                </a>
              );
            })}
          </nav>

          {/* ── Right actions ── */}
          <div className="nav-actions">
            <button
              onClick={toggle}
              aria-label="Toggle theme"
              className="nav-icon-btn"
            >
              {isDark ? <SunIcon /> : <MoonIcon />}
            </button>

            <a
              href={`${import.meta.env.VITE_API_URL || "http://localhost:4000/api"}/upload/resume/view`}
              rel="noopener noreferrer"
              className="nav-resume-btn nav-hide-sm"
            >
              <DownloadIcon /> Resume
            </a>

            {/* Hamburger */}
            <button
              className="nav-hamburger"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <XIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>
      </header>

      {/* ── Mobile overlay ── */}
      {mobileOpen && (
        <div
          className="nav-mobile-overlay"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ── Mobile drawer ── */}
      <div
        className={`nav-mobile-drawer ${mobileOpen ? "nav-mobile-drawer--open" : ""}`}
        style={{
          background: isDark ? "rgba(13,17,23,0.98)" : "rgba(248,249,252,0.98)",
        }}
      >
        <div className="nav-mobile-links">
          {visibleLinks.map(({ label, href }) => {
            const active = isActive(href);
            return (
              <a
                key={href}
                href={href}
                onClick={(e) => handleNavClick(e, href)}
                className={`nav-mobile-link ${active ? "nav-mobile-link--active" : ""}`}
              >
                {label}
                {active && <span className="nav-mobile-dot" />}
              </a>
            );
          })}
        </div>

        <div className="nav-mobile-footer">
          <a
            href="/resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="nav-resume-btn"
            style={{ width: "100%", justifyContent: "center" }}
            onClick={() => setMobileOpen(false)}
          >
            <DownloadIcon /> Download Resume
          </a>
        </div>
      </div>
    </>
  );
}

const NAV_CSS = `
.nav-header {
  position: fixed;
  top: 0; left: 0; right: 0;
  height: var(--nav-height);
  z-index: 100;
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  transition: background var(--transition-base), border-color var(--transition-base), box-shadow var(--transition-base);
}

.nav-inner {
  max-width: 1280px;
  margin: 0 auto;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  gap: 16px;
}

/* Logo */
.nav-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  flex-shrink: 0;
}
.nav-logo-icon {
  width: 36px; height: 36px;
  border-radius: 10px;
  background: linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-cyan) 100%);
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 2px 10px rgba(99,102,241,0.35);
  flex-shrink: 0;
}
.nav-brand {
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

/* Desktop nav */
.nav-desktop {
  display: flex;
  align-items: center;
  gap: 2px;
  flex: 1;
  justify-content: center;
}
@media (max-width: 1023px) {
  .nav-desktop { display: none; }
}

.nav-link {
  padding: 6px 12px;
  border-radius: var(--radius-md);
  font-size: 14px;
  font-weight: 400;
  color: var(--text-muted);
  background: transparent;
  border: 1px solid transparent;
  text-decoration: none;
  transition: all var(--transition-fast);
  white-space: nowrap;
  cursor: pointer;
}
.nav-link:hover {
  color: var(--text-primary);
  background: var(--bg-surface);
}
.nav-link--active {
  font-weight: 500;
  color: var(--text-primary);
  background: rgba(99,102,241,0.12);
  border-color: rgba(99,102,241,0.22);
}

/* Right actions */
.nav-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.nav-icon-btn {
  width: 38px; height: 38px;
  border-radius: 50%;
  border: 1px solid var(--border-default);
  background: var(--bg-surface);
  color: var(--text-muted);
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
  transition: all var(--transition-fast);
  flex-shrink: 0;
}
.nav-icon-btn:hover {
  color: var(--text-primary);
  border-color: var(--border-strong);
}

.nav-resume-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 18px;
  border-radius: var(--radius-md);
  background: var(--accent-primary);
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  box-shadow: 0 2px 10px rgba(99,102,241,0.35);
  transition: all var(--transition-fast);
  flex-shrink: 0;
  border: none;
  cursor: pointer;
  font-family: var(--font-sans);
}
.nav-resume-btn:hover {
  background: var(--accent-primary-h);
  box-shadow: 0 4px 16px rgba(99,102,241,0.45);
  transform: translateY(-1px);
}

.nav-hide-sm {
  display: none;
}
@media (min-width: 640px) {
  .nav-hide-sm { display: inline-flex; }
}

/* Hamburger */
.nav-hamburger {
  width: 38px; height: 38px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-default);
  background: var(--bg-surface);
  color: var(--text-muted);
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
  transition: all var(--transition-fast);
  flex-shrink: 0;
}
.nav-hamburger:hover {
  color: var(--text-primary);
  border-color: var(--border-strong);
}
@media (min-width: 1024px) {
  .nav-hamburger { display: none; }
}

/* Mobile overlay */
.nav-mobile-overlay {
  position: fixed;
  inset: 0;
  z-index: 90;
  background: rgba(0,0,0,0.4);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
}
@media (min-width: 1024px) {
  .nav-mobile-overlay { display: none; }
}

/* Mobile drawer */
.nav-mobile-drawer {
  position: fixed;
  top: var(--nav-height);
  left: 0; right: 0;
  z-index: 95;
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-bottom: 1px solid var(--border-default);
  box-shadow: var(--shadow-lg);
  display: flex;
  flex-direction: column;
  gap: 0;
  transform: translateY(-8px);
  opacity: 0;
  pointer-events: none;
  transition: transform 0.25s ease, opacity 0.25s ease;
}
.nav-mobile-drawer--open {
  transform: translateY(0);
  opacity: 1;
  pointer-events: auto;
}
@media (min-width: 1024px) {
  .nav-mobile-drawer { display: none; }
}

.nav-mobile-links {
  padding: 16px 20px 8px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.nav-mobile-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 13px 16px;
  border-radius: var(--radius-md);
  font-size: 15px;
  font-weight: 400;
  color: var(--text-secondary);
  text-decoration: none;
  transition: all var(--transition-fast);
  position: relative;
}
.nav-mobile-link:hover {
  background: var(--bg-surface);
  color: var(--text-primary);
}
.nav-mobile-link--active {
  background: var(--accent-primary-10);
  color: var(--accent-primary-h);
  font-weight: 500;
}
.nav-mobile-dot {
  width: 6px; height: 6px;
  border-radius: 50%;
  background: var(--accent-primary);
}

.nav-mobile-footer {
  padding: 12px 20px 20px;
  border-top: 1px solid var(--border-subtle);
  margin-top: 8px;
  display: flex;
}
`;

/* ── Icons ── */
function SunIcon() {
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
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" />
      <line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" />
      <line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  );
}
function MoonIcon() {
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
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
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
function MenuIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}
function XIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
