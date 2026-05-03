import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navigation from "../components/Navigation";
import Footer from "../components/Footer";
import Chatbot from "../components/Chatbot";

export default function MainLayout() {
  const { pathname } = useLocation();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 400);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-grid relative">
      <Navigation />

      <main className="flex-1" style={{ paddingTop: "var(--nav-height)" }}>
        <Outlet />
      </main>

      <Footer />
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
