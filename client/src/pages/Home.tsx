// src/pages/Home.tsx — assembles all portfolio sections
import { useState } from "react";
import Hero from "../components/sections/Hero";
import About from "../components/sections/About";
import SkillsSection from "../components/sections/Skills";
import ExperienceSection from "../components/sections/Experience";
import EducationSection from "../components/sections/Education";
import ProjectsSection from "../components/sections/Projects";
import StoreSection from "../components/sections/Store";

export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <SkillsSection />
      <ExperienceSection />
      <EducationSection />
      <ProjectsSection />
      <StoreSection />
      <BlogSection />
      <TestimonialsSection />
      <ContactSection />
    </>
  );
}

/* ============================================================
   BLOG
   ============================================================ */
const POSTS = [
  {
    title: "Building a SaaS from Scratch in 30 Days",
    date: "Apr 15, 2025",
    readTime: "8 min",
    tag: "SaaS",
    emoji: "🚀",
  },
  {
    title: "Why I Switched from REST to tRPC",
    date: "Mar 28, 2025",
    readTime: "5 min",
    tag: "Backend",
    emoji: "🔄",
  },
  {
    title: "The Perfect Tailwind CSS Setup in 2025",
    date: "Mar 10, 2025",
    readTime: "6 min",
    tag: "CSS",
    emoji: "🎨",
  },
];

function BlogSection() {
  return (
    <section id="blog" style={{ padding: "100px 24px" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            flexWrap: "wrap",
            gap: 20,
            marginBottom: 48,
          }}
        >
          <div>
            <span
              className="section-label"
              style={{ marginBottom: 16, display: "inline-flex" }}
            >
              Blog
            </span>
            <h2 className="section-heading" style={{ marginTop: 16 }}>
              Latest <span className="gradient-text">articles</span>
            </h2>
          </div>
          <a href="/blog" className="btn btn-ghost" style={{ fontSize: 13 }}>
            View All Posts →
          </a>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: 20,
          }}
        >
          {POSTS.map((post) => (
            <div
              key={post.title}
              className="card"
              style={{ padding: "24px", cursor: "pointer" }}
            >
              <div style={{ fontSize: 40, marginBottom: 16 }}>{post.emoji}</div>
              <span
                className="badge badge-primary"
                style={{ fontSize: 11, marginBottom: 12 }}
              >
                {post.tag}
              </span>
              <h3
                style={{
                  fontSize: 16,
                  fontWeight: 600,
                  color: "var(--text-primary)",
                  lineHeight: 1.45,
                  marginTop: 10,
                }}
              >
                {post.title}
              </h3>
              <div style={{ display: "flex", gap: 12, marginTop: 14 }}>
                <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                  {post.date}
                </span>
                <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                  · {post.readTime} read
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   TESTIMONIALS
   ============================================================ */
const TESTIMONIALS = [
  {
    name: "Sarah Johnson",
    role: "CEO, TechStartup",
    avatar: "SJ",
    text: "John delivered our MVP in record time without sacrificing quality. His communication and technical expertise are unmatched. We'll definitely work together again.",
    stars: 5,
  },
  {
    name: "Marcus Chen",
    role: "CTO, ScaleUp",
    avatar: "MC",
    text: "Exceptional work on our e-commerce platform. The codebase is clean, well-documented, and our conversion rates improved by 35% after launch.",
    stars: 5,
  },
  {
    name: "Priya Patel",
    role: "Product Manager, FinCo",
    avatar: "PP",
    text: "John understood our complex requirements and translated them into a beautiful, intuitive product. He's become our go-to developer for all major features.",
    stars: 5,
  },
];

function TestimonialsSection() {
  return (
    <section
      id="testimonials"
      style={{ padding: "100px 24px", background: "var(--bg-card)" }}
    >
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 64 }}>
          <span
            className="section-label"
            style={{ marginBottom: 16, display: "inline-flex" }}
          >
            Testimonials
          </span>
          <h2 className="section-heading" style={{ marginTop: 16 }}>
            What clients <span className="gradient-text">say</span>
          </h2>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: 20,
          }}
        >
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="card" style={{ padding: "28px 24px" }}>
              <div style={{ display: "flex", gap: 3, marginBottom: 16 }}>
                {Array.from({ length: t.stars }).map((_, i) => (
                  <span key={i} style={{ color: "#f59e0b", fontSize: 16 }}>
                    ★
                  </span>
                ))}
              </div>
              <p
                style={{
                  fontSize: 14,
                  color: "var(--text-secondary)",
                  lineHeight: 1.7,
                  fontStyle: "italic",
                  marginBottom: 20,
                }}
              >
                "{t.text}"
              </p>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: "50%",
                    background:
                      "linear-gradient(135deg, var(--accent-primary), var(--accent-cyan))",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                    fontSize: 13,
                    fontWeight: 700,
                    flexShrink: 0,
                  }}
                >
                  {t.avatar}
                </div>
                <div>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: "var(--text-primary)",
                    }}
                  >
                    {t.name}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                    {t.role}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   CONTACT
   ============================================================ */
function ContactSection() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);
  const handle = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    setForm({ name: "", email: "", message: "" });
    setTimeout(() => setSent(false), 4000);
  };
  return (
    <section id="contact" style={{ padding: "100px 24px" }}>
      <div style={{ maxWidth: 700, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 56 }}>
          <span
            className="section-label"
            style={{ marginBottom: 16, display: "inline-flex" }}
          >
            Contact
          </span>
          <h2 className="section-heading" style={{ marginTop: 16 }}>
            Let's <span className="gradient-text">work together</span>
          </h2>
          <p
            style={{
              color: "var(--text-muted)",
              maxWidth: 440,
              margin: "16px auto 0",
              lineHeight: 1.7,
            }}
          >
            Have a project in mind or want to discuss opportunities? I'd love to
            hear from you.
          </p>
        </div>
        <div className="card" style={{ padding: "40px" }}>
          {sent ? (
            <div style={{ textAlign: "center", padding: "40px 0" }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
              <h3
                style={{
                  fontSize: 20,
                  fontWeight: 600,
                  color: "var(--text-primary)",
                  marginBottom: 8,
                }}
              >
                Message sent!
              </h3>
              <p style={{ color: "var(--text-muted)" }}>
                I'll get back to you within 24 hours.
              </p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 16,
                }}
              >
                <div>
                  <label
                    style={{
                      fontSize: 13,
                      fontWeight: 500,
                      color: "var(--text-secondary)",
                      display: "block",
                      marginBottom: 6,
                    }}
                  >
                    Name
                  </label>
                  <input
                    className="input"
                    placeholder="John Doe"
                    value={form.name}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, name: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label
                    style={{
                      fontSize: 13,
                      fontWeight: 500,
                      color: "var(--text-secondary)",
                      display: "block",
                      marginBottom: 6,
                    }}
                  >
                    Email
                  </label>
                  <input
                    className="input"
                    type="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, email: e.target.value }))
                    }
                  />
                </div>
              </div>
              <div>
                <label
                  style={{
                    fontSize: 13,
                    fontWeight: 500,
                    color: "var(--text-secondary)",
                    display: "block",
                    marginBottom: 6,
                  }}
                >
                  Message
                </label>
                <textarea
                  className="input"
                  rows={5}
                  placeholder="Tell me about your project…"
                  value={form.message}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, message: e.target.value }))
                  }
                  style={{ resize: "vertical" }}
                />
              </div>
              <button
                onClick={handle}
                className="btn btn-primary"
                style={{
                  fontSize: 15,
                  padding: "13px",
                  width: "100%",
                  justifyContent: "center",
                }}
                disabled={!form.name || !form.email || !form.message}
              >
                Send Message →
              </button>
            </div>
          )}
        </div>
        <div
          style={{
            display: "flex",
            gap: 12,
            justifyContent: "center",
            flexWrap: "wrap",
            marginTop: 28,
          }}
        >
          {["hello@johndoe.dev", "+1 (555) 123-4567", "San Francisco, CA"].map(
            (label) => (
              <span
                key={label}
                style={{
                  fontSize: 13,
                  color: "var(--text-muted)",
                  background: "var(--bg-card)",
                  border: "1px solid var(--border-default)",
                  borderRadius: "var(--radius-md)",
                  padding: "7px 16px",
                }}
              >
                {label}
              </span>
            ),
          )}
        </div>
      </div>
    </section>
  );
}
