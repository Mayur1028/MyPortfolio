// src/pages/admin/Blog.tsx
// Admin blog management — list, create, edit, delete, publish/draft

import { useState, useRef } from "react";
import {
  useAdminBlogs,
  useCreateBlogPost,
  useUpdateBlogPost,
  useDeleteBlogPost,
} from "../../hooks/useBlog";
import type { BlogPost } from "../../types";
import { Image, ChevronUp, ChevronDown, Link, Upload } from "lucide-react";
import { useProfile } from "../../hooks/useProfile";
import { useUpdateProfile } from "../../hooks/useProfile";

// ─── Icon wrappers (fixes "X is not defined" runtime errors) ────
function ImageIcon() {
  return <Image width={12} height={12} />;
}
function ChevronUpIcon() {
  return <ChevronUp width={14} height={14} />;
}
function ChevronDownIcon() {
  return <ChevronDown width={14} height={14} />;
}
function LinkIcon() {
  return <Link width={12} height={12} />;
}
function UploadIcon() {
  return <Upload width={12} height={12} />;
}

// ─── Section editor types ────────────────────────────────────────
interface BlogSection {
  id: string;
  heading: string;
  content: string;
  imageUrl: string;
  imageCaption: string;
  imagePreview: string; // local blob URL for preview
}

function newSection(heading = ""): BlogSection {
  return {
    id: Math.random().toString(36).slice(2),
    heading,
    content: "",
    imageUrl: "",
    imageCaption: "",
    imagePreview: "",
  };
}

// Convert sections → markdown content string
function sectionsToMarkdown(sections: BlogSection[]): string {
  return sections
    .map((s) => {
      const lines: string[] = [];
      if (s.heading.trim()) lines.push(`## ${s.heading.trim()}`);
      if (s.content.trim()) lines.push(s.content.trim());
      return lines.join("\n\n");
    })
    .filter(Boolean)
    .join("\n\n");
}

function EyeOnIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
function EyeOffIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

// Convert sections → sectionImages JSON string
function sectionsToSectionImages(sections: BlogSection[]): string {
  const imgs = sections
    .filter((s) => s.imageUrl.trim() && s.heading.trim())
    .map((s) => ({
      heading: s.heading.trim(),
      imageUrl: s.imageUrl.trim(),
      ...(s.imageCaption.trim() ? { caption: s.imageCaption.trim() } : {}),
    }));
  return JSON.stringify(imgs);
}

// Parse existing markdown + sectionImages back into sections for editing
function parseToSections(
  content: string,
  sectionImages: string,
): BlogSection[] {
  const imgs: Array<{ heading: string; imageUrl: string; caption?: string }> =
    (() => {
      try {
        return JSON.parse(sectionImages) ?? [];
      } catch {
        return [];
      }
    })();

  const raw = content ?? "";
  if (!raw.trim()) return [newSection()];

  const blocks = raw.split(/\n(?=## )/);
  const sections: BlogSection[] = blocks.map((block) => {
    const lines = block.split("\n");
    const headingLine = lines[0].startsWith("## ")
      ? lines[0].slice(3).trim()
      : "";
    const body = (headingLine ? lines.slice(1) : lines).join("\n").trim();
    const img = imgs.find((i) => i.heading === headingLine);
    return {
      id: Math.random().toString(36).slice(2),
      heading: headingLine,
      content: body,
      imageUrl: img?.imageUrl ?? "",
      imageCaption: img?.caption ?? "",
      imagePreview: img?.imageUrl ?? "",
    };
  });

  return sections.length ? sections : [newSection()];
}

// Word count across all sections
function totalWords(sections: BlogSection[]): number {
  return sections.reduce((acc, s) => {
    return acc + s.content.trim().split(/\s+/).filter(Boolean).length;
  }, 0);
}

function useToast() {
  const [t, setT] = useState<{ msg: string; ok: boolean } | null>(null);
  const show = (msg: string, ok = true) => {
    setT({ msg, ok });
    setTimeout(() => setT(null), 3000);
  };
  return { t, show };
}

// ─── Helpers ────────────────────────────────────────────────────
function formatDate(iso: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

const CATEGORIES = [
  "Tutorial",
  "Web Dev",
  "DevOps",
  "Career",
  "AI",
  "Design",
  "Security",
  "Open Source",
  "General",
];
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
function getCatColor(cat: string) {
  return CATEGORY_COLORS[cat] ?? "#94a3b8";
}

function slugify(str: string) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// ─── Empty form state ───────────────────────────────────────────
const EMPTY_FORM: Partial<BlogPost> = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  category: "Tutorial",
  tags: [],
  readTime: "",
  coverImage: "",
  sectionImages: "[]",
  authorName: "",
  authorTitle: "",
  authorAvatar: "",
  metaTitle: "",
  metaDescription: "",
  featured: false,
  published: false,
};

type FormData = typeof EMPTY_FORM;

// ─── Section editor component ────────────────────────────────────
function SectionEditor({
  section,
  index,
  total,
  onChange,
  onRemove,
  onMove,
}: {
  section: BlogSection;
  index: number;
  total: number;
  onChange: (id: string, patch: Partial<BlogSection>) => void;
  onRemove: (id: string) => void;
  onMove: (id: string, dir: "up" | "down") => void;
}) {
  const [imgMode, setImgMode] = useState<"url" | "upload">("url");
  const [expanded, setExpanded] = useState(true);
  const fileRef = useRef<HTMLInputElement>(null);
  const hasImage = !!(section.imageUrl || section.imagePreview);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const preview = URL.createObjectURL(file);
    onChange(section.id, { imagePreview: preview, imageUrl: preview });
  }

  return (
    <div className="se-card">
      {/* Card header */}
      <div className="se-card-header" onClick={() => setExpanded((v) => !v)}>
        <div className="se-card-left">
          <span className="se-index">{index + 1}</span>
          <span className="se-heading-preview">
            {section.heading.trim() || (
              <em style={{ color: "var(--text-faint)", fontStyle: "italic" }}>
                Untitled section
              </em>
            )}
          </span>
          {hasImage && (
            <span className="se-img-badge">
              <ImageIcon /> Image
            </span>
          )}
        </div>
        <div className="se-card-actions" onClick={(e) => e.stopPropagation()}>
          <button
            className="se-action-btn"
            title="Move up"
            disabled={index === 0}
            onClick={() => onMove(section.id, "up")}
          >
            <ChevronUpIcon />
          </button>
          <button
            className="se-action-btn"
            title="Move down"
            disabled={index === total - 1}
            onClick={() => onMove(section.id, "down")}
          >
            <ChevronDownIcon />
          </button>
          <button
            className="se-action-btn se-action-danger"
            title="Remove section"
            disabled={total === 1}
            onClick={() => onRemove(section.id)}
          >
            <TrashIcon />
          </button>
          <span
            className="se-chevron"
            style={{ transform: expanded ? "rotate(180deg)" : "rotate(0deg)" }}
          >
            <ChevronDownIcon />
          </span>
        </div>
      </div>

      {/* Card body */}
      {expanded && (
        <div className="se-card-body">
          {/* Heading */}
          <div className="ab-field">
            <label className="ab-label">Section Heading</label>
            <input
              className="input"
              value={section.heading}
              onChange={(e) =>
                onChange(section.id, { heading: e.target.value })
              }
              placeholder="e.g. Introduction, Why Next.js?, Conclusion…"
            />
            <p className="ab-hint">
              Becomes a ## heading and a TOC entry in the published post
            </p>
          </div>

          {/* Content */}
          <div className="ab-field">
            <label className="ab-label">Content</label>
            <textarea
              className="input se-content-area"
              value={section.content}
              onChange={(e) =>
                onChange(section.id, { content: e.target.value })
              }
              placeholder="Write the content for this section. Markdown is supported — **bold**, *italic*, `code`, lists, blockquotes…"
            />
            <p className="ab-hint">
              {section.content.trim().split(/\s+/).filter(Boolean).length} words
            </p>
          </div>

          {/* Image (optional) */}
          <div className="se-image-zone">
            <div className="se-image-zone-header">
              <span className="ab-label" style={{ margin: 0 }}>
                <ImageIcon /> Section Image{" "}
                <span
                  style={{
                    fontWeight: 400,
                    color: "var(--text-faint)",
                    fontSize: 11,
                  }}
                >
                  (optional)
                </span>
              </span>
              {hasImage && (
                <button
                  className="se-remove-img"
                  onClick={() =>
                    onChange(section.id, {
                      imageUrl: "",
                      imagePreview: "",
                      imageCaption: "",
                    })
                  }
                >
                  ✕ Remove
                </button>
              )}
            </div>

            {!hasImage ? (
              <div className="se-img-empty">
                <div className="se-img-tabs">
                  <button
                    className={`se-img-tab${imgMode === "url" ? " active" : ""}`}
                    onClick={() => setImgMode("url")}
                  >
                    <LinkIcon /> Paste URL
                  </button>
                  <button
                    className={`se-img-tab${imgMode === "upload" ? " active" : ""}`}
                    onClick={() => {
                      setImgMode("upload");
                      fileRef.current?.click();
                    }}
                  >
                    <UploadIcon /> Upload File
                  </button>
                </div>

                {imgMode === "url" && (
                  <input
                    className="input"
                    placeholder="https://example.com/section-image.jpg"
                    onBlur={(e) => {
                      const v = e.target.value.trim();
                      if (v)
                        onChange(section.id, { imageUrl: v, imagePreview: v });
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        const v = (e.target as HTMLInputElement).value.trim();
                        if (v)
                          onChange(section.id, {
                            imageUrl: v,
                            imagePreview: v,
                          });
                      }
                    }}
                  />
                )}

                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={handleFileChange}
                />

                {imgMode === "url" && (
                  <p className="ab-hint">
                    Press Enter or click away to preview
                  </p>
                )}
              </div>
            ) : (
              <div className="se-img-preview-wrap">
                <img
                  src={section.imagePreview || section.imageUrl}
                  alt="Section preview"
                  className="se-img-preview"
                  onError={(e) => (e.currentTarget.style.display = "none")}
                />
                <input
                  className="input"
                  style={{ marginTop: 8 }}
                  value={section.imageCaption}
                  onChange={(e) =>
                    onChange(section.id, { imageCaption: e.target.value })
                  }
                  placeholder="Caption (optional) — shown below the image"
                />
                <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                  <input
                    className="input"
                    style={{ flex: 1 }}
                    placeholder="Replace with new URL…"
                    onBlur={(e) => {
                      const v = e.target.value.trim();
                      if (v) {
                        onChange(section.id, { imageUrl: v, imagePreview: v });
                        e.target.value = "";
                      }
                    }}
                  />
                  <button
                    className="btn-icon"
                    title="Upload replacement"
                    onClick={() => fileRef.current?.click()}
                  >
                    <UploadIcon />
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={handleFileChange}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Modal ──────────────────────────────────────────────────────
function BlogModal({
  post,
  onClose,
  onSave,
  isSaving,
}: {
  post: BlogPost | null;
  onClose: () => void;
  onSave: (data: Partial<BlogPost>) => void;
  isSaving: boolean;
}) {
  const isEdit = !!post;
  const [form, setForm] = useState<FormData>(
    isEdit
      ? { ...post, tags: Array.isArray(post.tags) ? post.tags : [] }
      : { ...EMPTY_FORM },
  );
  const [tagsInput, setTagsInput] = useState(
    isEdit ? (Array.isArray(post.tags) ? post.tags.join(", ") : "") : "",
  );
  const [tab, setTab] = useState<"basic" | "content" | "seo">("basic");
  const [errors, setErrors] = useState<Record<string, string>>({});

  // ── Sections state — the source of truth for content + sectionImages ──
  const [sections, setSections] = useState<BlogSection[]>(() =>
    parseToSections(
      isEdit ? (post.content ?? "") : "",
      isEdit ? (post.sectionImages ?? "[]") : "[]",
    ),
  );

  function set(key: keyof FormData, val: unknown) {
    setForm((f) => ({ ...f, [key]: val }));
    if (errors[key])
      setErrors((e) => {
        const n = { ...e };
        delete n[key];
        return n;
      });
  }

  function handleTitleChange(val: string) {
    set("title", val);
    if (!isEdit || !form.slug) set("slug", slugify(val));
  }

  // ── Section helpers ──
  function handleSectionChange(id: string, patch: Partial<BlogSection>) {
    setSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    );
  }

  function handleSectionRemove(id: string) {
    setSections((prev) =>
      prev.length > 1 ? prev.filter((s) => s.id !== id) : prev,
    );
  }

  function handleSectionMove(id: string, dir: "up" | "down") {
    setSections((prev) => {
      const idx = prev.findIndex((s) => s.id === id);
      if (idx < 0) return prev;
      const next = [...prev];
      const swapIdx = dir === "up" ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= next.length) return prev;
      [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
      return next;
    });
  }

  function handleAddSection() {
    setSections((prev) => [...prev, newSection()]);
  }

  function validate() {
    const e: Record<string, string> = {};
    if (!form.title?.trim()) e.title = "Title is required";
    // Derive content from sections for validation
    const derivedContent = sectionsToMarkdown(sections);
    if (!derivedContent.trim())
      e.content = "At least one section with content is required";
    return e;
  }

  function handleSubmit() {
    const e = validate();
    if (Object.keys(e).length) {
      setErrors(e);
      // Switch to content tab if that's the error
      if (e.content && !e.title) setTab("content");
      return;
    }
    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    // Derive content and sectionImages from sections before saving
    const derivedContent = sectionsToMarkdown(sections);
    const derivedSectionImages = sectionsToSectionImages(sections);
    onSave({
      ...form,
      tags,
      content: derivedContent,
      sectionImages: derivedSectionImages,
    });
  }

  const TABS = [
    { key: "basic", label: "Basic Info" },
    { key: "content", label: "Content" },
    { key: "seo", label: "SEO & Meta" },
  ] as const;

  return (
    <div
      className="ab-modal-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="ab-modal">
        {/* Header */}
        <div className="ab-modal-header">
          <h2 className="ab-modal-title">
            {isEdit ? "Edit Post" : "New Blog Post"}
          </h2>
          <button className="ab-modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        {/* Tabs */}
        <div className="ab-tabs">
          {TABS.map((t) => (
            <button
              key={t.key}
              className={`ab-tab${tab === t.key ? " active" : ""}`}
              onClick={() => setTab(t.key)}
            >
              {t.label}
              {t.key === "basic" && errors.title && (
                <span className="ab-tab-error">●</span>
              )}
              {t.key === "content" && errors.content && (
                <span className="ab-tab-error">●</span>
              )}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="ab-modal-body">
          {/* ── BASIC ── */}
          {tab === "basic" && (
            <div className="ab-form-grid">
              <div className="ab-field" style={{ gridColumn: "1 / -1" }}>
                <label className="ab-label">
                  Title <span className="ab-required">*</span>
                </label>
                <input
                  className={`input${errors.title ? " error" : ""}`}
                  value={form.title ?? ""}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="My awesome blog post"
                />
                {errors.title && <p className="ab-error-msg">{errors.title}</p>}
              </div>

              <div className="ab-field">
                <label className="ab-label">Slug</label>
                <input
                  className="input"
                  value={form.slug ?? ""}
                  onChange={(e) => set("slug", e.target.value)}
                  placeholder="auto-generated"
                />
                <p className="ab-hint">/blog/{form.slug || "auto-generated"}</p>
              </div>

              <div className="ab-field">
                <label className="ab-label">Category</label>
                <select
                  className="input"
                  value={form.category ?? "Tutorial"}
                  onChange={(e) => set("category", e.target.value)}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="ab-field" style={{ gridColumn: "1 / -1" }}>
                <label className="ab-label">Excerpt</label>
                <textarea
                  className="input"
                  rows={3}
                  value={form.excerpt ?? ""}
                  onChange={(e) => set("excerpt", e.target.value)}
                  placeholder="Short description shown on blog cards (max 300 chars)"
                  maxLength={300}
                  style={{ resize: "vertical" }}
                />
                <p className="ab-hint">
                  {(form.excerpt ?? "").length}/300 chars
                </p>
              </div>

              <div className="ab-field">
                <label className="ab-label">Tags</label>
                <input
                  className="input"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="Next.js, TypeScript, SaaS"
                />
                <p className="ab-hint">Comma-separated</p>
              </div>

              <div className="ab-field">
                <label className="ab-label">Read Time</label>
                <input
                  className="input"
                  value={form.readTime ?? ""}
                  onChange={(e) => set("readTime", e.target.value)}
                  placeholder="Auto-calculated if empty"
                />
              </div>

              <div className="ab-field" style={{ gridColumn: "1 / -1" }}>
                <label className="ab-label">Cover Image URL</label>
                <input
                  className="input"
                  value={form.coverImage ?? ""}
                  onChange={(e) => set("coverImage", e.target.value)}
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              {/* Author overrides */}
              <div className="ab-section-divider">
                <span>Author overrides (leave blank to use Profile)</span>
              </div>

              <div className="ab-field">
                <label className="ab-label">Author Name</label>
                <input
                  className="input"
                  value={form.authorName ?? ""}
                  onChange={(e) => set("authorName", e.target.value)}
                  placeholder="From profile"
                />
              </div>
              <div className="ab-field">
                <label className="ab-label">Author Title</label>
                <input
                  className="input"
                  value={form.authorTitle ?? ""}
                  onChange={(e) => set("authorTitle", e.target.value)}
                  placeholder="From profile"
                />
              </div>
              <div className="ab-field" style={{ gridColumn: "1 / -1" }}>
                <label className="ab-label">Author Avatar URL</label>
                <input
                  className="input"
                  value={form.authorAvatar ?? ""}
                  onChange={(e) => set("authorAvatar", e.target.value)}
                  placeholder="From profile"
                />
              </div>

              {/* Flags */}
              <div className="ab-flags-row" style={{ gridColumn: "1 / -1" }}>
                <label className="ab-toggle-label">
                  <div
                    className={`ab-toggle${form.featured ? " on" : ""}`}
                    onClick={() => set("featured", !form.featured)}
                  >
                    <div className="ab-toggle-thumb" />
                  </div>
                  <span>Featured</span>
                </label>
                <label className="ab-toggle-label">
                  <div
                    className={`ab-toggle${form.published ? " on" : ""}`}
                    onClick={() => set("published", !form.published)}
                  >
                    <div className="ab-toggle-thumb" />
                  </div>
                  <span>Published</span>
                </label>
              </div>
            </div>
          )}

          {/* ── CONTENT — now uses SectionEditor ── */}
          {tab === "content" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <p className="ab-label" style={{ marginBottom: 2 }}>
                    Sections <span className="ab-required">*</span>
                  </p>
                  <p className="ab-hint">
                    Each section becomes a ## heading. Total words:{" "}
                    {totalWords(sections)}
                  </p>
                </div>
                <button
                  className="btn btn-secondary"
                  onClick={handleAddSection}
                  style={{ fontSize: 12, padding: "7px 14px" }}
                >
                  <PlusIcon /> Add Section
                </button>
              </div>

              {errors.content && (
                <p className="ab-error-msg" style={{ marginTop: -4 }}>
                  {errors.content}
                </p>
              )}

              {sections.map((section, index) => (
                <SectionEditor
                  key={section.id}
                  section={section}
                  index={index}
                  total={sections.length}
                  onChange={handleSectionChange}
                  onRemove={handleSectionRemove}
                  onMove={handleSectionMove}
                />
              ))}

              <button
                className="btn btn-ghost"
                onClick={handleAddSection}
                style={{ alignSelf: "flex-start", fontSize: 13 }}
              >
                <PlusIcon /> Add another section
              </button>
            </div>
          )}

          {/* ── SEO ── */}
          {tab === "seo" && (
            <div className="ab-form-grid">
              <div className="ab-field" style={{ gridColumn: "1 / -1" }}>
                <label className="ab-label">Meta Title</label>
                <input
                  className="input"
                  value={form.metaTitle ?? ""}
                  onChange={(e) => set("metaTitle", e.target.value)}
                  placeholder="Defaults to post title"
                  maxLength={70}
                />
                <p className="ab-hint">
                  {(form.metaTitle ?? "").length}/70 chars
                </p>
              </div>
              <div className="ab-field" style={{ gridColumn: "1 / -1" }}>
                <label className="ab-label">Meta Description</label>
                <textarea
                  className="input"
                  rows={3}
                  value={form.metaDescription ?? ""}
                  onChange={(e) => set("metaDescription", e.target.value)}
                  placeholder="Defaults to excerpt"
                  maxLength={160}
                  style={{ resize: "vertical" }}
                />
                <p className="ab-hint">
                  {(form.metaDescription ?? "").length}/160 chars
                </p>
              </div>
              {/* Preview card */}
              <div className="ab-seo-preview" style={{ gridColumn: "1 / -1" }}>
                <p className="ab-hint" style={{ marginBottom: 8 }}>
                  Search preview:
                </p>
                <div className="ab-seo-card">
                  <p className="ab-seo-url">
                    yoursite.com › blog › {form.slug || "post-slug"}
                  </p>
                  <p className="ab-seo-title">
                    {form.metaTitle || form.title || "Page title"}
                  </p>
                  <p className="ab-seo-desc">
                    {form.metaDescription ||
                      form.excerpt ||
                      "Page description will appear here..."}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="ab-modal-footer">
          <button
            className="btn btn-secondary"
            onClick={onClose}
            disabled={isSaving}
          >
            Cancel
          </button>
          <button
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={isSaving}
          >
            {isSaving ? <SpinnerIcon /> : null}
            {isSaving ? "Saving…" : isEdit ? "Save Changes" : "Create Post"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Delete confirm ─────────────────────────────────────────────
function DeleteConfirm({
  post,
  onClose,
  onConfirm,
  isDeleting,
}: {
  post: BlogPost;
  onClose: () => void;
  onConfirm: () => void;
  isDeleting: boolean;
}) {
  return (
    <div
      className="ab-modal-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="ab-confirm">
        <div className="ab-confirm-icon">🗑️</div>
        <h3
          style={{
            fontSize: 18,
            fontWeight: 700,
            color: "var(--text-primary)",
          }}
        >
          Delete Post?
        </h3>
        <p
          style={{
            fontSize: 14,
            color: "var(--text-muted)",
            textAlign: "center",
          }}
        >
          "<strong>{post.title}</strong>" will be permanently deleted. This
          cannot be undone.
        </p>
        <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
          <button
            className="btn btn-secondary"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            className="btn"
            onClick={onConfirm}
            disabled={isDeleting}
            style={{
              background: "#ef4444",
              color: "#fff",
              padding: "10px 22px",
            }}
          >
            {isDeleting ? <SpinnerIcon /> : null}
            {isDeleting ? "Deleting…" : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Row component ──────────────────────────────────────────────
function PostRow({
  post,
  onEdit,
  onDelete,
  onTogglePublish,
}: {
  post: BlogPost;
  onEdit: () => void;
  onDelete: () => void;
  onTogglePublish: () => void;
}) {
  const cc = getCatColor(post.category);
  return (
    <div className="ab-row">
      <div className="ab-row-main">
        {/* Cover thumbnail */}
        <div
          className="ab-row-thumb"
          style={{
            background: post.coverImage
              ? `url(${post.coverImage}) center/cover no-repeat`
              : `linear-gradient(135deg, #0a0f1e 0%, #1e293b 100%)`,
          }}
        />
        {/* Info */}
        <div className="ab-row-info">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              flexWrap: "wrap",
            }}
          >
            <span
              className="ab-row-cat"
              style={{
                background: `${cc}18`,
                border: `1px solid ${cc}30`,
                color: cc,
              }}
            >
              {post.category}
            </span>
            {post.featured && (
              <span className="ab-row-badge ab-badge-featured">
                ⭐ Featured
              </span>
            )}
            <span
              className={`ab-row-badge ${post.published ? "ab-badge-published" : "ab-badge-draft"}`}
            >
              {post.published ? "● Published" : "○ Draft"}
            </span>
          </div>
          <h3 className="ab-row-title">{post.title}</h3>
          <p className="ab-row-excerpt">{post.excerpt}</p>
          <div className="ab-row-meta">
            <span>
              <ClockIcon /> {post.readTime || "—"}
            </span>
            <span>
              <EyeIcon /> {post.views.toLocaleString()}
            </span>
            <span>
              <HeartIcon /> {post.likes}
            </span>
            {post.tags.slice(0, 3).map((t) => (
              <span key={t} className="ab-row-tag">
                {t}
              </span>
            ))}
            <span
              style={{
                marginLeft: "auto",
                color: "var(--text-faint)",
                fontSize: 11,
              }}
            >
              {formatDate(post.publishedAt ?? post.createdAt)}
            </span>
          </div>
        </div>
      </div>
      {/* Actions */}
      <div className="ab-row-actions">
        <button
          className={`btn ${post.published ? "btn-secondary" : "btn-ghost"}`}
          onClick={onTogglePublish}
          style={{ fontSize: 12, padding: "7px 14px" }}
        >
          {post.published ? "Unpublish" : "Publish"}
        </button>
        <button className="btn-icon" title="Edit" onClick={onEdit}>
          <EditIcon />
        </button>
        <button
          className="btn-icon"
          title="Delete"
          onClick={onDelete}
          style={{ color: "#ef4444" }}
        >
          <TrashIcon />
        </button>
      </div>
    </div>
  );
}

// ─── Main export ────────────────────────────────────────────────
export default function AdminBlog() {
  const { data: posts = [], isLoading } = useAdminBlogs();
  const { data: profile } = useProfile();
  const updateProfile = useUpdateProfile();
  const createMutation = useCreateBlogPost();
  const updateMutation = useUpdateBlogPost();
  const deleteMutation = useDeleteBlogPost();
  const { t: toast, show } = useToast();

  const [modalPost, setModalPost] = useState<BlogPost | "new" | null>(null);
  const [deletePost, setDeletePost] = useState<BlogPost | null>(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<
    "all" | "published" | "draft"
  >("all");
  const [filterCat, setFilterCat] = useState("All");

  const filtered = posts.filter((p) => {
    if (filterStatus === "published" && !p.published) return false;
    if (filterStatus === "draft" && p.published) return false;
    if (filterCat !== "All" && p.category !== filterCat) return false;
    if (search) {
      const q = search.toLowerCase();
      if (
        !p.title.toLowerCase().includes(q) &&
        !p.category.toLowerCase().includes(q)
      )
        return false;
    }
    return true;
  });

  const stats = {
    total: posts.length,
    published: posts.filter((p) => p.published).length,
    draft: posts.filter((p) => !p.published).length,
    featured: posts.filter((p) => p.featured).length,
    totalViews: posts.reduce((a, p) => a + p.views, 0),
  };

  async function handleSave(data: Partial<BlogPost>) {
    if (modalPost === "new") {
      await createMutation.mutateAsync(data);
    } else if (modalPost) {
      await updateMutation.mutateAsync({ id: modalPost.id, data });
    }
    setModalPost(null);
  }

  async function handleDelete() {
    if (!deletePost) return;
    await deleteMutation.mutateAsync(deletePost.id);
    setDeletePost(null);
  }

  async function handleTogglePublish(post: BlogPost) {
    await updateMutation.mutateAsync({
      id: post.id,
      data: { published: !post.published },
    });
  }

  const isSaving = createMutation.isPending || updateMutation.isPending;
  const isDeleting = deleteMutation.isPending;

  const handleBlogVisibility = async (visible: boolean) => {
    try {
      await updateProfile.mutateAsync({ showBlog: visible });
      show(visible ? "Blog section visible" : "Blog section hidden");
    } catch {
      show("Failed to update visibility", false);
    }
  };
  return (
    <>
      <style>{CSS}</style>
      <div className="ab-page">
        {/* ── Header ── */}
        {/* ── Header ── */}
        <div className="ab-page-header">
          <div>
            <h1 className="ab-page-title">Blog Posts</h1>
            <p className="ab-page-subtitle">
              Create and manage your blog articles
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              onClick={() => handleBlogVisibility(!(profile?.showBlog ?? true))}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "9px 16px",
                borderRadius: "var(--radius-md)",
                fontSize: 13,
                fontWeight: 500,
                cursor: "pointer",
                fontFamily: "var(--font-sans)",
                border: `1px solid ${profile?.showBlog !== false ? "rgba(34,197,94,0.3)" : "var(--border-default)"}`,
                background:
                  profile?.showBlog !== false
                    ? "rgba(34,197,94,0.08)"
                    : "var(--bg-surface)",
                color:
                  profile?.showBlog !== false ? "#22c55e" : "var(--text-muted)",
                transition: "all 150ms",
              }}
            >
              {profile?.showBlog !== false ? <EyeOnIcon /> : <EyeOffIcon />}
              {profile?.showBlog !== false ? "Blog visible" : "Blog hidden"}
            </button>
            <button
              className="btn btn-primary"
              onClick={() => setModalPost("new")}
            >
              <PlusIcon /> New Post
            </button>
          </div>
        </div>

        {/* ── Stats ── */}
        <div className="ab-stats-grid">
          {[
            { label: "Total Posts", value: stats.total, icon: "📝" },
            { label: "Published", value: stats.published, icon: "✅" },
            { label: "Drafts", value: stats.draft, icon: "📋" },
            { label: "Featured", value: stats.featured, icon: "⭐" },
            {
              label: "Total Views",
              value: stats.totalViews.toLocaleString(),
              icon: "👁️",
            },
          ].map((s) => (
            <div key={s.label} className="ab-stat-card">
              <span className="ab-stat-icon">{s.icon}</span>
              <div className="ab-stat-num">{s.value}</div>
              <div className="ab-stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        {/* ── Filters ── */}
        <div className="ab-filters">
          <div
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
            }}
          >
            <span
              style={{
                position: "absolute",
                left: 12,
                color: "var(--text-faint)",
                pointerEvents: "none",
              }}
            >
              <SearchIcon />
            </span>
            <input
              className="input"
              style={{ paddingLeft: 38, maxWidth: 260 }}
              placeholder="Search posts…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="ab-filter-pills">
            {(["all", "published", "draft"] as const).map((s) => (
              <button
                key={s}
                className={`ab-filter-pill${filterStatus === s ? " active" : ""}`}
                onClick={() => setFilterStatus(s)}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
          <select
            className="input"
            style={{ width: "auto", minWidth: 120 }}
            value={filterCat}
            onChange={(e) => setFilterCat(e.target.value)}
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <span
            style={{
              fontSize: 13,
              color: "var(--text-faint)",
              marginLeft: "auto",
            }}
          >
            {filtered.length} post{filtered.length !== 1 ? "s" : ""}
          </span>
        </div>

        {/* ── Posts list ── */}
        {isLoading ? (
          <div className="ab-posts-list">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="ab-row" style={{ pointerEvents: "none" }}>
                <div className="ab-row-main">
                  <div className="ab-row-thumb sk-block" />
                  <div className="ab-row-info" style={{ gap: 10 }}>
                    <div
                      className="sk-block"
                      style={{ width: "15%", height: 18, borderRadius: 99 }}
                    />
                    <div
                      className="sk-block"
                      style={{ width: "70%", height: 22, borderRadius: 6 }}
                    />
                    <div
                      className="sk-block"
                      style={{ width: "40%", height: 14, borderRadius: 4 }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="ab-empty">
            <span style={{ fontSize: 48 }}>📭</span>
            <p style={{ color: "var(--text-muted)", fontSize: 15 }}>
              {posts.length === 0
                ? "No blog posts yet. Create your first one!"
                : "No posts match the filters."}
            </p>
            {posts.length === 0 && (
              <button
                className="btn btn-primary"
                onClick={() => setModalPost("new")}
              >
                <PlusIcon /> Create Post
              </button>
            )}
          </div>
        ) : (
          <div className="ab-posts-list">
            {filtered.map((post) => (
              <PostRow
                key={post.id}
                post={post}
                onEdit={() => setModalPost(post)}
                onDelete={() => setDeletePost(post)}
                onTogglePublish={() => handleTogglePublish(post)}
              />
            ))}
          </div>
        )}

        {/* Modals */}
        {(modalPost === "new" || (modalPost && modalPost !== "new")) && (
          <BlogModal
            post={modalPost === "new" ? null : modalPost}
            onClose={() => setModalPost(null)}
            onSave={handleSave}
            isSaving={isSaving}
          />
        )}
        {deletePost && (
          <DeleteConfirm
            post={deletePost}
            onClose={() => setDeletePost(null)}
            onConfirm={handleDelete}
            isDeleting={isDeleting}
          />
        )}
      </div>
    </>
  );
}

// ─── CSS ────────────────────────────────────────────────────────
const CSS = `
.ab-page { padding: 28px; display: flex; flex-direction: column; gap: 24px; }
.ab-page-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.ab-page-title { font-size: 22px; font-weight: 700; color: var(--text-primary); letter-spacing: -0.02em; }
.ab-page-subtitle { font-size: 13px; color: var(--text-muted); margin-top: 3px; }

/* Stats */
.ab-stats-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 14px; }
@media (max-width: 900px) { .ab-stats-grid { grid-template-columns: repeat(3, 1fr); } }
@media (max-width: 500px) { .ab-stats-grid { grid-template-columns: repeat(2, 1fr); } }
.ab-stat-card {
  background: var(--bg-card); border: 1px solid var(--border-default);
  border-radius: var(--radius-lg); padding: 16px 18px;
  display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center;
  transition: border-color 150ms;
}
.ab-stat-card:hover { border-color: var(--border-strong); }
.ab-stat-icon { font-size: 20px; }
.ab-stat-num { font-size: 22px; font-weight: 700; color: var(--text-primary); font-family: var(--font-mono); }
.ab-stat-label { font-size: 11px; color: var(--text-faint); text-transform: uppercase; letter-spacing: 0.05em; }

/* Filters */
.ab-filters { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.ab-filter-pills { display: flex; gap: 6px; }
.ab-filter-pill {
  padding: 7px 14px; border-radius: 99px; font-size: 12px; font-weight: 500;
  border: 1px solid var(--border-default); background: var(--bg-surface);
  color: var(--text-muted); cursor: pointer; font-family: var(--font-sans);
  transition: all 150ms;
}
.ab-filter-pill:hover { background: var(--bg-elevated); color: var(--text-primary); }
.ab-filter-pill.active { background: var(--accent-primary-15); color: var(--accent-primary-h); border-color: var(--accent-primary-20); }

/* Posts list */
.ab-posts-list { display: flex; flex-direction: column; gap: 12px; }
.ab-row {
  background: var(--bg-card); border: 1px solid var(--border-default);
  border-radius: var(--radius-lg); padding: 16px 18px;
  display: flex; align-items: center; gap: 16px;
  transition: border-color 150ms, box-shadow 150ms;
  flex-wrap: wrap;
}
.ab-row:hover { border-color: var(--border-strong); box-shadow: var(--shadow-sm); }
.ab-row-main { display: flex; gap: 14px; flex: 1; min-width: 0; align-items: flex-start; }
.ab-row-thumb { width: 72px; height: 56px; border-radius: var(--radius-md); flex-shrink: 0; }
.ab-row-info { display: flex; flex-direction: column; gap: 6px; min-width: 0; flex: 1; }
.ab-row-title { font-size: 15px; font-weight: 600; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; letter-spacing: -0.01em; }
.ab-row-excerpt { font-size: 12px; color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ab-row-meta { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; font-size: 12px; color: var(--text-faint); }
.ab-row-meta svg { flex-shrink: 0; }
.ab-row-cat { font-size: 10px; font-weight: 700; padding: 2px 8px; border-radius: 99px; }
.ab-row-tag { font-size: 10px; padding: 1px 7px; border-radius: 99px; background: var(--bg-elevated); border: 1px solid var(--border-subtle); color: var(--text-faint); }
.ab-row-badge { font-size: 10px; font-weight: 600; padding: 2px 8px; border-radius: 99px; }
.ab-badge-featured { background: rgba(251,191,36,0.12); border: 1px solid rgba(251,191,36,0.25); color: #f59e0b; }
.ab-badge-published { background: rgba(34,197,94,0.1); border: 1px solid rgba(34,197,94,0.2); color: #22c55e; }
.ab-badge-draft { background: var(--bg-elevated); border: 1px solid var(--border-default); color: var(--text-faint); }
.ab-row-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }

/* Empty */
.ab-empty { display: flex; flex-direction: column; align-items: center; gap: 14px; padding: 60px 24px; }

/* Modal */
.ab-modal-overlay {
  position: fixed; inset: 0; z-index: 1000;
  background: rgba(0,0,0,0.6); backdrop-filter: blur(6px);
  display: flex; align-items: flex-start; justify-content: center;
  padding: 32px 16px; overflow-y: auto;
}
.ab-modal {
  background: var(--bg-card); border: 1px solid var(--border-default);
  border-radius: var(--radius-2xl); width: 100%; max-width: 720px;
  display: flex; flex-direction: column; overflow: hidden;
  box-shadow: var(--shadow-lg);
}
.ab-modal-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 20px 24px; border-bottom: 1px solid var(--border-subtle);
}
.ab-modal-title { font-size: 18px; font-weight: 700; color: var(--text-primary); letter-spacing: -0.02em; }
.ab-modal-close {
  width: 28px; height: 28px; border-radius: 6px;
  background: var(--bg-surface); border: 1px solid var(--border-default);
  cursor: pointer; font-size: 12px; color: var(--text-muted);
  display: flex; align-items: center; justify-content: center;
  transition: all 150ms;
}
.ab-modal-close:hover { background: var(--bg-elevated); color: var(--text-primary); }

/* Tabs */
.ab-tabs { display: flex; border-bottom: 1px solid var(--border-subtle); padding: 0 24px; }
.ab-tab {
  padding: 12px 18px; font-size: 13px; font-weight: 500;
  color: var(--text-muted); background: none; border: none; cursor: pointer;
  font-family: var(--font-sans); position: relative; transition: color 150ms;
  display: flex; align-items: center; gap: 6px;
  border-bottom: 2px solid transparent; margin-bottom: -1px;
}
.ab-tab:hover { color: var(--text-primary); }
.ab-tab.active { color: var(--accent-primary-h); border-bottom-color: var(--accent-primary); }
.ab-tab-error { width: 7px; height: 7px; border-radius: 50%; background: #ef4444; }

.ab-modal-body { padding: 24px; overflow-y: auto; max-height: 60vh; }
.ab-modal-footer {
  display: flex; align-items: center; justify-content: flex-end; gap: 10px;
  padding: 16px 24px; border-top: 1px solid var(--border-subtle);
}

/* Form */
.ab-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
@media (max-width: 600px) { .ab-form-grid { grid-template-columns: 1fr; } }
.ab-field { display: flex; flex-direction: column; gap: 6px; }
.ab-label { font-size: 13px; font-weight: 500; color: var(--text-secondary); }
.ab-required { color: #ef4444; }
.ab-hint { font-size: 11px; color: var(--text-faint); }
.ab-error-msg { font-size: 11px; color: #ef4444; }
.input.error { border-color: rgba(239,68,68,0.5) !important; box-shadow: 0 0 0 3px rgba(239,68,68,0.1) !important; }
.ab-content-area { font-family: var(--font-mono); font-size: 13px; resize: vertical; min-height: 320px; line-height: 1.6; }
.ab-section-divider {
  grid-column: 1 / -1; display: flex; align-items: center; gap: 10px;
  font-size: 11px; color: var(--text-faint); font-weight: 500; text-transform: uppercase; letter-spacing: 0.05em;
}
.ab-section-divider::before, .ab-section-divider::after { content: ""; flex: 1; height: 1px; background: var(--border-subtle); }

/* Toggles */
.ab-flags-row { display: flex; gap: 20px; align-items: center; flex-wrap: wrap; }
.ab-toggle-label { display: flex; align-items: center; gap: 8px; cursor: pointer; font-size: 13px; color: var(--text-secondary); user-select: none; }
.ab-toggle {
  width: 38px; height: 22px; border-radius: 99px;
  background: var(--bg-elevated); border: 1px solid var(--border-default);
  position: relative; cursor: pointer; transition: background 200ms, border-color 200ms;
}
.ab-toggle.on { background: var(--accent-primary); border-color: var(--accent-primary); }
.ab-toggle-thumb {
  position: absolute; top: 2px; left: 2px;
  width: 16px; height: 16px; border-radius: 50%; background: var(--text-faint);
  transition: left 200ms, background 200ms;
}
.ab-toggle.on .ab-toggle-thumb { left: 18px; background: #fff; }

/* SEO preview */
.ab-seo-card { background: var(--bg-page); border: 1px solid var(--border-default); border-radius: var(--radius-md); padding: 14px 16px; }
.ab-seo-url { font-size: 12px; color: #34a853; margin-bottom: 2px; }
.ab-seo-title { font-size: 16px; color: #1a0dab; font-weight: 400; margin-bottom: 4px; }
.dark .ab-seo-title { color: #8ab4f8; }
.ab-seo-desc { font-size: 13px; color: var(--text-muted); line-height: 1.5; }

/* Delete confirm */
.ab-confirm {
  background: var(--bg-card); border: 1px solid var(--border-default);
  border-radius: var(--radius-2xl); padding: 32px 36px;
  display: flex; flex-direction: column; align-items: center; gap: 12px;
  max-width: 380px; width: 100%; box-shadow: var(--shadow-lg);
}
.ab-confirm-icon { font-size: 40px; }

/* Section editor */
.se-card {
  border: 1px solid var(--border-default); border-radius: var(--radius-lg);
  background: var(--bg-surface); overflow: hidden;
}
.se-card-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 12px 16px; cursor: pointer; user-select: none;
  background: var(--bg-card); gap: 12px;
}
.se-card-header:hover { background: var(--bg-elevated); }
.se-card-left { display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1; }
.se-index {
  width: 22px; height: 22px; border-radius: 50%; background: var(--accent-primary-15);
  color: var(--accent-primary-h); font-size: 11px; font-weight: 700;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.se-heading-preview { font-size: 13px; font-weight: 500; color: var(--text-primary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.se-img-badge {
  display: flex; align-items: center; gap: 4px;
  font-size: 10px; padding: 2px 8px; border-radius: 99px;
  background: var(--bg-elevated); border: 1px solid var(--border-subtle);
  color: var(--text-faint); flex-shrink: 0;
}
.se-card-actions { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }
.se-action-btn {
  width: 26px; height: 26px; border-radius: 6px; border: 1px solid var(--border-default);
  background: var(--bg-surface); color: var(--text-muted); cursor: pointer;
  display: flex; align-items: center; justify-content: center; transition: all 150ms;
  font-family: var(--font-sans);
}
.se-action-btn:hover:not(:disabled) { background: var(--bg-elevated); color: var(--text-primary); }
.se-action-btn:disabled { opacity: 0.35; cursor: not-allowed; }
.se-action-danger:hover:not(:disabled) { color: #ef4444; border-color: rgba(239,68,68,0.4); }
.se-chevron { color: var(--text-faint); transition: transform 200ms; display: flex; }
.se-card-body { padding: 16px; display: flex; flex-direction: column; gap: 14px; border-top: 1px solid var(--border-subtle); }
.se-content-area { min-height: 140px; font-family: var(--font-mono); font-size: 13px; resize: vertical; line-height: 1.6; }
.se-image-zone { border: 1px dashed var(--border-default); border-radius: var(--radius-md); padding: 14px; display: flex; flex-direction: column; gap: 10px; }
.se-image-zone-header { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.se-remove-img { font-size: 11px; color: #ef4444; background: none; border: none; cursor: pointer; font-family: var(--font-sans); padding: 0; }
.se-img-empty { display: flex; flex-direction: column; gap: 8px; }
.se-img-tabs { display: flex; gap: 6px; }
.se-img-tab {
  display: flex; align-items: center; gap: 6px;
  padding: 6px 12px; border-radius: 6px; font-size: 12px; font-weight: 500;
  border: 1px solid var(--border-default); background: var(--bg-surface);
  color: var(--text-muted); cursor: pointer; font-family: var(--font-sans); transition: all 150ms;
}
.se-img-tab:hover { background: var(--bg-elevated); color: var(--text-primary); }
.se-img-tab.active { background: var(--accent-primary-15); color: var(--accent-primary-h); border-color: var(--accent-primary-20); }
.se-img-preview-wrap { display: flex; flex-direction: column; }
.se-img-preview { width: 100%; max-height: 180px; object-fit: cover; border-radius: var(--radius-md); }

/* Skeleton */
.sk-block {
  background: linear-gradient(90deg, var(--bg-elevated) 25%, var(--bg-surface) 50%, var(--bg-elevated) 75%);
  background-size: 200% 100%;
  animation: ab-shimmer 1.4s ease-in-out infinite;
  border-radius: 4px;
}
@keyframes ab-shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

/* Spinner */
@keyframes ab-spin { to { transform: rotate(360deg); } }
.ab-spinner { animation: ab-spin 0.7s linear infinite; }
`;

// ─── Icons ────────────────────────────────────────────────────────
function PlusIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}
function EditIcon() {
  return (
    <svg
      width="14"
      height="14"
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
function TrashIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  );
}
function ClockIcon() {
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
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}
function EyeIcon() {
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
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
function HeartIcon() {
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
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}
function SearchIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}
function SpinnerIcon() {
  return (
    <svg
      className="ab-spinner"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
    </svg>
  );
}
