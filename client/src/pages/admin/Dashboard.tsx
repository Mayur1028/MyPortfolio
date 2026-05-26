// src/pages/admin/Dashboard.tsx
// Admin Dashboard — overview of all portfolio data
// Aligned with AdminLayout, fully mobile responsive

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  profileApi,
  blogApi,
  productsApi,
  projectsApi,
  experienceApi,
  educationApi,
  skillsApi,
  testimonialsApi,
  messagesApi,
} from "../../services/api";
import type {
  Profile,
  BlogPost,
  Product,
  Project,
  Experience,
  Message,
} from "../../types";

// ─────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────

interface DashboardData {
  profile: Profile | null;
  blogs: BlogPost[];
  products: Product[];
  projects: Project[];
  experiences: Experience[];
  messages: Message[];
  skillCategoryCount: number;
  educationCount: number;
  testimonialCount: number;
}

function formatDate(iso: string) {
  if (!iso) return "—";
  const d = new Date(iso);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatNumber(n: number) {
  if (n >= 1000) return (n / 1000).toFixed(1) + "k";
  return n.toString();
}

// ─────────────────────────────────────────────────────────────────
// Hooks
// ─────────────────────────────────────────────────────────────────

function useDashboard() {
  const [data, setData] = useState<DashboardData>({
    profile: null,
    blogs: [],
    products: [],
    projects: [],
    experiences: [],
    messages: [],
    skillCategoryCount: 0,
    educationCount: 0,
    testimonialCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [
          profileRes,
          blogsRes,
          productsRes,
          projectsRes,
          expRes,
          skillsRes,
          eduRes,
          testiRes,
          msgRes,
        ] = await Promise.allSettled([
          profileApi.get(),
          blogApi.getAll(),
          productsApi.getAll(),
          projectsApi.getAll(),
          experienceApi.getAll(),
          skillsApi.getCategories(),
          educationApi.getAll(),
          testimonialsApi.getAll(),
          messagesApi.getAll(),
        ]);

        if (cancelled) return;

        setData({
          profile:
            profileRes.status === "fulfilled"
              ? (profileRes.value.data.data ?? null)
              : null,
          blogs:
            blogsRes.status === "fulfilled"
              ? (blogsRes.value.data.data ?? [])
              : [],
          products:
            productsRes.status === "fulfilled"
              ? (productsRes.value.data.data ?? [])
              : [],
          projects:
            projectsRes.status === "fulfilled"
              ? (projectsRes.value.data.data ?? [])
              : [],
          experiences:
            expRes.status === "fulfilled" ? (expRes.value.data.data ?? []) : [],
          skillCategoryCount:
            skillsRes.status === "fulfilled"
              ? (skillsRes.value.data.data?.filter(
                  (c: any) => c.title !== "__pool__",
                ).length ?? 0)
              : 0,
          educationCount:
            eduRes.status === "fulfilled"
              ? (eduRes.value.data.data?.length ?? 0)
              : 0,
          testimonialCount:
            testiRes.status === "fulfilled"
              ? (testiRes.value.data.data?.length ?? 0)
              : 0,
          messages:
            msgRes.status === "fulfilled" ? (msgRes.value.data.data ?? []) : [],
        });
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return { data, loading, error };
}

// ─────────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────────

function StatCard({
  icon,
  label,
  value,
  sub,
  color,
  href,
  loading,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  sub?: string;
  color: string;
  href?: string;
  loading?: boolean;
}) {
  const navigate = useNavigate();
  return (
    <div
      className={`ds-stat${href ? " ds-stat-link" : ""}`}
      onClick={() => href && navigate(href)}
      style={{ "--stat-color": color } as React.CSSProperties}
    >
      <div className="ds-stat-icon">{icon}</div>
      <div className="ds-stat-body">
        {loading ? (
          <div
            className="ds-sk"
            style={{ width: 52, height: 28, borderRadius: 6 }}
          />
        ) : (
          <div className="ds-stat-value">{value}</div>
        )}
        <div className="ds-stat-label">{label}</div>
        {sub && <div className="ds-stat-sub">{sub}</div>}
      </div>
      {href && (
        <div className="ds-stat-arrow">
          <ArrowRightIcon />
        </div>
      )}
    </div>
  );
}

function SectionCard({
  title,
  icon,
  href,
  children,
  loading,
}: {
  title: string;
  icon: React.ReactNode;
  href?: string;
  children: React.ReactNode;
  loading?: boolean;
}) {
  const navigate = useNavigate();
  return (
    <div className="ds-card">
      <div className="ds-card-header">
        <div className="ds-card-title">
          <span className="ds-card-icon">{icon}</span>
          <span>{title}</span>
        </div>
        {href && (
          <button className="ds-card-link" onClick={() => navigate(href)}>
            View all <ArrowRightIcon />
          </button>
        )}
      </div>
      <div className="ds-card-body">
        {loading ? (
          <div className="ds-card-loading">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="ds-sk-row">
                <div
                  className="ds-sk"
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 8,
                    flexShrink: 0,
                  }}
                />
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    gap: 6,
                  }}
                >
                  <div className="ds-sk" style={{ width: "70%", height: 14 }} />
                  <div className="ds-sk" style={{ width: "45%", height: 11 }} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          children
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// MAIN DASHBOARD
// ─────────────────────────────────────────────────────────────────

export default function Dashboard() {
  const { data, loading } = useDashboard();
  const navigate = useNavigate();

  const {
    profile,
    blogs,
    products,
    projects,
    experiences,
    messages,
    skillCategoryCount,
    educationCount,
    testimonialCount,
  } = data;

  const publishedBlogs = blogs.filter((b) => b.published).length;
  const publishedProjects = projects.filter((p) => (p as any).featured).length;
  const unreadMessages = messages.filter((m) => !m.read).length;
  const totalViews = blogs.reduce((a, b) => a + ((b as any).views ?? 0), 0);
  const totalLikes = blogs.reduce((a, b) => a + ((b as any).likes ?? 0), 0);
  const totalSales = products.reduce((a, p) => a + ((p as any).sales ?? 0), 0);

  const recentBlogs = [...blogs]
    .sort(
      (a, b) =>
        new Date((b as any).createdAt).getTime() -
        new Date((a as any).createdAt).getTime(),
    )
    .slice(0, 5);

  const recentMessages = [...messages]
    .sort(
      (a, b) =>
        new Date((b as any).createdAt).getTime() -
        new Date((a as any).createdAt).getTime(),
    )
    .slice(0, 5);

  const recentProjects = [...projects]
    .sort(
      (a, b) =>
        new Date((b as any).createdAt).getTime() -
        new Date((a as any).createdAt).getTime(),
    )
    .slice(0, 4);

  const CATEGORY_COLORS: Record<string, string> = {
    Tutorial: "#818cf8",
    "Web Dev": "#38bdf8",
    DevOps: "#34d399",
    Career: "#f59e0b",
    AI: "#a78bfa",
    Design: "#f472b6",
    Security: "#fb923c",
    "Open Source": "#4ade80",
    General: "#94a3b8",
  };

  return (
    <>
      <style>{CSS}</style>
      <div className="ds">
        {/* ── Welcome banner ── */}
        <div className="ds-welcome">
          <div className="ds-welcome-left">
            <div className="ds-welcome-avatar">
              {profile?.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.name}
                  className="ds-avatar-img"
                />
              ) : (
                <div className="ds-avatar-initials">
                  {profile?.name?.slice(0, 2).toUpperCase() ?? "AD"}
                </div>
              )}
              {profile?.isAvailable && (
                <span className="ds-avail-dot" title="Available" />
              )}
            </div>
            <div>
              <h1 className="ds-welcome-title">
                {loading
                  ? "Loading…"
                  : `Welcome back, ${profile?.name?.split(" ")[0] ?? "Admin"}`}
              </h1>
              <p className="ds-welcome-sub">
                {loading
                  ? "Fetching your portfolio data…"
                  : profile?.isAvailable
                    ? `🟢 Available · ${profile.availability}`
                    : "🔴 Currently unavailable"}
              </p>
            </div>
          </div>
          <div className="ds-welcome-right">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="ds-view-site-btn"
            >
              <ExternalIcon /> View Site
            </a>
          </div>
        </div>

        {/* ── Primary stats ── */}
        <div className="ds-stats-primary">
          <StatCard
            icon={<BlogIcon />}
            label="Blog Posts"
            value={blogs.length}
            sub={`${publishedBlogs} published`}
            color="#818cf8"
            href="/admin/blog"
            loading={loading}
          />
          <StatCard
            icon={<ProjectIcon />}
            label="Projects"
            value={projects.length}
            sub={`${publishedProjects} featured`}
            color="#38bdf8"
            href="/admin/projects"
            loading={loading}
          />
          <StatCard
            icon={<ProductIcon />}
            label="Products"
            value={products.length}
            sub={`${totalSales} total sales`}
            color="#34d399"
            href="/admin/products"
            loading={loading}
          />
          <StatCard
            icon={<MessageIcon />}
            label="Messages"
            value={messages.length}
            sub={unreadMessages > 0 ? `${unreadMessages} unread` : "All read"}
            color={unreadMessages > 0 ? "#f59e0b" : "#94a3b8"}
            href="/admin/messages"
            loading={loading}
          />
        </div>

        {/* ── Secondary stats ── */}
        <div className="ds-stats-secondary">
          <StatCard
            icon={<EyeIcon />}
            label="Total Views"
            value={formatNumber(totalViews)}
            color="#a78bfa"
            loading={loading}
          />
          <StatCard
            icon={<HeartIcon />}
            label="Total Likes"
            value={totalLikes}
            color="#f472b6"
            loading={loading}
          />
          <StatCard
            icon={<SkillIcon />}
            label="Skill Groups"
            value={skillCategoryCount}
            color="#fb923c"
            href="/admin/skills"
            loading={loading}
          />
          <StatCard
            icon={<ExpIcon />}
            label="Experiences"
            value={experiences.length}
            color="#4ade80"
            href="/admin/experience"
            loading={loading}
          />
          <StatCard
            icon={<EduIcon />}
            label="Education"
            value={educationCount}
            color="#38bdf8"
            href="/admin/education"
            loading={loading}
          />
          <StatCard
            icon={<TestiIcon />}
            label="Testimonials"
            value={testimonialCount}
            color="#fbbf24"
            href="/admin/testimonials"
            loading={loading}
          />
        </div>

        {/* ── Profile quick-view ── */}
        {!loading && profile && (
          <div className="ds-profile-bar">
            <div className="ds-pb-section">
              <span className="ds-pb-label">Location</span>
              <span className="ds-pb-val">📍 {profile.location}</span>
            </div>
            <div className="ds-pb-sep" />
            <div className="ds-pb-section">
              <span className="ds-pb-label">Experience</span>
              <span className="ds-pb-val">
                🏆 {(profile as any).yearsExperience}+ years
              </span>
            </div>
            <div className="ds-pb-sep" />
            <div className="ds-pb-section">
              <span className="ds-pb-label">Projects Done</span>
              <span className="ds-pb-val">
                🚀 {(profile as any).projectsCompleted}+
              </span>
            </div>
            <div className="ds-pb-sep" />
            <div className="ds-pb-section">
              <span className="ds-pb-label">Happy Clients</span>
              <span className="ds-pb-val">
                😊 {(profile as any).happyClients}+
              </span>
            </div>
            <div className="ds-pb-sep" />
            <div className="ds-pb-section">
              <span className="ds-pb-label">Products Sold</span>
              <span className="ds-pb-val">
                💰 {(profile as any).productsSold}+
              </span>
            </div>
            <div className="ds-pb-sep" />
            <button
              className="ds-pb-edit"
              onClick={() => navigate("/admin/profile")}
            >
              <EditIcon /> Edit Profile
            </button>
          </div>
        )}

        {/* ── Main grid ── */}
        <div className="ds-grid">
          {/* Recent Blog Posts */}
          <SectionCard
            title="Recent Blog Posts"
            icon={<BlogIcon />}
            href="/admin/blog"
            loading={loading}
          >
            {recentBlogs.length === 0 ? (
              <div className="ds-empty">
                No blog posts yet.{" "}
                <button
                  className="ds-empty-link"
                  onClick={() => navigate("/admin/blog")}
                >
                  Create one →
                </button>
              </div>
            ) : (
              <div className="ds-list">
                {recentBlogs.map((post) => {
                  const cc = CATEGORY_COLORS[post.category] ?? "#94a3b8";
                  return (
                    <div key={post.id} className="ds-list-item">
                      <div
                        className="ds-list-thumb"
                        style={{
                          background: (post as any).coverImage
                            ? `url(${(post as any).coverImage}) center/cover`
                            : `linear-gradient(135deg, ${cc}22, ${cc}11)`,
                          border: `1px solid ${cc}22`,
                        }}
                      >
                        {!(post as any).coverImage && (
                          <span style={{ fontSize: 14 }}>📝</span>
                        )}
                      </div>
                      <div className="ds-list-info">
                        <span className="ds-list-title">{post.title}</span>
                        <div className="ds-list-meta">
                          <span
                            className="ds-cat-pill"
                            style={{
                              color: cc,
                              background: `${cc}18`,
                              border: `1px solid ${cc}28`,
                            }}
                          >
                            {post.category}
                          </span>
                          <span className="ds-list-date">
                            {formatDate((post as any).createdAt)}
                          </span>
                          <span
                            className={`ds-status-dot ${post.published ? "pub" : "dft"}`}
                          >
                            {post.published ? "●" : "○"}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </SectionCard>

          {/* Recent Messages */}
          <SectionCard
            title="Recent Messages"
            icon={<MessageIcon />}
            href="/admin/messages"
            loading={loading}
          >
            {recentMessages.length === 0 ? (
              <div className="ds-empty">No messages yet.</div>
            ) : (
              <div className="ds-list">
                {recentMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`ds-list-item${!msg.read ? " ds-list-unread" : ""}`}
                  >
                    <div className="ds-msg-avatar">
                      {msg.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="ds-list-info">
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                        }}
                      >
                        <span className="ds-list-title">{msg.name}</span>
                        {!msg.read && (
                          <span className="ds-unread-badge">New</span>
                        )}
                      </div>
                      <div className="ds-list-meta">
                        <span
                          style={{
                            fontSize: 11,
                            color: "var(--text-faint)",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            maxWidth: 180,
                          }}
                        >
                          {msg.subject}
                        </span>
                        <span className="ds-list-date">
                          {formatDate((msg as any).createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          {/* Recent Projects */}
          <SectionCard
            title="Recent Projects"
            icon={<ProjectIcon />}
            href="/admin/projects"
            loading={loading}
          >
            {recentProjects.length === 0 ? (
              <div className="ds-empty">
                No projects yet.{" "}
                <button
                  className="ds-empty-link"
                  onClick={() => navigate("/admin/projects")}
                >
                  Add one →
                </button>
              </div>
            ) : (
              <div className="ds-proj-grid">
                {recentProjects.map((proj) => (
                  <div key={proj.id} className="ds-proj-card">
                    <div
                      className="ds-proj-thumb"
                      style={{
                        background: (proj as any).imageUrl
                          ? `url(${(proj as any).imageUrl}) center/cover`
                          : "linear-gradient(135deg, var(--bg-elevated), var(--bg-card))",
                      }}
                    >
                      {!(proj as any).imageUrl && <FolderIcon />}
                      {(proj as any).featured && (
                        <span className="ds-featured-badge">⭐</span>
                      )}
                    </div>
                    <div className="ds-proj-info">
                      <span className="ds-proj-title">{proj.title}</span>
                      <span className="ds-proj-cat">{proj.category}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          {/* Products overview */}
          <SectionCard
            title="Products"
            icon={<ProductIcon />}
            href="/admin/products"
            loading={loading}
          >
            {products.length === 0 ? (
              <div className="ds-empty">
                No products yet.{" "}
                <button
                  className="ds-empty-link"
                  onClick={() => navigate("/admin/products")}
                >
                  Add one →
                </button>
              </div>
            ) : (
              <div className="ds-list">
                {products.slice(0, 5).map((prod) => (
                  <div key={prod.id} className="ds-list-item">
                    <div
                      className="ds-list-thumb"
                      style={{
                        background: (prod as any).previewImages?.[0]
                          ? `url(${(prod as any).previewImages[0]}) center/cover`
                          : "linear-gradient(135deg, #34d39922, #34d39911)",
                        border: "1px solid #34d39922",
                      }}
                    >
                      {!(prod as any).previewImages?.[0] && (
                        <span style={{ fontSize: 14 }}>📦</span>
                      )}
                    </div>
                    <div className="ds-list-info">
                      <span className="ds-list-title">{prod.title}</span>
                      <div className="ds-list-meta">
                        <span className="ds-price-tag">
                          ${(prod as any).price?.toFixed(2)}
                        </span>
                        <span
                          style={{ fontSize: 11, color: "var(--text-faint)" }}
                        >
                          {(prod as any).sales ?? 0} sales
                        </span>
                        {(prod as any).badge && (
                          <span className="ds-prod-badge">
                            {(prod as any).badge}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          {/* Experience timeline */}
          <SectionCard
            title="Experience"
            icon={<ExpIcon />}
            href="/admin/experience"
            loading={loading}
          >
            {experiences.length === 0 ? (
              <div className="ds-empty">No experience entries yet.</div>
            ) : (
              <div className="ds-exp-list">
                {experiences.slice(0, 4).map((exp, i) => (
                  <div key={exp.id} className="ds-exp-item">
                    <div className="ds-exp-dot" />
                    {i < experiences.length - 1 && i < 3 && (
                      <div className="ds-exp-line" />
                    )}
                    <div className="ds-exp-info">
                      <span className="ds-exp-title">{exp.title}</span>
                      <span className="ds-exp-company">{exp.company}</span>
                      <span className="ds-exp-period">{exp.period}</span>
                      <span className="ds-type-pill">{exp.type}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          {/* Quick actions */}
          <div className="ds-card ds-actions-card">
            <div className="ds-card-header">
              <div className="ds-card-title">
                <span className="ds-card-icon">
                  <ZapIcon />
                </span>
                <span>Quick Actions</span>
              </div>
            </div>
            <div className="ds-card-body">
              <div className="ds-actions-grid">
                {[
                  {
                    label: "New Blog Post",
                    icon: "✍️",
                    href: "/admin/blog",
                    color: "#818cf8",
                  },
                  {
                    label: "Add Project",
                    icon: "🚀",
                    href: "/admin/projects",
                    color: "#38bdf8",
                  },
                  {
                    label: "Add Product",
                    icon: "📦",
                    href: "/admin/products",
                    color: "#34d399",
                  },
                  {
                    label: "Edit Profile",
                    icon: "👤",
                    href: "/admin/profile",
                    color: "#f59e0b",
                  },
                  {
                    label: "View Messages",
                    icon: "💬",
                    href: "/admin/messages",
                    color: unreadMessages > 0 ? "#f59e0b" : "#94a3b8",
                  },
                  {
                    label: "Manage Skills",
                    icon: "🛠️",
                    href: "/admin/skills",
                    color: "#fb923c",
                  },
                  {
                    label: "Testimonials",
                    icon: "⭐",
                    href: "/admin/testimonials",
                    color: "#fbbf24",
                  },
                  {
                    label: "Settings",
                    icon: "⚙️",
                    href: "/admin/settings",
                    color: "#94a3b8",
                  },
                ].map((a) => (
                  <button
                    key={a.href}
                    className="ds-action-btn"
                    onClick={() => navigate(a.href)}
                    style={{ "--action-color": a.color } as React.CSSProperties}
                  >
                    <span className="ds-action-icon">{a.icon}</span>
                    <span className="ds-action-label">{a.label}</span>
                    {a.href === "/admin/messages" && unreadMessages > 0 && (
                      <span className="ds-action-badge">{unreadMessages}</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── Blog analytics strip ── */}
        {!loading && blogs.length > 0 && (
          <div className="ds-card">
            <div className="ds-card-header">
              <div className="ds-card-title">
                <span className="ds-card-icon">
                  <ChartIcon />
                </span>
                <span>Blog Analytics</span>
              </div>
              <button
                className="ds-card-link"
                onClick={() => navigate("/admin/blog")}
              >
                Manage <ArrowRightIcon />
              </button>
            </div>
            <div className="ds-card-body">
              <div className="ds-analytics-grid">
                {blogs.slice(0, 6).map((post) => {
                  const cc = CATEGORY_COLORS[post.category] ?? "#94a3b8";
                  const maxViews = Math.max(
                    ...blogs.map((b) => (b as any).views ?? 0),
                    1,
                  );
                  const pct = Math.max(
                    4,
                    Math.round((((post as any).views ?? 0) / maxViews) * 100),
                  );
                  return (
                    <div key={post.id} className="ds-analytics-row">
                      <span className="ds-an-title">
                        {post.title.length > 32
                          ? post.title.slice(0, 32) + "…"
                          : post.title}
                      </span>
                      <div className="ds-an-bar-wrap">
                        <div
                          className="ds-an-bar"
                          style={{ width: `${pct}%`, background: cc }}
                        />
                      </div>
                      <span className="ds-an-views">
                        {formatNumber((post as any).views ?? 0)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ── Section visibility status ── */}
        {!loading && profile && (
          <div className="ds-card">
            <div className="ds-card-header">
              <div className="ds-card-title">
                <span className="ds-card-icon">
                  <VisIcon />
                </span>
                <span>Section Visibility</span>
              </div>
              <button
                className="ds-card-link"
                onClick={() => navigate("/admin/profile")}
              >
                Edit Profile <ArrowRightIcon />
              </button>
            </div>
            <div className="ds-card-body">
              <div className="ds-vis-grid">
                {[
                  { label: "Blog", on: (profile as any).showBlog !== false },
                  { label: "Store", on: (profile as any).showStore !== false },
                  { label: "Profile", on: true },
                  { label: "Contact", on: true },
                ].map((s) => (
                  <div
                    key={s.label}
                    className={`ds-vis-item ${s.on ? "on" : "off"}`}
                  >
                    <span className="ds-vis-dot">{s.on ? "●" : "○"}</span>
                    <span>{s.label}</span>
                    <span className="ds-vis-status">
                      {s.on ? "Visible" : "Hidden"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────
// CSS
// ─────────────────────────────────────────────────────────────────

const CSS = `
/* ── Page shell ── */
.ds {
  display: flex; flex-direction: column; gap: 16px;
  max-width: 1400px; animation: ds-in 0.3s ease;
}
@keyframes ds-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
@keyframes ds-spin { to { transform: rotate(360deg); } }
@keyframes ds-shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

/* ── Welcome ── */
.ds-welcome {
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  background: var(--bg-card); border: 1px solid var(--border-default);
  border-radius: var(--radius-lg); padding: 14px 16px; flex-wrap: wrap;
}
@media (min-width: 640px) { .ds-welcome { padding: 18px 22px; } }
.ds-welcome-left { display: flex; align-items: center; gap: 12px; }
.ds-welcome-avatar { position: relative; flex-shrink: 0; }
.ds-avatar-img { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; border: 2px solid var(--border-default); display: block; }
.ds-avatar-initials {
  width: 48px; height: 48px; border-radius: 50%;
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-cyan, #38bdf8));
  display: flex; align-items: center; justify-content: center;
  font-size: 16px; font-weight: 700; color: #fff; letter-spacing: 0.04em;
}
.ds-avail-dot {
  position: absolute; bottom: 1px; right: 1px;
  width: 12px; height: 12px; border-radius: 50%;
  background: #22c55e; border: 2px solid var(--bg-card);
}
.ds-welcome-title { font-size: 16px; font-weight: 700; color: var(--text-primary); margin: 0 0 2px; letter-spacing: -0.02em; }
@media (min-width: 480px) { .ds-welcome-title { font-size: 18px; } }
.ds-welcome-sub { font-size: 12px; color: var(--text-muted); margin: 0; }
.ds-welcome-right { flex-shrink: 0; }
.ds-view-site-btn {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 7px 14px; border-radius: var(--radius-md);
  font-size: 13px; font-weight: 500; text-decoration: none;
  background: var(--bg-surface); color: var(--text-secondary);
  border: 1px solid var(--border-default); transition: all 150ms;
}
.ds-view-site-btn:hover { background: var(--bg-elevated); color: var(--text-primary); border-color: var(--border-strong); }

/* ── Stat cards ── */
.ds-stats-primary {
  display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px;
}
@media (min-width: 640px) { .ds-stats-primary { grid-template-columns: repeat(4, 1fr); } }

.ds-stats-secondary {
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px;
}
@media (min-width: 640px) { .ds-stats-secondary { grid-template-columns: repeat(6, 1fr); } }
@media (max-width: 360px) { .ds-stats-secondary { grid-template-columns: repeat(2, 1fr); } }

.ds-stat {
  background: var(--bg-card); border: 1px solid var(--border-default);
  border-radius: var(--radius-lg); padding: 12px 12px 10px;
  display: flex; align-items: flex-start; gap: 10px;
  transition: border-color 150ms, box-shadow 150ms;
  position: relative; overflow: hidden;
}
.ds-stat::before {
  content: ""; position: absolute; top: 0; left: 0; right: 0; height: 2px;
  background: var(--stat-color, var(--accent-primary)); opacity: 0.7;
}
.ds-stat-link { cursor: pointer; }
.ds-stat-link:hover { border-color: var(--border-strong); box-shadow: var(--shadow-sm, 0 1px 8px rgba(0,0,0,0.08)); }

.ds-stat-icon {
  width: 32px; height: 32px; border-radius: 8px; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  background: color-mix(in srgb, var(--stat-color, var(--accent-primary)) 15%, transparent);
  color: var(--stat-color, var(--accent-primary));
}
.ds-stat-body { flex: 1; min-width: 0; }
.ds-stat-value { font-size: 20px; font-weight: 700; color: var(--text-primary); font-family: var(--font-mono, monospace); line-height: 1; margin-bottom: 2px; }
.ds-stat-label { font-size: 11px; color: var(--text-muted); font-weight: 500; }
.ds-stat-sub { font-size: 10px; color: var(--text-faint); margin-top: 2px; }
.ds-stat-arrow { color: var(--text-faint); flex-shrink: 0; margin-top: 6px; }
@media (min-width: 640px) { .ds-stat-value { font-size: 22px; } }

/* ── Profile bar ── */
.ds-profile-bar {
  background: var(--bg-card); border: 1px solid var(--border-default);
  border-radius: var(--radius-lg); padding: 12px 16px;
  display: flex; align-items: center; gap: 0; overflow-x: auto; flex-wrap: wrap;
  gap: 8px;
}
.ds-pb-section { display: flex; flex-direction: column; gap: 2px; flex-shrink: 0; padding: 0 12px; }
.ds-pb-section:first-child { padding-left: 0; }
.ds-pb-label { font-size: 10px; color: var(--text-faint); text-transform: uppercase; letter-spacing: 0.07em; font-weight: 600; }
.ds-pb-val { font-size: 13px; color: var(--text-primary); font-weight: 500; white-space: nowrap; }
.ds-pb-sep { width: 1px; height: 32px; background: var(--border-subtle); flex-shrink: 0; }
.ds-pb-edit {
  margin-left: auto; display: inline-flex; align-items: center; gap: 5px;
  padding: 6px 12px; border-radius: var(--radius-md); border: 1px solid var(--border-default);
  background: var(--bg-surface); color: var(--text-secondary); font-size: 12px; font-weight: 500;
  font-family: var(--font-sans); cursor: pointer; transition: all 150ms; white-space: nowrap; flex-shrink: 0;
}
.ds-pb-edit:hover { background: var(--bg-elevated); color: var(--text-primary); }

/* ── Main grid ── */
.ds-grid {
  display: grid; grid-template-columns: 1fr; gap: 14px;
}
@media (min-width: 768px) { .ds-grid { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 1200px) { .ds-grid { grid-template-columns: repeat(3, 1fr); } }

/* ── Card ── */
.ds-card {
  background: var(--bg-card); border: 1px solid var(--border-default);
  border-radius: var(--radius-lg); overflow: hidden;
}
.ds-card-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 12px 14px; border-bottom: 1px solid var(--border-subtle); gap: 8px;
}
.ds-card-title { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 600; color: var(--text-primary); }
.ds-card-icon { color: var(--text-muted); display: flex; flex-shrink: 0; }
.ds-card-link {
  display: inline-flex; align-items: center; gap: 4px;
  font-size: 12px; color: var(--accent-primary-h, #818cf8); font-weight: 500;
  background: none; border: none; cursor: pointer; font-family: var(--font-sans);
  padding: 0; transition: opacity 150ms;
}
.ds-card-link:hover { opacity: 0.75; }
.ds-card-body { padding: 12px 14px; }

/* Card loading */
.ds-card-loading { display: flex; flex-direction: column; gap: 12px; }
.ds-sk-row { display: flex; align-items: center; gap: 10px; }
.ds-sk {
  background: linear-gradient(90deg, var(--bg-elevated) 25%, var(--bg-surface) 50%, var(--bg-elevated) 75%);
  background-size: 200% 100%; animation: ds-shimmer 1.4s ease-in-out infinite; border-radius: 4px;
}

/* ── List items ── */
.ds-list { display: flex; flex-direction: column; gap: 8px; }
.ds-list-item {
  display: flex; align-items: center; gap: 10px;
  padding: 7px 8px; border-radius: var(--radius-md);
  border: 1px solid transparent; transition: all 150ms;
}
.ds-list-item:hover { background: var(--bg-surface); border-color: var(--border-subtle); }
.ds-list-unread { background: rgba(245,158,11,0.05); border-color: rgba(245,158,11,0.15) !important; }
.ds-list-thumb {
  width: 36px; height: 36px; border-radius: 8px; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center; overflow: hidden;
  background: var(--bg-elevated);
}
.ds-list-info { flex: 1; min-width: 0; }
.ds-list-title { font-size: 13px; font-weight: 500; color: var(--text-primary); display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ds-list-meta { display: flex; align-items: center; gap: 6px; margin-top: 3px; flex-wrap: wrap; }
.ds-list-date { font-size: 10px; color: var(--text-faint); margin-left: auto; white-space: nowrap; }
.ds-cat-pill { font-size: 9px; font-weight: 700; padding: 1px 6px; border-radius: 99px; }
.ds-status-dot { font-size: 10px; }
.ds-status-dot.pub { color: #22c55e; }
.ds-status-dot.dft { color: var(--text-faint); }

/* Message avatar */
.ds-msg-avatar {
  width: 36px; height: 36px; border-radius: 50%; flex-shrink: 0;
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-cyan, #38bdf8));
  display: flex; align-items: center; justify-content: center;
  font-size: 11px; font-weight: 700; color: #fff; letter-spacing: 0.04em;
}
.ds-unread-badge {
  font-size: 9px; font-weight: 700; padding: 2px 6px; border-radius: 99px;
  background: rgba(245,158,11,0.15); border: 1px solid rgba(245,158,11,0.3); color: #f59e0b;
}

/* Price tag */
.ds-price-tag {
  font-size: 11px; font-weight: 700; color: #34d399;
  font-family: var(--font-mono, monospace);
}
.ds-prod-badge {
  font-size: 9px; font-weight: 700; padding: 1px 6px; border-radius: 99px;
  background: rgba(251,191,36,0.15); border: 1px solid rgba(251,191,36,0.3); color: #f59e0b;
}

/* ── Projects grid ── */
.ds-proj-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
.ds-proj-card {
  border-radius: var(--radius-md); overflow: hidden;
  border: 1px solid var(--border-default); transition: border-color 150ms;
}
.ds-proj-card:hover { border-color: var(--border-strong); }
.ds-proj-thumb {
  height: 72px; display: flex; align-items: center; justify-content: center;
  color: var(--text-faint); position: relative;
}
.ds-featured-badge { position: absolute; top: 5px; right: 5px; font-size: 12px; }
.ds-proj-info { padding: 7px 9px; }
.ds-proj-title { font-size: 12px; font-weight: 600; color: var(--text-primary); display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ds-proj-cat { font-size: 10px; color: var(--text-faint); }

/* ── Experience timeline ── */
.ds-exp-list { display: flex; flex-direction: column; gap: 0; padding-left: 4px; }
.ds-exp-item { display: flex; gap: 12px; padding-bottom: 14px; position: relative; }
.ds-exp-dot {
  width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; margin-top: 3px;
  background: var(--accent-primary); border: 2px solid var(--bg-card);
  box-shadow: 0 0 0 2px var(--accent-primary);
}
.ds-exp-line {
  position: absolute; left: 4px; top: 14px; bottom: 0; width: 1px;
  background: var(--border-subtle);
}
.ds-exp-info { flex: 1; min-width: 0; }
.ds-exp-title { font-size: 13px; font-weight: 600; color: var(--text-primary); display: block; }
.ds-exp-company { font-size: 12px; color: var(--text-muted); display: block; }
.ds-exp-period { font-size: 11px; color: var(--text-faint); display: block; margin: 2px 0; }
.ds-type-pill {
  display: inline-block; font-size: 9px; font-weight: 700; padding: 1px 6px; border-radius: 99px;
  background: var(--accent-primary-10, rgba(99,102,241,0.1));
  color: var(--accent-primary-h, #818cf8);
  border: 1px solid var(--accent-primary-20, rgba(99,102,241,0.2));
}

/* ── Quick actions ── */
.ds-actions-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
@media (min-width: 480px) { .ds-actions-grid { grid-template-columns: repeat(4, 1fr); } }
@media (min-width: 1200px) { .ds-actions-grid { grid-template-columns: repeat(2, 1fr); } }

.ds-action-btn {
  display: flex; flex-direction: column; align-items: center; gap: 6px;
  padding: 14px 8px; border-radius: var(--radius-md);
  border: 1px solid var(--border-default); background: var(--bg-surface);
  cursor: pointer; font-family: var(--font-sans); transition: all 150ms;
  position: relative;
}
.ds-action-btn:hover {
  background: var(--bg-elevated); border-color: var(--action-color, var(--border-strong));
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--action-color, var(--accent-primary)) 15%, transparent);
}
.ds-action-icon { font-size: 22px; }
.ds-action-label { font-size: 11px; font-weight: 500; color: var(--text-secondary); text-align: center; line-height: 1.3; }
.ds-action-badge {
  position: absolute; top: 6px; right: 6px;
  min-width: 18px; height: 18px; border-radius: 99px; padding: 0 5px;
  background: #f59e0b; color: #000; font-size: 10px; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
}

/* ── Analytics ── */
.ds-analytics-grid { display: flex; flex-direction: column; gap: 10px; }
.ds-analytics-row { display: flex; align-items: center; gap: 10px; }
.ds-an-title { font-size: 12px; color: var(--text-secondary); width: 180px; flex-shrink: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
@media (max-width: 480px) { .ds-an-title { width: 100px; font-size: 11px; } }
.ds-an-bar-wrap { flex: 1; height: 8px; background: var(--bg-elevated); border-radius: 99px; overflow: hidden; }
.ds-an-bar { height: 100%; border-radius: 99px; transition: width 0.6s ease; min-width: 4px; }
.ds-an-views { font-size: 11px; color: var(--text-faint); font-family: var(--font-mono, monospace); width: 36px; text-align: right; flex-shrink: 0; }

/* ── Visibility ── */
.ds-vis-grid { display: flex; gap: 10px; flex-wrap: wrap; }
.ds-vis-item {
  display: flex; align-items: center; gap: 7px;
  padding: 8px 14px; border-radius: var(--radius-md); border: 1px solid;
  font-size: 13px; font-weight: 500;
}
.ds-vis-item.on  { color: #22c55e; background: rgba(34,197,94,0.08); border-color: rgba(34,197,94,0.2); }
.ds-vis-item.off { color: var(--text-faint); background: var(--bg-surface); border-color: var(--border-default); }
.ds-vis-dot { font-size: 10px; }
.ds-vis-status { font-size: 11px; opacity: 0.7; }

/* ── Empty states ── */
.ds-empty { font-size: 13px; color: var(--text-faint); text-align: center; padding: 20px 0; }
.ds-empty-link {
  color: var(--accent-primary-h, #818cf8); font-size: 13px; font-weight: 500;
  background: none; border: none; cursor: pointer; font-family: var(--font-sans);
  text-decoration: underline;
}
`;

// ─── Icons ───────────────────────────────────────────────────────
function BlogIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  );
}
function ProjectIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
    </svg>
  );
}
function ProductIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  );
}
function MessageIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}
function EyeIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
function HeartIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}
function SkillIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}
function ExpIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
    </svg>
  );
}
function EduIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}
function TestiIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}
function ChartIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  );
}
function VisIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
function ZapIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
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
    >
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}
function ArrowRightIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}
function EditIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}
function FolderIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
    </svg>
  );
}
