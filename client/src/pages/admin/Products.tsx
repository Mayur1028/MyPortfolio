// src/pages/admin/Products.tsx
// Full CRUD admin page for store products.
// Media section (preview images + demo video) mirrors AdminProjects.

import { useState, useRef } from "react";
import {
  useProducts,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
} from "../../hooks/useProducts";
import type { Product } from "../../types";
import { useProfile, useUpdateProfile } from "../../hooks/useProfile";
import { uploadApi } from "../../services/api";

// ─────────────────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────────────────
const CATEGORIES = ["Templates", "Source Code", "SaaS"];
const BADGES = ["", "Best Seller", "New", "Premium"];
const LICENSES = ["Commercial", "Extended Commercial", "MIT", "Personal"];

const CAT_COLORS: Record<
  string,
  { bg: string; color: string; border: string }
> = {
  Templates: {
    bg: "rgba(6,182,212,0.08)",
    color: "#38bdf8",
    border: "rgba(6,182,212,0.22)",
  },
  "Source Code": {
    bg: "rgba(16,185,129,0.08)",
    color: "#34d399",
    border: "rgba(16,185,129,0.22)",
  },
  SaaS: {
    bg: "rgba(99,102,241,0.08)",
    color: "#818cf8",
    border: "rgba(99,102,241,0.22)",
  },
};
const DEFAULT_CAT = {
  bg: "var(--bg-surface)",
  color: "var(--text-muted)",
  border: "var(--border-default)",
};

const BLANK: Partial<Product> = {
  title: "",
  slug: "",
  shortDescription: "",
  longDescription: "",
  category: "Templates",
  price: 0,
  originalPrice: 0,
  badge: null,
  features: [],
  techStack: [],
  previewImages: [],
  videoUrl: null,
  githubRepo: null,
  demoUrl: null,
  docsUrl: null,
  version: null,
  lastUpdated: null,
  requirements: [],
  supportedPlatforms: [],
  licenseType: "Commercial",
  rating: 5.0,
  reviews: 0,
  sales: 0,
  popular: false,
};

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────
function slugify(str: string) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// ─────────────────────────────────────────────────────────────────────────────
// Toast
// ─────────────────────────────────────────────────────────────────────────────
function useToast() {
  const [t, setT] = useState<{ msg: string; ok: boolean } | null>(null);
  const show = (msg: string, ok = true) => {
    setT({ msg, ok });
    setTimeout(() => setT(null), 3000);
  };
  return { t, show };
}

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────────────────────
function Label({
  children,
  htmlFor,
  hint,
}: {
  children: React.ReactNode;
  htmlFor?: string;
  hint?: string;
}) {
  return (
    <label
      htmlFor={htmlFor}
      style={{
        fontSize: 13,
        fontWeight: 500,
        color: "var(--text-secondary)",
        display: "flex",
        alignItems: "baseline",
        gap: 8,
        marginBottom: 6,
      }}
    >
      {children}
      {hint && (
        <span
          style={{ fontSize: 11, color: "var(--text-faint)", fontWeight: 400 }}
        >
          {hint}
        </span>
      )}
    </label>
  );
}

function Required() {
  return <span style={{ color: "#ef4444", fontSize: 13 }}>*</span>;
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div
        style={{
          fontSize: 12,
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          color: "var(--text-faint)",
          borderBottom: "1px solid var(--border-subtle)",
          paddingBottom: 8,
        }}
      >
        {title}
      </div>
      {children}
    </div>
  );
}

function ListInput({
  label,
  hint,
  values,
  onChange,
  placeholder,
}: {
  label: string;
  hint?: string;
  values: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
}) {
  const [input, setInput] = useState("");
  const add = () => {
    const t = input.trim();
    if (!t || values.includes(t)) return;
    onChange([...values, t]);
    setInput("");
  };
  const remove = (i: number) => onChange(values.filter((_, idx) => idx !== i));

  return (
    <div>
      <Label hint={hint}>{label}</Label>
      {values.length > 0 && (
        <div
          style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}
        >
          {values.map((v, i) => (
            <span key={i} className="adm-tag">
              {v}
              <button
                type="button"
                onClick={() => remove(i)}
                className="adm-tag-x"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
      <div style={{ display: "flex", gap: 8 }}>
        <input
          className="input"
          placeholder={placeholder ?? "Type and press Enter"}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          style={{ flex: 1, fontSize: 13 }}
        />
        <button
          type="button"
          onClick={add}
          className="btn btn-secondary"
          style={{ fontSize: 13, padding: "9px 14px", flexShrink: 0 }}
        >
          Add
        </button>
      </div>
    </div>
  );
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        cursor: "pointer",
        padding: "10px 14px",
        borderRadius: "var(--radius-md)",
        fontFamily: "var(--font-sans)",
        border: `1px solid ${checked ? "var(--accent-primary)" : "var(--border-default)"}`,
        background: checked ? "var(--accent-primary-10)" : "var(--bg-surface)",
        transition: "all 150ms",
      }}
    >
      <div
        style={{
          width: 36,
          height: 20,
          borderRadius: 99,
          background: checked ? "var(--accent-primary)" : "var(--bg-elevated)",
          border: `1px solid ${checked ? "var(--accent-primary)" : "var(--border-strong)"}`,
          position: "relative",
          transition: "background 150ms",
          flexShrink: 0,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 2,
            left: checked ? 18 : 2,
            width: 14,
            height: 14,
            borderRadius: "50%",
            background: "#fff",
            boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
            transition: "left 200ms cubic-bezier(0.34,1.56,0.64,1)",
          }}
        />
      </div>
      <span
        style={{
          fontSize: 13,
          fontWeight: 500,
          color: checked ? "var(--accent-primary-h)" : "var(--text-muted)",
        }}
      >
        {label}
      </span>
    </button>
  );
}

function Grid2({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: 14,
      }}
    >
      {children}
    </div>
  );
}
function Grid4({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
        gap: 14,
      }}
    >
      {children}
    </div>
  );
}

function Confirm({
  message,
  onYes,
  onNo,
}: {
  message: string;
  onYes: () => void;
  onNo: () => void;
}) {
  return (
    <div className="adm-modal-backdrop" onClick={onNo}>
      <div
        className="adm-modal"
        onClick={(e) => e.stopPropagation()}
        style={{ alignSelf: "center", margin: "auto" }}
      >
        <p
          style={{
            fontSize: 14,
            color: "var(--text-secondary)",
            marginBottom: 24,
            lineHeight: 1.65,
          }}
        >
          {message}
        </p>
        <div style={{ display: "flex", gap: 10 }}>
          <button
            className="btn btn-secondary"
            style={{ flex: 1, fontSize: 13 }}
            onClick={onNo}
          >
            Cancel
          </button>
          <button
            onClick={onYes}
            style={{
              flex: 1,
              fontSize: 13,
              padding: "10px",
              borderRadius: "var(--radius-md)",
              background: "rgba(239,68,68,0.1)",
              border: "1px solid rgba(239,68,68,0.25)",
              color: "#ef4444",
              cursor: "pointer",
              fontFamily: "var(--font-sans)",
              fontWeight: 500,
            }}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PreviewImagesUploader  (identical pattern to AdminProjects)
// ─────────────────────────────────────────────────────────────────────────────
function PreviewImagesUploader({
  images,
  onChange,
}: {
  images: string[];
  onChange: (imgs: string[]) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const remaining = 6 - images.length;
    if (remaining <= 0) {
      setError("Maximum 6 preview images allowed");
      return;
    }
    const toUpload = Array.from(files).slice(0, remaining);
    setUploading(true);
    setError("");
    try {
      const urls = await Promise.all(
        toUpload.map(async (file) => {
          const res = await uploadApi.productImage(file);
          return res.data.data!.url;
        }),
      );
      onChange([...images, ...urls]);
    } catch {
      setError("Upload failed — please try again");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleRemove = (url: string) => {
    onChange(images.filter((u) => u !== url));
    uploadApi.deleteProductImage(url).catch(() => {});
  };

  return (
    <div>
      <Label hint={`${images.length}/6`}>Preview Images</Label>
      {images.length > 0 && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 8,
            marginBottom: 10,
          }}
        >
          {images.map((url, i) => (
            <div
              key={i}
              style={{
                position: "relative",
                borderRadius: "var(--radius-md)",
                overflow: "hidden",
                aspectRatio: "16/9",
                background: "var(--bg-elevated)",
                border: "1px solid var(--border-default)",
              }}
            >
              <img
                src={url}
                alt={`Preview ${i + 1}`}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
              <button
                onClick={() => handleRemove(url)}
                style={{
                  position: "absolute",
                  top: 4,
                  right: 4,
                  width: 22,
                  height: 22,
                  borderRadius: "50%",
                  background: "rgba(0,0,0,0.7)",
                  border: "none",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  fontSize: 14,
                  lineHeight: 1,
                }}
                title="Remove image"
              >
                ×
              </button>
              {i === 0 && (
                <span
                  style={{
                    position: "absolute",
                    bottom: 4,
                    left: 4,
                    fontSize: 9,
                    fontWeight: 600,
                    background: "rgba(0,0,0,0.6)",
                    color: "#fff",
                    borderRadius: 4,
                    padding: "2px 5px",
                  }}
                >
                  COVER
                </span>
              )}
            </div>
          ))}
        </div>
      )}
      {images.length < 6 && (
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFiles(e.dataTransfer.files);
          }}
          style={{
            border: "1px dashed var(--border-strong)",
            borderRadius: "var(--radius-md)",
            padding: "20px",
            textAlign: "center",
            cursor: "pointer",
            background: "var(--bg-surface)",
            transition: "border-color 150ms",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.borderColor = "var(--accent-primary)")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.borderColor = "var(--border-strong)")
          }
        >
          {uploading ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                color: "var(--text-muted)",
                fontSize: 13,
              }}
            >
              <SpinnerIcon /> Uploading…
            </div>
          ) : (
            <>
              <UploadIcon />
              <p
                style={{
                  fontSize: 12,
                  color: "var(--text-muted)",
                  marginTop: 6,
                }}
              >
                Click or drag images here · JPG, PNG, WebP · max 5MB each
              </p>
              <p
                style={{
                  fontSize: 11,
                  color: "var(--text-faint)",
                  marginTop: 3,
                }}
              >
                {6 - images.length} slot{6 - images.length !== 1 ? "s" : ""}{" "}
                remaining · First image used as cover
              </p>
            </>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            hidden
            onChange={(e) => handleFiles(e.target.files)}
          />
        </div>
      )}
      {error && (
        <p style={{ fontSize: 12, color: "#ef4444", marginTop: 6 }}>{error}</p>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// VideoUploader  (identical pattern to AdminProjects)
// ─────────────────────────────────────────────────────────────────────────────
function VideoUploader({
  videoUrl,
  onChange,
}: {
  videoUrl: string | null;
  onChange: (url: string | null) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [urlInput, setUrlInput] = useState(videoUrl ?? "");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setUploading(true);
    setProgress(0);
    setError("");
    try {
      const res = await uploadApi.productVideo(file, (pct) => setProgress(pct));
      onChange(res.data.data!.url);
    } catch {
      setError("Video upload failed — file may be too large or wrong format");
    } finally {
      setUploading(false);
      setProgress(0);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div>
      <Label hint="optional">Demo Video</Label>

      {/* Existing video preview */}
      {videoUrl && !uploading && (
        <div
          style={{
            position: "relative",
            borderRadius: "var(--radius-md)",
            overflow: "hidden",
            marginBottom: 10,
            background: "var(--bg-elevated)",
            border: "1px solid var(--border-default)",
          }}
        >
          {videoUrl.includes("youtube.com") || videoUrl.includes("youtu.be") ? (
            <div
              style={{
                padding: "12px 14px",
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <YoutubeIcon />
              <span
                style={{
                  fontSize: 12,
                  color: "var(--text-muted)",
                  flex: 1,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {videoUrl}
              </span>
              <button
                onClick={() => {
                  onChange(null);
                  setUrlInput("");
                }}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "var(--text-faint)",
                  fontSize: 16,
                  lineHeight: 1,
                }}
              >
                ×
              </button>
            </div>
          ) : (
            <>
              <video
                src={videoUrl}
                controls
                style={{ width: "100%", maxHeight: 180, display: "block" }}
              />
              <button
                onClick={() => onChange(null)}
                style={{
                  position: "absolute",
                  top: 6,
                  right: 6,
                  background: "rgba(0,0,0,0.7)",
                  border: "none",
                  borderRadius: 4,
                  color: "#fff",
                  fontSize: 11,
                  fontWeight: 600,
                  padding: "3px 8px",
                  cursor: "pointer",
                }}
              >
                Remove
              </button>
            </>
          )}
        </div>
      )}

      {!videoUrl && (
        <>
          <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
            <input
              className="input"
              placeholder="Paste YouTube or video URL…"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              style={{ flex: 1, fontSize: 13 }}
            />
            <button
              className="btn btn-ghost"
              style={{ fontSize: 13, padding: "10px 14px", flexShrink: 0 }}
              disabled={!urlInput.trim()}
              onClick={() => {
                if (urlInput.trim()) onChange(urlInput.trim());
              }}
            >
              Set URL
            </button>
          </div>
          <p
            style={{
              fontSize: 11,
              color: "var(--text-faint)",
              marginBottom: 8,
              textAlign: "center",
            }}
          >
            — or upload a file —
          </p>
          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const f = e.dataTransfer.files[0];
              if (f) handleFile(f);
            }}
            style={{
              border: "1px dashed var(--border-strong)",
              borderRadius: "var(--radius-md)",
              padding: "16px",
              textAlign: "center",
              cursor: uploading ? "default" : "pointer",
              background: "var(--bg-surface)",
              transition: "border-color 150ms",
            }}
            onMouseEnter={(e) =>
              !uploading &&
              (e.currentTarget.style.borderColor = "var(--accent-primary)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.borderColor = "var(--border-strong)")
            }
          >
            {uploading ? (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    color: "var(--text-muted)",
                    fontSize: 13,
                  }}
                >
                  <SpinnerIcon /> Uploading video… {progress}%
                </div>
                <div
                  style={{
                    width: "100%",
                    height: 4,
                    background: "var(--bg-elevated)",
                    borderRadius: 99,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${progress}%`,
                      background:
                        "linear-gradient(90deg, var(--accent-primary), var(--accent-cyan))",
                      borderRadius: 99,
                      transition: "width 200ms",
                    }}
                  />
                </div>
              </div>
            ) : (
              <>
                <VideoIcon />
                <p
                  style={{
                    fontSize: 12,
                    color: "var(--text-muted)",
                    marginTop: 6,
                  }}
                >
                  Click or drag a video · MP4, WebM, MOV · max 100MB
                </p>
              </>
            )}
            <input
              ref={inputRef}
              type="file"
              accept="video/mp4,video/webm,video/quicktime,video/x-msvideo"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
              }}
            />
          </div>
        </>
      )}
      {error && (
        <p style={{ fontSize: 12, color: "#ef4444", marginTop: 6 }}>{error}</p>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Product Form (slide-over)
// ─────────────────────────────────────────────────────────────────────────────
function ProductForm({
  initial,
  onSave,
  onClose,
  saving,
}: {
  initial: Partial<Product>;
  onSave: (d: Partial<Product>) => void;
  onClose: () => void;
  saving: boolean;
}) {
  const [form, setForm] = useState<Partial<Product>>(initial);
  const set = <K extends keyof Product>(key: K, val: Product[K]) =>
    setForm((f) => ({ ...f, [key]: val }));

  const handleTitleChange = (title: string) => {
    set("title", title);
    if (!form.id) set("slug", slugify(title) as any);
  };

  const isValid =
    !!form.title?.trim() &&
    !!form.slug?.trim() &&
    !!form.category &&
    (form.price ?? 0) >= 0;
  const isEdit = !!form.id;

  return (
    <div className="adm-overlay" onClick={onClose}>
      <div className="adm-slideover" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="adm-slideover-header">
          <div>
            <h2 className="adm-slideover-title">
              {isEdit ? "Edit Product" : "Add Product"}
            </h2>
            <p
              style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 2 }}
            >
              {isEdit
                ? `Editing "${form.title}"`
                : "Fill in the details for this product"}
            </p>
          </div>
          <button onClick={onClose} className="adm-close-btn">
            <XIcon />
          </button>
        </div>

        {/* Body */}
        <div className="adm-slideover-body">
          {/* ── Core info ── */}
          <Section title="Core Information">
            <Grid2>
              <div>
                <Label htmlFor="pd-title">
                  Title <Required />
                </Label>
                <input
                  id="pd-title"
                  className="input"
                  placeholder="SaaS Starter Kit Pro"
                  value={form.title ?? ""}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  style={{ fontSize: 13 }}
                />
              </div>
              <div>
                <Label htmlFor="pd-slug" hint="URL-safe">
                  Slug <Required />
                </Label>
                <input
                  id="pd-slug"
                  className="input"
                  placeholder="saas-starter-kit-pro"
                  value={form.slug ?? ""}
                  onChange={(e) =>
                    set(
                      "slug",
                      e.target.value.toLowerCase().replace(/\s+/g, "-") as any,
                    )
                  }
                  style={{
                    fontSize: 13,
                    fontFamily: "var(--font-mono, monospace)",
                  }}
                />
              </div>
            </Grid2>
            <Grid2>
              <div>
                <Label htmlFor="pd-cat">
                  Category <Required />
                </Label>
                <select
                  id="pd-cat"
                  className="input"
                  value={form.category ?? "Templates"}
                  onChange={(e) => set("category", e.target.value as any)}
                  style={{ fontSize: 13, cursor: "pointer" }}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="pd-badge">Badge</Label>
                <select
                  id="pd-badge"
                  className="input"
                  value={form.badge ?? ""}
                  onChange={(e) =>
                    set("badge", (e.target.value || null) as any)
                  }
                  style={{ fontSize: 13, cursor: "pointer" }}
                >
                  {BADGES.map((b) => (
                    <option key={b} value={b}>
                      {b || "None"}
                    </option>
                  ))}
                </select>
              </div>
            </Grid2>
            <Toggle
              checked={!!form.popular}
              onChange={(v) => set("popular", v as any)}
              label={form.popular ? "★ Popular product" : "Mark as popular"}
            />
          </Section>

          {/* ── Description ── */}
          <Section title="Description">
            <div>
              <Label htmlFor="pd-short" hint="≤ 300 chars — shown on cards">
                Short Description
              </Label>
              <input
                id="pd-short"
                className="input"
                placeholder="Production-ready SaaS boilerplate…"
                value={form.shortDescription ?? ""}
                maxLength={300}
                onChange={(e) => set("shortDescription", e.target.value as any)}
                style={{ fontSize: 13 }}
              />
              <div
                style={{
                  fontSize: 11,
                  color: "var(--text-faint)",
                  textAlign: "right",
                  marginTop: 3,
                }}
              >
                {(form.shortDescription ?? "").length}/300
              </div>
            </div>
            <div>
              <Label
                htmlFor="pd-long"
                hint="full overview shown on detail page"
              >
                Long Description
              </Label>
              <textarea
                id="pd-long"
                className="input"
                rows={5}
                placeholder="Full description, what's included, use cases…"
                value={form.longDescription ?? ""}
                maxLength={2000}
                onChange={(e) => set("longDescription", e.target.value as any)}
                style={{ resize: "vertical", fontSize: 13 }}
              />
              <div
                style={{
                  fontSize: 11,
                  color: "var(--text-faint)",
                  textAlign: "right",
                  marginTop: 3,
                }}
              >
                {(form.longDescription ?? "").length}/2000
              </div>
            </div>
          </Section>

          {/* ── Pricing ── */}
          <Section title="Pricing & Metrics">
            <Grid4>
              <div>
                <Label htmlFor="pd-price">
                  Price ($) <Required />
                </Label>
                <input
                  id="pd-price"
                  type="number"
                  min={0}
                  step={0.01}
                  className="input"
                  value={form.price ?? 0}
                  onChange={(e) => set("price", Number(e.target.value) as any)}
                  style={{ fontSize: 13 }}
                />
              </div>
              <div>
                <Label htmlFor="pd-orig" hint="strikethrough">
                  Original ($)
                </Label>
                <input
                  id="pd-orig"
                  type="number"
                  min={0}
                  step={0.01}
                  className="input"
                  value={form.originalPrice ?? 0}
                  onChange={(e) =>
                    set("originalPrice", Number(e.target.value) as any)
                  }
                  style={{ fontSize: 13 }}
                />
              </div>
              <div>
                <Label htmlFor="pd-sales">Sales</Label>
                <input
                  id="pd-sales"
                  type="number"
                  min={0}
                  className="input"
                  value={form.sales ?? 0}
                  onChange={(e) => set("sales", Number(e.target.value) as any)}
                  style={{ fontSize: 13 }}
                />
              </div>
              <div>
                <Label htmlFor="pd-reviews">Reviews</Label>
                <input
                  id="pd-reviews"
                  type="number"
                  min={0}
                  className="input"
                  value={form.reviews ?? 0}
                  onChange={(e) =>
                    set("reviews", Number(e.target.value) as any)
                  }
                  style={{ fontSize: 13 }}
                />
              </div>
            </Grid4>
          </Section>

          {/* ── Features & Tech ── */}
          <Section title="Features & Tech Stack">
            <ListInput
              label="Features"
              hint="checklist on detail page"
              values={form.features ?? []}
              onChange={(v) => set("features", v as any)}
              placeholder="Next.js 15 + TypeScript"
            />
            <ListInput
              label="Tech Stack"
              hint="pill tags"
              values={form.techStack ?? []}
              onChange={(v) => set("techStack", v as any)}
              placeholder="React, Prisma, Stripe…"
            />
          </Section>

          {/* ── Links ── */}
          <Section title="Links">
            <Grid2>
              <div>
                <Label htmlFor="pd-demo">Demo URL</Label>
                <input
                  id="pd-demo"
                  type="url"
                  className="input"
                  placeholder="https://demo.example.com"
                  value={form.demoUrl ?? ""}
                  onChange={(e) =>
                    set("demoUrl", (e.target.value || null) as any)
                  }
                  style={{ fontSize: 13 }}
                />
              </div>
              <div>
                <Label htmlFor="pd-docs">Docs URL</Label>
                <input
                  id="pd-docs"
                  type="url"
                  className="input"
                  placeholder="https://docs.example.com"
                  value={form.docsUrl ?? ""}
                  onChange={(e) =>
                    set("docsUrl", (e.target.value || null) as any)
                  }
                  style={{ fontSize: 13 }}
                />
              </div>
            </Grid2>
            <div style={{ gridColumn: "1 / -1" }}>
              <Label
                htmlFor="pd-github"
                hint="repo name only — buyer gets read access after payment"
              >
                GitHub Repo
              </Label>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  border: "1px solid var(--border-default)",
                  borderRadius: "var(--radius-md)",
                  background: "var(--bg-surface)",
                  overflow: "hidden",
                  transition: "border-color 150ms",
                }}
                onFocusCapture={(e) =>
                  ((e.currentTarget as HTMLElement).style.borderColor =
                    "var(--accent-primary)")
                }
                onBlurCapture={(e) =>
                  ((e.currentTarget as HTMLElement).style.borderColor =
                    "var(--border-default)")
                }
              >
                <span
                  style={{
                    padding: "10px 10px 10px 13px",
                    fontSize: 12,
                    color: "var(--text-faint)",
                    whiteSpace: "nowrap",
                    fontFamily: "var(--font-mono, monospace)",
                    borderRight: "1px solid var(--border-default)",
                    background: "var(--bg-elevated)",
                    userSelect: "none",
                  }}
                >
                  github.com/
                </span>
                <input
                  id="pd-github"
                  className="input"
                  placeholder="my-private-repo-name"
                  value={(form as any).githubRepo ?? ""}
                  onChange={(e) =>
                    set(
                      "githubRepo" as any,
                      (e.target.value.trim() || null) as any,
                    )
                  }
                  style={{
                    fontSize: 13,
                    fontFamily: "var(--font-mono, monospace)",
                    border: "none",
                    borderRadius: 0,
                    background: "transparent",
                    flex: 1,
                  }}
                />
              </div>
              <p
                style={{
                  fontSize: 11,
                  color: "var(--text-faint)",
                  marginTop: 4,
                }}
              >
                Leave blank if this product has no private repo delivery.
              </p>
            </div>
          </Section>

          {/* ── Version & License ── */}
          <Section title="Version & License">
            <Grid2>
              <div>
                <Label htmlFor="pd-version">Version</Label>
                <input
                  id="pd-version"
                  className="input"
                  placeholder="1.0.0"
                  value={form.version ?? ""}
                  onChange={(e) =>
                    set("version", (e.target.value || null) as any)
                  }
                  style={{ fontSize: 13 }}
                />
              </div>
              <div>
                <Label htmlFor="pd-license">License Type</Label>
                <select
                  id="pd-license"
                  className="input"
                  value={form.licenseType ?? "Commercial"}
                  onChange={(e) => set("licenseType", e.target.value as any)}
                  style={{ fontSize: 13, cursor: "pointer" }}
                >
                  {LICENSES.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
            </Grid2>
            <div>
              <Label htmlFor="pd-updated">Last Updated</Label>
              <input
                id="pd-updated"
                type="date"
                className="input"
                value={
                  form.lastUpdated
                    ? (form.lastUpdated as string).split("T")[0]
                    : ""
                }
                onChange={(e) =>
                  set(
                    "lastUpdated",
                    (e.target.value
                      ? new Date(e.target.value).toISOString()
                      : null) as any,
                  )
                }
                style={{ fontSize: 13 }}
              />
            </div>
          </Section>

          {/* ── Requirements & Platforms ── */}
          <Section title="Requirements & Compatibility">
            <ListInput
              label="Requirements"
              hint="system requirements"
              values={form.requirements ?? []}
              onChange={(v) => set("requirements", v as any)}
              placeholder="Node.js 18+"
            />
            <ListInput
              label="Supported Platforms"
              values={form.supportedPlatforms ?? []}
              onChange={(v) => set("supportedPlatforms", v as any)}
              placeholder="Windows, macOS, Linux"
            />
          </Section>

          {/* ── Media (NEW) ── */}
          <Section title="Media">
            <div
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border-subtle)",
                borderRadius: "var(--radius-lg)",
                padding: "18px 20px",
                display: "flex",
                flexDirection: "column",
                gap: 20,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: "var(--radius-md)",
                    background: "var(--accent-cyan-10)",
                    border: "1px solid var(--accent-cyan-15)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "var(--accent-cyan)",
                    flexShrink: 0,
                  }}
                >
                  <ImageIcon />
                </div>
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: "var(--text-primary)",
                  }}
                >
                  Product Media
                </span>
                <span
                  style={{
                    fontSize: 11,
                    color: "var(--text-faint)",
                    marginLeft: 4,
                  }}
                >
                  Optional — shown on the product detail page
                </span>
              </div>

              <div style={{ height: 1, background: "var(--border-subtle)" }} />

              <PreviewImagesUploader
                images={form.previewImages ?? []}
                onChange={(imgs) => set("previewImages", imgs as any)}
              />

              <div style={{ height: 1, background: "var(--border-subtle)" }} />

              <VideoUploader
                videoUrl={(form.videoUrl as string | null) ?? null}
                onChange={(url) => set("videoUrl", url as any)}
              />
            </div>
          </Section>
        </div>

        {/* Footer */}
        <div className="adm-slideover-footer">
          <button
            className="btn btn-secondary"
            onClick={onClose}
            style={{ fontSize: 13 }}
          >
            Cancel
          </button>
          <button
            className="btn btn-primary"
            onClick={() => onSave(form)}
            disabled={!isValid || saving}
            style={{ fontSize: 13, opacity: saving ? 0.7 : 1, minWidth: 120 }}
          >
            {saving ? (
              <>
                <SpinnerIcon /> Saving…
              </>
            ) : (
              <>
                <SaveIcon /> {isEdit ? "Update" : "Create"}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Product list card  (now shows media badge like ProjectAdminCard)
// ─────────────────────────────────────────────────────────────────────────────
function ProductListCard({
  product,
  onEdit,
  onDelete,
}: {
  product: Product;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [hov, setHov] = useState(false);
  const cat = CAT_COLORS[product.category] ?? DEFAULT_CAT;
  const hasDiscount = product.originalPrice > product.price;
  const hasMedia =
    (product.previewImages?.length ?? 0) > 0 || !!(product as any).videoUrl;

  return (
    <div
      className="adm-prod-card"
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        borderColor: hov ? "var(--accent-primary)" : "var(--border-default)",
      }}
    >
      {/* Accent bar */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: 3,
          background: cat.color,
          borderRadius: "var(--radius-xl) 0 0 var(--radius-xl)",
        }}
      />

      {/* Category icon / cover image */}
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: "var(--radius-lg)",
          background: product.previewImages?.[0] ? "transparent" : cat.bg,
          border: `1px solid ${cat.border}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          overflow: "hidden",
        }}
      >
        {product.previewImages?.[0] ? (
          <img
            src={product.previewImages[0]}
            alt=""
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <ProductIcon category={product.category} color={cat.color} />
        )}
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 10,
            flexWrap: "wrap",
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                flexWrap: "wrap",
              }}
            >
              <p
                style={{
                  fontSize: 15,
                  fontWeight: 700,
                  color: "var(--text-primary)",
                }}
              >
                {product.title}
              </p>
              {product.badge && (
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    color: "#22c55e",
                    background: "rgba(34,197,94,0.1)",
                    border: "1px solid rgba(34,197,94,0.2)",
                    borderRadius: 99,
                    padding: "2px 7px",
                  }}
                >
                  {product.badge}
                </span>
              )}
              {product.popular && (
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    color: "#f59e0b",
                    background: "rgba(245,158,11,0.1)",
                    border: "1px solid rgba(245,158,11,0.2)",
                    borderRadius: 99,
                    padding: "2px 7px",
                  }}
                >
                  ★ Popular
                </span>
              )}
              {/* Media badge */}
              {hasMedia && (
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 500,
                    color: "var(--accent-cyan)",
                    background: "var(--accent-cyan-10)",
                    border: "1px solid var(--accent-cyan-15)",
                    borderRadius: 99,
                    padding: "2px 7px",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  <ImageIcon size={10} />
                  {product.previewImages?.length ?? 0} img
                  {(product.previewImages?.length ?? 0) !== 1 ? "s" : ""}
                  {(product as any).videoUrl && " · video"}
                </span>
              )}
            </div>
            <p
              style={{
                fontSize: 11,
                color: "var(--text-faint)",
                fontFamily: "monospace",
                marginTop: 1,
              }}
            >
              /{product.slug}
            </p>
          </div>
          <span
            style={{
              fontSize: 11,
              fontWeight: 500,
              padding: "3px 9px",
              borderRadius: 99,
              background: cat.bg,
              border: `1px solid ${cat.border}`,
              color: cat.color,
              flexShrink: 0,
            }}
          >
            {product.category}
          </span>
        </div>

        {product.shortDescription && (
          <p
            style={{
              fontSize: 12,
              color: "var(--text-muted)",
              marginTop: 5,
              lineHeight: 1.5,
            }}
          >
            {product.shortDescription}
          </p>
        )}

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            marginTop: 8,
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
            <span
              style={{
                fontSize: 17,
                fontWeight: 800,
                color: "var(--text-primary)",
              }}
            >
              ${product.price}
            </span>
            {hasDiscount && (
              <span
                style={{
                  fontSize: 12,
                  color: "var(--text-faint)",
                  textDecoration: "line-through",
                }}
              >
                ${product.originalPrice}
              </span>
            )}
            {hasDiscount && (
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  color: "#22c55e",
                  background: "rgba(34,197,94,0.1)",
                  border: "1px solid rgba(34,197,94,0.2)",
                  borderRadius: 99,
                  padding: "2px 6px",
                }}
              >
                -{Math.round((1 - product.price / product.originalPrice) * 100)}
                %
              </span>
            )}
          </div>
          <span style={{ fontSize: 12, color: "var(--text-faint)" }}>
            ★ {product.rating} · {product.reviews} reviews · {product.sales}{" "}
            sales
          </span>
          {product.version && (
            <span
              style={{
                fontSize: 11,
                color: "var(--text-faint)",
                background: "var(--bg-surface)",
                border: "1px solid var(--border-default)",
                borderRadius: "var(--radius-sm)",
                padding: "1px 7px",
              }}
            >
              v{product.version}
            </span>
          )}
        </div>

        {/* Tech pills */}
        {(product.techStack ?? []).length > 0 && (
          <div
            style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}
          >
            {(product.techStack ?? []).slice(0, 5).map((t) => (
              <span
                key={t}
                style={{
                  fontSize: 10,
                  fontWeight: 500,
                  padding: "2px 8px",
                  borderRadius: "var(--radius-sm)",
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border-default)",
                  color: "var(--text-muted)",
                }}
              >
                {t}
              </span>
            ))}
            {(product.techStack ?? []).length > 5 && (
              <span style={{ fontSize: 10, color: "var(--text-faint)" }}>
                +{(product.techStack ?? []).length - 5}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Actions */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 6,
          flexShrink: 0,
          opacity: hov ? 1 : 0,
          transition: "opacity 200ms",
        }}
      >
        <button onClick={onEdit} className="adm-icon-btn" title="Edit">
          <EditIcon />
        </button>
        <button
          onClick={onDelete}
          className="adm-icon-btn adm-icon-btn--danger"
          title="Delete"
        >
          <TrashIcon />
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN PAGE
// ─────────────────────────────────────────────────────────────────────────────
export default function AdminProducts() {
  const { t: toast, show } = useToast();
  const { data: products = [], isLoading } = useProducts();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const { data: profile } = useProfile();
  const updateProfile = useUpdateProfile();

  const [form, setForm] = useState<Partial<Product> | null>(null);
  const [editId, setEditId] = useState<number | null>(null);
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [filter, setFilter] = useState("All");
  const [saving, setSaving] = useState(false);

  const handleStoreVisibility = async (visible: boolean) => {
    try {
      await updateProfile.mutateAsync({ showStore: visible } as any);
      show(visible ? "Store section visible" : "Store section hidden");
    } catch {
      show("Failed to update visibility", false);
    }
  };

  const openCreate = () => {
    setEditId(null);
    setForm({ ...BLANK });
  };
  const openEdit = (p: Product) => {
    setEditId(p.id);
    setForm({ ...p });
  };

  const handleSave = async (data: Partial<Product>) => {
    setSaving(true);
    try {
      if (editId !== null) {
        const { id, createdAt, ...rest } = data as Product;
        await updateProduct.mutateAsync({ id: editId, data: rest });
        show("Product updated");
      } else {
        const { id, createdAt, ...rest } = data as Product;
        await createProduct.mutateAsync(rest);
        show("Product created");
      }
      setForm(null);
    } catch (err: any) {
      show(err?.response?.data?.error ?? "Save failed", false);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (confirmId === null) return;
    try {
      await deleteProduct.mutateAsync(confirmId);
      show("Product deleted");
    } catch {
      show("Delete failed", false);
    } finally {
      setConfirmId(null);
    }
  };

  const categories = ["All", ...CATEGORIES];
  const filtered =
    filter === "All" ? products : products.filter((p) => p.category === filter);
  const delTarget = products.find((p) => p.id === confirmId);

  return (
    <>
      <style>{ADMIN_CSS}</style>

      {/* Toast */}
      {toast && (
        <div
          className={`adm-toast ${toast.ok ? "adm-toast--ok" : "adm-toast--err"}`}
        >
          {toast.ok ? <CheckIcon /> : <AlertIcon />}
          {toast.msg}
        </div>
      )}

      {/* Slide-over form */}
      {form && (
        <ProductForm
          initial={form}
          onSave={handleSave}
          onClose={() => setForm(null)}
          saving={saving}
        />
      )}

      {/* Delete confirm */}
      {confirmId !== null && (
        <Confirm
          message={`Delete "${delTarget?.title}"? This cannot be undone.`}
          onYes={handleDelete}
          onNo={() => setConfirmId(null)}
        />
      )}

      {/* Page */}
      <div style={{ maxWidth: 960, margin: "0 auto" }}>
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 28,
          }}
        >
          <div>
            <h1
              style={{
                fontSize: 22,
                fontWeight: 700,
                color: "var(--text-primary)",
                letterSpacing: "-0.02em",
              }}
            >
              Products
            </h1>
            <p
              style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 4 }}
            >
              {products.length} product{products.length !== 1 ? "s" : ""} ·{" "}
              {products.filter((p) => p.popular).length} popular
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              onClick={() =>
                handleStoreVisibility(!((profile as any)?.showStore ?? true))
              }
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
                border: `1px solid ${(profile as any)?.showStore !== false ? "rgba(34,197,94,0.3)" : "var(--border-default)"}`,
                background:
                  (profile as any)?.showStore !== false
                    ? "rgba(34,197,94,0.08)"
                    : "var(--bg-surface)",
                color:
                  (profile as any)?.showStore !== false
                    ? "#22c55e"
                    : "var(--text-muted)",
                transition: "all 150ms",
              }}
            >
              {(profile as any)?.showStore !== false ? (
                <EyeIcon />
              ) : (
                <EyeOffIcon />
              )}
              {(profile as any)?.showStore !== false
                ? "Store visible"
                : "Store hidden"}
            </button>
            <button
              className="btn btn-primary"
              onClick={openCreate}
              style={{ fontSize: 13, gap: 8 }}
            >
              <PlusIcon /> Add Product
            </button>
          </div>
        </div>

        {/* Filter tabs */}
        {products.length > 0 && (
          <div
            style={{
              display: "flex",
              gap: 8,
              flexWrap: "wrap",
              marginBottom: 20,
            }}
          >
            {categories.map((cat) => {
              const count =
                cat === "All"
                  ? products.length
                  : products.filter((p) => p.category === cat).length;
              if (count === 0 && cat !== "All") return null;
              return (
                <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  style={{
                    fontSize: 12,
                    fontWeight: 500,
                    padding: "5px 14px",
                    borderRadius: "var(--radius-md)",
                    border: "1px solid",
                    borderColor:
                      filter === cat
                        ? "var(--accent-primary)"
                        : "var(--border-default)",
                    background:
                      filter === cat
                        ? "var(--accent-primary-10)"
                        : "var(--bg-surface)",
                    color:
                      filter === cat
                        ? "var(--accent-primary-h)"
                        : "var(--text-muted)",
                    cursor: "pointer",
                    fontFamily: "var(--font-sans)",
                    transition: "all 150ms",
                  }}
                >
                  {cat}{" "}
                  {count > 0 && <span style={{ opacity: 0.7 }}>({count})</span>}
                </button>
              );
            })}
          </div>
        )}

        {/* Empty state */}
        {!isLoading && products.length === 0 && (
          <div
            style={{
              background: "var(--bg-card)",
              border: "1px dashed var(--border-strong)",
              borderRadius: "var(--radius-xl)",
              padding: "56px 24px",
              textAlign: "center",
            }}
          >
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: "var(--radius-lg)",
                margin: "0 auto 16px",
                background: "var(--accent-primary-10)",
                border: "1px solid var(--accent-primary-20)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--accent-primary-h)",
              }}
            >
              <ShoppingIcon />
            </div>
            <h3
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: "var(--text-primary)",
                marginBottom: 8,
              }}
            >
              No products yet
            </h3>
            <p
              style={{
                fontSize: 14,
                color: "var(--text-muted)",
                marginBottom: 20,
              }}
            >
              Add your first product to show it in the store.
            </p>
            <button
              className="btn btn-primary"
              onClick={openCreate}
              style={{ fontSize: 13 }}
            >
              <PlusIcon /> Add Product
            </button>
          </div>
        )}

        {/* Skeleton */}
        {isLoading && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="sk-block"
                style={{
                  height: 100,
                  borderRadius: "var(--radius-xl)",
                  animationDelay: `${i * 100}ms`,
                }}
              />
            ))}
          </div>
        )}

        {/* List */}
        {!isLoading && filtered.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {filtered.map((p) => (
              <ProductListCard
                key={p.id}
                product={p}
                onEdit={() => openEdit(p)}
                onDelete={() => setConfirmId(p.id)}
              />
            ))}
          </div>
        )}

        {/* No results for filter */}
        {!isLoading && products.length > 0 && filtered.length === 0 && (
          <div
            style={{
              padding: "40px 0",
              textAlign: "center",
              color: "var(--text-faint)",
              fontSize: 13,
            }}
          >
            No {filter} products yet.
          </div>
        )}
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CSS
// ─────────────────────────────────────────────────────────────────────────────
const ADMIN_CSS = `
.adm-toast {
  position: fixed; top: 80px; right: 24px; z-index: 400;
  padding: 11px 18px; border-radius: var(--radius-lg);
  font-size: 13px; font-weight: 500; box-shadow: var(--shadow-lg);
  animation: fade-up 0.3s ease both;
  display: flex; align-items: center; gap: 8px;
}
.adm-toast--ok  { background: rgba(34,197,94,0.12);  border: 1px solid rgba(34,197,94,0.28);  color: #22c55e; }
.adm-toast--err { background: rgba(239,68,68,0.12);  border: 1px solid rgba(239,68,68,0.28);  color: #ef4444; }

.adm-overlay {
 position: fixed; inset: 0;
  background: rgba(0,0,0,0.5);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  display: flex; align-items: stretch; justify-content: flex-end;
}
.adm-slideover {
width: min(540px, 100vw);
  background: var(--bg-card);
  border-left: 1px solid var(--border-default);
  display: flex; flex-direction: column;
  animation: slideover-in 0.26s cubic-bezier(0.4,0,0.2,1) both;
  overflow: hidden;
  /* Ensure slide-over itself never triggers parent blur */
  isolation: isolate;
}
@keyframes slideover-in { from { transform: translateX(100%); opacity: 0.4; } to { transform: translateX(0); opacity: 1; } }

.adm-slideover-header {
  display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;
  padding: 22px 24px 18px; border-bottom: 1px solid var(--border-default); flex-shrink: 0;
}
.adm-slideover-title { font-size: 17px; font-weight: 700; color: var(--text-primary); letter-spacing: -0.02em; }
.adm-slideover-body { flex: 1; overflow-y: auto; padding: 24px; display: flex; flex-direction: column; gap: 28px; }
.adm-slideover-footer { padding: 16px 24px; border-top: 1px solid var(--border-default); display: flex; gap: 10px; justify-content: flex-end; flex-shrink: 0; }

.adm-close-btn {
  width: 34px; height: 34px; border-radius: var(--radius-md);
  border: 1px solid var(--border-default); background: var(--bg-surface);
  color: var(--text-muted); display: flex; align-items: center; justify-content: center;
  cursor: pointer; transition: all 150ms; flex-shrink: 0;
}
.adm-close-btn:hover { color: var(--text-primary); border-color: var(--border-strong); }

.adm-modal-backdrop {
  position: fixed; inset: 0; z-index: 300;
  background: rgba(0,0,0,0.6); backdrop-filter: blur(6px);
  display: flex; align-items: center; justify-content: center;
}
.adm-modal {
  background: var(--bg-card); border: 1px solid var(--border-default);
  border-radius: var(--radius-xl); padding: 28px 24px;
  width: min(360px, calc(100vw - 32px)); box-shadow: var(--shadow-lg);
  animation: fade-up 0.22s ease both;
}

.adm-tag {
  display: inline-flex; align-items: center; gap: 5px;
  font-size: 12px; font-weight: 500; padding: 4px 10px;
  border-radius: var(--radius-md);
  background: var(--accent-primary-10); border: 1px solid var(--accent-primary-20);
  color: var(--accent-primary-h);
}
.adm-tag-x { background: none; border: none; cursor: pointer; color: inherit; font-size: 15px; line-height: 1; padding: 0; opacity: 0.6; transition: opacity 150ms; }
.adm-tag-x:hover { opacity: 1; }

.adm-prod-card {
  background: var(--bg-card); border: 1px solid var(--border-default);
  border-radius: var(--radius-xl); padding: 16px 18px;
  display: flex; align-items: flex-start; gap: 14px;
  position: relative; overflow: hidden;
  transition: border-color 200ms, box-shadow 200ms;
}
.adm-prod-card:hover { box-shadow: var(--shadow-md); }

.adm-icon-btn {
  width: 32px; height: 32px; border-radius: var(--radius-md);
  border: 1px solid var(--border-default); background: var(--bg-surface);
  color: var(--text-muted); display: flex; align-items: center; justify-content: center;
  cursor: pointer; transition: all 150ms;
}
.adm-icon-btn:hover { color: var(--text-primary); border-color: var(--border-strong); background: var(--bg-elevated); }
.adm-icon-btn--danger:hover { color: #ef4444; border-color: rgba(239,68,68,0.3); background: rgba(239,68,68,0.08); }

.sk-block {
  background: linear-gradient(90deg, var(--bg-elevated) 25%, var(--bg-surface) 50%, var(--bg-elevated) 75%);
  background-size: 200% 100%; animation: sk-shimmer 1.4s ease-in-out infinite;
}
@keyframes sk-shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
`;

// ── Icons ─────────────────────────────────────────────────────────────────────
function XIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
function PlusIcon() {
  return (
    <svg
      width="15"
      height="15"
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
      strokeLinejoin="round"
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
      strokeLinejoin="round"
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M9 6V4h6v2" />
    </svg>
  );
}
function SaveIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
      <polyline points="17 21 17 13 7 13 7 21" />
      <polyline points="7 3 7 8 15 8" />
    </svg>
  );
}
function CheckIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
function AlertIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}
function SpinnerIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      style={{ animation: "spin 0.7s linear infinite" }}
    >
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}
function ShoppingIcon() {
  return (
    <svg
      width="22"
      height="22"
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
function UploadIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--text-faint)"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="16 16 12 12 8 16" />
      <line x1="12" y1="12" x2="12" y2="21" />
      <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
    </svg>
  );
}
function VideoIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--text-faint)"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polygon points="23 7 16 12 23 17 23 7" />
      <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
    </svg>
  );
}
function ImageIcon({ size = 14 }: { size?: number }) {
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
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </svg>
  );
}
function YoutubeIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#ef4444"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z" />
      <polygon
        points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02"
        fill="#ef4444"
        stroke="none"
      />
    </svg>
  );
}
function EyeIcon() {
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
function ProductIcon({ category, color }: { category: string; color: string }) {
  if (category === "SaaS")
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
      </svg>
    );
  if (category === "Source Code")
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    );
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <path d="M8 21h8M12 17v4" />
      <path d="M6 8h4M6 11h8" />
    </svg>
  );
}
