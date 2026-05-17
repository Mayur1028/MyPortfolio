// src/pages/admin/Experience.tsx
// Full CRUD for work experience — MOBILE RESPONSIVE + blur-overlay bug fixed

import { useState } from "react";
import {
  useExperiences,
  useCreateExperience,
  useUpdateExperience,
  useDeleteExperience,
} from "../../hooks/useExperiences";
import type { Experience } from "../../types";

type FormData = Omit<Experience, "id" | "order">;

const EMPTY_FORM: FormData = {
  title: "",
  company: "",
  location: "",
  period: "",
  type: "Full-time",
  description: "",
  achievements: [],
  technologies: [],
  link: null,
};

const TYPE_OPTIONS = [
  "Full-time",
  "Freelance",
  "Part-time",
  "Contract",
  "Internship",
];

const TYPE_COLORS: Record<string, string> = {
  "Full-time": "#818cf8",
  Freelance: "#38bdf8",
  "Part-time": "#34d399",
  Contract: "#fbbf24",
  Internship: "#fb7185",
};

// ── Toast ─────────────────────────────────────────────────────────────────────
function useToast() {
  const [t, setT] = useState<{ msg: string; ok: boolean } | null>(null);
  const show = (msg: string, ok = true) => {
    setT({ msg, ok });
    setTimeout(() => setT(null), 2800);
  };
  return { t, show };
}

// ── TagInput ──────────────────────────────────────────────────────────────────
function TagInput({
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
    const trimmed = input.trim();
    if (!trimmed) return;
    if (!values.includes(trimmed)) onChange([...values, trimmed]);
    setInput("");
  };
  const remove = (i: number) => onChange(values.filter((_, idx) => idx !== i));

  return (
    <div>
      <label className="adm-label">
        {label}
        {hint && <span className="adm-hint">{hint}</span>}
      </label>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 7,
          marginBottom: values.length ? 10 : 0,
        }}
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

// ── AchievementList ───────────────────────────────────────────────────────────
function AchievementList({
  values,
  onChange,
}: {
  values: string[];
  onChange: (v: string[]) => void;
}) {
  const [input, setInput] = useState("");
  const add = () => {
    const t = input.trim();
    if (!t) return;
    onChange([...values, t]);
    setInput("");
  };
  const remove = (i: number) => onChange(values.filter((_, idx) => idx !== i));

  return (
    <div>
      <label className="adm-label">
        Achievements{" "}
        <span className="adm-hint">
          bullet-point highlights shown on expand
        </span>
      </label>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 8,
          marginBottom: values.length ? 10 : 0,
        }}
      >
        {values.map((v, i) => (
          <div key={i} className="adm-achievement-row">
            <span className="adm-achievement-dot" />
            <span
              style={{ flex: 1, fontSize: 13, color: "var(--text-secondary)" }}
            >
              {v}
            </span>
            <button
              type="button"
              onClick={() => remove(i)}
              className="adm-tag-x"
              style={{ fontSize: 16 }}
            >
              ×
            </button>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <input
          className="input"
          placeholder="e.g. Reduced API latency by 40%"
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

// ── ExperienceForm (slide-over) ───────────────────────────────────────────────
// BUG FIX: overlay uses isolation:isolate so its backdrop-filter is scoped,
// and z-index is set below the admin navbar (which should be z-index 300+).
// Also pointer-events handled by conditional render (not CSS opacity tricks).
function ExperienceForm({
  initial,
  onSave,
  onClose,
  saving,
}: {
  initial: FormData;
  onSave: (d: FormData) => void;
  onClose: () => void;
  saving: boolean;
}) {
  const [form, setForm] = useState<FormData>(initial);
  const set = <K extends keyof FormData>(key: K, val: FormData[K]) =>
    setForm((f) => ({ ...f, [key]: val }));
  const valid = form.title.trim() && form.company.trim() && form.period.trim();

  return (
    // BUG FIX: z-index: 150 keeps it below the navbar (navbar should be 200+).
    // isolation: isolate scopes the backdrop-filter so it never leaks up the stack.
    <div
      className="adm-overlay"
      onClick={onClose}
      style={{ zIndex: 150, isolation: "isolate" }}
    >
      <div className="adm-slideover" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="adm-slideover-header">
          <div>
            <h2 className="adm-slideover-title">
              {initial.title ? "Edit Experience" : "Add Experience"}
            </h2>
            <p
              style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 2 }}
            >
              Fill in the details for this position
            </p>
          </div>
          <button onClick={onClose} className="adm-close-btn">
            <XIcon />
          </button>
        </div>

        {/* Body */}
        <div className="adm-slideover-body">
          <div className="adm-form-grid2">
            <div>
              <label className="adm-label">
                Job Title <span className="adm-required">*</span>
              </label>
              <input
                className="input"
                placeholder="Senior Full-Stack Developer"
                value={form.title}
                onChange={(e) => set("title", e.target.value)}
              />
            </div>
            <div>
              <label className="adm-label">Employment Type</label>
              <select
                className="input"
                value={form.type}
                onChange={(e) => set("type", e.target.value)}
                style={{ cursor: "pointer" }}
              >
                {TYPE_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="adm-form-grid2">
            <div>
              <label className="adm-label">
                Company <span className="adm-required">*</span>
              </label>
              <input
                className="input"
                placeholder="TechCorp Inc."
                value={form.company}
                onChange={(e) => set("company", e.target.value)}
              />
            </div>
            <div>
              <label className="adm-label">Location</label>
              <input
                className="input"
                placeholder="San Francisco, CA  or  Remote"
                value={form.location}
                onChange={(e) => set("location", e.target.value)}
              />
            </div>
          </div>

          <div className="adm-form-grid2">
            <div>
              <label className="adm-label">
                Period <span className="adm-required">*</span>
              </label>
              <input
                className="input"
                placeholder="2022 – Present"
                value={form.period}
                onChange={(e) => set("period", e.target.value)}
              />
            </div>
            <div>
              <label className="adm-label">
                Company URL <span className="adm-hint">optional</span>
              </label>
              <input
                className="input"
                type="url"
                placeholder="https://company.com"
                value={form.link ?? ""}
                onChange={(e) => set("link", e.target.value || null)}
              />
            </div>
          </div>

          <div>
            <label className="adm-label">
              Description{" "}
              <span className="adm-hint">1–3 sentences shown on the card</span>
            </label>
            <textarea
              className="input"
              rows={4}
              placeholder="Describe your role, responsibilities, and impact…"
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              style={{ resize: "vertical" }}
            />
          </div>

          <AchievementList
            values={form.achievements}
            onChange={(v) => set("achievements", v)}
          />
          <TagInput
            label="Technologies"
            hint="shown as pills"
            values={form.technologies}
            onChange={(v) => set("technologies", v)}
            placeholder="React, Node.js, PostgreSQL…"
          />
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
            disabled={!valid || saving}
            style={{ fontSize: 13, opacity: saving ? 0.7 : 1, minWidth: 110 }}
          >
            {saving ? (
              <>
                <SpinnerIcon /> Saving…
              </>
            ) : (
              <>
                <SaveIcon /> Save
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Confirm dialog ────────────────────────────────────────────────────────────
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
      className="adm-overlay"
      onClick={onNo}
      style={{ zIndex: 160, isolation: "isolate" }}
    >
      <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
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
            className="adm-delete-btn"
            style={{ flex: 1 }}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Experience list card ──────────────────────────────────────────────────────
function ExpListCard({
  exp,
  onEdit,
  onDelete,
}: {
  exp: Experience;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [hov, setHov] = useState(false);
  const typeColor = TYPE_COLORS[exp.type] ?? TYPE_COLORS["Full-time"];

  return (
    <div
      className="adm-exp-card"
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        borderColor: hov ? "var(--accent-primary)" : "var(--border-default)",
      }}
    >
      <div className="adm-exp-accent" style={{ background: typeColor }} />
      <div
        className="adm-exp-avatar"
        style={{
          background:
            "linear-gradient(135deg, var(--accent-primary), var(--accent-cyan))",
        }}
      >
        {exp.company.charAt(0)}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="adm-exp-top">
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3 className="adm-exp-title">{exp.title}</h3>
            <div className="adm-exp-sub">
              <span
                style={{ color: "var(--accent-primary-h)", fontWeight: 600 }}
              >
                {exp.company}
              </span>
              {exp.location && (
                <>
                  <span style={{ color: "var(--text-faint)" }}>·</span>
                  <span>{exp.location}</span>
                </>
              )}
            </div>
          </div>
          <div className="adm-exp-meta-right">
            <span className="adm-exp-period">{exp.period}</span>
            <span
              className="adm-type-pill"
              style={{
                color: typeColor,
                borderColor: `${typeColor}40`,
                background: `${typeColor}12`,
              }}
            >
              {exp.type}
            </span>
          </div>
        </div>

        {exp.description && (
          <p className="adm-exp-desc">
            {exp.description.slice(0, 120)}
            {exp.description.length > 120 ? "…" : ""}
          </p>
        )}

        {exp.technologies.length > 0 && (
          <div className="adm-exp-tech-row">
            {exp.technologies.slice(0, 5).map((t) => (
              <span key={t} className="adm-exp-tech">
                {t}
              </span>
            ))}
            {exp.technologies.length > 5 && (
              <span
                className="adm-exp-tech"
                style={{ color: "var(--text-faint)" }}
              >
                +{exp.technologies.length - 5}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Actions — always visible on mobile, fade in on desktop hover */}
      <div className="adm-exp-actions" style={{ opacity: hov ? 1 : undefined }}>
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

// ── MAIN PAGE ─────────────────────────────────────────────────────────────────
export default function AdminExperience() {
  const { t: toast, show } = useToast();
  const { data: experiences = [], isLoading } = useExperiences();
  const createExp = useCreateExperience();
  const updateExp = useUpdateExperience();
  const deleteExp = useDeleteExperience();

  const [form, setForm] = useState<FormData | null>(null);
  const [editId, setEditId] = useState<number | null>(null);
  const [delId, setDelId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setEditId(null);
    setForm(EMPTY_FORM);
  };
  const openEdit = (exp: Experience) => {
    setEditId(exp.id);
    setForm({
      title: exp.title,
      company: exp.company,
      location: exp.location,
      period: exp.period,
      type: exp.type,
      description: exp.description,
      achievements: [...exp.achievements],
      technologies: [...exp.technologies],
      link: exp.link,
    });
  };

  const handleSave = async (data: FormData) => {
    setSaving(true);
    try {
      if (editId !== null) {
        await updateExp.mutateAsync({ id: editId, data });
        show("Experience updated");
      } else {
        await createExp.mutateAsync(data);
        show("Experience added");
      }
      setForm(null);
    } catch {
      show("Failed to save", false);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (delId === null) return;
    try {
      await deleteExp.mutateAsync(delId);
      show("Experience deleted");
    } catch {
      show("Failed to delete", false);
    } finally {
      setDelId(null);
    }
  };

  const delTarget = experiences.find((e) => e.id === delId);

  return (
    <>
      <style>{ADMIN_EXP_CSS}</style>

      {toast && (
        <div
          className={`adm-toast ${toast.ok ? "adm-toast--ok" : "adm-toast--err"}`}
        >
          {toast.ok ? <CheckIcon /> : <AlertIcon />}
          {toast.msg}
        </div>
      )}

      {/* BUG FIX: form is only rendered when non-null (not CSS-hidden).
          This guarantees the backdrop-filter is fully removed from the DOM
          when closed, so it can never bleed into / over the navbar. */}
      {form && (
        <ExperienceForm
          initial={form}
          onSave={handleSave}
          onClose={() => setForm(null)}
          saving={saving}
        />
      )}

      {delId !== null && (
        <Confirm
          message={`Delete "${delTarget?.title}" at ${delTarget?.company}? This cannot be undone.`}
          onYes={handleDelete}
          onNo={() => setDelId(null)}
        />
      )}

      <div className="adm-page-wrap">
        {/* Header */}
        <div className="adm-page-header">
          <div>
            <h1 className="adm-page-title">Experience</h1>
            <p className="adm-page-sub">
              Manage your work history — shown in the public timeline.
            </p>
          </div>
          <button
            className="btn btn-primary adm-add-btn-mobile"
            onClick={openCreate}
            style={{ fontSize: 13, gap: 8 }}
          >
            <PlusIcon /> <span className="adm-add-label">Add Position</span>
          </button>
        </div>

        {/* Empty state */}
        {!isLoading && experiences.length === 0 && (
          <div className="adm-empty">
            <div className="adm-empty-icon">
              <BriefcaseIcon />
            </div>
            <h3
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: "var(--text-primary)",
                marginBottom: 8,
              }}
            >
              No experience yet
            </h3>
            <p
              style={{
                fontSize: 14,
                color: "var(--text-muted)",
                marginBottom: 20,
              }}
            >
              Add your first work experience to show it on your portfolio.
            </p>
            <button
              className="btn btn-primary"
              onClick={openCreate}
              style={{ fontSize: 13 }}
            >
              <PlusIcon /> Add your first position
            </button>
          </div>
        )}

        {/* Skeleton */}
        {isLoading && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="adm-exp-card"
                style={{
                  height: 100,
                  overflow: "hidden",
                  borderColor: "var(--border-default)",
                }}
              >
                <div
                  className="sk-block"
                  style={{
                    position: "absolute",
                    inset: 0,
                    animationDelay: `${i * 100}ms`,
                  }}
                />
              </div>
            ))}
          </div>
        )}

        {/* List */}
        {!isLoading && experiences.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {experiences.map((exp) => (
              <ExpListCard
                key={exp.id}
                exp={exp}
                onEdit={() => openEdit(exp)}
                onDelete={() => setDelId(exp.id)}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

// ── CSS ───────────────────────────────────────────────────────────────────────
const ADMIN_EXP_CSS = `
/* Toast */
.adm-toast {
  position: fixed; top: 72px; right: 16px; z-index: 400;
  padding: 10px 16px; border-radius: var(--radius-lg);
  font-size: 13px; font-weight: 500; box-shadow: var(--shadow-lg);
  animation: fade-up 0.3s ease both;
  display: flex; align-items: center; gap: 8px;
  max-width: calc(100vw - 32px);
}
@media (min-width: 640px) { .adm-toast { right: 24px; } }
.adm-toast--ok  { background: rgba(34,197,94,0.12);  border: 1px solid rgba(34,197,94,0.28);  color: #22c55e; }
.adm-toast--err { background: rgba(239,68,68,0.12);  border: 1px solid rgba(239,68,68,0.28);  color: #ef4444; }

/* ── BLUR BUG FIX ──────────────────────────────────────────────────────────────
   The overlay must:
   1. Use isolation: isolate so backdrop-filter is contained in its own stacking context
   2. Use z-index below the navbar (admin nav is typically 200+, we use 150/160)
   The overlay is conditionally rendered (not hidden via CSS), so when form=null
   the entire backdrop-filter element is removed from the DOM — no bleed possible.
────────────────────────────────────────────────────────────────────────────── */
.adm-overlay {
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.5);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  display: flex; align-items: stretch; justify-content: flex-end;
  /* isolation and z-index set inline per overlay instance */
}

/* Slide-over panel */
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
@keyframes slideover-in {
  from { transform: translateX(100%); opacity: 0.5; }
  to   { transform: translateX(0);    opacity: 1; }
}

.adm-slideover-header {
  display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;
  padding: 18px 16px 16px;
  border-bottom: 1px solid var(--border-default);
  flex-shrink: 0;
}
@media (min-width: 480px) { .adm-slideover-header { padding: 22px 24px 18px; } }

.adm-slideover-title {
  font-size: 16px; font-weight: 700; color: var(--text-primary); letter-spacing: -0.02em;
}
@media (min-width: 480px) { .adm-slideover-title { font-size: 17px; } }

.adm-slideover-body {
  flex: 1; overflow-y: auto; padding: 16px;
  display: flex; flex-direction: column; gap: 16px;
  -webkit-overflow-scrolling: touch;
}
@media (min-width: 480px) { .adm-slideover-body { padding: 20px 24px; gap: 20px; } }

.adm-slideover-footer {
  padding: 14px 16px;
  border-top: 1px solid var(--border-default);
  display: flex; gap: 10px; justify-content: flex-end;
  flex-shrink: 0;
}
@media (min-width: 480px) { .adm-slideover-footer { padding: 16px 24px; } }

.adm-close-btn {
  width: 32px; height: 32px; border-radius: var(--radius-md);
  border: 1px solid var(--border-default); background: var(--bg-surface);
  color: var(--text-muted); display: flex; align-items: center; justify-content: center;
  cursor: pointer; transition: all 150ms; flex-shrink: 0;
  /* Larger tap target on mobile */
  min-width: 40px; min-height: 40px;
}
.adm-close-btn:hover { color: var(--text-primary); border-color: var(--border-strong); }

/* Confirm modal (centered) */
.adm-modal {
  background: var(--bg-card);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-xl);
  padding: 24px 20px;
  width: min(340px, calc(100vw - 32px));
  box-shadow: var(--shadow-lg);
  animation: fade-up 0.22s ease both;
  align-self: center; margin: auto;
}
@media (min-width: 480px) { .adm-modal { padding: 28px 24px; } }

/* Form grid */
.adm-form-grid2 {
  display: grid; grid-template-columns: 1fr; gap: 12px;
}
@media (min-width: 440px) { .adm-form-grid2 { grid-template-columns: 1fr 1fr; gap: 14px; } }

.adm-label {
  display: flex; align-items: baseline; gap: 6px; flex-wrap: wrap;
  font-size: 13px; font-weight: 500; color: var(--text-secondary); margin-bottom: 6px;
}
.adm-hint { font-size: 11px; color: var(--text-faint); font-weight: 400; }
.adm-required { color: #ef4444; font-size: 13px; }

/* Tag input */
.adm-tag {
  display: inline-flex; align-items: center; gap: 5px;
  font-size: 12px; font-weight: 500; padding: 4px 10px;
  border-radius: var(--radius-md);
  background: var(--accent-primary-10); border: 1px solid var(--accent-primary-20);
  color: var(--accent-primary-h);
}
.adm-tag-x {
  background: none; border: none; cursor: pointer; color: inherit;
  font-size: 15px; line-height: 1; padding: 0; opacity: 0.6; min-height: 20px; min-width: 20px;
}
.adm-tag-x:hover { opacity: 1; }

/* Achievement row */
.adm-achievement-row {
  display: flex; align-items: center; gap: 10px;
  padding: 8px 12px;
  background: var(--bg-surface); border: 1px solid var(--border-default);
  border-radius: var(--radius-md);
}
.adm-achievement-dot {
  width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0;
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-cyan));
}

/* Delete button */
.adm-delete-btn {
  padding: 10px; border-radius: var(--radius-md); font-size: 13px; font-weight: 500;
  background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.25);
  color: #ef4444; cursor: pointer; font-family: var(--font-sans); transition: background 150ms;
}
.adm-delete-btn:hover { background: rgba(239,68,68,0.18); }

/* Page wrap */
.adm-page-wrap {
  max-width: 900px; margin: 0 auto;
  padding: 16px;
}
@media (min-width: 640px) { .adm-page-wrap { padding: 0; } }

/* Page header */
.adm-page-header {
  display: flex; align-items: flex-start; justify-content: space-between;
  flex-wrap: wrap; gap: 12px; margin-bottom: 24px;
}
@media (min-width: 640px) { .adm-page-header { margin-bottom: 28px; } }

.adm-page-title {
  font-size: 20px; font-weight: 700; color: var(--text-primary); letter-spacing: -0.02em;
}
@media (min-width: 640px) { .adm-page-title { font-size: 22px; } }

.adm-page-sub { font-size: 13px; color: var(--text-muted); margin-top: 4px; }

/* Add button - show short label on very small screens */
.adm-add-label { display: inline; }
@media (max-width: 360px) { .adm-add-label { display: none; } }

/* Empty state */
.adm-empty {
  background: var(--bg-card); border: 1px dashed var(--border-strong);
  border-radius: var(--radius-xl); padding: 40px 20px; text-align: center;
}
@media (min-width: 640px) { .adm-empty { padding: 56px 24px; } }
.adm-empty-icon {
  width: 48px; height: 48px; border-radius: var(--radius-lg); margin: 0 auto 14px;
  background: var(--accent-primary-10); border: 1px solid var(--accent-primary-20);
  display: flex; align-items: center; justify-content: center; color: var(--accent-primary-h);
}

/* Experience list card */
.adm-exp-card {
  background: var(--bg-card);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-xl);
  padding: 14px 12px;
  display: flex; align-items: flex-start; gap: 10px;
  position: relative; overflow: hidden;
  transition: border-color 200ms, box-shadow 200ms;
}
@media (min-width: 480px) { .adm-exp-card { padding: 16px 16px; gap: 14px; } }
@media (min-width: 640px) { .adm-exp-card { padding: 18px 20px; gap: 16px; } }
.adm-exp-card:hover { box-shadow: var(--shadow-md); }

.adm-exp-accent {
  position: absolute; left: 0; top: 0; bottom: 0; width: 3px;
}
.adm-exp-avatar {
  width: 38px; height: 38px; border-radius: var(--radius-lg); flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  font-size: 15px; font-weight: 800; color: #fff; letter-spacing: -0.02em;
}
@media (min-width: 480px) { .adm-exp-avatar { width: 42px; height: 42px; font-size: 17px; } }
@media (min-width: 640px) { .adm-exp-avatar { width: 44px; height: 44px; font-size: 18px; } }

.adm-exp-top {
  display: flex; justify-content: space-between; align-items: flex-start;
  flex-wrap: wrap; gap: 6px; margin-bottom: 5px;
}
.adm-exp-title {
  font-size: 14px; font-weight: 600; color: var(--text-primary); letter-spacing: -0.01em;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 200px;
}
@media (min-width: 480px) {
  .adm-exp-title { font-size: 15px; white-space: normal; max-width: none; }
}
.adm-exp-sub {
  display: flex; align-items: center; gap: 5px; font-size: 12px; color: var(--text-muted);
  margin-top: 2px; flex-wrap: wrap;
}
@media (min-width: 480px) { .adm-exp-sub { font-size: 13px; } }

.adm-exp-meta-right {
  display: flex;
  flex-direction: row;      /* horizontal on mobile */
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
  flex-wrap: wrap;
}
@media (min-width: 480px) {
  .adm-exp-meta-right {
    flex-direction: column; /* stack on wider layouts */
    align-items: flex-end;
    gap: 4px;
  }
}

.adm-exp-period {
  font-size: 11px; color: var(--text-muted); background: var(--bg-surface);
  border: 1px solid var(--border-default); border-radius: var(--radius-sm);
  padding: 2px 7px; white-space: nowrap;
}
@media (min-width: 480px) { .adm-exp-period { font-size: 12px; padding: 2px 9px; } }

.adm-type-pill {
  font-size: 10px; font-weight: 600; border-radius: 99px; padding: 2px 8px; white-space: nowrap;
}
@media (min-width: 480px) { .adm-type-pill { font-size: 11px; padding: 2px 9px; } }

.adm-exp-desc {
  font-size: 12px; color: var(--text-muted); line-height: 1.6; margin-bottom: 8px;
}
@media (min-width: 480px) { .adm-exp-desc { font-size: 13px; } }

.adm-exp-tech-row { display: flex; flex-wrap: wrap; gap: 5px; }
.adm-exp-tech {
  font-size: 10px; font-weight: 500; padding: 2px 7px; border-radius: var(--radius-md);
  background: var(--bg-surface); border: 1px solid var(--border-default); color: var(--text-muted);
}
@media (min-width: 480px) { .adm-exp-tech { font-size: 11px; padding: 3px 9px; } }

/* Actions */
.adm-exp-actions {
  display: flex; flex-direction: column; gap: 6px; flex-shrink: 0;
  /* Always visible on mobile (no hover-fade), fade in on desktop */
  opacity: 1;
  transition: opacity 200ms;
}
@media (min-width: 768px) {
  .adm-exp-actions { opacity: 0; }
  .adm-exp-card:hover .adm-exp-actions { opacity: 1; }
}

.adm-icon-btn {
  width: 32px; height: 32px; border-radius: var(--radius-md);
  border: 1px solid var(--border-default); background: var(--bg-surface);
  color: var(--text-muted); display: flex; align-items: center; justify-content: center;
  cursor: pointer; transition: all 150ms;
  /* Larger tap target on mobile */
  min-width: 36px; min-height: 36px;
}
.adm-icon-btn:hover { color: var(--text-primary); border-color: var(--border-strong); background: var(--bg-elevated); }
.adm-icon-btn--danger:hover { color: #ef4444; border-color: rgba(239,68,68,0.3); background: rgba(239,68,68,0.08); }

/* Skeleton */
.sk-block {
  background: linear-gradient(90deg, var(--bg-elevated) 25%, var(--bg-surface) 50%, var(--bg-elevated) 75%);
  background-size: 200% 100%;
  animation: sk-shimmer 1.4s ease-in-out infinite;
}
@keyframes sk-shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
@keyframes fade-up {
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes spin { to { transform: rotate(360deg); } }
`;

/* ── Icons ── */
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
      <path d="M10 11v6M14 11v6" />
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
function BriefcaseIcon() {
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
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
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
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}
