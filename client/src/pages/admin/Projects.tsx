// src/pages/admin/Projects.tsx
// MOBILE RESPONSIVE + overlay blur bug fixed
// Key changes:
//  - All fixed overlays use isolation:isolate + z-index below navbar
//  - Overlays are conditionally rendered (not CSS-hidden), so backdrop-filter
//    is fully removed from the DOM when closed — cannot leak over the navbar
//  - Mobile-first form grids (1-col → 2-col at 480px+)
//  - Tap-friendly button sizes (min 36–44px)
//  - Preview images grid adapts to 2 cols on small screens
//  - Action buttons always visible on mobile, hover-only on desktop

import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { projectsApi, uploadApi } from "../../services/api";
import type { Project, CreateProjectInput } from "../../types";

const PROJECTS_KEY = ["admin", "projects"] as const;

function useAdminProjects() {
  return useQuery({
    queryKey: PROJECTS_KEY,
    queryFn: async (): Promise<Project[]> => {
      const res = await projectsApi.getAll();
      return res.data.data ?? [];
    },
    staleTime: 1000 * 60 * 2,
  });
}
function useCreateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateProjectInput): Promise<Project> => {
      const res = await projectsApi.create(data);
      return res.data.data as Project;
    },
    onSuccess: (p) =>
      qc.setQueryData<Project[]>(PROJECTS_KEY, (prev = []) => [...prev, p]),
  });
}
function useUpdateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data: Partial<CreateProjectInput>;
    }): Promise<Project> => {
      const res = await projectsApi.update(id, data);
      return res.data.data as Project;
    },
    onSuccess: (p) =>
      qc.setQueryData<Project[]>(PROJECTS_KEY, (prev = []) =>
        prev.map((x) => (x.id === p.id ? p : x)),
      ),
  });
}
function useDeleteProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await projectsApi.delete(id);
      return id;
    },
    onSuccess: (id) =>
      qc.setQueryData<Project[]>(PROJECTS_KEY, (prev = []) =>
        prev.filter((x) => x.id !== id),
      ),
  });
}

function useToast() {
  const [toast, setToast] = useState<{
    msg: string;
    type: "success" | "error";
  } | null>(null);
  const show = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };
  return { toast, show };
}

function slugify(str: string) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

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
        flexWrap: "wrap",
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

function TagListEditor({
  label,
  values,
  onChange,
  placeholder,
}: {
  label: string;
  values: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
}) {
  const [input, setInput] = useState("");
  const add = () => {
    const v = input.trim();
    if (!v || values.includes(v)) return;
    onChange([...values, v]);
    setInput("");
  };
  return (
    <div>
      <Label>{label}</Label>
      {values.length > 0 && (
        <div
          style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}
        >
          {values.map((v, i) => (
            <span
              key={i}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                fontSize: 12,
                padding: "3px 10px",
                borderRadius: 99,
                background: "var(--accent-primary-10)",
                border: "1px solid var(--accent-primary-20)",
                color: "var(--accent-primary-h)",
              }}
            >
              {v}
              <button
                onClick={() => onChange(values.filter((_, idx) => idx !== i))}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "inherit",
                  padding: 0,
                  fontSize: 14,
                  lineHeight: 1,
                  minHeight: 20,
                  minWidth: 20,
                }}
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
          placeholder={placeholder}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          style={{ flex: 1, fontSize: 13 }}
        />
        <button
          className="btn btn-ghost"
          onClick={add}
          style={{ fontSize: 13, padding: "10px 14px", flexShrink: 0 }}
        >
          Add
        </button>
      </div>
    </div>
  );
}

// ── Preview Images Uploader ───────────────────────────────────────────────────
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
          const res = await uploadApi.projectImage(file);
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

  const handleRemove = async (url: string) => {
    onChange(images.filter((u) => u !== url));
    uploadApi.deleteProjectImage(url).catch(() => {});
  };

  return (
    <div>
      <Label hint={`${images.length}/6`}>Preview Images</Label>
      {images.length > 0 && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            gap: 8,
            marginBottom: 10,
          }}
          className="pj-img-grid"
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
                  width: 24,
                  height: 24,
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
            padding: "16px",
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
                Click or drag images · JPG, PNG, WebP · max 5MB
              </p>
              <p
                style={{
                  fontSize: 11,
                  color: "var(--text-faint)",
                  marginTop: 3,
                }}
              >
                {6 - images.length} slot{6 - images.length !== 1 ? "s" : ""}{" "}
                left · First = cover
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

// ── Video Uploader ────────────────────────────────────────────────────────────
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
  const inputRef = useRef<HTMLInputElement>(null);
  const [urlInput, setUrlInput] = useState(videoUrl ?? "");

  const handleFile = async (file: File) => {
    setUploading(true);
    setProgress(0);
    setError("");
    try {
      const res = await uploadApi.projectVideo(file, (pct) => setProgress(pct));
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
                padding: "10px 12px",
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
                  fontSize: 18,
                  lineHeight: 1,
                  padding: "0 4px",
                  minHeight: 32,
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
              style={{ fontSize: 13, padding: "10px 12px", flexShrink: 0 }}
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
              padding: "14px",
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
                  <SpinnerIcon /> Uploading… {progress}%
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
                  Click or drag · MP4, WebM, MOV · max 100MB
                </p>
              </>
            )}
            <input
              ref={inputRef}
              type="file"
              accept="video/mp4,video/webm,video/quicktime"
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

// ── Confirm dialog ────────────────────────────────────────────────────────────
// BUG FIX: isolation:isolate + z-index below navbar + conditional render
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
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 160,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(0,0,0,0.55)",
        backdropFilter: "blur(4px)",
        isolation: "isolate",
      }}
      onClick={onNo}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-default)",
          borderRadius: "var(--radius-xl)",
          padding: "24px 20px",
          width: "min(340px, calc(100vw - 32px))",
          boxShadow: "var(--shadow-lg)",
          animation: "pj-fade-up 0.2s ease both",
        }}
      >
        <p
          style={{
            fontSize: 14,
            color: "var(--text-secondary)",
            marginBottom: 20,
            lineHeight: 1.6,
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

const CAT_COLORS: Record<
  string,
  { bg: string; color: string; border: string }
> = {
  "Web Apps": {
    bg: "rgba(6,182,212,0.08)",
    color: "#38bdf8",
    border: "rgba(6,182,212,0.2)",
  },
  SaaS: {
    bg: "rgba(99,102,241,0.08)",
    color: "#818cf8",
    border: "rgba(99,102,241,0.2)",
  },
  "Open Source": {
    bg: "rgba(16,185,129,0.08)",
    color: "#34d399",
    border: "rgba(16,185,129,0.2)",
  },
  Mobile: {
    bg: "rgba(249,115,22,0.08)",
    color: "#fb923c",
    border: "rgba(249,115,22,0.2)",
  },
};
const DEFAULT_CAT = {
  bg: "var(--bg-surface)",
  color: "var(--text-muted)",
  border: "var(--border-default)",
};
const CATEGORIES = ["Web Apps", "SaaS", "Open Source", "Mobile"];

const BLANK: Partial<Project> = {
  title: "",
  slug: "",
  description: "",
  longDescription: "",
  category: "Web Apps",
  tags: [],
  tech: [],
  liveUrl: "",
  githubUrl: "",
  imageUrl: "",
  previewImages: [],
  videoUrl: null,
  stars: 0,
  forks: 0,
  featured: false,
};

// ── PROJECT FORM ──────────────────────────────────────────────────────────────
function ProjectForm({
  initial,
  onSave,
  onCancel,
  saving,
}: {
  initial: Partial<Project>;
  onSave: (data: Partial<Project>) => void;
  onCancel: () => void;
  saving: boolean;
}) {
  const [form, setForm] = useState<Partial<Project>>(initial);
  const set = <K extends keyof Project>(key: K, val: Project[K]) =>
    setForm((f) => ({ ...f, [key]: val }));
  const handleTitleChange = (title: string) => {
    set("title", title);
    if (!form.id) set("slug", slugify(title));
  };
  const isValid =
    !!form.title?.trim() && !!form.slug?.trim() && !!form.category?.trim();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Row 1: title + slug */}
      <div className="pj-grid2">
        <div>
          <Label htmlFor="pj-title">Title *</Label>
          <input
            id="pj-title"
            className="input"
            placeholder="CloudSync Pro"
            value={form.title ?? ""}
            onChange={(e) => handleTitleChange(e.target.value)}
            style={{ fontSize: 13 }}
          />
        </div>
        <div>
          <Label htmlFor="pj-slug" hint="URL-safe">
            Slug *
          </Label>
          <input
            id="pj-slug"
            className="input"
            placeholder="cloudsync-pro"
            value={form.slug ?? ""}
            onChange={(e) =>
              set("slug", e.target.value.toLowerCase().replace(/\s+/g, "-"))
            }
            style={{ fontSize: 13, fontFamily: "var(--font-mono)" }}
          />
        </div>
      </div>

      {/* Row 2: category + featured */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr auto",
          gap: 12,
          alignItems: "end",
        }}
      >
        <div>
          <Label htmlFor="pj-cat">Category *</Label>
          <select
            id="pj-cat"
            className="input"
            value={form.category ?? "Web Apps"}
            onChange={(e) => set("category", e.target.value as any)}
            style={{ fontSize: 13 }}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div style={{ paddingBottom: 2 }}>
          <FeaturedToggle
            checked={form.featured ?? false}
            onChange={(v) => set("featured", v)}
          />
        </div>
      </div>

      {/* Descriptions */}
      <div>
        <Label htmlFor="pj-desc">Short Description *</Label>
        <textarea
          id="pj-desc"
          className="input"
          rows={2}
          placeholder="2-3 lines shown on the project card…"
          value={form.description ?? ""}
          onChange={(e) => set("description", e.target.value)}
          style={{ resize: "vertical", fontSize: 13 }}
        />
      </div>
      <div>
        <Label htmlFor="pj-long" hint="shown on detail page">
          Long Description
        </Label>
        <textarea
          id="pj-long"
          className="input"
          rows={4}
          placeholder="Full write-up…"
          value={form.longDescription ?? ""}
          onChange={(e) => set("longDescription", e.target.value)}
          style={{ resize: "vertical", fontSize: 13 }}
        />
      </div>

      {/* Tags + Tech */}
      <div className="pj-grid2">
        <TagListEditor
          label="Tags (card pills)"
          values={form.tags ?? []}
          onChange={(v) => set("tags", v)}
          placeholder="React, Node.js…"
        />
        <TagListEditor
          label="Tech Stack (detail)"
          values={form.tech ?? []}
          onChange={(v) => set("tech", v)}
          placeholder="Next.js 14, Prisma…"
        />
      </div>

      {/* URLs */}
      <div className="pj-grid2">
        <div>
          <Label htmlFor="pj-live">Live URL</Label>
          <input
            id="pj-live"
            type="url"
            className="input"
            placeholder="https://…"
            value={form.liveUrl ?? ""}
            onChange={(e) => set("liveUrl", e.target.value || (null as any))}
            style={{ fontSize: 13 }}
          />
        </div>
        <div>
          <Label htmlFor="pj-gh">GitHub URL</Label>
          <input
            id="pj-gh"
            type="url"
            className="input"
            placeholder="https://github.com/…"
            value={form.githubUrl ?? ""}
            onChange={(e) => set("githubUrl", e.target.value || (null as any))}
            style={{ fontSize: 13 }}
          />
        </div>
      </div>

      {/* Stats + Cover */}
      <div className="pj-grid3">
        <div>
          <Label htmlFor="pj-stars">Stars</Label>
          <input
            id="pj-stars"
            type="number"
            min={0}
            className="input"
            value={form.stars ?? 0}
            onChange={(e) => set("stars", Number(e.target.value) as any)}
            style={{ fontSize: 13 }}
          />
        </div>
        <div>
          <Label htmlFor="pj-forks">Forks</Label>
          <input
            id="pj-forks"
            type="number"
            min={0}
            className="input"
            value={form.forks ?? 0}
            onChange={(e) => set("forks", Number(e.target.value) as any)}
            style={{ fontSize: 13 }}
          />
        </div>
        <div>
          <Label htmlFor="pj-img">Cover Image URL</Label>
          <input
            id="pj-img"
            type="url"
            className="input"
            placeholder="https://…/cover.png"
            value={form.imageUrl ?? ""}
            onChange={(e) => set("imageUrl", e.target.value || (null as any))}
            style={{ fontSize: 13 }}
          />
        </div>
      </div>

      {/* Media section */}
      <div
        style={{
          background: "var(--bg-surface)",
          border: "1px solid var(--border-subtle)",
          borderRadius: "var(--radius-lg)",
          padding: "16px",
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div
            style={{
              width: 26,
              height: 26,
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
            Project Media
          </span>
          <span style={{ fontSize: 11, color: "var(--text-faint)" }}>
            optional
          </span>
        </div>
        <div style={{ height: 1, background: "var(--border-subtle)" }} />
        <PreviewImagesUploader
          images={form.previewImages ?? []}
          onChange={(imgs) => set("previewImages", imgs)}
        />
        <div style={{ height: 1, background: "var(--border-subtle)" }} />
        <VideoUploader
          videoUrl={form.videoUrl ?? null}
          onChange={(url) => set("videoUrl", url as any)}
        />
      </div>

      {/* Actions */}
      <div
        style={{
          display: "flex",
          gap: 10,
          justifyContent: "flex-end",
          paddingTop: 4,
        }}
      >
        <button
          className="btn btn-secondary"
          style={{ fontSize: 13 }}
          onClick={onCancel}
        >
          Cancel
        </button>
        <button
          className="btn btn-primary"
          style={{ fontSize: 13, opacity: saving ? 0.7 : 1 }}
          onClick={() => onSave(form)}
          disabled={saving || !isValid}
        >
          {saving ? (
            <>
              <SpinnerIcon /> Saving…
            </>
          ) : (
            <>
              <SaveIcon /> Save Project
            </>
          )}
        </button>
      </div>
    </div>
  );
}

function FeaturedToggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 6,
        cursor: "pointer",
        padding: "10px 12px",
        borderRadius: "var(--radius-md)",
        fontFamily: "var(--font-sans)",
        border: `1px solid ${checked ? "var(--accent-primary)" : "var(--border-default)"}`,
        background: checked ? "var(--accent-primary-10)" : "var(--bg-surface)",
        transition: "all 150ms",
        whiteSpace: "nowrap",
      }}
    >
      <StarIcon filled={checked} />
      <span
        style={{
          fontSize: 13,
          fontWeight: 500,
          color: checked ? "var(--accent-primary-h)" : "var(--text-muted)",
        }}
      >
        {checked ? "Featured" : "Not featured"}
      </span>
    </button>
  );
}

function ProjectAdminCard({
  project,
  onEdit,
  onDelete,
}: {
  project: Project;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const cat = CAT_COLORS[project.category] ?? DEFAULT_CAT;
  const hasMedia =
    (project.previewImages?.length ?? 0) > 0 || !!project.videoUrl;

  return (
    <div className="pj-card">
      {/* Thumbnail */}
      <div
        className="pj-thumb"
        style={{
          background: project.previewImages?.[0] ? "transparent" : cat.bg,
          border: `1px solid ${cat.border}`,
        }}
      >
        {project.previewImages?.[0] ? (
          <img
            src={project.previewImages[0]}
            alt=""
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <FolderIcon color={cat.color} />
        )}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="pj-card-top">
          <div style={{ minWidth: 0, flex: 1 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 7,
                flexWrap: "wrap",
              }}
            >
              <p
                style={{
                  fontSize: 14,
                  fontWeight: 700,
                  color: "var(--text-primary)",
                }}
              >
                {project.title}
              </p>
              {project.featured && (
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 600,
                    color: "#f59e0b",
                    background: "rgba(245,158,11,0.1)",
                    border: "1px solid rgba(245,158,11,0.2)",
                    borderRadius: 99,
                    padding: "2px 7px",
                  }}
                >
                  ★ Featured
                </span>
              )}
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
                  <ImageIcon size={9} />
                  {project.previewImages?.length ?? 0}img
                  {project.videoUrl ? " · vid" : ""}
                </span>
              )}
            </div>
            <p
              style={{
                fontSize: 11,
                color: "var(--text-faint)",
                fontFamily: "var(--font-mono)",
                marginTop: 2,
              }}
            >
              /{project.slug}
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
            {project.category}
          </span>
        </div>

        {project.description && (
          <p
            style={{
              fontSize: 12,
              color: "var(--text-muted)",
              marginTop: 5,
              lineHeight: 1.55,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden" as any,
            }}
          >
            {project.description}
          </p>
        )}

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            marginTop: 8,
            flexWrap: "wrap",
          }}
        >
          {project.tags.slice(0, 3).map((t) => (
            <span
              key={t}
              style={{
                fontSize: 10,
                padding: "2px 7px",
                borderRadius: 99,
                background: "var(--bg-elevated)",
                border: "1px solid var(--border-default)",
                color: "var(--text-muted)",
              }}
            >
              {t}
            </span>
          ))}
          {project.tags.length > 3 && (
            <span style={{ fontSize: 10, color: "var(--text-faint)" }}>
              +{project.tags.length - 3}
            </span>
          )}
          {(project.stars > 0 || project.forks > 0) && (
            <span
              style={{
                fontSize: 11,
                color: "var(--text-faint)",
                marginLeft: "auto",
              }}
            >
              ★ {project.stars} · ⑂ {project.forks}
            </span>
          )}
        </div>
      </div>

      <div className="pj-card-actions">
        <button onClick={onEdit} className="pj-icon-btn" title="Edit">
          <EditIcon />
        </button>
        <button
          onClick={onDelete}
          className="pj-icon-btn pj-icon-btn--danger"
          title="Delete"
        >
          <TrashIcon />
        </button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════════════════
export default function AdminProjects() {
  const { toast, show } = useToast();
  const { data: projects = [], isLoading } = useAdminProjects();
  const createProject = useCreateProject();
  const updateProject = useUpdateProject();
  const deleteProject = useDeleteProject();

  const [formState, setFormState] = useState<{
    mode: "create" | "edit";
    data: Partial<Project>;
  } | null>(null);
  const [confirmDel, setConfirmDel] = useState<{
    id: number;
    title: string;
  } | null>(null);
  const [filter, setFilter] = useState("All");

  const categories = ["All", ...CATEGORIES];
  const filtered =
    filter === "All" ? projects : projects.filter((p) => p.category === filter);

  const handleSave = async (data: Partial<Project>) => {
    try {
      if (formState?.mode === "edit" && data.id) {
        const { id, createdAt, ...rest } = data as Project;
        await updateProject.mutateAsync({ id, data: rest });
        show("Project updated");
      } else {
        const { id, createdAt, ...rest } = data as Project;
        await createProject.mutateAsync(rest as CreateProjectInput);
        show("Project created");
      }
      setFormState(null);
    } catch (err: any) {
      show(err?.response?.data?.error ?? "Save failed", "error");
    }
  };

  const handleDelete = async () => {
    if (!confirmDel) return;
    try {
      await deleteProject.mutateAsync(confirmDel.id);
      show(`"${confirmDel.title}" deleted`);
    } catch {
      show("Delete failed", "error");
    } finally {
      setConfirmDel(null);
    }
  };

  return (
    <div className="pj-page">
      <style>{PJ_CSS}</style>

      {toast && (
        <div
          style={{
            position: "fixed",
            top: 72,
            right: 16,
            zIndex: 400,
            padding: "11px 18px",
            borderRadius: "var(--radius-lg)",
            background:
              toast.type === "success"
                ? "rgba(34,197,94,0.12)"
                : "rgba(239,68,68,0.12)",
            border: `1px solid ${toast.type === "success" ? "rgba(34,197,94,0.28)" : "rgba(239,68,68,0.28)"}`,
            color: toast.type === "success" ? "#22c55e" : "#ef4444",
            fontSize: 14,
            fontWeight: 500,
            display: "flex",
            alignItems: "center",
            gap: 8,
            boxShadow: "var(--shadow-lg)",
            animation: "pj-fade-up 0.3s ease both",
            maxWidth: "calc(100vw - 32px)",
          }}
        >
          {toast.type === "success" ? <CheckIcon /> : <AlertIcon />} {toast.msg}
        </div>
      )}

      {/* BUG FIX: confirmDel is only rendered when non-null */}
      {confirmDel && (
        <Confirm
          message={`Delete "${confirmDel.title}"? This cannot be undone.`}
          onYes={handleDelete}
          onNo={() => setConfirmDel(null)}
        />
      )}

      {/* Header */}
      <div className="pj-header">
        <div>
          <h1 className="pj-title">Projects</h1>
          <p className="pj-subtitle">
            {projects.length} project{projects.length !== 1 ? "s" : ""} ·{" "}
            {projects.filter((p) => p.featured).length} featured
          </p>
        </div>
        {!formState && (
          <button
            className="btn btn-primary"
            style={{ fontSize: 13 }}
            onClick={() => setFormState({ mode: "create", data: { ...BLANK } })}
          >
            <PlusIcon /> <span className="pj-add-label">Add Project</span>
          </button>
        )}
      </div>

      {/* Create form */}
      {formState?.mode === "create" && (
        <div
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--accent-primary)",
            borderRadius: "var(--radius-xl)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              padding: "14px 16px",
              borderBottom: "1px solid var(--border-subtle)",
              background: "var(--bg-surface)",
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: "var(--radius-md)",
                background: "var(--accent-primary-10)",
                border: "1px solid var(--accent-primary-20)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--accent-primary-h)",
              }}
            >
              <FolderIcon />
            </div>
            <div
              style={{
                fontSize: 14,
                fontWeight: 600,
                color: "var(--text-primary)",
              }}
            >
              New Project
            </div>
          </div>
          <div className="pj-form-body">
            <ProjectForm
              initial={formState.data}
              onSave={handleSave}
              onCancel={() => setFormState(null)}
              saving={createProject.isPending}
            />
          </div>
        </div>
      )}

      {/* Filter tabs */}
      {projects.length > 0 && !formState && (
        <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
          {categories.map((cat) => {
            const count =
              cat === "All"
                ? projects.length
                : projects.filter((p) => p.category === cat).length;
            if (count === 0 && cat !== "All") return null;
            return (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                style={{
                  fontSize: 12,
                  fontWeight: 500,
                  padding: "5px 12px",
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
                  minHeight: 34,
                }}
              >
                {cat}{" "}
                {count > 0 && <span style={{ opacity: 0.7 }}>({count})</span>}
              </button>
            );
          })}
        </div>
      )}

      {/* Projects list */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {isLoading ? (
          [1, 2, 3].map((i) => (
            <div
              key={i}
              style={{
                height: 90,
                borderRadius: "var(--radius-xl)",
                background:
                  "linear-gradient(90deg, var(--bg-elevated) 25%, var(--bg-surface) 50%, var(--bg-elevated) 75%)",
                backgroundSize: "200% 100%",
                animation: `pj-shimmer 1.4s ease-in-out ${i * 100}ms infinite`,
              }}
            />
          ))
        ) : filtered.length === 0 && !formState ? (
          <div
            style={{
              padding: "40px 20px",
              textAlign: "center",
              color: "var(--text-faint)",
              fontSize: 13,
              background: "var(--bg-card)",
              border: "1px dashed var(--border-strong)",
              borderRadius: "var(--radius-xl)",
            }}
          >
            {filter === "All"
              ? "No projects yet — add your first one above"
              : `No ${filter} projects`}
          </div>
        ) : (
          filtered.map((project) =>
            formState?.mode === "edit" &&
            (formState.data as Project).id === project.id ? (
              <div
                key={project.id}
                style={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--accent-primary)",
                  borderRadius: "var(--radius-xl)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    padding: "12px 16px",
                    borderBottom: "1px solid var(--border-subtle)",
                    background: "var(--bg-surface)",
                  }}
                >
                  <p
                    style={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: "var(--accent-primary-h)",
                    }}
                  >
                    Editing: {project.title}
                  </p>
                </div>
                <div className="pj-form-body">
                  <ProjectForm
                    initial={formState.data}
                    onSave={handleSave}
                    onCancel={() => setFormState(null)}
                    saving={updateProject.isPending}
                  />
                </div>
              </div>
            ) : (
              <ProjectAdminCard
                key={project.id}
                project={project}
                onEdit={() =>
                  setFormState({ mode: "edit", data: { ...project } })
                }
                onDelete={() =>
                  setConfirmDel({ id: project.id, title: project.title })
                }
              />
            ),
          )
        )}
      </div>
    </div>
  );
}

// ── CSS ───────────────────────────────────────────────────────────────────────
const PJ_CSS = `
@keyframes pj-shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
@keyframes pj-fade-up { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
@keyframes pj-spin { to { transform: rotate(360deg); } }

/* Page */
.pj-page {
  max-width: 900px; margin: 0 auto;
  display: flex; flex-direction: column; gap: 18px;
  padding: 16px;
}
@media (min-width: 640px) { .pj-page { gap: 24px; padding: 0; } }

/* Header */
.pj-header {
  display: flex; align-items: center; justify-content: space-between;
  flex-wrap: wrap; gap: 12px;
}
.pj-title { font-size: 20px; font-weight: 700; color: var(--text-primary); letter-spacing: -0.02em; }
@media (min-width: 640px) { .pj-title { font-size: 22px; } }
.pj-subtitle { font-size: 13px; color: var(--text-muted); margin-top: 3px; }

/* "Add Project" label hides on tiny screens */
.pj-add-label { display: inline; }
@media (max-width: 360px) { .pj-add-label { display: none; } }

/* Form body */
.pj-form-body { padding: 16px; }
@media (min-width: 640px) { .pj-form-body { padding: 24px; } }

/* Two-column grid — mobile-first */
.pj-grid2 { display: grid; grid-template-columns: 1fr; gap: 12px; }
@media (min-width: 480px) { .pj-grid2 { grid-template-columns: 1fr 1fr; gap: 14px; } }

/* Three-column grid — collapses on mobile */
.pj-grid3 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
@media (min-width: 560px) { .pj-grid3 { grid-template-columns: 80px 80px 1fr; gap: 14px; } }

/* Preview image grid — 2 cols on mobile, 3 on wider */
.pj-img-grid { grid-template-columns: repeat(2, 1fr) !important; }
@media (min-width: 480px) { .pj-img-grid { grid-template-columns: repeat(3, 1fr) !important; } }

/* Project card */
.pj-card {
  background: var(--bg-surface); border: 1px solid var(--border-default);
  border-radius: var(--radius-xl); padding: 12px 12px;
  display: flex; align-items: flex-start; gap: 10px;
  transition: border-color 200ms, box-shadow 200ms;
}
@media (min-width: 480px) { .pj-card { padding: 14px 16px; gap: 12px; } }
@media (min-width: 640px) { .pj-card { padding: 16px 18px; gap: 14px; } }

.pj-thumb {
  width: 40px; height: 40px; border-radius: var(--radius-lg); flex-shrink: 0;
  display: flex; align-items: center; justify-content: center; overflow: hidden;
}
@media (min-width: 480px) { .pj-thumb { width: 44px; height: 44px; } }

.pj-card-top {
  display: flex; align-items: flex-start; justify-content: space-between;
  gap: 8px; flex-wrap: wrap;
}

/* Card actions — always visible on mobile */
.pj-card-actions {
  display: flex; gap: 6px; flex-shrink: 0; opacity: 1; transition: opacity 200ms;
}
@media (min-width: 768px) {
  .pj-card:not(:hover) .pj-card-actions { opacity: 0; }
}
.pj-icon-btn {
  width: 30px; height: 30px; border-radius: var(--radius-md);
  border: 1px solid var(--border-default); background: var(--bg-card);
  color: var(--text-muted); display: flex; align-items: center; justify-content: center;
  cursor: pointer; transition: all 150ms;
  min-width: 36px; min-height: 36px;
}
.pj-icon-btn:hover { color: var(--text-primary); border-color: var(--border-strong); background: var(--bg-elevated); }
.pj-icon-btn--danger { background: rgba(239,68,68,0.08); border: 1px solid rgba(239,68,68,0.18); color: #ef4444; }
.pj-icon-btn--danger:hover { background: rgba(239,68,68,0.16); }
`;

/* ── Icons ── */
function FolderIcon({ color = "currentColor" }: { color?: string }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
    </svg>
  );
}
function StarIcon({ filled = false }: { filled?: boolean }) {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill={filled ? "#f59e0b" : "none"}
      stroke={filled ? "#f59e0b" : "currentColor"}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}
function EditIcon() {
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
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}
function TrashIcon() {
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
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M9 6V4h6v2" />
    </svg>
  );
}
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
      style={{ animation: "pj-spin 0.7s linear infinite" }}
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}
function CheckIcon() {
  return (
    <svg
      width="15"
      height="15"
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
      width="15"
      height="15"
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
