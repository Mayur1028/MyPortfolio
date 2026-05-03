// src/pages/admin/AdminLayout.tsx
import { useState, useEffect } from "react";
import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useThemeStore } from "../store/useThemeStore";
import { useAuthStore } from "../store/useAuthStore";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/admin", icon: GridIcon },
  { label: "Profile", href: "/admin/profile", icon: UserIcon },
  { label: "Skills", href: "/admin/skills", icon: UserIcon },
  { label: "Experience", href: "/admin/experience", icon: BriefcaseIcon },
  { label: "Education", href: "/admin/education", icon: BookIcon },
  { label: "Projects", href: "/admin/projects", icon: FolderIcon },
  { label: "Products", href: "/admin/products", icon: ShoppingBagIcon },
  { label: "Blog", href: "/admin/blog", icon: FileTextIcon },
  { label: "Testimonials", href: "/admin/testimonials", icon: StarIcon },
  { label: "Messages", href: "/admin/messages", icon: MessageIcon },
  { label: "Settings", href: "/admin/settings", icon: SettingsIcon },
];

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobile] = useState(false);
  const { isDark, toggle } = useThemeStore();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { isAuthenticated, clearAuth } = useAuthStore();

  useEffect(() => {
    setMobile(false);
  }, [pathname]);

  useEffect(() => {
    if (!isAuthenticated()) navigate("/admin/login", { replace: true });
  }, [navigate, isAuthenticated]);

  // Lock body scroll when mobile sidebar open
  useEffect(() => {
    document.body.style.overflow = mobileSidebarOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileSidebarOpen]);

  // Auto-collapse sidebar on tablet
  useEffect(() => {
    const check = () => {
      if (window.innerWidth < 1280 && window.innerWidth >= 1024)
        setCollapsed(true);
      if (window.innerWidth >= 1280) setCollapsed(false);
      if (window.innerWidth >= 1024) setMobile(false);
    };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const sidebarW = collapsed ? 64 : 240;

  return (
    <>
      <style>{ADMIN_CSS}</style>
      <div
        className="adm-root"
        style={{ background: "var(--bg-page)", color: "var(--text-primary)" }}
      >
        {/* Mobile overlay */}
        {mobileSidebarOpen && (
          <div className="adm-overlay" onClick={() => setMobile(false)} />
        )}

        {/* ── SIDEBAR ── */}
        <aside
          className={`adm-sidebar ${mobileSidebarOpen ? "adm-sidebar--open" : ""}`}
          style={{
            width: sidebarW,
            background: "var(--bg-card)",
            borderRight: "1px solid var(--border-default)",
          }}
        >
          {/* Logo */}
          <div
            className="adm-logo"
            style={{
              borderBottom: "1px solid var(--border-subtle)",
              padding: collapsed ? "0 16px" : "0 20px",
            }}
          >
            <div className="adm-logo-icon">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path
                  d="M2 4L8 1L14 4V8C14 11.5 11 14.5 8 15.5C5 14.5 2 11.5 2 8V4Z"
                  fill="rgba(255,255,255,0.9)"
                />
              </svg>
            </div>
            {!collapsed && <span className="adm-logo-text">Admin Panel</span>}
          </div>

          {/* Nav */}
          <nav className="adm-nav">
            {NAV_ITEMS.map(({ label, href, icon: Icon }) => (
              <NavLink
                key={href}
                to={href}
                end={href === "/admin"}
                className={({ isActive }) =>
                  `adm-nav-item ${isActive ? "adm-nav-item--active" : ""}`
                }
                title={collapsed ? label : undefined}
              >
                <Icon size={18} />
                {!collapsed && <span className="adm-nav-label">{label}</span>}
              </NavLink>
            ))}
          </nav>

          {/* Collapse toggle */}
          <div
            className="adm-sidebar-footer"
            style={{ borderTop: "1px solid var(--border-subtle)" }}
          >
            <button
              onClick={() => setCollapsed((c) => !c)}
              className="adm-nav-item adm-collapse-btn"
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              <ChevronIcon collapsed={collapsed} />
              {!collapsed && <span className="adm-nav-label">Collapse</span>}
            </button>
          </div>
        </aside>

        {/* ── MAIN ── */}
        <div className={`adm-main ${collapsed ? "collapsed" : ""}`}>
          {/* Topbar */}
          <header
            className="adm-topbar"
            style={{
              background: "var(--bg-card)",
              borderBottom: "1px solid var(--border-default)",
            }}
          >
            <div className="adm-topbar-left">
              {/* Mobile hamburger */}
              <button
                className="adm-hamburger adm-icon-btn"
                onClick={() => setMobile(true)}
                aria-label="Open sidebar"
              >
                <HamburgerIcon />
              </button>
              <span className="adm-page-title">
                {NAV_ITEMS.find((n) => n.href === pathname)?.label ?? "Admin"}
              </span>
            </div>

            <div className="adm-topbar-right">
              <button
                className="adm-icon-btn"
                onClick={toggle}
                aria-label="Toggle theme"
              >
                {isDark ? <SunIcon /> : <MoonIcon />}
              </button>
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="adm-btn adm-btn-secondary adm-hide-xs"
              >
                <ExternalIcon /> View Site
              </a>
              <button
                className="adm-btn adm-btn-ghost"
                onClick={() => {
                  clearAuth();
                  navigate("/admin/login");
                }}
              >
                Logout
              </button>
            </div>
          </header>

          {/* Page content */}
          <main className="adm-content">
            <Outlet />
          </main>
        </div>
      </div>
    </>
  );
}

const ADMIN_CSS = `
.adm-root {
  min-height: 100vh;
  display: flex;
  position: relative;
}

/* Overlay */
.adm-overlay {
  position: fixed; inset: 0; z-index: 40;
  background: rgba(0,0,0,0.5);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
}

/* Sidebar */
.adm-sidebar {
  min-height: 100vh;
  display: flex; flex-direction: column;
  transition: width var(--transition-base);
  position: fixed; top: 0; left: 0; bottom: 0;
  z-index: 50; overflow-x: hidden;
}
@media (max-width: 1023px) {
  .adm-sidebar {
    width: 240px !important;
    transform: translateX(-100%);
    transition: transform 0.25s ease;
    box-shadow: var(--shadow-lg);
  }
  .adm-sidebar--open {
    transform: translateX(0);
  }
}

.adm-logo {
  height: var(--nav-height);
  display: flex; align-items: center;
  gap: 10px; flex-shrink: 0;
}
.adm-logo-icon {
  width: 32px; height: 32px; border-radius: var(--radius-md); flex-shrink: 0;
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-cyan));
  display: flex; align-items: center; justify-content: center;
}
.adm-logo-text {
  font-weight: 700; font-size: 15px; white-space: nowrap;
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-cyan));
  -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
}

.adm-nav {
  flex: 1; padding: 12px 10px; overflow-y: auto; overflow-x: hidden;
  display: flex; flex-direction: column; gap: 2px;
}

.adm-nav-item {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 12px; border-radius: var(--radius-md);
  color: var(--text-muted); font-size: 14px; font-weight: 400;
  text-decoration: none; transition: all 150ms;
  background: none; border: none; cursor: pointer;
  font-family: var(--font-sans);
  white-space: nowrap; width: 100%;
}
.adm-nav-item:hover { background: var(--bg-surface); color: var(--text-primary); }
.adm-nav-item--active { background: var(--accent-primary-10); color: var(--accent-primary-h); font-weight: 500; }
.adm-nav-label { white-space: nowrap; overflow: hidden; }

.adm-sidebar-footer { padding: 12px 10px; }
.adm-collapse-btn { justify-content: flex-start; }

/* Main content */
.adm-main {
  flex: 1;
  display: flex; flex-direction: column;
  min-height: 100vh;
  transition: margin-left var(--transition-base);
  margin-left: 240px;
}
.adm-main.collapsed {
  margin-left: 64px;
}
@media (max-width: 1023px) {
  .adm-main { margin-left: 0 !important; }
}

/* Topbar */
.adm-topbar {
  height: var(--nav-height);
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 20px;
  position: sticky; top: 0; z-index: 30;
  gap: 12px;
}
@media (max-width: 640px) {
  .adm-topbar { padding: 0 14px; }
}

.adm-topbar-left { display: flex; align-items: center; gap: 12px; min-width: 0; }
.adm-topbar-right { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }

.adm-page-title {
  font-size: 15px; font-weight: 600; color: var(--text-primary);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}

.adm-hamburger { display: none !important;  }
@media (max-width: 1023px) { .adm-hamburger { display: flex !important; } }

.adm-icon-btn {
  width: 36px; height: 36px; border-radius: var(--radius-md);
  border: 1px solid var(--border-default); background: var(--bg-surface);
  color: var(--text-muted); display: flex; align-items: center; justify-content: center;
  cursor: pointer; transition: all 150ms; flex-shrink: 0;
}
.adm-icon-btn:hover { color: var(--text-primary); border-color: var(--border-strong); }

.adm-btn {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 7px 14px; border-radius: var(--radius-md);
  font-size: 13px; font-weight: 500; text-decoration: none;
  border: none; cursor: pointer; font-family: var(--font-sans);
  transition: all 150ms; white-space: nowrap;
}
.adm-btn-secondary { background: var(--bg-surface); color: var(--text-secondary); border: 1px solid var(--border-default); }
.adm-btn-secondary:hover { background: var(--bg-elevated); color: var(--text-primary); }
.adm-btn-ghost { background: transparent; color: var(--text-muted); }
.adm-btn-ghost:hover { background: var(--bg-surface); color: var(--text-primary); }

.adm-hide-xs { display: none; }
@media (min-width: 480px) { .adm-hide-xs { display: inline-flex; } }

/* Page content */
.adm-content {
  flex: 1; padding: 24px 20px; overflow-y: auto;
}
@media (max-width: 640px) {
  .adm-content { padding: 16px 14px; }
}
`;

/* Icons */
function GridIcon({ size = 18 }: { size?: number }) {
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
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  );
}
function UserIcon({ size = 18 }: { size?: number }) {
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
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
    </svg>
  );
}
function BriefcaseIcon({ size = 18 }: { size?: number }) {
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
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
    </svg>
  );
}
function BookIcon({ size = 18 }: { size?: number }) {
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
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}
function FolderIcon({ size = 18 }: { size?: number }) {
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
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
    </svg>
  );
}
function ShoppingBagIcon({ size = 18 }: { size?: number }) {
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
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  );
}
function FileTextIcon({ size = 18 }: { size?: number }) {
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
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  );
}
function StarIcon({ size = 18 }: { size?: number }) {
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
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}
function MessageIcon({ size = 18 }: { size?: number }) {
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
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}
function SettingsIcon({ size = 18 }: { size?: number }) {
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
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}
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
function ExternalIcon() {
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
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}
function HamburgerIcon() {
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
function ChevronIcon({ collapsed }: { collapsed: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{
        transform: collapsed ? "rotate(180deg)" : "rotate(0deg)",
        transition: "transform var(--transition-base)",
      }}
    >
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}
