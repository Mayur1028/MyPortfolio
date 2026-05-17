import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navigation from "../components/Navigation";
import Footer from "../components/Footer";
import Chatbot from "../components/Chatbot";
import { useProfile } from "../hooks/useProfile";

export default function MainLayout() {
  const [showTop, setShowTop] = useState(false);

  const { data: profile } = useProfile();
  const { pathname, hash } = useLocation();

  // Track whether this is the very first render
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      // On initial page load: if there's a hash, scroll to that section
      // instead of forcing scroll-to-top
      isFirstRender.current = false;
      if (hash) {
        const id = hash.replace("#", "");
        // Use a small timeout to let the page render first
        const timer = setTimeout(() => {
          document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
        }, 100);
        return () => clearTimeout(timer);
      }
      // No hash on first load → stay at top (default browser behavior)
      return;
    }

    // On subsequent navigations (e.g. clicking a <Link>):
    // Only scroll to top when navigating to a new pathname without a hash
    if (!hash) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [pathname, hash]);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 400);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Footer bg only needs to flip on the home page
  const isHome = pathname === "/";
  const showStore = !profile || profile.showStore !== false;
  const showBlog = !profile || profile.showBlog !== false;

  let footerBg = "var(--bg-page)";
  if (isHome) {
    if (!showStore && !showBlog) footerBg = "var(--bg-page)";
    else if (!showStore && showBlog) footerBg = "var(--bg-card)";
    else if (showStore && !showBlog) footerBg = "var(--bg-card)";
    else footerBg = "var(--bg-page)"; // both visible
  }

  return (
    <div className="min-h-screen flex flex-col bg-grid relative">
      <Navigation />

      <main className="flex-1" style={{ paddingTop: "var(--nav-height)" }}>
        <Outlet />
      </main>

      <div style={{ background: footerBg }}>
        <Footer />
      </div>
      <Chatbot />

      {/* Scroll-to-top button */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Scroll to top"
        style={{
          position: "fixed",
          bottom: "88px",
          right: "24px",
          width: "38px",
          height: "38px",
          borderRadius: "var(--radius-md)",
          background: "var(--bg-card)",
          border: "1px solid var(--border-default)",
          color: "var(--text-muted)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          boxShadow: "var(--shadow-md)",
          transition:
            "opacity var(--transition-base), transform var(--transition-base)",
          opacity: showTop ? 1 : 0,
          transform: showTop ? "translateY(0)" : "translateY(10px)",
          pointerEvents: showTop ? "auto" : "none",
          zIndex: 40,
        }}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="4 10 8 6 12 10" />
        </svg>
      </button>
    </div>
  );
}
