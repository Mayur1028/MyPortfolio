// src/pages/admin/Projects.tsx
// Full CRUD admin page for portfolio projects
// Matches the design system from Profile/Education admin pages

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { projectsApi } from "../../services/api";
import type { Project, CreateProjectInput } from "../../types";

// ── Query key ─────────────────────────────────────────────────────────────────
const PROJECTS_KEY = ["admin", "projects"] as const;

// ── Hooks ─────────────────────────────────────────────────────────────────────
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
    onSuccess: (p) => {
      qc.setQueryData<Project[]>(PROJECTS_KEY, (prev = []) => [...prev, p]);
    },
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
    onSuccess: (p) => {
      qc.setQueryData<Project[]>(PROJECTS_KEY, (prev = []) =>
        prev.map((x) => (x.id === p.id ? p : x)),
      );
    },
  });
}

function useDeleteProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await projectsApi.delete(id);
      return id;
    },
    onSuccess: (id) => {
      qc.setQueryData<Project[]>(PROJECTS_KEY, (prev = []) =>
        prev.filter((x) => x.id !== id),
      );
    },
  });
}

// ── Toast ─────────────────────────────────────────────────────────────────────
function useToast() {
  const [toast, setToast] = useState<{
    msg: string;
    type: "success" | "error";
  } | null>(null);
  const show = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };
  return { toast, show };
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function slugify(str: string) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// ── Label ─────────────────────────────────────────────────────────────────────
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

// ── TagListEditor ─────────────────────────────────────────────────────────────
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
          style={{ fontSize: 13, padding: "10px 14px" }}
        >
          Add
        </button>
      </div>
    </div>
  );
}

// ── Confirm ───────────────────────────────────────────────────────────────────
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
        zIndex: 200,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(0,0,0,0.55)",
        backdropFilter: "blur(4px)",
      }}
      onClick={onNo}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-default)",
          borderRadius: "var(--radius-xl)",
          padding: "28px 24px",
          width: 340,
          boxShadow: "var(--shadow-lg)",
          animation: "fade-up 0.2s ease both",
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

// ── Category badge ────────────────────────────────────────────────────────────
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

// ── Blank form ────────────────────────────────────────────────────────────────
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

  // Auto-slug from title (only when slug is still empty or auto-derived)
  const handleTitleChange = (title: string) => {
    set("title", title);
    if (!form.id) set("slug", slugify(title)); // only auto-slug on create
  };

  const isValid =
    !!form.title?.trim() && !!form.slug?.trim() && !!form.category?.trim();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Row 1: title + slug */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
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
          <Label htmlFor="pj-slug" hint="URL-safe identifier">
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

      {/* Row 2: category + featured toggle */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr auto",
          gap: 14,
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

      {/* Description */}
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

      {/* Long description */}
      <div>
        <Label htmlFor="pj-long" hint="shown on the detail page">
          Long Description
        </Label>
        <textarea
          id="pj-long"
          className="input"
          rows={5}
          placeholder="Full write-up — supports \\n\\n paragraph breaks…"
          value={form.longDescription ?? ""}
          onChange={(e) => set("longDescription", e.target.value)}
          style={{ resize: "vertical", fontSize: 13 }}
        />
      </div>

      {/* Tags + Tech */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <TagListEditor
          label="Tags (card pills)"
          values={form.tags ?? []}
          onChange={(v) => set("tags", v)}
          placeholder="React, Node.js…"
        />
        <TagListEditor
          label="Tech Stack (detail page)"
          values={form.tech ?? []}
          onChange={(v) => set("tech", v)}
          placeholder="Next.js 14, Prisma…"
        />
      </div>

      {/* URLs */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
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

      {/* Stats + Image */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "80px 80px 1fr",
          gap: 14,
        }}
      >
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
          <Label htmlFor="pj-img">Image URL</Label>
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

// ── Featured toggle ───────────────────────────────────────────────────────────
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
        gap: 8,
        cursor: "pointer",
        padding: "10px 14px",
        borderRadius: "var(--radius-md)",
        fontFamily: "var(--font-sans)",
        border: `1px solid ${checked ? "var(--accent-primary)" : "var(--border-default)"}`,
        background: checked ? "var(--accent-primary-10)" : "var(--bg-surface)",
        transition: "all 150ms",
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

// ── Project card (admin list view) ────────────────────────────────────────────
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
  return (
    <div
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border-default)",
        borderRadius: "var(--radius-xl)",
        padding: "16px 18px",
        display: "flex",
        alignItems: "flex-start",
        gap: 14,
      }}
    >
      {/* Thumbnail / category dot */}
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: "var(--radius-lg)",
          flexShrink: 0,
          background: cat.bg,
          border: `1px solid ${cat.border}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <FolderIcon color={cat.color} />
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
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              flexShrink: 0,
            }}
          >
            <span
              style={{
                fontSize: 11,
                fontWeight: 500,
                padding: "3px 9px",
                borderRadius: 99,
                background: cat.bg,
                border: `1px solid ${cat.border}`,
                color: cat.color,
              }}
            >
              {project.category}
            </span>
          </div>
        </div>

        {project.description && (
          <p
            style={{
              fontSize: 12,
              color: "var(--text-muted)",
              marginTop: 6,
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

        {/* Tags + stats */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            marginTop: 10,
            flexWrap: "wrap",
          }}
        >
          {project.tags.slice(0, 4).map((t) => (
            <span
              key={t}
              style={{
                fontSize: 10,
                padding: "2px 8px",
                borderRadius: 99,
                background: "var(--bg-elevated)",
                border: "1px solid var(--border-default)",
                color: "var(--text-muted)",
              }}
            >
              {t}
            </span>
          ))}
          {project.tags.length > 4 && (
            <span style={{ fontSize: 10, color: "var(--text-faint)" }}>
              +{project.tags.length - 4}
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

      {/* Actions */}
      <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
        <button
          onClick={onEdit}
          className="btn btn-icon"
          title="Edit"
          style={{ width: 30, height: 30, padding: 0 }}
        >
          <EditIcon />
        </button>
        <button
          onClick={onDelete}
          style={{
            width: 30,
            height: 30,
            padding: 0,
            borderRadius: "var(--radius-md)",
            background: "rgba(239,68,68,0.08)",
            border: "1px solid rgba(239,68,68,0.18)",
            color: "#ef4444",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
          }}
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

  // ── Save ────────────────────────────────────────────────────────────────────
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

  // ── Delete ──────────────────────────────────────────────────────────────────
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
    <div
      style={{
        maxWidth: 900,
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        gap: 24,
      }}
    >
      {/* Toast */}
      {toast && (
        <div
          style={{
            position: "fixed",
            top: 80,
            right: 24,
            zIndex: 999,
            padding: "12px 20px",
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
            animation: "fade-up 0.3s ease both",
          }}
        >
          {toast.type === "success" ? <CheckIcon /> : <AlertIcon />}
          {toast.msg}
        </div>
      )}

      {/* Confirm */}
      {confirmDel && (
        <Confirm
          message={`Delete "${confirmDel.title}"? This cannot be undone.`}
          onYes={handleDelete}
          onNo={() => setConfirmDel(null)}
        />
      )}

      {/* Page header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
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
            Projects
          </h1>
          <p style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 4 }}>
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
            <PlusIcon /> Add Project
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
              padding: "16px 24px",
              borderBottom: "1px solid var(--border-subtle)",
              background: "var(--bg-surface)",
              display: "flex",
              alignItems: "center",
              gap: 14,
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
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
                fontSize: 15,
                fontWeight: 600,
                color: "var(--text-primary)",
              }}
            >
              New Project
            </div>
          </div>
          <div style={{ padding: 24 }}>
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
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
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

      {/* Projects list */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {isLoading ? (
          [1, 2, 3].map((i) => (
            <div
              key={i}
              style={{
                height: 100,
                borderRadius: "var(--radius-xl)",
                background:
                  "linear-gradient(90deg, var(--bg-elevated) 25%, var(--bg-surface) 50%, var(--bg-elevated) 75%)",
                backgroundSize: "200% 100%",
                animation: "pj-shimmer 1.4s ease-in-out infinite",
                animationDelay: `${i * 100}ms`,
              }}
            />
          ))
        ) : filtered.length === 0 && !formState ? (
          <div
            style={{
              padding: "48px 24px",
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
                    padding: "14px 24px",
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
                <div style={{ padding: 24 }}>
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

      <style>{`
        @keyframes pj-shimmer {
          0%   { background-position: 200% 0 }
          100% { background-position: -200% 0 }
        }
      `}</style>
    </div>
  );
}

// ── Icons ─────────────────────────────────────────────────────────────────────
function FolderIcon({ color = "currentColor" }: { color?: string }) {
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
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
    </svg>
  );
}
function StarIcon({ filled = false }: { filled?: boolean }) {
  return (
    <svg
      width="14"
      height="14"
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
      style={{ animation: "spin 0.7s linear infinite" }}
    >
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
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
